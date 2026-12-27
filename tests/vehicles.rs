use app::models::{Branch, User, Vehicle};
use laravel::http::Method;
use laravel::http::client::{self, Attachment};
use laravel::testing::prelude::*;

fn app_with_supabase() -> Application {
    app::testing::configure()
        .with_env("SUPABASE_URL", "https://demo.supabase.co")
        .with_env("SUPABASE_SERVICE_ROLE_KEY", "test-service-role-key")
        .create()
}

#[laravel::test(app = app_with_supabase)]
async fn super_admin_can_crud_vehicles_and_manage_barcode_in_private_bucket(app: Application) -> laravel::Result<()> {
    let http = client::fake()
        .with(
            "https://demo.supabase.co/storage/v1/object/sign/*",
            json!({
                "signedURL": "/object/sign/vehicle-barcodes/sample.png?token=abc123"
            }),
        )
        .with("https://demo.supabase.co/storage/v1/object/*", json!({ "Key": "ok" }));

    let super_admin = User::factory().super_admin().create().await?;
    let branch = Branch::factory().create().await?;

    // Create vehicle with MiTag and Barcode Pertalite upload
    app.post("/vehicles")
        .acting_as(&super_admin)
        .attach("barcode", Attachment::fake_image("pertalite.png", 32, 32))
        .form([
            ("branch_id", branch.id.to_string().as_str()),
            ("plate_number", "b 7777 rav"),
            ("brand_model", "Toyota Innova Zenix"),
            ("transmission", "CVT"),
            ("color_name", "Hitam"),
            ("color_hex", "#171717"),
            ("has_mitag", "true"),
        ])
        .await
        .assert_redirect_to("/vehicles");

    let vehicle = Vehicle::query()
        .filter(Vehicle::plate_number.eq("B 7777 RAV"))
        .first_or_fail()
        .await?;
    assert!(vehicle.has_mitag);
    assert!(vehicle.barcode_storage_path.is_some());

    http.assert_sent(|req| {
        req.method() == Method::POST
            && req.url().contains("/storage/v1/object/vehicle-barcodes/vehicles/")
            && req.has_header("apikey", "test-service-role-key")
    });

    // Verify no Doc/No Doc field leaks and MiTag is present
    app.get("/vehicles")
        .acting_as(&super_admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Vehicles/Index")
        .first("groups", |group| {
            group
                .equals("branch_name", branch.name.as_str())
                .first("vehicles", |v| {
                    v.equals("plate_number", "B 7777 RAV")
                        .equals("has_mitag", true)
                        .equals("has_barcode", true)
                        .missing("doc")
                        .missing("has_doc")
                        .missing("no_doc")
                        .etc()
                })
                .etc()
        });

    // Update vehicle & turn off MiTag
    app.patch(format!("/vehicles/{}", vehicle.id))
        .acting_as(&super_admin)
        .form([
            ("branch_id", branch.id.to_string().as_str()),
            ("plate_number", "B 7777 RAV"),
            ("brand_model", "Toyota Innova Reborn"),
            ("transmission", "AT"),
            ("color_name", "Putih"),
            ("color_hex", "#f8fafc"),
            ("has_mitag", "false"),
        ])
        .await
        .assert_redirect_to("/vehicles");

    let updated = Vehicle::find_or_fail(vehicle.id).await?;
    assert_eq!(updated.brand_model, "Toyota Innova Reborn");
    assert_eq!(updated.transmission, "AT");
    assert!(!updated.has_mitag);

    // Delete barcode via sub-resource
    app.delete(format!("/vehicles/{}/barcode", vehicle.id))
        .acting_as(&super_admin)
        .await
        .assert_redirect_to("/vehicles");

    let cleared = Vehicle::find_or_fail(vehicle.id).await?;
    assert!(cleared.barcode_storage_path.is_none());

    // Upload barcode again via sub-resource
    app.post(format!("/vehicles/{}/barcode", vehicle.id))
        .acting_as(&super_admin)
        .attach("barcode", Attachment::fake_image("pertalite-v2.png", 32, 32))
        .await
        .assert_redirect_to("/vehicles");

    let reuploaded = Vehicle::find_or_fail(vehicle.id).await?;
    assert!(reuploaded.barcode_storage_path.is_some());

    // Soft delete hides vehicle from index & barcode endpoint, preserving DB row
    app.delete(format!("/vehicles/{}", vehicle.id))
        .acting_as(&super_admin)
        .await
        .assert_redirect_to("/vehicles");

    let deleted = Vehicle::find_or_fail(vehicle.id).await?;
    assert!(deleted.deleted_at.is_some());

    app.get("/vehicles")
        .acting_as(&super_admin)
        .await
        .assert_ok()
        .assert_inertia()
        .equals("total_matching", 0);

    app.get(format!("/vehicles/{}/barcode", vehicle.id))
        .acting_as(&super_admin)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test(app = app_with_supabase)]
async fn admin_can_search_vehicles_and_read_signed_barcode_url_only(app: Application) -> laravel::Result<()> {
    let _http = client::fake().with(
        "https://demo.supabase.co/storage/v1/object/sign/*",
        json!({
            "signedURL": "/object/sign/vehicle-barcodes/demo.png?token=signed-for-admin"
        }),
    );

    let admin = User::factory().admin().create().await?;
    let branch_a = Branch::factory().create().await?;
    let branch_b = Branch::factory().create().await?;

    let v1 = Vehicle::factory()
        .for_(Vehicle::branch, &branch_a)
        .with_mitag()
        .with_barcode("vehicles/demo/barcode.png")
        .state(|v, _| {
            v.plate_number("B 1111 AAA")
                .brand_model("Hyundai Stargazer")
                .transmission("IVT")
        })
        .create()
        .await?;

    Vehicle::factory()
        .for_(Vehicle::branch, &branch_b)
        .state(|v, _| {
            v.plate_number("B 2222 BBB")
                .brand_model("Honda Brio")
                .transmission("CVT")
        })
        .create()
        .await?;

    // Search filters across plate / brand_model / transmission
    app.get("/vehicles?search=stargazer")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Vehicles/Index")
        .equals("total_matching", 1)
        .first("groups", |g| {
            g.first("vehicles", |v| v.equals("plate_number", "B 1111 AAA").etc())
                .etc()
        });

    // Branch filter
    app.get(format!("/vehicles?branch_id={}", branch_b.id))
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .equals("total_matching", 1);

    // Admin can fetch Barcode Pertalite signed URL & download URL
    let barcode = app.get(format!("/vehicles/{}/barcode", v1.id)).acting_as(&admin).await;
    let json = barcode.assert_ok().json();
    assert_eq!(json["plate_number"], "B 1111 AAA");
    assert_eq!(json["has_mitag"], true);
    assert_eq!(
        json["signed_url"],
        "https://demo.supabase.co/storage/v1/object/sign/vehicle-barcodes/demo.png?token=signed-for-admin"
    );
    assert!(
        json["download_url"]
            .as_str()
            .is_some_and(|url| url.contains("download=barcode-b-1111-aaa.png"))
    );

    // Admin strictly blocked from mutations
    app.post("/vehicles").acting_as(&admin).await.assert_forbidden();
    app.patch(format!("/vehicles/{}", v1.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.delete(format!("/vehicles/{}", v1.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.post(format!("/vehicles/{}/barcode", v1.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.delete(format!("/vehicles/{}/barcode", v1.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    Ok(())
}

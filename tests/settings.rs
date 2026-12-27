use app::models::{AppSetting, Branch, Holiday, SalesRep, User, UserRole, Vehicle};
use laravel::db;
use laravel::str::Uuid;
use laravel::testing::prelude::*;

#[laravel::test]
async fn admin_cannot_access_or_mutate_any_settings_endpoint(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let branch = Branch::factory().create().await?;
    let holiday = Holiday::factory().create().await?;
    let sales_rep = SalesRep::factory().create().await?;
    let other_user = User::factory().admin().create().await?;

    app.get("/settings").acting_as(&admin).await.assert_forbidden();
    app.patch("/settings").acting_as(&admin).await.assert_forbidden();

    app.post("/settings/holidays")
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.delete(format!("/settings/holidays/{}", holiday.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.post("/settings/branches")
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.patch(format!("/settings/branches/{}", branch.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.delete(format!("/settings/branches/{}", branch.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.post("/settings/sales-reps")
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.patch(format!("/settings/sales-reps/{}", sales_rep.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.delete(format!("/settings/sales-reps/{}", sales_rep.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.post("/settings/users").acting_as(&admin).await.assert_forbidden();
    app.patch(format!("/settings/users/{}", other_user.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn super_admin_can_update_buffer_hours_and_whatsapp_payment_info(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;

    app.patch("/settings")
        .acting_as(&super_admin)
        .form([
            ("min_buffer_hours", "3"),
            (
                "whatsapp_payment_info",
                "Transfer ke BCA 2198857888 a/n Raya Asta Vahana PT",
            ),
        ])
        .await
        .assert_redirect_to("/settings");

    let buffer = AppSetting::find_or_fail("min_buffer_hours".to_owned()).await?;
    let wa = AppSetting::find_or_fail("whatsapp_payment_info".to_owned()).await?;

    assert_eq!(buffer.value, "3");
    assert_eq!(wa.value, "Transfer ke BCA 2198857888 a/n Raya Asta Vahana PT");

    app.get("/settings")
        .acting_as(&super_admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Settings/Index")
        .equals("min_buffer_hours", 3)
        .equals(
            "whatsapp_payment_info",
            "Transfer ke BCA 2198857888 a/n Raya Asta Vahana PT",
        );

    Ok(())
}

#[laravel::test]
async fn super_admin_can_manage_holidays_branches_and_sales_reps(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;

    // Holiday CRUD + duplicate date rejection
    app.post("/settings/holidays")
        .acting_as(&super_admin)
        .form([("holiday_date", "2026-12-25"), ("name", "Hari Natal")])
        .await
        .assert_redirect_to("/settings");

    app.post("/settings/holidays")
        .from("/settings")
        .acting_as(&super_admin)
        .form([("holiday_date", "2026-12-25"), ("name", "Duplikat Natal")])
        .await
        .assert_redirect_back_with_errors(&["holiday_date"]);

    let holiday = Holiday::query()
        .filter(Holiday::name.eq("Hari Natal"))
        .first_or_fail()
        .await?;

    app.delete(format!("/settings/holidays/{}", holiday.id))
        .acting_as(&super_admin)
        .await
        .assert_redirect_to("/settings");
    app.assert_model_missing(&holiday).await;

    // Branch CRUD + block delete when vehicles exist
    app.post("/settings/branches")
        .acting_as(&super_admin)
        .form([("name", "Bekasi Barat")])
        .await
        .assert_redirect_to("/settings");

    let branch = Branch::query()
        .filter(Branch::name.eq("Bekasi Barat"))
        .first_or_fail()
        .await?;

    app.patch(format!("/settings/branches/{}", branch.id))
        .acting_as(&super_admin)
        .form([("name", "Bekasi Timur"), ("is_active", "false")])
        .await
        .assert_redirect_to("/settings");

    let branch = Branch::find_or_fail(branch.id).await?;
    assert_eq!(branch.name, "Bekasi Timur");
    assert!(!branch.is_active);

    // Attach a vehicle -> delete must be blocked safely
    Vehicle::factory().for_(Vehicle::branch, &branch).create().await?;

    app.delete(format!("/settings/branches/{}", branch.id))
        .acting_as(&super_admin)
        .await
        .assert_redirect_to("/settings");
    app.assert_model_exists(&branch).await;

    // Empty branch can be deleted
    let empty_branch = Branch::factory().create().await?;
    app.delete(format!("/settings/branches/{}", empty_branch.id))
        .acting_as(&super_admin)
        .await
        .assert_redirect_to("/settings");
    app.assert_model_missing(&empty_branch).await;

    // Sales rep CRUD
    app.post("/settings/sales-reps")
        .acting_as(&super_admin)
        .form([("name", "Rina (Sales)")])
        .await
        .assert_redirect_to("/settings");

    let sales = SalesRep::query()
        .filter(SalesRep::name.eq("Rina (Sales)"))
        .first_or_fail()
        .await?;

    app.patch(format!("/settings/sales-reps/{}", sales.id))
        .acting_as(&super_admin)
        .form([("name", "Rina Putri (Sales)"), ("is_active", "false")])
        .await
        .assert_redirect_to("/settings");

    let sales = SalesRep::find_or_fail(sales.id).await?;
    assert_eq!(sales.name, "Rina Putri (Sales)");
    assert!(!sales.is_active);

    app.delete(format!("/settings/sales-reps/{}", sales.id))
        .acting_as(&super_admin)
        .await
        .assert_redirect_to("/settings");
    app.assert_model_missing(&sales).await;

    Ok(())
}

#[laravel::test]
async fn super_admin_can_create_and_toggle_staff_users_and_cannot_deactivate_self(
    app: Application,
) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;

    app.post("/settings/users")
        .acting_as(&super_admin)
        .form([
            ("name", "Staf Operasional"),
            ("email", "STAF@RAVCARRENTAL.ID"),
            ("password", "Rahasia123!"),
            ("role", "admin"),
        ])
        .await
        .assert_redirect_to("/settings");

    let staff = User::query()
        .filter(User::email.eq("staf@ravcarrental.id"))
        .first_or_fail()
        .await?;
    assert_eq!(staff.role, UserRole::Admin);
    assert!(staff.is_active);

    // Self deactivation must be rejected
    app.patch(format!("/settings/users/{}", super_admin.id))
        .from("/settings")
        .acting_as(&super_admin)
        .form([("is_active", "false")])
        .await
        .assert_redirect_back_with_errors(&["is_active"]);

    // Deactivate created staff -> login blocked
    app.patch(format!("/settings/users/{}", staff.id))
        .acting_as(&super_admin)
        .form([("is_active", "false")])
        .await
        .assert_redirect_to("/settings");

    app.post("/login")
        .from("/login")
        .form([("email", "staf@ravcarrental.id"), ("password", "Rahasia123!")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    // Re-activate staff -> login succeeds
    app.patch(format!("/settings/users/{}", staff.id))
        .acting_as(&super_admin)
        .form([("is_active", "true")])
        .await
        .assert_redirect_to("/settings");

    app.post("/login")
        .form([("email", "staf@ravcarrental.id"), ("password", "Rahasia123!")])
        .await
        .assert_redirect_to("/")
        .assert_authenticated_as(&staff);

    Ok(())
}

#[laravel::test]
async fn settings_page_renders_read_only_identity_access_logs(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;

    let customer_id: Uuid = db::query!(
        "INSERT INTO customers (category, name, phone)
         VALUES ('regular', 'Andi Wijaya', '081211112222')
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("customer id");

    db::query!(
        "INSERT INTO identity_access_logs (accessed_by, customer_id, doc_type)
         VALUES ({super_admin.id}, {customer_id}, 'ktp')"
    )
    .insert()
    .await?;

    app.get("/settings")
        .acting_as(&super_admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Settings/Index")
        .has_count("identity_access_logs", 1)
        .first("identity_access_logs", |log| {
            log.equals("accessed_by_name", super_admin.name.as_str())
                .equals("customer_name", "Andi Wijaya")
                .equals("doc_type", "ktp")
                .equals("doc_type_label", "KTP")
                .etc()
        });

    Ok(())
}

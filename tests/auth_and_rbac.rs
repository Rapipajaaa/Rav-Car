use app::models::{Branch, User};
use laravel::db;
use laravel::str::Uuid;
use laravel::testing::prelude::*;
use laravel::time::{Dates, ToSpan};

#[laravel::test]
async fn guests_are_redirected_to_login_and_no_public_registration_exists(app: Application) -> laravel::Result<()> {
    for path in [
        "/",
        "/timeline",
        "/availability",
        "/today",
        "/vehicles",
        "/customers",
        "/settings",
    ] {
        app.get(path).await.assert_redirect_to("/login");
    }

    app.get("/login")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Login");

    app.get("/register").await.assert_not_found();
    app.post("/register").await.assert_not_found();
    app.get("/sign-up").await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn active_staff_can_login_with_case_insensitive_email_and_logout(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let upper_email = admin.email.to_uppercase();

    app.post("/login")
        .form([("email", upper_email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/")
        .assert_authenticated_as(&admin);

    app.post("/logout")
        .acting_as(&admin)
        .await
        .assert_redirect_to("/login")
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn wrong_password_and_inactive_users_cannot_login(app: Application) -> laravel::Result<()> {
    let active_user = User::factory().admin().create().await?;
    app.post("/login")
        .from("/login")
        .form([("email", active_user.email.as_str()), ("password", "wrong-password")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    let inactive_user = User::factory().admin().inactive().create().await?;
    app.post("/login")
        .from("/login")
        .form([("email", inactive_user.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn deactivated_authenticated_session_is_logged_out_and_redirected(app: Application) -> laravel::Result<()> {
    let inactive_user = User::factory().admin().inactive().create().await?;

    app.get("/")
        .acting_as(&inactive_user)
        .await
        .assert_redirect_to("/login")
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn admin_is_read_only_and_blocked_from_customers_settings_and_mutations(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;
    let admin = User::factory().admin().create().await?;
    let branch = Branch::factory().create().await?;

    let vehicle_id: Uuid = db::query!(
        "INSERT INTO vehicles (branch_id, plate_number, brand_model, transmission, color_name, color_hex, barcode_storage_path)
         VALUES ({branch.id}, 'B 8888 ADM', 'Toyota Innova Zenix', 'CVT', 'Putih', '#f8fafc', 'vehicles/test/barcode.png')
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("vehicle id");

    let customer_id: Uuid = db::query!(
        "INSERT INTO customers (category, name, phone)
         VALUES ('regular', 'Budi Santoso', '081234567890')
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("customer id");

    let start_at = laravel::now().timestamp();
    let end_at = laravel::now().plus(24.hours()).timestamp();

    let booking_id: Uuid = db::query!(
        "INSERT INTO bookings (vehicle_id, customer_id, entry_type, status, start_at, end_at, internal_notes, created_by)
         VALUES ({vehicle_id}, {customer_id}, 'regular', 'booked', {start_at}, {end_at}, 'RAHASIA HARGA INTERNAL 999999', {super_admin.id})
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("booking id");

    db::query!(
        "INSERT INTO app_settings (key, value, updated_by)
         VALUES ('whatsapp_payment_info', 'Transfer ke BCA 2198857888 a/n Raya Asta Vahana PT', {super_admin.id})
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value"
    )
    .insert()
    .await?;

    // Admin allowed read-only endpoints
    app.get("/")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard/Index")
        .missing("sidebar_counts.total_customers");
    app.get("/timeline")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Timeline/Index");
    app.get("/availability")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Availability/Index");
    app.get("/today")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Today/Index");
    app.get("/vehicles")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Vehicles/Index");

    app.get(format!("/vehicles/{vehicle_id}/barcode"))
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_json_matches(|json| {
            json.equals("vehicle_id", vehicle_id.to_string())
                .equals("plate_number", "B 8888 ADM")
                .equals("barcode_storage_path", "vehicles/test/barcode.png")
                .etc()
        });

    let whatsapp = app
        .get(format!("/bookings/{booking_id}/whatsapp"))
        .acting_as(&admin)
        .await;
    let wa_json = whatsapp.assert_ok().json();
    let wa_text = wa_json["text"].as_str().unwrap_or_default();
    assert!(wa_text.contains("Budi Santoso"));
    assert!(wa_text.contains("BCA 2198857888"));
    assert!(!wa_text.contains("RAHASIA HARGA INTERNAL"));

    // Admin blocked (403) on sensitive modules
    app.get("/customers").acting_as(&admin).await.assert_forbidden();
    app.get("/settings").acting_as(&admin).await.assert_forbidden();
    app.get("/audit-logs").acting_as(&admin).await.assert_forbidden();

    // Admin blocked (403) on all mutations
    app.post("/vehicles").acting_as(&admin).await.assert_forbidden();
    app.put(format!("/vehicles/{vehicle_id}"))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.patch(format!("/vehicles/{vehicle_id}"))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.delete(format!("/vehicles/{vehicle_id}"))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.post(format!("/vehicles/{vehicle_id}/barcode"))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.delete(format!("/vehicles/{vehicle_id}/barcode"))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.post("/bookings").acting_as(&admin).await.assert_forbidden();
    app.put(format!("/bookings/{booking_id}"))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.patch(format!("/bookings/{booking_id}"))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.delete(format!("/bookings/{booking_id}"))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.post("/customers").acting_as(&admin).await.assert_forbidden();
    app.put(format!("/customers/{customer_id}"))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.patch(format!("/customers/{customer_id}"))
        .acting_as(&admin)
        .await
        .assert_forbidden();
    app.delete(format!("/customers/{customer_id}"))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.patch("/settings").acting_as(&admin).await.assert_forbidden();
    app.post("/settings/users").acting_as(&admin).await.assert_forbidden();

    // Super Admin allowed everywhere
    app.get("/customers")
        .acting_as(&super_admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Customers/Index");
    app.get("/settings")
        .acting_as(&super_admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Settings/Index");
    app.get("/audit-logs").acting_as(&super_admin).await.assert_ok();
    app.post("/vehicles")
        .from("/vehicles")
        .acting_as(&super_admin)
        .form([("plate_number", "")])
        .await
        .assert_redirect_back_with_errors(&["branch_id", "plate_number"]);
    app.post("/bookings").acting_as(&super_admin).await.assert_status(501);
    app.post("/customers").acting_as(&super_admin).await.assert_status(501);
    app.patch("/settings")
        .acting_as(&super_admin)
        .form([("min_buffer_hours", "2")])
        .await
        .assert_redirect_to("/settings");

    Ok(())
}

#[laravel::test]
async fn shared_inertia_props_report_realtime_wib_kpis_and_omit_secrets(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;
    let branch = Branch::factory().create().await?;

    let v1: Uuid = db::query!(
        "INSERT INTO vehicles (branch_id, plate_number, brand_model, transmission, color_name, color_hex)
         VALUES ({branch.id}, 'B 1001 KPI', 'Toyota Avanza', 'CVT', 'Hitam', '#111827')
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("v1");

    let v2: Uuid = db::query!(
        "INSERT INTO vehicles (branch_id, plate_number, brand_model, transmission, color_name, color_hex)
         VALUES ({branch.id}, 'B 1002 KPI', 'Honda Brio', 'CVT', 'Merah', '#dc2626')
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("v2");

    let _v3: Uuid = db::query!(
        "INSERT INTO vehicles (branch_id, plate_number, brand_model, transmission, color_name, color_hex)
         VALUES ({branch.id}, 'B 1003 KPI', 'Hyundai Stargazer', 'IVT', 'Putih', '#ffffff')
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("v3");

    // Soft-deleted vehicle must be excluded from KPI counts
    db::query!(
        "INSERT INTO vehicles (branch_id, plate_number, brand_model, transmission, color_name, color_hex, deleted_at)
         VALUES ({branch.id}, 'B 9999 DEL', 'Mobil Lama', 'AT', 'Abu', '#6b7280', NOW())"
    )
    .insert()
    .await?;

    let customer_id: Uuid = db::query!(
        "INSERT INTO customers (category, name, phone)
         VALUES ('regular', 'Siti Aminah', '081200000001')
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("customer");

    let now_wib = laravel::now().in_tz("Asia/Jakarta")?;
    let start_today = now_wib.start_of_day()?.plus(2.hours()).timestamp();
    let end_today = now_wib.start_of_day()?.plus(10.hours()).timestamp();
    let overlap_start = now_wib.start_of_day()?.plus(6.hours()).timestamp();
    let overlap_end = now_wib.start_of_day()?.plus(12.hours()).timestamp();

    // 1 active regular booking on v1
    db::query!(
        "INSERT INTO bookings (vehicle_id, customer_id, entry_type, status, start_at, end_at, created_by)
         VALUES ({v1}, {customer_id}, 'regular', 'ongoing', {start_today}, {end_today}, {super_admin.id})"
    )
    .insert()
    .await?;

    // 1 overlapping maintenance booking on v1 -> creates 1 conflict
    db::query!(
        "INSERT INTO bookings (vehicle_id, entry_type, status, start_at, end_at, created_by)
         VALUES ({v1}, 'maintenance', 'booked', {overlap_start}, {overlap_end}, {super_admin.id})"
    )
    .insert()
    .await?;

    // 1 active RTR booking on v2
    db::query!(
        "INSERT INTO bookings (vehicle_id, customer_id, entry_type, status, start_at, end_at, created_by)
         VALUES ({v2}, {customer_id}, 'rtr', 'booked', {start_today}, {end_today}, {super_admin.id})"
    )
    .insert()
    .await?;

    app.get("/")
        .acting_as(&super_admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard/Index")
        .equals("auth.user.role", "super_admin")
        .missing("auth.user.password_hash")
        .missing("auth.user.remember_token")
        .equals("kpis.total_vehicles", 3)
        .equals("kpis.active_branches", 1)
        .equals("kpis.active_regular", 1)
        .equals("kpis.active_rtr", 1)
        .equals("kpis.available_today", 1)
        .equals("kpis.schedule_conflicts", 1)
        .equals("kpis.due_returns_today", 3)
        .equals("kpis.timezone_label", "WIB")
        .equals("sidebar_counts.total_vehicles", 3)
        .equals("sidebar_counts.due_returns_today", 3)
        .equals("sidebar_counts.total_customers", 1);

    Ok(())
}

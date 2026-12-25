use app::config::services::Supabase;
use app::models::{AppSetting, Branch, User, UserRole};
use laravel::db;
use laravel::testing::prelude::*;

#[laravel::test]
fn user_role_serializes_as_snake_case() {
    assert_eq!(serde_json::to_string(&UserRole::Admin).unwrap(), "\"admin\"");
    assert_eq!(serde_json::to_string(&UserRole::SuperAdmin).unwrap(), "\"super_admin\"");
}

#[laravel::test]
fn supabase_config_defaults_match_prd_private_buckets(_app: Application) {
    let config = laravel::config();
    let supabase = config.section::<Supabase>();

    assert_eq!(supabase.vehicle_barcodes_bucket, "vehicle-barcodes");
    assert_eq!(supabase.handover_photos_bucket, "handover-photos");
    assert_eq!(supabase.customer_identities_bucket, "customer-identities");
}

#[laravel::test]
async fn initial_seeder_populates_only_required_baseline_records_idempotently(app: Application) -> laravel::Result<()> {
    app.seed(app::seeders::database).await;
    app.seed(app::seeders::database).await;

    let users = User::all().await?;
    assert_eq!(users.len(), 2);
    assert_eq!(users.iter().filter(|u| u.role == UserRole::SuperAdmin).count(), 1);
    assert_eq!(users.iter().filter(|u| u.role == UserRole::Admin).count(), 1);
    assert!(users.iter().all(|u| u.is_active));

    let mut branch_names = Branch::query().pluck(Branch::name).await?;
    branch_names.sort();
    assert_eq!(branch_names, vec!["Duren Sawit", "Utama"]);

    let min_buffer = AppSetting::find_or_fail("min_buffer_hours".to_owned()).await?;
    assert_eq!(min_buffer.value, "0");

    for empty_table in ["vehicles", "customers", "bookings", "holidays", "sales_reps"] {
        app.assert_database_empty(empty_table).await;
    }

    Ok(())
}

#[laravel::test]
async fn schema_enforces_prd_tables_columns_indexes_and_constraints(app: Application) -> laravel::Result<()> {
    let expected_tables = [
        "users",
        "branches",
        "sales_reps",
        "vehicles",
        "customers",
        "customer_documents",
        "bookings",
        "vehicle_handovers",
        "holidays",
        "app_settings",
        "identity_access_logs",
    ];

    for table in expected_tables {
        let exists = db::query!(
            "SELECT EXISTS (
                SELECT 1
                FROM information_schema.tables
                WHERE table_schema = 'public' AND table_name = {table}
            )"
        )
        .scalar::<bool>()
        .await?
        .unwrap_or(false);

        assert!(exists, "expected table `{table}` to exist");
    }

    let vehicle_columns = db::query!(
        "SELECT column_name
         FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = 'vehicles'"
    )
    .select_as::<String>()
    .await?;

    assert!(vehicle_columns.iter().any(|c| c == "has_mitag"));
    assert!(vehicle_columns.iter().any(|c| c == "deleted_at"));
    assert!(
        !vehicle_columns
            .iter()
            .any(|c| matches!(c.as_str(), "doc" | "has_doc" | "no_doc" | "doc_status"))
    );

    let composite_index = db::query!(
        "SELECT indexdef
         FROM pg_indexes
         WHERE schemaname = 'public'
           AND tablename = 'bookings'
           AND indexname = 'bookings_vehicle_id_status_start_at_end_at_index'"
    )
    .scalar::<String>()
    .await?;

    assert!(
        composite_index
            .as_deref()
            .is_some_and(|def| def.contains("(vehicle_id, status, start_at, end_at)")),
        "expected composite index on bookings (vehicle_id, status, start_at, end_at)"
    );

    app.seed(app::seeders::database).await;
    let super_admin = User::query()
        .filter(User::role.eq(UserRole::SuperAdmin))
        .first_or_fail()
        .await?;
    let branch = Branch::query().filter(Branch::name.eq("Utama")).first_or_fail().await?;

    let vehicle_id: laravel::str::Uuid = db::query!(
        "INSERT INTO vehicles (branch_id, plate_number, brand_model, transmission, color_name, color_hex)
         VALUES ({branch.id}, 'B 1234 RAV', 'Toyota Avanza', 'CVT', 'Hitam', '#111827')
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("inserted vehicle id");

    let booking_id: laravel::str::Uuid = db::query!(
        "INSERT INTO bookings (vehicle_id, entry_type, status, start_at, end_at, created_by)
         VALUES ({vehicle_id}, 'maintenance', 'booked', '2026-12-26T01:00:00Z', '2026-12-26T05:00:00Z', {super_admin.id})
         RETURNING id"
    )
    .scalar()
    .await?
    .expect("inserted booking id");

    db::query!(
        "INSERT INTO vehicle_handovers (booking_id, handover_type, payment_verified, odometer_km, fuel_level, handled_by)
         VALUES ({booking_id}, 'serah', TRUE, 24500, '3/4', {super_admin.id})"
    )
    .insert()
    .await?;

    let duplicate = db::query!(
        "INSERT INTO vehicle_handovers (booking_id, handover_type, payment_verified, odometer_km, fuel_level, handled_by)
         VALUES ({booking_id}, 'serah', TRUE, 24510, 'Full', {super_admin.id})"
    )
    .insert()
    .await;
    assert!(duplicate.is_err(), "duplicate (booking_id, handover_type) must fail");

    let invalid_terima = db::query!(
        "INSERT INTO vehicle_handovers (booking_id, handover_type, odometer_km, handled_by)
         VALUES ({booking_id}, 'terima', 24600, {super_admin.id})"
    )
    .insert()
    .await;
    assert!(invalid_terima.is_err(), "terima handover must reject odometer_km");

    Ok(())
}

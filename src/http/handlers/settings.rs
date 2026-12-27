use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::{Timestamp, civil::Date};
use laravel::validation::Sometimes;
use serde::Serialize;

use crate::actions::dashboard::format_wib_datetime;
use crate::models::{AccessPolicy, User, UserRole};

#[laravel::input]
#[validate(authorize(AccessPolicy::access_settings))]
pub struct UpdateSettingsInput {
    #[validate(min_value(0), max_value(24))]
    pub min_buffer_hours: Sometimes<i32>,
    #[validate(max_length(2000))]
    pub whatsapp_payment_info: Sometimes<Option<String>>,
}

#[derive(db::FromRow)]
struct HolidayRow {
    id: Uuid,
    holiday_date: Date,
    name: String,
}

#[derive(Serialize)]
struct HolidayItem {
    id: Uuid,
    holiday_date: String,
    formatted_date: String,
    name: String,
}

#[derive(Serialize, db::FromRow)]
struct BranchItem {
    id: Uuid,
    name: String,
    is_active: bool,
    vehicles_count: i64,
}

#[derive(Serialize, db::FromRow)]
struct SalesRepItem {
    id: Uuid,
    name: String,
    is_active: bool,
}

#[derive(db::FromRow)]
struct StaffUserRow {
    id: Uuid,
    name: String,
    email: String,
    role: String,
    is_active: bool,
    created_at: Timestamp,
}

#[derive(Serialize)]
struct StaffUserItem {
    id: Uuid,
    name: String,
    email: String,
    role: UserRole,
    is_active: bool,
    created_at_wib: String,
}

#[derive(db::FromRow)]
struct AuditLogRow {
    id: Uuid,
    accessed_by_name: String,
    customer_name: String,
    doc_type: String,
    accessed_at: Timestamp,
}

#[derive(Serialize)]
struct AuditLogItem {
    id: Uuid,
    accessed_at_wib: String,
    accessed_by_name: String,
    customer_name: String,
    doc_type: String,
    doc_type_label: &'static str,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AccessPolicy::access_settings, ()).await?;

    let min_buffer_hours = db::query!("SELECT value FROM app_settings WHERE key = 'min_buffer_hours'")
        .scalar::<String>()
        .await?
        .and_then(|value| value.trim().parse::<i32>().ok())
        .unwrap_or(0)
        .max(0);

    let whatsapp_payment_info = db::query!("SELECT value FROM app_settings WHERE key = 'whatsapp_payment_info'")
        .scalar::<String>()
        .await?
        .unwrap_or_default();

    let holiday_rows = db::query!(
        "SELECT id, holiday_date, name
         FROM holidays
         ORDER BY holiday_date ASC"
    )
    .select_as::<HolidayRow>()
    .await?;

    let holidays: Vec<HolidayItem> = holiday_rows
        .into_iter()
        .map(|row| HolidayItem {
            id: row.id,
            holiday_date: row.holiday_date.to_string(),
            formatted_date: format!(
                "{:02}/{:02}/{}",
                row.holiday_date.day(),
                row.holiday_date.month(),
                row.holiday_date.year()
            ),
            name: row.name,
        })
        .collect();

    let branches = db::query!(
        "SELECT b.id,
                b.name,
                b.is_active,
                COUNT(v.id) AS vehicles_count
         FROM branches b
         LEFT JOIN vehicles v
           ON v.branch_id = b.id
          AND v.deleted_at IS NULL
         GROUP BY b.id
         ORDER BY b.name ASC"
    )
    .select_as::<BranchItem>()
    .await?;

    let sales_reps = db::query!(
        "SELECT id, name, is_active
         FROM sales_reps
         ORDER BY name ASC"
    )
    .select_as::<SalesRepItem>()
    .await?;

    let staff_rows = db::query!(
        "SELECT id, name, email, role::text AS role, is_active, created_at
         FROM users
         ORDER BY CASE WHEN role = 'super_admin' THEN 0 ELSE 1 END, name ASC"
    )
    .select_as::<StaffUserRow>()
    .await?;

    let staff_users = staff_rows
        .into_iter()
        .map(|row| {
            let role = if row.role == "super_admin" {
                UserRole::SuperAdmin
            } else {
                UserRole::Admin
            };
            let created_at_wib = format_wib_datetime(row.created_at)?;
            Ok(StaffUserItem {
                id: row.id,
                name: row.name,
                email: row.email,
                role,
                is_active: row.is_active,
                created_at_wib,
            })
        })
        .collect::<laravel::Result<Vec<_>>>()?;

    let audit_rows = db::query!(
        "SELECT l.id,
                u.name AS accessed_by_name,
                c.name AS customer_name,
                l.doc_type::text AS doc_type,
                l.accessed_at
         FROM identity_access_logs l
         JOIN users u ON u.id = l.accessed_by
         JOIN customers c ON c.id = l.customer_id
         ORDER BY l.accessed_at DESC
         LIMIT 100"
    )
    .select_as::<AuditLogRow>()
    .await?;

    let identity_access_logs = audit_rows
        .into_iter()
        .map(|row| {
            let doc_type_label = match row.doc_type.as_str() {
                "ktp" => "KTP",
                "sim_a" => "SIM A",
                "work_id" => "ID Kerja",
                _ => "Dokumen",
            };
            let accessed_at_wib = format_wib_datetime(row.accessed_at)?;
            Ok(AuditLogItem {
                id: row.id,
                accessed_at_wib,
                accessed_by_name: row.accessed_by_name,
                customer_name: row.customer_name,
                doc_type: row.doc_type,
                doc_type_label,
            })
        })
        .collect::<laravel::Result<Vec<_>>>()?;

    Ok(inertia::render(
        "Settings/Index",
        props! {
            min_buffer_hours,
            whatsapp_payment_info,
            holidays,
            branches,
            sales_reps,
            staff_users,
            identity_access_logs,
        },
    ))
}

pub async fn update(user: Authenticated<User>, Valid(form): Valid<UpdateSettingsInput>) -> laravel::Result<Redirect> {
    user.authorize(AccessPolicy::access_settings, ()).await?;

    if let Some(hours) = form.min_buffer_hours.present() {
        let value = hours.to_string();
        db::query!(
            "INSERT INTO app_settings (key, value, updated_by, updated_at)
             VALUES ('min_buffer_hours', {value}, {user.id}, NOW())
             ON CONFLICT (key) DO UPDATE
             SET value = EXCLUDED.value,
                 updated_by = EXCLUDED.updated_by,
                 updated_at = NOW()"
        )
        .insert()
        .await?;
    }

    if let Some(payment_info) = form.whatsapp_payment_info.present() {
        let value = payment_info.clone().unwrap_or_default();
        db::query!(
            "INSERT INTO app_settings (key, value, updated_by, updated_at)
             VALUES ('whatsapp_payment_info', {value}, {user.id}, NOW())
             ON CONFLICT (key) DO UPDATE
             SET value = EXCLUDED.value,
                 updated_by = EXCLUDED.updated_by,
                 updated_at = NOW()"
        )
        .insert()
        .await?;
    }

    Ok(Redirect::to("/settings").with("status", "Pengaturan berhasil disimpan."))
}

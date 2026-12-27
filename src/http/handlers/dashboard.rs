use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use serde::Serialize;

use crate::actions::dashboard::today_wib_window;
use crate::models::{AccessPolicy, User};

#[derive(Serialize, db::FromRow)]
struct BranchSummaryRow {
    branch_id: Uuid,
    branch_name: String,
    total_vehicles: i64,
    ready_count: i64,
    regular_count: i64,
    rtr_count: i64,
    maintenance_count: i64,
}

#[derive(db::FromRow)]
struct FleetTodayRow {
    id: Uuid,
    plate_number: String,
    brand_model: String,
    transmission: String,
    color_name: String,
    color_hex: String,
    has_mitag: bool,
    barcode_storage_path: Option<String>,
    branch_name: String,
    today_status: String,
}

#[derive(Serialize)]
struct FleetTodayItem {
    id: Uuid,
    plate_number: String,
    brand_model: String,
    transmission: String,
    color_name: String,
    color_hex: String,
    has_mitag: bool,
    has_barcode: bool,
    branch_name: String,
    today_status: String,
    today_status_label: &'static str,
}

#[laravel::auth::page(home)]
pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AccessPolicy::view_operations, ()).await?;

    let (day_start, day_end, today_short) = today_wib_window()?;

    let branch_summaries = db::query!(
        "WITH vehicle_status AS (
            SELECT v.id,
                   v.branch_id,
                   COALESCE(
                       (
                           SELECT b.entry_type::text
                           FROM bookings b
                           WHERE b.vehicle_id = v.id
                             AND b.status IN ('booked', 'ongoing')
                             AND b.start_at < {day_end}
                             AND b.end_at > {day_start}
                           ORDER BY CASE b.entry_type
                               WHEN 'maintenance' THEN 0
                               WHEN 'regular' THEN 1
                               ELSE 2
                           END
                           LIMIT 1
                       ),
                       'ready'
                   ) AS today_status
            FROM vehicles v
            WHERE v.deleted_at IS NULL
        )
        SELECT br.id AS branch_id,
               br.name AS branch_name,
               COUNT(vs.id) AS total_vehicles,
               COUNT(vs.id) FILTER (WHERE vs.today_status = 'ready') AS ready_count,
               COUNT(vs.id) FILTER (WHERE vs.today_status = 'regular') AS regular_count,
               COUNT(vs.id) FILTER (WHERE vs.today_status = 'rtr') AS rtr_count,
               COUNT(vs.id) FILTER (WHERE vs.today_status = 'maintenance') AS maintenance_count
        FROM branches br
        LEFT JOIN vehicle_status vs ON vs.branch_id = br.id
        WHERE br.is_active = TRUE
        GROUP BY br.id, br.name
        ORDER BY br.name ASC"
    )
    .select_as::<BranchSummaryRow>()
    .await?;

    let fleet_rows = db::query!(
        "SELECT v.id,
                v.plate_number,
                v.brand_model,
                v.transmission,
                v.color_name,
                v.color_hex,
                v.has_mitag,
                v.barcode_storage_path,
                br.name AS branch_name,
                COALESCE(
                    (
                        SELECT b.entry_type::text
                        FROM bookings b
                        WHERE b.vehicle_id = v.id
                          AND b.status IN ('booked', 'ongoing')
                          AND b.start_at < {day_end}
                          AND b.end_at > {day_start}
                        ORDER BY CASE b.entry_type
                            WHEN 'maintenance' THEN 0
                            WHEN 'regular' THEN 1
                            ELSE 2
                        END
                        LIMIT 1
                    ),
                    'ready'
                ) AS today_status
         FROM vehicles v
         JOIN branches br ON br.id = v.branch_id
         WHERE v.deleted_at IS NULL
         ORDER BY br.name ASC, v.plate_number ASC
         LIMIT 50"
    )
    .select_as::<FleetTodayRow>()
    .await?;

    let fleet_today: Vec<FleetTodayItem> = fleet_rows
        .into_iter()
        .map(|row| {
            let today_status_label = match row.today_status.as_str() {
                "maintenance" => "Servis",
                "regular" => "Sewa Reguler",
                "rtr" => "RTR",
                _ => "Ready",
            };
            FleetTodayItem {
                id: row.id,
                plate_number: row.plate_number,
                brand_model: row.brand_model,
                transmission: row.transmission,
                color_name: row.color_name,
                color_hex: row.color_hex,
                has_mitag: row.has_mitag,
                has_barcode: row.barcode_storage_path.is_some(),
                branch_name: row.branch_name,
                today_status: row.today_status,
                today_status_label,
            }
        })
        .collect();

    Ok(inertia::render(
        "Dashboard/Index",
        props! {
            branch_summaries,
            fleet_today,
            today_short,
        },
    ))
}

use laravel::auth::Authenticated;
use laravel::db;
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::actions::dashboard::format_wib_datetime;
use crate::models::{AccessPolicy, User};

#[derive(db::FromRow)]
struct BookingSummaryRow {
    id: Uuid,
    entry_type: String,
    start_at: Timestamp,
    end_at: Timestamp,
    usage_area: Option<String>,
    pickup_location: Option<String>,
    return_location: Option<String>,
    brand_model: String,
    plate_number: String,
    branch_name: String,
    customer_name: Option<String>,
    customer_phone: Option<String>,
    sales_rep_name: Option<String>,
}

#[derive(Serialize)]
pub struct WhatsAppSummaryPayload {
    pub booking_id: Uuid,
    pub text: String,
    pub payment_info: Option<String>,
}

pub async fn show(
    user: Authenticated<User>,
    Params(booking_id): Params<Uuid>,
) -> laravel::Result<Json<WhatsAppSummaryPayload>> {
    user.authorize(AccessPolicy::view_operations, ()).await?;

    let row = db::query!(
        "SELECT b.id,
                b.entry_type::text AS entry_type,
                b.start_at,
                b.end_at,
                b.usage_area,
                b.pickup_location,
                b.return_location,
                v.brand_model,
                v.plate_number,
                br.name AS branch_name,
                c.name AS customer_name,
                c.phone AS customer_phone,
                s.name AS sales_rep_name
         FROM bookings b
         JOIN vehicles v ON v.id = b.vehicle_id
         JOIN branches br ON br.id = v.branch_id
         LEFT JOIN customers c ON c.id = b.customer_id
         LEFT JOIN sales_reps s ON s.id = b.sales_rep_id
         WHERE b.id = {booking_id} AND v.deleted_at IS NULL"
    )
    .select_one_as::<BookingSummaryRow>()
    .await?
    .or_abort(404)?;

    let payment_info = db::query!("SELECT value FROM app_settings WHERE key = 'whatsapp_payment_info'")
        .scalar::<String>()
        .await?
        .filter(|value| !value.trim().is_empty());

    let entry_label = match row.entry_type.as_str() {
        "regular" => "Sewa Reguler",
        "rtr" => "Rent To Rent (RTR)",
        "maintenance" => "Catatan Servis",
        other => other,
    };

    let start_wib = format_wib_datetime(row.start_at)?;
    let end_wib = format_wib_datetime(row.end_at)?;

    let mut lines = vec![
        "Ringkasan Jadwal RAV Car Rental".to_owned(),
        format!("Jenis: {entry_label}"),
        format!(
            "Unit: {} ({}) - Cabang {}",
            row.brand_model, row.plate_number, row.branch_name
        ),
    ];

    if let Some(customer_name) = row.customer_name {
        let phone = row.customer_phone.as_deref().unwrap_or("-");
        lines.push(format!("Penyewa: {customer_name} ({phone})"));
    }

    lines.push(format!("Mulai: {start_wib}"));
    lines.push(format!("Selesai: {end_wib}"));

    if let Some(area) = row.usage_area.filter(|v| !v.trim().is_empty()) {
        lines.push(format!("Area pemakaian: {area}"));
    }
    if let Some(pickup) = row.pickup_location.filter(|v| !v.trim().is_empty()) {
        lines.push(format!("Lokasi ambil: {pickup}"));
    }
    if let Some(ret) = row.return_location.filter(|v| !v.trim().is_empty()) {
        lines.push(format!("Lokasi kembali: {ret}"));
    }
    if let Some(sales) = row.sales_rep_name.filter(|v| !v.trim().is_empty()) {
        lines.push(format!("Sales: {sales}"));
    }
    if let Some(info) = &payment_info {
        lines.push(String::new());
        lines.push("Info Pembayaran:".to_owned());
        lines.push(info.trim().to_owned());
    }

    Ok(Json(WhatsAppSummaryPayload {
        booking_id: row.id,
        text: lines.join("\n"),
        payment_info,
    }))
}

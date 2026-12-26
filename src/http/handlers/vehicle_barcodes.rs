use laravel::auth::Authenticated;
use laravel::db;
use laravel::prelude::*;
use laravel::str::Uuid;
use serde::Serialize;

use crate::models::{AccessPolicy, User};

#[derive(Serialize, db::FromRow)]
struct VehicleBarcodeRow {
    id: Uuid,
    plate_number: String,
    barcode_storage_path: Option<String>,
}

#[derive(Serialize)]
pub struct BarcodePayload {
    pub vehicle_id: Uuid,
    pub plate_number: String,
    pub barcode_storage_path: Option<String>,
    pub signed_url: Option<String>,
}

pub async fn show(
    user: Authenticated<User>,
    Params(vehicle_id): Params<Uuid>,
) -> laravel::Result<Json<BarcodePayload>> {
    user.authorize(AccessPolicy::view_operations, ()).await?;

    let vehicle = db::query!(
        "SELECT id, plate_number, barcode_storage_path
         FROM vehicles
         WHERE id = {vehicle_id} AND deleted_at IS NULL"
    )
    .select_one_as::<VehicleBarcodeRow>()
    .await?
    .or_abort(404)?;

    Ok(Json(BarcodePayload {
        vehicle_id: vehicle.id,
        plate_number: vehicle.plate_number,
        barcode_storage_path: vehicle.barcode_storage_path,
        signed_url: None,
    }))
}

pub async fn store(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::manage_operations, ()).await?;

    Err(laravel::abort(501))
}

pub async fn destroy(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::manage_operations, ()).await?;

    Err(laravel::abort(501))
}

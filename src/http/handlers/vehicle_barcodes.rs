use laravel::auth::Authenticated;
use laravel::db;
use laravel::http::UploadedFile;
use laravel::model::update;
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::validation::invalid;
use serde::Serialize;

use crate::http::handlers::vehicles::prepare_barcode_upload;
use crate::models::{AccessPolicy, User, Vehicle};
use crate::services::supabase_storage;

const BARCODE_SIGNED_URL_TTL_SECS: u64 = 300;

#[derive(db::FromRow)]
struct VehicleBarcodeRow {
    id: Uuid,
    plate_number: String,
    brand_model: String,
    has_mitag: bool,
    barcode_storage_path: Option<String>,
}

#[derive(Serialize)]
pub struct BarcodePayload {
    pub vehicle_id: Uuid,
    pub plate_number: String,
    pub brand_model: String,
    pub has_mitag: bool,
    pub barcode_storage_path: Option<String>,
    pub signed_url: Option<String>,
    pub download_url: Option<String>,
    pub storage_configured: bool,
}

#[laravel::input]
#[validate(authorize(AccessPolicy::manage_operations))]
pub struct UploadBarcodeInput {
    #[validate(required, image, max_kilobytes(2048))]
    pub barcode: UploadedFile,
}

pub async fn show(
    user: Authenticated<User>,
    Params(vehicle_id): Params<Uuid>,
) -> laravel::Result<Json<BarcodePayload>> {
    user.authorize(AccessPolicy::view_operations, ()).await?;

    let vehicle = db::query!(
        "SELECT id, plate_number, brand_model, has_mitag, barcode_storage_path
         FROM vehicles
         WHERE id = {vehicle_id} AND deleted_at IS NULL"
    )
    .select_one_as::<VehicleBarcodeRow>()
    .await?
    .or_abort(404)?;

    let storage_configured = supabase_storage::is_configured();
    let (signed_url, download_url) = match vehicle.barcode_storage_path.as_deref() {
        Some(path) => {
            let bucket = supabase_storage::vehicle_barcodes_bucket();
            let signed = supabase_storage::create_signed_url(&bucket, path, BARCODE_SIGNED_URL_TTL_SECS).await?;
            let download = signed.as_deref().map(|url| {
                let ext = path.rsplit('.').next().unwrap_or("png");
                let slug = vehicle.plate_number.to_lowercase().replace([' ', '/'], "-");
                supabase_storage::download_url(url, &format!("barcode-{slug}.{ext}"))
            });
            (signed, download)
        }
        None => (None, None),
    };

    Ok(Json(BarcodePayload {
        vehicle_id: vehicle.id,
        plate_number: vehicle.plate_number,
        brand_model: vehicle.brand_model,
        has_mitag: vehicle.has_mitag,
        barcode_storage_path: vehicle.barcode_storage_path,
        signed_url,
        download_url,
        storage_configured,
    }))
}

pub async fn store(
    Params(vehicle_id): Params<Uuid>,
    Valid(form): Valid<UploadBarcodeInput>,
) -> laravel::Result<Redirect> {
    let mut vehicle = Vehicle::query()
        .filter(Vehicle::id.eq(vehicle_id) & Vehicle::deleted_at.is_null())
        .first_or_fail()
        .await?;

    let (path, bytes, content_type) = prepare_barcode_upload(vehicle.id, &form.barcode).await?;
    let bucket = supabase_storage::vehicle_barcodes_bucket();

    if let Err(error) = supabase_storage::upload(&bucket, &path, bytes, &content_type).await {
        invalid!(barcode => error.to_string());
    }

    if let Some(old_path) = vehicle.barcode_storage_path.as_deref()
        && old_path != path
    {
        let _ = supabase_storage::delete(&bucket, old_path).await;
    }

    update!(vehicle {
        barcode_storage_path: Some(path),
    })
    .await?;

    Ok(Redirect::to("/vehicles").with("status", "Barcode Pertalite berhasil diunggah."))
}

pub async fn destroy(user: Authenticated<User>, Params(vehicle_id): Params<Uuid>) -> laravel::Result<Redirect> {
    user.authorize(AccessPolicy::manage_operations, ()).await?;

    let mut vehicle = Vehicle::query()
        .filter(Vehicle::id.eq(vehicle_id) & Vehicle::deleted_at.is_null())
        .first_or_fail()
        .await?;

    if let Some(old_path) = vehicle.barcode_storage_path.as_deref() {
        let bucket = supabase_storage::vehicle_barcodes_bucket();
        let _ = supabase_storage::delete(&bucket, old_path).await;
    }

    update!(vehicle {
        barcode_storage_path: None::<String>,
    })
    .await?;

    Ok(Redirect::to("/vehicles").with("status", "Barcode Pertalite dihapus."))
}

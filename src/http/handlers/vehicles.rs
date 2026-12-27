use laravel::auth::Authenticated;
use laravel::db;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::validation::invalid;
use serde::Serialize;

use crate::actions::dashboard::today_wib_window;
use crate::models::{AccessPolicy, Branch, User, Vehicle};
use crate::services::supabase_storage;

#[laravel::query]
pub struct VehicleFilters {
    pub search: Option<String>,
    pub branch_id: Option<Uuid>,
}

#[laravel::input]
#[validate(authorize(AccessPolicy::manage_operations))]
pub struct StoreVehicleInput {
    #[validate(required, exists(Branch::id, filter = Branch::is_active.eq(true)))]
    pub branch_id: Uuid,
    #[transform(uppercase)]
    #[validate(required, max_length(50), unique(Vehicle::plate_number))]
    pub plate_number: String,
    #[validate(required, max_length(255))]
    pub brand_model: String,
    #[validate(required, max_length(50))]
    pub transmission: String,
    #[validate(required, max_length(100))]
    pub color_name: String,
    #[validate(required, hex_color)]
    pub color_hex: String,
    #[serde(default)]
    pub has_mitag: bool,
    #[validate(max_length(1000))]
    pub notes: Option<String>,
    #[validate(image, max_kilobytes(2048))]
    pub barcode: Option<UploadedFile>,
}

#[laravel::input]
#[validate(authorize(AccessPolicy::manage_operations))]
pub struct UpdateVehicleInput {
    #[validate(required, exists(Branch::id))]
    pub branch_id: Uuid,
    #[transform(uppercase)]
    #[validate(required, max_length(50), unique(Vehicle::plate_number, ignore = route("vehicle")))]
    pub plate_number: String,
    #[validate(required, max_length(255))]
    pub brand_model: String,
    #[validate(required, max_length(50))]
    pub transmission: String,
    #[validate(required, max_length(100))]
    pub color_name: String,
    #[validate(required, hex_color)]
    pub color_hex: String,
    #[serde(default)]
    pub has_mitag: bool,
    #[validate(max_length(1000))]
    pub notes: Option<String>,
    #[validate(image, max_kilobytes(2048))]
    pub barcode: Option<UploadedFile>,
    #[serde(default)]
    pub remove_barcode: bool,
}

#[derive(Serialize, db::FromRow)]
struct BranchOption {
    id: Uuid,
    name: String,
    is_active: bool,
    vehicles_count: i64,
}

#[derive(db::FromRow)]
struct VehicleRow {
    id: Uuid,
    branch_id: Uuid,
    branch_name: String,
    branch_is_active: bool,
    plate_number: String,
    brand_model: String,
    transmission: String,
    color_name: String,
    color_hex: String,
    has_mitag: bool,
    barcode_storage_path: Option<String>,
    notes: Option<String>,
    today_status: String,
}

#[derive(Serialize)]
struct VehicleItem {
    id: Uuid,
    branch_id: Uuid,
    branch_name: String,
    plate_number: String,
    brand_model: String,
    transmission: String,
    color_name: String,
    color_hex: String,
    has_mitag: bool,
    has_barcode: bool,
    notes: Option<String>,
    today_status: String,
    today_status_label: &'static str,
}

#[derive(Serialize)]
struct BranchVehicleGroup {
    branch_id: Uuid,
    branch_name: String,
    is_active: bool,
    vehicles: Vec<VehicleItem>,
}

pub async fn index(user: Authenticated<User>, Query(filters): Query<VehicleFilters>) -> laravel::Result<Page> {
    user.authorize(AccessPolicy::view_operations, ()).await?;

    let (day_start, day_end, today_short) = today_wib_window()?;

    let all_branches = db::query!(
        "SELECT br.id,
                br.name,
                br.is_active,
                COUNT(v.id) AS vehicles_count
         FROM branches br
         LEFT JOIN vehicles v
           ON v.branch_id = br.id
          AND v.deleted_at IS NULL
         GROUP BY br.id, br.name, br.is_active
         ORDER BY br.name ASC"
    )
    .select_as::<BranchOption>()
    .await?;

    let total_all_vehicles: i64 = all_branches.iter().map(|b| b.vehicles_count).sum();

    let branches: Vec<&BranchOption> = all_branches.iter().filter(|b| b.is_active).collect();

    let search_pattern = filters
        .search
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(|s| format!("%{s}%"));

    let rows = db::query!(
        "SELECT v.id,
                v.branch_id,
                br.name AS branch_name,
                br.is_active AS branch_is_active,
                v.plate_number,
                v.brand_model,
                v.transmission,
                v.color_name,
                v.color_hex,
                v.has_mitag,
                v.barcode_storage_path,
                v.notes,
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
           AND ({filters.branch_id}::uuid IS NULL OR v.branch_id = {filters.branch_id}::uuid)
           AND (
                {search_pattern}::text IS NULL
                OR v.plate_number ILIKE {search_pattern}::text
                OR v.brand_model ILIKE {search_pattern}::text
                OR v.transmission ILIKE {search_pattern}::text
           )
         ORDER BY br.name ASC, v.plate_number ASC"
    )
    .select_as::<VehicleRow>()
    .await?;

    let mut groups: Vec<BranchVehicleGroup> = Vec::new();
    for row in rows {
        let status_label = match row.today_status.as_str() {
            "maintenance" => "Servis",
            "regular" => "Disewa",
            "rtr" => "RTR",
            _ => "Ready",
        };
        let item = VehicleItem {
            id: row.id,
            branch_id: row.branch_id,
            branch_name: row.branch_name.clone(),
            plate_number: row.plate_number,
            brand_model: row.brand_model,
            transmission: row.transmission,
            color_name: row.color_name,
            color_hex: row.color_hex,
            has_mitag: row.has_mitag,
            has_barcode: row.barcode_storage_path.is_some(),
            notes: row.notes,
            today_status: row.today_status,
            today_status_label: status_label,
        };

        if let Some(group) = groups.iter_mut().find(|g| g.branch_id == row.branch_id) {
            group.vehicles.push(item);
        } else {
            groups.push(BranchVehicleGroup {
                branch_id: row.branch_id,
                branch_name: row.branch_name,
                is_active: row.branch_is_active,
                vehicles: vec![item],
            });
        }
    }

    let total_matching: usize = groups.iter().map(|g| g.vehicles.len()).sum();
    let storage_configured = supabase_storage::is_configured();

    Ok(inertia::render(
        "Vehicles/Index",
        props! {
            groups,
            branches,
            all_branches,
            filters => serde_json::json!({
                "search": filters.search.unwrap_or_default(),
                "branch_id": filters.branch_id,
            }),
            total_matching,
            total_all_vehicles,
            today_short,
            storage_configured,
        },
    ))
}

pub async fn store(Valid(form): Valid<StoreVehicleInput>) -> laravel::Result<Redirect> {
    let mut vehicle = create!(Vehicle {
        branch_id: form.branch_id,
        plate_number: &form.plate_number,
        brand_model: &form.brand_model,
        transmission: &form.transmission,
        color_name: &form.color_name,
        color_hex: &form.color_hex,
        has_mitag: form.has_mitag,
        notes: form.notes.clone(),
    })
    .await?;

    if let Some(barcode) = form.barcode {
        let (path, bytes, content_type) = prepare_barcode_upload(vehicle.id, &barcode).await?;
        let bucket = supabase_storage::vehicle_barcodes_bucket();

        if let Err(error) = supabase_storage::upload(&bucket, &path, bytes, &content_type).await {
            let _ = vehicle.delete().await;
            invalid!(barcode => error.to_string());
        }

        update!(vehicle {
            barcode_storage_path: Some(path),
        })
        .await?;
    }

    Ok(Redirect::to("/vehicles").with("status", "Armada berhasil ditambahkan."))
}

pub async fn update(mut vehicle: Vehicle, Valid(form): Valid<UpdateVehicleInput>) -> laravel::Result<Redirect> {
    laravel::abort_if(vehicle.deleted_at.is_some(), 404)?;

    let bucket = supabase_storage::vehicle_barcodes_bucket();
    let mut next_barcode_path = vehicle.barcode_storage_path.clone();

    if let Some(barcode) = form.barcode {
        let (path, bytes, content_type) = prepare_barcode_upload(vehicle.id, &barcode).await?;
        if let Err(error) = supabase_storage::upload(&bucket, &path, bytes, &content_type).await {
            invalid!(barcode => error.to_string());
        }
        if let Some(old_path) = vehicle.barcode_storage_path.as_deref()
            && old_path != path
        {
            let _ = supabase_storage::delete(&bucket, old_path).await;
        }
        next_barcode_path = Some(path);
    } else if form.remove_barcode
        && let Some(old_path) = vehicle.barcode_storage_path.as_deref()
    {
        let _ = supabase_storage::delete(&bucket, old_path).await;
        next_barcode_path = None;
    }

    update!(vehicle {
        branch_id: form.branch_id,
        plate_number: &form.plate_number,
        brand_model: &form.brand_model,
        transmission: &form.transmission,
        color_name: &form.color_name,
        color_hex: &form.color_hex,
        has_mitag: form.has_mitag,
        notes: form.notes.clone(),
        barcode_storage_path: next_barcode_path,
    })
    .await?;

    Ok(Redirect::to("/vehicles").with("status", "Data armada diperbarui."))
}

pub async fn destroy(user: Authenticated<User>, mut vehicle: Vehicle) -> laravel::Result<Redirect> {
    user.authorize(AccessPolicy::manage_operations, ()).await?;
    laravel::abort_if(vehicle.deleted_at.is_some(), 404)?;

    update!(vehicle {
        deleted_at: Some(laravel::now().timestamp()),
    })
    .await?;

    Ok(Redirect::to("/vehicles").with("status", "Armada dihapus."))
}

pub async fn prepare_barcode_upload(
    vehicle_id: Uuid,
    file: &UploadedFile,
) -> laravel::Result<(String, Vec<u8>, String)> {
    let ext = match file.extension() {
        Some("png") => "png",
        Some("jpg" | "jpeg") => "jpg",
        Some("webp") => "webp",
        _ => invalid!(barcode => "Format barcode harus PNG, JPG, atau WebP."),
    };
    let content_type = match ext {
        "png" => "image/png",
        "webp" => "image/webp",
        _ => "image/jpeg",
    };
    let bytes = file.bytes().await?.to_vec();
    let path = format!("vehicles/{vehicle_id}/barcode.{ext}");

    Ok((path, bytes, content_type.to_owned()))
}

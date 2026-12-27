use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::models::Branch;

#[model]
pub struct Vehicle {
    pub id: Uuid,
    pub branch_id: Uuid,
    pub plate_number: String,
    pub brand_model: String,
    pub transmission: String,
    pub color_name: String,
    pub color_hex: String,
    #[default]
    pub has_mitag: bool,
    pub barcode_storage_path: Option<String>,
    pub notes: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
    pub deleted_at: Option<Timestamp>,

    #[belongs_to]
    pub branch: BelongsTo<Branch>,
}

#[factory(Vehicle)]
pub struct VehicleFactory;

impl VehicleFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Vehicle> {
        let num = fake.unique().number(1000..=9999);
        create!(Vehicle {
            branch: Branch::factory(),
            plate_number: format!("B {num} RAV"),
            brand_model: "Toyota Avanza".to_owned(),
            transmission: "CVT".to_owned(),
            color_name: "Hitam".to_owned(),
            color_hex: "#171717".to_owned(),
            has_mitag: false,
        })
    }

    pub fn with_mitag(self) -> Self {
        self.state(|vehicle, _| vehicle.has_mitag(true))
    }

    pub fn with_barcode(self, path: impl Into<String>) -> Self {
        let path = path.into();
        self.state(move |vehicle, _| vehicle.barcode_storage_path(Some(path.clone())))
    }

    pub fn deleted(self) -> Self {
        self.state(|vehicle, _| vehicle.deleted_at(Some(laravel::now().timestamp())))
    }
}

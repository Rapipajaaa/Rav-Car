use laravel::model::model;
use laravel::str::Uuid;
use laravel::time::Timestamp;

#[model(table = "app_settings")]
pub struct AppSetting {
    #[key]
    pub key: String,
    pub value: String,
    pub updated_by: Option<Uuid>,
    pub updated_at: Timestamp,
}

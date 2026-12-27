use laravel::auth::Authenticated;
use laravel::model::create;
use laravel::prelude::*;
use laravel::time::civil::Date;

use crate::models::{AccessPolicy, Holiday, User};

#[laravel::input(fills = Holiday)]
#[validate(authorize(AccessPolicy::access_settings))]
pub struct StoreHolidayInput {
    #[validate(required, unique(Holiday::holiday_date))]
    pub holiday_date: Date,
    #[validate(required, max_length(255))]
    pub name: String,
}

pub async fn store(Valid(form): Valid<StoreHolidayInput>) -> laravel::Result<Redirect> {
    create!(Holiday { ..form }).await?;

    Ok(Redirect::to("/settings").with("status", "Hari libur nasional ditambahkan."))
}

pub async fn destroy(user: Authenticated<User>, holiday: Holiday) -> laravel::Result<Redirect> {
    user.authorize(AccessPolicy::access_settings, ()).await?;

    holiday.delete().await?;

    Ok(Redirect::to("/settings").with("status", "Hari libur nasional dihapus."))
}

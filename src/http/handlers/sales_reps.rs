use laravel::auth::Authenticated;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Sometimes;

use crate::models::{AccessPolicy, SalesRep, User};

#[laravel::input(fills = SalesRep)]
#[validate(authorize(AccessPolicy::access_settings))]
pub struct StoreSalesRepInput {
    #[validate(required, max_length(255))]
    pub name: String,
}

#[laravel::input(fills = SalesRep)]
#[validate(authorize(AccessPolicy::access_settings))]
pub struct UpdateSalesRepInput {
    #[validate(required, max_length(255))]
    pub name: Sometimes<String>,
    pub is_active: Sometimes<bool>,
}

pub async fn store(Valid(form): Valid<StoreSalesRepInput>) -> laravel::Result<Redirect> {
    create!(SalesRep {
        is_active: true,
        ..form
    })
    .await?;

    Ok(Redirect::to("/settings").with("status", "Sales berhasil ditambahkan."))
}

pub async fn update(mut sales_rep: SalesRep, Valid(form): Valid<UpdateSalesRepInput>) -> laravel::Result<Redirect> {
    update!(sales_rep { ..form }).await?;

    Ok(Redirect::to("/settings").with("status", "Data sales diperbarui."))
}

pub async fn destroy(user: Authenticated<User>, sales_rep: SalesRep) -> laravel::Result<Redirect> {
    user.authorize(AccessPolicy::access_settings, ()).await?;

    sales_rep.delete().await?;

    Ok(Redirect::to("/settings").with("status", "Sales dihapus."))
}

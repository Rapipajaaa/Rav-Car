use laravel::auth::Authenticated;
use laravel::db;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Sometimes;

use crate::models::{AccessPolicy, Branch, User};

#[laravel::input(fills = Branch)]
#[validate(authorize(AccessPolicy::access_settings))]
pub struct StoreBranchInput {
    #[validate(required, max_length(255), unique(Branch::name))]
    pub name: String,
}

#[laravel::input(fills = Branch)]
#[validate(authorize(AccessPolicy::access_settings))]
pub struct UpdateBranchInput {
    #[validate(required, max_length(255), unique(Branch::name, ignore = route("branch")))]
    pub name: Sometimes<String>,
    pub is_active: Sometimes<bool>,
}

pub async fn store(Valid(form): Valid<StoreBranchInput>) -> laravel::Result<Redirect> {
    create!(Branch {
        is_active: true,
        ..form
    })
    .await?;

    Ok(Redirect::to("/settings").with("status", "Cabang berhasil ditambahkan."))
}

pub async fn update(mut branch: Branch, Valid(form): Valid<UpdateBranchInput>) -> laravel::Result<Redirect> {
    update!(branch { ..form }).await?;

    Ok(Redirect::to("/settings").with("status", "Cabang diperbarui."))
}

pub async fn destroy(user: Authenticated<User>, branch: Branch) -> laravel::Result<Redirect> {
    user.authorize(AccessPolicy::access_settings, ()).await?;

    let has_vehicles = db::query!("SELECT EXISTS (SELECT 1 FROM vehicles WHERE branch_id = {branch.id})")
        .scalar::<bool>()
        .await?
        .unwrap_or(false);

    if has_vehicles {
        return Ok(Redirect::to("/settings").with(
            "status",
            "Cabang tidak dapat dihapus karena masih memiliki data armada. Nonaktifkan cabang jika tidak digunakan.",
        ));
    }

    branch.delete().await?;

    Ok(Redirect::to("/settings").with("status", "Cabang dihapus."))
}

use laravel::auth::Authenticated;
use laravel::hash::Password;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::{Sometimes, invalid};

use crate::models::{AccessPolicy, User, UserRole};

#[laravel::input]
#[validate(authorize(AccessPolicy::access_settings))]
pub struct StoreStaffUserInput {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    pub email: String,
    #[validate(required, password)]
    pub password: Password,
    #[validate(one_of([UserRole::Admin, UserRole::SuperAdmin]))]
    pub role: UserRole,
}

#[laravel::input]
#[validate(authorize(AccessPolicy::access_settings))]
pub struct UpdateStaffUserInput {
    #[validate(required, max_length(255))]
    pub name: Sometimes<String>,
    #[validate(one_of([UserRole::Admin, UserRole::SuperAdmin]))]
    pub role: Sometimes<UserRole>,
    pub is_active: Sometimes<bool>,
}

pub async fn store(Valid(form): Valid<StoreStaffUserInput>) -> laravel::Result<Redirect> {
    create!(User {
        name: &form.name,
        email: &form.email,
        password_hash: &form.password,
        role: form.role,
        is_active: true,
    })
    .await?;

    Ok(Redirect::to("/settings").with("status", "Akun staf berhasil dibuat."))
}

pub async fn update(
    current_user: Authenticated<User>,
    mut user: User,
    Valid(form): Valid<UpdateStaffUserInput>,
) -> laravel::Result<Redirect> {
    if current_user.id == user.id {
        if form.is_active.present() == Some(&false) {
            invalid!(is_active => "Anda tidak dapat menonaktifkan akun Anda sendiri.");
        }
        if form.role.present() == Some(&UserRole::Admin) {
            invalid!(role => "Anda tidak dapat menurunkan peran akun Anda sendiri.");
        }
    }

    let next_name = form.name.present().cloned().unwrap_or_else(|| user.name.clone());
    let next_role = form.role.present().copied().unwrap_or(user.role);
    let next_active = form.is_active.present().copied().unwrap_or(user.is_active);

    update!(user {
        name: next_name,
        role: next_role,
        is_active: next_active,
    })
    .await?;

    Ok(Redirect::to("/settings").with("status", "Status akun staf diperbarui."))
}

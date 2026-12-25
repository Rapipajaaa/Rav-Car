use laravel::db::seeder;
use laravel::model::create;

use crate::models::{AppSetting, Branch, User, UserRole};

const SUPER_ADMIN_EMAIL: &str = "superadmin@ravcarrental.id";
const ADMIN_EMAIL: &str = "admin@ravcarrental.id";
const INITIAL_PASSWORD: &str = "Password123!";
const INITIAL_BRANCHES: [&str; 2] = ["Utama", "Duren Sawit"];

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let super_admin = User::first_or_create(
        User::email.eq(SUPER_ADMIN_EMAIL),
        create!(User {
            name: "Super Admin RAV",
            password_hash: INITIAL_PASSWORD,
            role: UserRole::SuperAdmin,
            is_active: true,
            ..
        }),
    )
    .await?;

    User::first_or_create(
        User::email.eq(ADMIN_EMAIL),
        create!(User {
            name: "Admin RAV",
            password_hash: INITIAL_PASSWORD,
            role: UserRole::Admin,
            is_active: true,
            ..
        }),
    )
    .await?;

    for branch_name in INITIAL_BRANCHES {
        Branch::first_or_create(Branch::name.eq(branch_name), create!(Branch { is_active: true, .. })).await?;
    }

    AppSetting::first_or_create(
        AppSetting::key.eq("min_buffer_hours"),
        create!(AppSetting {
            value: "0",
            updated_by: Some(super_admin.id),
            ..
        }),
    )
    .await?;

    Ok(())
}

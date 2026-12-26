use laravel::auth::Authenticated;
use laravel::inertia::{self, Page};
use laravel::prelude::*;

use crate::models::{AccessPolicy, User};

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AccessPolicy::view_operations, ()).await?;

    Ok(inertia::render("Availability/Index", ()))
}

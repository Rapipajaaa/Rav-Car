use laravel::auth::Authenticated;
use laravel::inertia::{self, Page};
use laravel::prelude::*;

use crate::models::{AccessPolicy, User};

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AccessPolicy::access_settings, ()).await?;

    Ok(inertia::render("Settings/Index", ()))
}

pub async fn update(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::access_settings, ()).await?;

    Err(laravel::abort(501))
}

pub async fn store_user(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::access_settings, ()).await?;

    Err(laravel::abort(501))
}

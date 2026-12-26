use laravel::auth::Authenticated;
use laravel::inertia::{self, Page};
use laravel::prelude::*;

use crate::models::{AccessPolicy, User};

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AccessPolicy::access_customers, ()).await?;

    Ok(inertia::render("Customers/Index", ()))
}

pub async fn store(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::access_customers, ()).await?;

    Err(laravel::abort(501))
}

pub async fn update(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::access_customers, ()).await?;

    Err(laravel::abort(501))
}

pub async fn destroy(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::access_customers, ()).await?;

    Err(laravel::abort(501))
}

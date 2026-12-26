use laravel::auth::Authenticated;
use laravel::prelude::*;

use crate::models::{AccessPolicy, User};

pub async fn store(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::manage_operations, ()).await?;

    Err(laravel::abort(501))
}

pub async fn update(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::manage_operations, ()).await?;

    Err(laravel::abort(501))
}

pub async fn destroy(user: Authenticated<User>) -> laravel::Result<Response> {
    user.authorize(AccessPolicy::manage_operations, ()).await?;

    Err(laravel::abort(501))
}

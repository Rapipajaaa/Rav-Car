use laravel::auth::Auth;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

use crate::models::User;

#[middleware]
pub async fn ensure_active_user(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    if let Some(user) = auth.user().await?
        && !user.is_active
    {
        auth.logout().await?;

        if request.expects_json() {
            laravel::abort!(403, "Akun Anda dinonaktifkan.");
        }

        return Ok(Redirect::to("/login")
            .with("status", "Akun Anda dinonaktifkan. Hubungi Super Admin.")
            .into_response());
    }

    Ok(next.run(request).await)
}

#[middleware]
pub async fn require_super_admin(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    let is_allowed = auth
        .user()
        .await?
        .is_some_and(|user| user.is_active && user.is_super_admin());

    laravel::abort_unless(is_allowed, 403)?;

    Ok(next.run(request).await)
}

#[middleware]
pub async fn enforce_read_only_for_admin(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    let is_read_method = matches!(request.method().as_str(), "GET" | "HEAD");

    if !is_read_method {
        let is_super_admin = auth
            .user()
            .await?
            .is_some_and(|user| user.is_active && user.is_super_admin());

        laravel::abort_unless(is_super_admin, 403)?;
    }

    Ok(next.run(request).await)
}

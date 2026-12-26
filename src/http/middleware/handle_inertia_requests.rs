use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use laravel::str::Uuid;
use serde::Serialize;

use crate::actions;
use crate::models::{User, UserRole};

pub struct HandleInertiaRequests;

#[derive(Serialize)]
struct AuthUser {
    id: Uuid,
    name: String,
    email: String,
    role: UserRole,
}

#[derive(Serialize)]
struct AuthProps {
    user: Option<AuthUser>,
}

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let active_user = user.filter(|u| u.is_active);
        let kpis = if active_user.is_some() {
            Some(actions::dashboard::kpis().await?)
        } else {
            None
        };
        let auth = AuthProps {
            user: active_user.map(|u| AuthUser {
                id: u.id,
                name: u.name,
                email: u.email,
                role: u.role,
            }),
        };

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            auth,
            kpis,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }
}

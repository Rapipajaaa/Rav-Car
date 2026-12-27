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

#[derive(Serialize)]
struct SidebarCounts {
    due_returns_today: i64,
    total_vehicles: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    total_customers: Option<i64>,
}

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let active_user = user.filter(|u| u.is_active);
        let (kpis, sidebar_counts) = if let Some(u) = &active_user {
            let summary = actions::dashboard::kpis().await?;
            let total_customers = if u.is_super_admin() {
                Some(actions::dashboard::total_customers().await?)
            } else {
                None
            };
            let counts = SidebarCounts {
                due_returns_today: summary.due_returns_today,
                total_vehicles: summary.total_vehicles,
                total_customers,
            };
            (Some(summary), Some(counts))
        } else {
            (None, None)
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
            sidebar_counts,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }
}

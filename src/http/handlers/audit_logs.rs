use laravel::auth::Authenticated;
use laravel::db;
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::{AccessPolicy, User};

#[derive(Serialize, db::FromRow)]
pub struct AuditLogRow {
    pub id: Uuid,
    pub accessed_by_name: String,
    pub customer_name: String,
    pub doc_type: String,
    pub accessed_at: Timestamp,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Json<Vec<AuditLogRow>>> {
    user.authorize(AccessPolicy::access_settings, ()).await?;

    let logs = db::query!(
        "SELECT l.id,
                u.name AS accessed_by_name,
                c.name AS customer_name,
                l.doc_type::text AS doc_type,
                l.accessed_at
         FROM identity_access_logs l
         JOIN users u ON u.id = l.accessed_by
         JOIN customers c ON c.id = l.customer_id
         ORDER BY l.accessed_at DESC
         LIMIT 50"
    )
    .select_as::<AuditLogRow>()
    .await?;

    Ok(Json(logs))
}

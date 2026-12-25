use laravel::db::{self, Transaction};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    db::query!(
        tx,
        "CREATE TABLE identity_access_logs (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            accessed_by UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
            customer_id UUID NOT NULL REFERENCES customers (id) ON DELETE RESTRICT,
            doc_type customer_doc_type NOT NULL,
            accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX identity_access_logs_accessed_at_index ON identity_access_logs (accessed_at DESC)"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX identity_access_logs_customer_id_accessed_at_index ON identity_access_logs (customer_id, accessed_at DESC)"
    )
    .statement()
    .await?;

    Ok(())
}

use laravel::db::{self, Transaction};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    db::query!(
        tx,
        "CREATE TYPE customer_doc_type AS ENUM ('ktp', 'sim_a', 'work_id')"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE TABLE customer_documents (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            customer_id UUID NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
            doc_type customer_doc_type NOT NULL,
            storage_path TEXT NOT NULL,
            uploaded_by UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT customer_documents_customer_id_doc_type_unique UNIQUE (customer_id, doc_type)
        )"
    )
    .statement()
    .await?;

    Ok(())
}

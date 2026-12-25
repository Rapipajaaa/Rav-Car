use laravel::db::{self, Transaction};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    db::query!(
        tx,
        "CREATE TABLE vehicles (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            branch_id UUID NOT NULL REFERENCES branches (id) ON DELETE RESTRICT,
            plate_number VARCHAR(50) NOT NULL UNIQUE,
            brand_model VARCHAR(255) NOT NULL,
            transmission VARCHAR(50) NOT NULL,
            color_name VARCHAR(100) NOT NULL,
            color_hex VARCHAR(20) NOT NULL,
            has_mitag BOOLEAN NOT NULL DEFAULT FALSE,
            barcode_storage_path TEXT NULL,
            notes TEXT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            deleted_at TIMESTAMPTZ NULL
        )"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX vehicles_branch_id_index ON vehicles (branch_id)"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX vehicles_deleted_at_index ON vehicles (deleted_at)"
    )
    .statement()
    .await?;

    Ok(())
}

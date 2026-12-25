use laravel::db::{self, Transaction};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    db::query!(tx, "CREATE TYPE customer_category AS ENUM ('regular', 'rtr')")
        .statement()
        .await?;

    db::query!(
        tx,
        "CREATE TABLE customers (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            category customer_category NOT NULL DEFAULT 'regular',
            name VARCHAR(255) NOT NULL,
            phone VARCHAR(50) NOT NULL,
            email VARCHAR(255) NULL,
            organization_notes TEXT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            deleted_at TIMESTAMPTZ NULL
        )"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX customers_category_index ON customers (category)"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX customers_deleted_at_index ON customers (deleted_at)"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX customers_phone_index ON customers (phone)"
    )
    .statement()
    .await?;

    Ok(())
}

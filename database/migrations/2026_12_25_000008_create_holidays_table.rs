use laravel::db::{self, Transaction};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    db::query!(
        tx,
        "CREATE TABLE holidays (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            holiday_date DATE NOT NULL UNIQUE,
            name VARCHAR(255) NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )"
    )
    .statement()
    .await?;

    Ok(())
}

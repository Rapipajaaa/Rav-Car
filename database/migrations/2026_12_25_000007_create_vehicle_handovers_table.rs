use laravel::db::{self, Transaction};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    db::query!(tx, "CREATE TYPE handover_type AS ENUM ('serah', 'terima')")
        .statement()
        .await?;

    db::query!(
        tx,
        "CREATE TYPE fuel_level AS ENUM ('E', '1/4', '1/2', '3/4', 'Full')"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE TABLE vehicle_handovers (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            booking_id UUID NOT NULL REFERENCES bookings (id) ON DELETE CASCADE,
            handover_type handover_type NOT NULL,
            payment_verified BOOLEAN NULL,
            odometer_km INTEGER NULL,
            fuel_level fuel_level NULL,
            condition_notes TEXT NULL,
            photo_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
            handled_by UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
            recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT vehicle_handovers_booking_id_handover_type_unique UNIQUE (booking_id, handover_type),
            CONSTRAINT vehicle_handovers_odometer_km_check CHECK (odometer_km IS NULL OR odometer_km >= 0),
            CONSTRAINT vehicle_handovers_type_fields_check CHECK (
                (handover_type = 'serah' AND odometer_km IS NOT NULL AND fuel_level IS NOT NULL)
                OR (handover_type = 'terima' AND odometer_km IS NULL AND fuel_level IS NULL AND payment_verified IS NULL)
            )
        )"
    )
    .statement()
    .await?;

    Ok(())
}

use laravel::db::{self, Transaction};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    db::query!(
        tx,
        "CREATE TYPE booking_entry_type AS ENUM ('regular', 'rtr', 'maintenance')"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE TYPE booking_status AS ENUM ('booked', 'ongoing', 'completed', 'cancelled')"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE TABLE bookings (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            vehicle_id UUID NOT NULL REFERENCES vehicles (id) ON DELETE RESTRICT,
            customer_id UUID NULL REFERENCES customers (id) ON DELETE RESTRICT,
            sales_rep_id UUID NULL REFERENCES sales_reps (id) ON DELETE SET NULL,
            entry_type booking_entry_type NOT NULL,
            status booking_status NOT NULL DEFAULT 'booked',
            start_at TIMESTAMPTZ NOT NULL,
            end_at TIMESTAMPTZ NOT NULL,
            usage_area VARCHAR(255) NULL,
            pickup_location TEXT NULL,
            return_location TEXT NULL,
            red_tag VARCHAR(50) NULL,
            internal_notes TEXT NULL,
            created_by UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT bookings_end_after_start_check CHECK (end_at > start_at),
            CONSTRAINT bookings_maintenance_customer_check CHECK (
                (entry_type = 'maintenance' AND customer_id IS NULL)
                OR (entry_type <> 'maintenance' AND customer_id IS NOT NULL)
            )
        )"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX bookings_vehicle_id_status_start_at_end_at_index ON bookings (vehicle_id, status, start_at, end_at)"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX bookings_start_at_end_at_index ON bookings (start_at, end_at)"
    )
    .statement()
    .await?;

    db::query!(
        tx,
        "CREATE INDEX bookings_customer_id_index ON bookings (customer_id)"
    )
    .statement()
    .await?;

    Ok(())
}

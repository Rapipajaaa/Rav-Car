use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct Supabase {
    #[env("SUPABASE_URL")]
    pub url: Option<String>,
    #[env("SUPABASE_SERVICE_ROLE_KEY")]
    pub service_role_key: Option<String>,
    #[env("SUPABASE_BUCKET_VEHICLE_BARCODES", default = "vehicle-barcodes")]
    pub vehicle_barcodes_bucket: String,
    #[env("SUPABASE_BUCKET_HANDOVER_PHOTOS", default = "handover-photos")]
    pub handover_photos_bucket: String,
    #[env("SUPABASE_BUCKET_CUSTOMER_IDENTITIES", default = "customer-identities")]
    pub customer_identities_bucket: String,
}

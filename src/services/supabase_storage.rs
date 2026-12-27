use laravel::http::client;
use serde::Deserialize;
use serde_json::json;

use crate::config::services::Supabase;

#[derive(Deserialize)]
struct SignedUrlResponse {
    #[serde(rename = "signedURL", alias = "signedUrl", alias = "signed_url")]
    signed_url: Option<String>,
}

fn credentials() -> Option<(String, String)> {
    let config = laravel::config();
    let supabase = config.section::<Supabase>();

    let url = supabase
        .url
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(|value| value.trim_end_matches('/').to_owned())?;
    let key = supabase
        .service_role_key
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(str::to_owned)?;

    Some((url, key))
}

pub fn is_configured() -> bool {
    credentials().is_some()
}

pub fn vehicle_barcodes_bucket() -> String {
    laravel::config().section::<Supabase>().vehicle_barcodes_bucket.clone()
}

pub async fn upload(bucket: &str, object_path: &str, bytes: Vec<u8>, content_type: &str) -> laravel::Result<()> {
    let Some((base_url, service_key)) = credentials() else {
        return Err(laravel::Error::msg(
            "Supabase Storage belum dikonfigurasi. Lengkapi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.",
        ));
    };

    let clean_path = object_path.trim_start_matches('/');
    let endpoint = format!("{base_url}/storage/v1/object/{bucket}/{clean_path}");

    let response = client::post(&endpoint)
        .header("apikey", &service_key)
        .header("x-upsert", "true")
        .token(&service_key)
        .body(bytes, content_type)
        .await?;

    if !response.successful() {
        tracing::error!(
            status = %response.status(),
            bucket,
            object_path = clean_path,
            body = %response.text(),
            "Supabase Storage upload failed"
        );
        return Err(laravel::Error::msg(format!(
            "Gagal mengunggah file ke Supabase Storage (HTTP {}).",
            response.status().as_u16()
        )));
    }

    Ok(())
}

pub async fn delete(bucket: &str, object_path: &str) -> laravel::Result<()> {
    let Some((base_url, service_key)) = credentials() else {
        return Ok(());
    };

    let clean_path = object_path.trim_start_matches('/');
    let endpoint = format!("{base_url}/storage/v1/object/{bucket}");

    let response = client::delete(&endpoint)
        .header("apikey", &service_key)
        .token(&service_key)
        .json(json!({ "prefixes": [clean_path] }))
        .await?;

    if !response.successful() && response.status() != 404 {
        tracing::error!(
            status = %response.status(),
            bucket,
            object_path = clean_path,
            body = %response.text(),
            "Supabase Storage delete failed"
        );
    }

    Ok(())
}

pub async fn create_signed_url(
    bucket: &str,
    object_path: &str,
    expires_in_secs: u64,
) -> laravel::Result<Option<String>> {
    let Some((base_url, service_key)) = credentials() else {
        return Ok(None);
    };

    let clean_path = object_path.trim_start_matches('/');
    let endpoint = format!("{base_url}/storage/v1/object/sign/{bucket}/{clean_path}");

    let response = client::post(&endpoint)
        .header("apikey", &service_key)
        .token(&service_key)
        .json(json!({ "expiresIn": expires_in_secs }))
        .await?;

    if !response.successful() {
        tracing::error!(
            status = %response.status(),
            bucket,
            object_path = clean_path,
            body = %response.text(),
            "Supabase Storage signed URL generation failed"
        );
        return Ok(None);
    }

    let payload: SignedUrlResponse = response.json()?;
    let Some(raw_url) = payload.signed_url.filter(|value| !value.trim().is_empty()) else {
        return Ok(None);
    };

    let full_url = if raw_url.starts_with("http://") || raw_url.starts_with("https://") {
        raw_url
    } else if raw_url.starts_with("/storage/v1/") {
        format!("{base_url}{raw_url}")
    } else if raw_url.starts_with('/') {
        format!("{base_url}/storage/v1{raw_url}")
    } else {
        format!("{base_url}/storage/v1/{raw_url}")
    };

    Ok(Some(full_url))
}

pub fn download_url(signed_url: &str, filename: &str) -> String {
    let separator = if signed_url.contains('?') { '&' } else { '?' };
    format!("{signed_url}{separator}download={filename}")
}

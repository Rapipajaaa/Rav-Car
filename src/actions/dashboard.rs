use laravel::db;
use laravel::time::{Dates, Timestamp, ToSpan, civil::Weekday};
use serde::Serialize;

const JAKARTA_TZ: &str = "Asia/Jakarta";

#[derive(Clone, Debug, Serialize)]
pub struct KpiSummary {
    pub total_vehicles: i64,
    pub active_branches: i64,
    pub active_regular: i64,
    pub active_rtr: i64,
    pub available_today: i64,
    pub schedule_conflicts: i64,
    pub due_returns_today: i64,
    pub today_label: String,
    pub today_short: String,
    pub timezone_label: &'static str,
}

pub fn today_wib_window() -> laravel::Result<(Timestamp, Timestamp, String)> {
    let now_wib = laravel::now().in_tz(JAKARTA_TZ)?;
    let day_start = now_wib.start_of_day()?.timestamp();
    let day_end = now_wib.plus(1.day()).start_of_day()?.timestamp();
    let today_short = format!(
        "{} {} {}",
        now_wib.day(),
        indonesian_month_short(now_wib.month()),
        now_wib.year()
    );

    Ok((day_start, day_end, today_short))
}

pub async fn total_customers() -> laravel::Result<i64> {
    Ok(db::query!("SELECT COUNT(*) FROM customers WHERE deleted_at IS NULL")
        .scalar::<i64>()
        .await?
        .unwrap_or(0))
}

pub async fn kpis() -> laravel::Result<KpiSummary> {
    let now_wib = laravel::now().in_tz(JAKARTA_TZ)?;
    let (day_start, day_end, today_short) = today_wib_window()?;

    let total_vehicles = db::query!("SELECT COUNT(*) FROM vehicles WHERE deleted_at IS NULL")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    let active_branches = db::query!("SELECT COUNT(*) FROM branches WHERE is_active = TRUE")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);

    let active_regular = db::query!(
        "SELECT COUNT(DISTINCT b.vehicle_id)
         FROM bookings b
         JOIN vehicles v ON v.id = b.vehicle_id
         WHERE v.deleted_at IS NULL
           AND b.entry_type = 'regular'
           AND b.status IN ('booked', 'ongoing')
           AND b.start_at < {day_end}
           AND b.end_at > {day_start}"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);

    let active_rtr = db::query!(
        "SELECT COUNT(DISTINCT b.vehicle_id)
         FROM bookings b
         JOIN vehicles v ON v.id = b.vehicle_id
         WHERE v.deleted_at IS NULL
           AND b.entry_type = 'rtr'
           AND b.status IN ('booked', 'ongoing')
           AND b.start_at < {day_end}
           AND b.end_at > {day_start}"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);

    let busy_today = db::query!(
        "SELECT COUNT(DISTINCT b.vehicle_id)
         FROM bookings b
         JOIN vehicles v ON v.id = b.vehicle_id
         WHERE v.deleted_at IS NULL
           AND b.status IN ('booked', 'ongoing')
           AND b.start_at < {day_end}
           AND b.end_at > {day_start}"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);

    let due_returns_today = db::query!(
        "SELECT COUNT(*)
         FROM bookings b
         JOIN vehicles v ON v.id = b.vehicle_id
         WHERE v.deleted_at IS NULL
           AND b.status IN ('booked', 'ongoing')
           AND b.end_at >= {day_start}
           AND b.end_at < {day_end}"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);

    let buffer_hours = db::query!("SELECT value FROM app_settings WHERE key = 'min_buffer_hours'")
        .scalar::<String>()
        .await?
        .and_then(|value| value.trim().parse::<i32>().ok())
        .unwrap_or(0)
        .max(0);

    let schedule_conflicts = db::query!(
        "SELECT COUNT(*)
         FROM bookings a
         JOIN bookings b
           ON a.vehicle_id = b.vehicle_id
          AND a.id < b.id
         JOIN vehicles v
           ON v.id = a.vehicle_id
         WHERE v.deleted_at IS NULL
           AND a.status IN ('booked', 'ongoing')
           AND b.status IN ('booked', 'ongoing')
           AND a.start_at < (b.end_at + make_interval(hours => {buffer_hours}))
           AND (a.end_at + make_interval(hours => {buffer_hours})) > b.start_at"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);

    let weekday = indonesian_weekday(now_wib.weekday());
    let month = indonesian_month_short(now_wib.month());
    let day = now_wib.day();
    let year = now_wib.year();

    Ok(KpiSummary {
        total_vehicles,
        active_branches,
        active_regular,
        active_rtr,
        available_today: (total_vehicles - busy_today).max(0),
        schedule_conflicts,
        due_returns_today,
        today_label: format!("{weekday}, {day} {month} {year}"),
        today_short,
        timezone_label: "WIB",
    })
}

pub fn format_wib_datetime(timestamp: Timestamp) -> laravel::Result<String> {
    let local = timestamp.in_tz(JAKARTA_TZ)?;
    let month = indonesian_month_short(local.month());

    Ok(format!(
        "{} {} {}, {:02}:{:02} WIB",
        local.day(),
        month,
        local.year(),
        local.hour(),
        local.minute()
    ))
}

fn indonesian_weekday(weekday: Weekday) -> &'static str {
    match weekday {
        Weekday::Monday => "Senin",
        Weekday::Tuesday => "Selasa",
        Weekday::Wednesday => "Rabu",
        Weekday::Thursday => "Kamis",
        Weekday::Friday => "Jumat",
        Weekday::Saturday => "Sabtu",
        Weekday::Sunday => "Minggu",
    }
}

fn indonesian_month_short(month: i8) -> &'static str {
    match month {
        1 => "Jan",
        2 => "Feb",
        3 => "Mar",
        4 => "Apr",
        5 => "Mei",
        6 => "Jun",
        7 => "Jul",
        8 => "Agu",
        9 => "Sep",
        10 => "Okt",
        11 => "Nov",
        12 => "Des",
        _ => "",
    }
}

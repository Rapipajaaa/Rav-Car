use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{
    audit_logs, auth, availability, booking_whatsapp, bookings, branches, customers, dashboard, holidays, sales_reps,
    settings, staff_users, timeline, today, vehicle_barcodes, vehicles,
};
use crate::http::middleware::{enforce_read_only_for_admin, ensure_active_user, require_super_admin};

pub fn routes(route: &mut Router) {
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::create);
        route.post("/login", auth::store);
    });

    route.middleware((Authenticate, ensure_active_user)).group(|route| {
        route.post("/logout", auth::destroy);

        route.middleware(enforce_read_only_for_admin).group(|route| {
            route.get("/", dashboard::index);
            route.get("/timeline", timeline::index);
            route.get("/availability", availability::index);
            route.get("/today", today::index);
            route.get("/vehicles", vehicles::index);
            route.get("/vehicles/{vehicle_id}/barcode", vehicle_barcodes::show);
            route.get("/bookings/{booking_id}/whatsapp", booking_whatsapp::show);
        });

        route.middleware(require_super_admin).group(|route| {
            route.get("/customers", customers::index);
            route.post("/customers", customers::store);
            route.put("/customers/{customer_id}", customers::update);
            route.patch("/customers/{customer_id}", customers::update);
            route.delete("/customers/{customer_id}", customers::destroy);

            route.get("/settings", settings::index);
            route.patch("/settings", settings::update);
            route.post("/settings/holidays", holidays::store);
            route.delete("/settings/holidays/{holiday}", holidays::destroy);
            route.post("/settings/branches", branches::store);
            route.patch("/settings/branches/{branch}", branches::update);
            route.delete("/settings/branches/{branch}", branches::destroy);
            route.post("/settings/sales-reps", sales_reps::store);
            route.patch("/settings/sales-reps/{sales_rep}", sales_reps::update);
            route.delete("/settings/sales-reps/{sales_rep}", sales_reps::destroy);
            route.post("/settings/users", staff_users::store);
            route.patch("/settings/users/{user}", staff_users::update);
            route.get("/audit-logs", audit_logs::index);

            route.post("/vehicles", vehicles::store);
            route.put("/vehicles/{vehicle}", vehicles::update);
            route.patch("/vehicles/{vehicle}", vehicles::update);
            route.delete("/vehicles/{vehicle}", vehicles::destroy);
            route.post("/vehicles/{vehicle_id}/barcode", vehicle_barcodes::store);
            route.delete("/vehicles/{vehicle_id}/barcode", vehicle_barcodes::destroy);

            route.post("/bookings", bookings::store);
            route.put("/bookings/{booking_id}", bookings::update);
            route.patch("/bookings/{booking_id}", bookings::update);
            route.delete("/bookings/{booking_id}", bookings::destroy);
        });
    });

    route.fallback(async || laravel::abort(404));
}

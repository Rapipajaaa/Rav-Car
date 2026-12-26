use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{
    audit_logs, auth, availability, booking_whatsapp, bookings, customers, settings, timeline, today, vehicle_barcodes,
    vehicles,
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
            route.get("/", timeline::index);
            route.redirect("/timeline", "/");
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
            route.post("/settings/users", settings::store_user);
            route.get("/audit-logs", audit_logs::index);

            route.post("/vehicles", vehicles::store);
            route.put("/vehicles/{vehicle_id}", vehicles::update);
            route.patch("/vehicles/{vehicle_id}", vehicles::update);
            route.delete("/vehicles/{vehicle_id}", vehicles::destroy);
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

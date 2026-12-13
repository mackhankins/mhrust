use laravel::prelude::*;

use crate::http::handlers::home;

pub fn routes(route: &mut Router) {
    route.get("/", home::show);
    route.permanent_redirect("/about", "/#about");
    route.fallback(async || laravel::abort(404));
}

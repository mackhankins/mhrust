use laravel::prelude::*;

use crate::http::handlers::{blog, home, projects};

pub fn routes(route: &mut Router) {
    route.get("/", home::show);
    route.get("/blog", blog::index);
    route.get("/blog/{slug}", blog::show);
    route.get("/projects", projects::index);
    route.get("/projects/{slug}", projects::show);
    route.permanent_redirect("/about", "/#about");
    route.fallback(async || laravel::abort(404));
}

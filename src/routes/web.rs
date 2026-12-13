use laravel::prelude::*;

use crate::http::handlers::{blog, feeds, home, projects, tags};

pub fn routes(route: &mut Router) {
    route.get("/", home::show);
    route.get("/feed", feeds::feed);
    route.get("/sitemap.xml", feeds::sitemap);
    route.get("/llms.txt", feeds::llms);
    route.get("/llms-full.txt", feeds::llms_full);
    route.get("/blog", blog::index);
    route.get("/blog/{slug}", blog::show);
    route.get("/projects", projects::index);
    route.get("/projects/{slug}", projects::show);
    route.get("/tags/{slug}", tags::show);
    route.permanent_redirect("/about", "/#about");
    route.fallback(async || laravel::abort(404));
}

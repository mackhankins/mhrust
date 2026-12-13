use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::services::content::ContentStore;

pub async fn show(store: Inject<ContentStore>) -> Page {
    let posts = store.latest_posts(3);
    let projects = store.featured_projects(8);
    let resume = store.resume();
    head::merge(
        Head::new()
            .title("Mack Hankins — Stuff & Things")
            .description("Developer & Creator. Writing and projects."),
    );
    inertia::render("Home", props! { posts, projects, resume })
}

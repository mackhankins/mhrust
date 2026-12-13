use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::services::content::ContentStore;

pub async fn show(store: Inject<ContentStore>) -> Page {
    let posts = store.latest_posts(3);
    let projects = store.featured_projects(8);
    let resume = store.resume();
    inertia::render("Home", props! { posts, projects, resume })
}

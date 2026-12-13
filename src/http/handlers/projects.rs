use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::services::content::ContentStore;

pub async fn index(store: Inject<ContentStore>) -> Page {
    let projects = store.projects();
    head::merge(
        Head::new()
            .title("Things — Projects")
            .description("A collection of projects I've built and maintained."),
    );
    inertia::render("Projects/Index", props! { projects })
}

pub async fn show(Params(slug): Params<String>, store: Inject<ContentStore>) -> laravel::Result<Page> {
    let project = store.find_project(&slug).or_abort(404)?;
    head::merge(Head::new().title(&project.name).description(&project.short_description));
    Ok(inertia::render("Projects/Show", props! { project }))
}

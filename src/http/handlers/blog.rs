use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::services::content::ContentStore;

pub async fn index(store: Inject<ContentStore>) -> Page {
    let posts = store.posts();
    head::merge(
        Head::new()
            .title("Stuff — Writing & Thoughts")
            .description("Posts on software, infrastructure, and the occasional side project."),
    );
    inertia::render("Blog/Index", props! { posts })
}

pub async fn show(Params(slug): Params<String>, store: Inject<ContentStore>) -> laravel::Result<Page> {
    let post = store.find_post(&slug).or_abort(404)?;
    head::merge(Head::new().title(&post.title).description(&post.excerpt));
    Ok(inertia::render("Blog/Show", props! { post }))
}

use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::services::content::ContentStore;

pub async fn show(Params(slug): Params<String>, store: Inject<ContentStore>) -> laravel::Result<Page> {
    let posts = store.posts_with_tag(&slug);
    let projects = store.projects_with_tag(&slug);
    if posts.is_empty() && projects.is_empty() {
        return Err(laravel::abort(404));
    }
    let name = store.tag_name(&slug);
    head::merge(
        Head::new()
            .title(format!("Tagged \u{201c}{name}\u{201d}"))
            .description(format!("Posts and projects tagged {name}.")),
    );
    Ok(inertia::render("Tags/Show", props! { name, slug, posts, projects }))
}

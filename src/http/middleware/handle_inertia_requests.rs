use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::services::content::ContentStore;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let store = laravel::resolve::<ContentStore>().await?;
        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            profile => store.profile().clone(),
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}

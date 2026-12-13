use laravel::foundation::ApplicationBuilder;
use laravel::head::{Feed, Head, OgImage, OgType, TwitterCard};
use laravel::{Application, inertia};

use crate::http::middleware::HandleInertiaRequests;
use crate::routes;
use crate::services::content::ContentStore;

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_services(|app| {
            app.singleton(async |_app| Ok(ContentStore::build("content")?));
        })
        .booted(async |app| {
            app.resolve::<ContentStore>().await?;
            Ok(())
        })
        .with_head(|head, config| {
            head.defaults(
                Head::new()
                    .description("Thoughts on development, tools, and building stuff.")
                    .canonical()
                    .og_type(OgType::Website)
                    .og_site_name(&config.app.name)
                    .og_image(OgImage::new("/images/og-default.png").size(1200, 630))
                    .twitter_card(TwitterCard::SummaryLargeImage)
                    .feed(Feed::atom("/feed").title("Stuff & Things — Mack Hankins")),
            );
        })
        .with_routing(|routing, _| {
            routing.web(routes::web::routes).health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests));
            });
        })
}

pub fn create() -> Application {
    configure().create()
}

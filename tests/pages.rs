use laravel::testing::prelude::*;

#[laravel::test]
async fn home_renders_with_posts_and_projects(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Home")
        .has("posts")
        .has("projects")
        .has("resume");
}

#[laravel::test]
async fn home_has_default_og_image(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_head()
        .meta("og:image", "http://mhrust.test/images/og-default.png");
}

#[laravel::test]
async fn blog_index_lists_posts(app: Application) {
    app.get("/blog")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Blog/Index")
        .has("posts");
}

#[laravel::test]
async fn blog_show_renders_a_known_post(app: Application) {
    // uses a real slug from content/posts — adjust to an existing one
    app.get("/blog/a-simple-bash-script-for-multi-server-mysql-backups")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Blog/Show")
        .has("post");
}

#[laravel::test]
async fn blog_show_404_on_unknown(app: Application) {
    app.get("/blog/nope-not-real").await.assert_not_found();
}

#[laravel::test]
async fn projects_index_lists_projects(app: Application) {
    app.get("/projects")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Projects/Index")
        .has("projects");
}

#[laravel::test]
async fn projects_show_404_on_unknown(app: Application) {
    app.get("/projects/nope").await.assert_not_found();
}

#[laravel::test]
async fn tag_page_aggregates_posts_and_projects(app: Application) {
    // "laravel" has both posts and projects tagged with it in content/
    app.get("/tags/laravel")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Tags/Show")
        .has("posts")
        .has("projects");
}

#[laravel::test]
async fn tag_page_404_when_empty(app: Application) {
    app.get("/tags/does-not-exist").await.assert_not_found();
}

#[laravel::test]
async fn feed_is_atom(app: Application) {
    app.get("/feed")
        .await
        .assert_ok()
        .assert_header_contains("content-type", "atom+xml");
}

#[laravel::test]
async fn sitemap_is_xml(app: Application) {
    app.get("/sitemap.xml")
        .await
        .assert_ok()
        .assert_header_contains("content-type", "xml")
        .assert_see("/blog");
}

#[laravel::test]
async fn llms_txt_lists_sections(app: Application) {
    app.get("/llms.txt")
        .await
        .assert_ok()
        .assert_header_contains("content-type", "text/plain")
        .assert_see("## Blog Posts");
}

#[laravel::test]
async fn llms_full_has_full_content(app: Application) {
    app.get("/llms-full.txt")
        .await
        .assert_ok()
        .assert_see("# Mack Hankins — Full Content");
}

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

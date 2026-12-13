use app::services::content::ContentStore;

fn store() -> ContentStore {
    ContentStore::build("tests/fixtures/content").expect("build store")
}

#[test]
fn excludes_drafts_and_sorts_posts_newest_first() {
    let s = store();
    // draft ("secret-draft") and future-dated ("future-post", 2099-01-01) are both excluded,
    // leaving "hello-world" (2020-01-02) and "second-post" (2021-06-15).
    assert_eq!(s.posts().len(), 2);
    assert_eq!(s.posts()[0].slug, "second-post");
    assert_eq!(s.posts()[1].slug, "hello-world");
}

#[test]
fn excludes_future_dated_posts() {
    let s = store();
    assert!(s.find_post("future-post").is_none());
    assert!(!s.posts().iter().any(|p| p.slug == "future-post"));
}

#[test]
fn renders_post_html_and_maps_image_and_tags() {
    let s = store();
    let p = s.find_post("hello-world").expect("post");
    assert!(p.content_html.contains("<h2"));
    assert_eq!(p.image.as_deref(), Some("/images/posts/hello.png"));
    assert_eq!(p.reading_time, 1);
    assert_eq!(p.tags.iter().find(|t| t.slug == "postgres").unwrap().name, "PostgreSQL");
    assert_eq!(p.tags.iter().find(|t| t.slug == "rust").unwrap().name, "Rust");
}

#[test]
fn loads_projects_and_resume_and_tag_pages() {
    let s = store();
    // "alpha" (sort_order 0) and "demo" (sort_order 1); sorted ascending by sort_order.
    assert_eq!(s.projects().len(), 2);
    assert_eq!(s.projects()[0].slug, "alpha");
    assert_eq!(s.projects()[1].slug, "demo");

    let proj = s.find_project("demo").expect("project");
    assert_eq!(proj.screenshots, vec!["/images/projects/a.png".to_string()]);
    assert_eq!(proj.tech_stack, vec!["Rust".to_string(), "React".to_string()]);
    assert_eq!(s.resume().work_experiences.len(), 1);
    assert_eq!(s.profile().name, "Mack Hankins");
    assert_eq!(s.posts_with_tag("rust").len(), 1);
    assert_eq!(s.projects_with_tag("rust").len(), 1);
}

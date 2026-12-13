use laravel::prelude::*;

use crate::services::content::ContentStore;

pub(crate) fn base_url() -> String {
    laravel::config().app.url.trim_end_matches('/').to_string()
}

pub(crate) fn escape_xml(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&apos;")
}

pub async fn feed(store: Inject<ContentStore>) -> Response {
    let base = base_url();
    let posts = store.posts();
    let updated = posts.first().map(|p| p.date.as_str()).unwrap_or("1970-01-01");

    let mut xml = String::new();
    xml.push_str(r#"<?xml version="1.0" encoding="utf-8"?>"#);
    xml.push_str(r#"<feed xmlns="http://www.w3.org/2005/Atom">"#);
    xml.push_str("<title>Stuff &amp; Things — Mack Hankins</title>");
    xml.push_str("<subtitle>Thoughts on development, tools, and building stuff.</subtitle>");
    xml.push_str(&format!(r#"<link href="{base}/feed" rel="self"/>"#));
    xml.push_str(&format!(r#"<link href="{base}/"/>"#));
    xml.push_str(&format!("<id>{base}/</id>"));
    xml.push_str(&format!("<updated>{updated}T00:00:00Z</updated>"));
    xml.push_str("<author><name>Mack Hankins</name></author>");
    for p in posts.iter().take(20) {
        xml.push_str("<entry>");
        xml.push_str(&format!("<title>{}</title>", escape_xml(&p.title)));
        xml.push_str(&format!("<id>{base}/blog/{}</id>", p.slug));
        xml.push_str(&format!(r#"<link href="{base}/blog/{}"/>"#, p.slug));
        xml.push_str(&format!("<updated>{}T00:00:00Z</updated>", p.date));
        xml.push_str(&format!("<summary>{}</summary>", escape_xml(&p.excerpt)));
        xml.push_str("</entry>");
    }
    xml.push_str("</feed>");

    xml.with_header("content-type", "application/atom+xml; charset=utf-8")
}

pub async fn sitemap(store: Inject<ContentStore>) -> Response {
    let base = base_url();
    let mut xml = String::new();
    xml.push_str(r#"<?xml version="1.0" encoding="utf-8"?>"#);
    xml.push_str(r#"<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">"#);

    let url = |loc: String, lastmod: Option<&str>, freq: &str, pri: &str, xml: &mut String| {
        xml.push_str("<url>");
        xml.push_str(&format!("<loc>{loc}</loc>"));
        if let Some(m) = lastmod {
            xml.push_str(&format!("<lastmod>{m}</lastmod>"));
        }
        xml.push_str(&format!("<changefreq>{freq}</changefreq>"));
        xml.push_str(&format!("<priority>{pri}</priority>"));
        xml.push_str("</url>");
    };

    url(format!("{base}/"), None, "weekly", "1.0", &mut xml);
    url(format!("{base}/blog"), None, "daily", "0.8", &mut xml);
    url(format!("{base}/projects"), None, "weekly", "0.8", &mut xml);
    for p in store.posts() {
        url(
            format!("{base}/blog/{}", p.slug),
            Some(&p.date),
            "monthly",
            "0.6",
            &mut xml,
        );
    }
    for p in store.projects() {
        url(format!("{base}/projects/{}", p.slug), None, "monthly", "0.6", &mut xml);
    }
    xml.push_str("</urlset>");

    xml.with_header("content-type", "application/xml; charset=utf-8")
}

pub async fn llms(store: Inject<ContentStore>) -> Response {
    let base = base_url();
    let mut s = String::new();
    s.push_str("# Mack Hankins — Stuff & Things\n\n");
    s.push_str("> Developer & Creator. Building tools, applications, and systems that solve real problems.\n\n");
    s.push_str("## About\nMack Hankins is a full-stack developer. This site showcases public work and writing.\n\n");
    s.push_str("## Sections\n");
    s.push_str(&format!(
        "- [Blog ({base}/blog)]({base}/blog): Writing about development and tools\n"
    ));
    s.push_str(&format!(
        "- [Projects ({base}/projects)]({base}/projects): Public projects and tools\n"
    ));
    s.push_str(&format!("- [About]({base}/#about): Background and skills\n"));
    s.push_str(&format!("- [RSS Feed]({base}/feed): Atom feed of blog posts\n\n"));
    s.push_str("## Blog Posts\n");
    if store.posts().is_empty() {
        s.push_str("No posts published yet.\n");
    }
    for p in store.posts() {
        s.push_str(&format!("- [{}]({base}/blog/{}): {}\n", p.title, p.slug, p.excerpt));
    }
    s.push_str("\n## Projects\n");
    if store.projects().is_empty() {
        s.push_str("No projects published yet.\n");
    }
    for p in store.projects() {
        s.push_str(&format!(
            "- [{}]({base}/projects/{}): {}\n",
            p.name, p.slug, p.short_description
        ));
    }
    s.push_str(&format!(
        "\n## Full Content\nFor complete article content, see: {base}/llms-full.txt\n"
    ));

    s.with_header("content-type", "text/plain; charset=utf-8")
}

pub async fn llms_full(store: Inject<ContentStore>) -> Response {
    let base = base_url();
    let mut s = String::from("# Mack Hankins — Full Content\n\n");
    for p in store.posts() {
        s.push_str(&format!("## {}\n", p.title));
        s.push_str(&format!("URL: {base}/blog/{}\n", p.slug));
        s.push_str(&format!("Published: {}\n", p.date));
        s.push_str(&format!("Reading time: {} min\n\n", p.reading_time));
        s.push_str(p.content_text.trim());
        s.push_str("\n\n---\n\n");
    }
    s.with_header("content-type", "text/plain; charset=utf-8")
}

use std::collections::BTreeMap;
use std::fs;
use std::path::Path;

use serde::{Deserialize, Serialize};

use crate::services::markdown::{Markdown, reading_time, strip_html};

#[derive(Clone, Serialize)]
pub struct TagRef {
    pub name: String,
    pub slug: String,
}

#[derive(Clone, Serialize)]
pub struct Post {
    pub title: String,
    pub slug: String,
    pub excerpt: String,
    pub image: Option<String>,
    pub tags: Vec<TagRef>,
    pub date: String, // ISO "YYYY-MM-DD"
    pub reading_time: u32,
    pub content_html: String,
    #[serde(skip)]
    pub content_text: String,
    #[serde(skip)]
    pub draft: bool,
}

#[derive(Clone, Serialize)]
pub struct Project {
    pub name: String,
    pub slug: String,
    pub short_description: String,
    pub url: Option<String>,
    pub repository_url: Option<String>,
    pub image: Option<String>,
    pub screenshots: Vec<String>,
    pub tech_stack: Vec<String>,
    pub tags: Vec<TagRef>,
    pub content_html: String,
    #[serde(skip)]
    pub sort_order: i64,
    #[serde(skip)]
    pub draft: bool,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct QuickFact {
    pub label: String,
    pub value: String,
}
#[derive(Clone, Serialize, Deserialize)]
pub struct SkillGroup {
    pub group: String,
    pub items: Vec<String>,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct Profile {
    pub name: String,
    pub eyebrow: String,
    pub tagline: String,
    #[serde(default)]
    pub avatar: String,
    #[serde(default)]
    pub github: String,
    #[serde(default)]
    pub x: String,
    #[serde(default)]
    pub linkedin: String,
    #[serde(default)]
    pub quick_facts: Vec<QuickFact>,
    #[serde(default)]
    pub skills: Vec<SkillGroup>,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct Experience {
    pub company: String,
    pub title: String,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub company_url: String,
    pub start_date: String,
    #[serde(default)]
    pub end_date: Option<String>,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct Certification {
    pub name: String,
    pub issuer: String,
    #[serde(default)]
    pub credential_url: String,
    #[serde(default)]
    pub icon: String,
    pub earned_at: String,
}

#[derive(Clone, Serialize)]
pub struct Resume {
    pub work_experiences: Vec<Experience>,
    pub certifications: Vec<Certification>,
}

#[derive(Deserialize)]
struct AboutFile {
    profile: Profile,
    #[serde(default)]
    work_experiences: Vec<Experience>,
    #[serde(default)]
    certifications: Vec<Certification>,
}

#[derive(Deserialize)]
struct TagNames {
    #[serde(default)]
    names: BTreeMap<String, String>,
}

#[derive(Deserialize)]
struct PostFm {
    title: String,
    date: String,
    #[serde(default)]
    excerpt: String,
    #[serde(default)]
    image: String,
    #[serde(default)]
    tags: Vec<String>,
    #[serde(default)]
    draft: bool,
}

#[derive(Deserialize)]
struct ProjectFm {
    name: String,
    #[serde(default)]
    short_description: String,
    #[serde(default)]
    url: String,
    #[serde(default)]
    repository_url: String,
    #[serde(default)]
    image: String,
    #[serde(default)]
    screenshots: Vec<String>,
    #[serde(default)]
    tech_stack: Vec<String>,
    #[serde(default)]
    sort_order: i64,
    #[serde(default)]
    tags: Vec<String>,
    #[serde(default)]
    draft: bool,
}

pub struct ContentStore {
    posts: Vec<Post>,
    projects: Vec<Project>,
    resume: Resume,
    profile: Profile,
    tag_names: BTreeMap<String, String>,
}

fn img(key: &str) -> Option<String> {
    let k = key.trim();
    if k.is_empty() {
        None
    } else {
        Some(format!("/images/{k}"))
    }
}

fn opt(s: String) -> Option<String> {
    let t = s.trim();
    if t.is_empty() { None } else { Some(t.to_string()) }
}

fn title_case(slug: &str) -> String {
    slug.split('-')
        .map(|w| {
            let mut c = w.chars();
            match c.next() {
                Some(f) => f.to_uppercase().collect::<String>() + c.as_str(),
                None => String::new(),
            }
        })
        .collect::<Vec<_>>()
        .join(" ")
}

impl ContentStore {
    pub fn build(root: impl AsRef<Path>) -> laravel::Result<Self> {
        let root = root.as_ref();
        let md = Markdown::new();
        // `laravel::time::today()` / `laravel::now()` panic outside an application context
        // (e.g. in this plain `#[test]`), so read the system clock through Jiff's own
        // `Timestamp::now()` (re-exported, unwrapped, as `laravel::time::Timestamp`) instead.
        // This runs once at boot and isn't meant to respect `app.travel()` in tests.
        let today = laravel::time::Timestamp::now().strftime("%Y-%m-%d").to_string();

        // tag display names (optional)
        let tag_names = match fs::read_to_string(root.join("tags.toml")) {
            Ok(s) => {
                toml::from_str::<TagNames>(&s)
                    .map_err(|e| laravel::Error::msg(e.to_string()))?
                    .names
            }
            Err(_) => BTreeMap::new(),
        };
        let tagref = |slug: &str| TagRef {
            slug: slug.to_string(),
            name: tag_names.get(slug).cloned().unwrap_or_else(|| title_case(slug)),
        };

        // posts
        let mut posts = Vec::new();
        let posts_dir = root.join("posts");
        if posts_dir.is_dir() {
            for entry in fs::read_dir(&posts_dir)? {
                let path = entry?.path();
                if path.extension().and_then(|e| e.to_str()) != Some("md") {
                    continue;
                }
                let raw = fs::read_to_string(&path)?;
                let (fm, body) = parse_front_matter::<PostFm>(&raw)?;
                if fm.draft {
                    continue;
                }
                // A post is visible iff not a draft AND its date has arrived
                // (ISO "YYYY-MM-DD" strings compare lexicographically).
                if fm.date.as_str() > today.as_str() {
                    continue;
                }
                let content_html = md.to_html(&body);
                let content_text = strip_html(&content_html);
                let slug = path.file_stem().unwrap().to_string_lossy().to_string();
                posts.push(Post {
                    title: fm.title,
                    slug,
                    excerpt: fm.excerpt,
                    image: img(&fm.image),
                    tags: fm.tags.iter().map(|s| tagref(s)).collect(),
                    reading_time: reading_time(&content_text),
                    date: fm.date,
                    content_html,
                    content_text,
                    draft: fm.draft,
                });
            }
        }
        // newest first by ISO date string (lexicographic works for YYYY-MM-DD)
        posts.sort_by(|a, b| b.date.cmp(&a.date));

        // projects
        let mut projects = Vec::new();
        let proj_dir = root.join("projects");
        if proj_dir.is_dir() {
            for entry in fs::read_dir(&proj_dir)? {
                let path = entry?.path();
                if path.extension().and_then(|e| e.to_str()) != Some("md") {
                    continue;
                }
                let raw = fs::read_to_string(&path)?;
                let (fm, body) = parse_front_matter::<ProjectFm>(&raw)?;
                if fm.draft {
                    continue;
                }
                let slug = path.file_stem().unwrap().to_string_lossy().to_string();
                projects.push(Project {
                    name: fm.name,
                    slug,
                    short_description: fm.short_description,
                    url: opt(fm.url),
                    repository_url: opt(fm.repository_url),
                    image: img(&fm.image),
                    screenshots: fm.screenshots.iter().filter_map(|s| img(s)).collect(),
                    tech_stack: fm.tech_stack,
                    tags: fm.tags.iter().map(|s| tagref(s)).collect(),
                    content_html: md.to_html(&body),
                    sort_order: fm.sort_order,
                    draft: fm.draft,
                });
            }
        }
        projects.sort_by(|a, b| a.sort_order.cmp(&b.sort_order).then(a.name.cmp(&b.name)));

        // about.toml
        let about_raw = fs::read_to_string(root.join("about.toml"))?;
        let about: AboutFile = toml::from_str(&about_raw).map_err(|e| laravel::Error::msg(e.to_string()))?;

        Ok(Self {
            posts,
            projects,
            resume: Resume {
                work_experiences: about.work_experiences,
                certifications: about.certifications,
            },
            profile: about.profile,
            tag_names,
        })
    }

    pub fn posts(&self) -> &[Post] {
        &self.posts
    }
    pub fn latest_posts(&self, n: usize) -> &[Post] {
        &self.posts[..n.min(self.posts.len())]
    }
    pub fn find_post(&self, slug: &str) -> Option<&Post> {
        self.posts.iter().find(|p| p.slug == slug)
    }
    pub fn projects(&self) -> &[Project] {
        &self.projects
    }
    pub fn featured_projects(&self, n: usize) -> &[Project] {
        &self.projects[..n.min(self.projects.len())]
    }
    pub fn find_project(&self, slug: &str) -> Option<&Project> {
        self.projects.iter().find(|p| p.slug == slug)
    }
    pub fn posts_with_tag(&self, slug: &str) -> Vec<&Post> {
        self.posts
            .iter()
            .filter(|p| p.tags.iter().any(|t| t.slug == slug))
            .collect()
    }
    pub fn projects_with_tag(&self, slug: &str) -> Vec<&Project> {
        self.projects
            .iter()
            .filter(|p| p.tags.iter().any(|t| t.slug == slug))
            .collect()
    }
    pub fn tag_name(&self, slug: &str) -> String {
        self.tag_names.get(slug).cloned().unwrap_or_else(|| title_case(slug))
    }
    pub fn resume(&self) -> &Resume {
        &self.resume
    }
    pub fn profile(&self) -> &Profile {
        &self.profile
    }
}

/// Split front matter from the markdown body (gray_matter 0.3: `Matter::parse` is generic
/// over the target type and returns `ParsedEntity<T>` directly, with `.data: Option<T>`).
fn parse_front_matter<T: serde::de::DeserializeOwned>(raw: &str) -> laravel::Result<(T, String)> {
    use gray_matter::Matter;
    use gray_matter::engine::YAML;

    let matter = Matter::<YAML>::new();
    let parsed = matter.parse::<T>(raw).map_err(|e| laravel::Error::msg(e.to_string()))?;
    let fm = parsed.data.ok_or_else(|| laravel::Error::msg("missing front matter"))?;
    Ok((fm, parsed.content))
}

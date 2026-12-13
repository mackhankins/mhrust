use comrak::options::Plugins;
use comrak::plugins::syntect::SyntectAdapter;
use comrak::{Options, markdown_to_html_with_plugins};

pub struct Markdown {
    adapter: SyntectAdapter,
}

impl Markdown {
    pub fn new() -> Self {
        Self {
            adapter: SyntectAdapter::new(Some("base16-ocean.dark")),
        }
    }

    pub fn to_html(&self, md: &str) -> String {
        let mut options = Options::default();
        options.extension.table = true;
        options.extension.strikethrough = true;
        options.extension.autolink = true;
        options.extension.footnotes = true;

        let mut plugins = Plugins::default();
        plugins.render.codefence_syntax_highlighter = Some(&self.adapter);

        markdown_to_html_with_plugins(md, &options, &plugins)
    }
}

impl Default for Markdown {
    fn default() -> Self {
        Self::new()
    }
}

/// Remove HTML tags, leaving text (for llms-full.txt and word counts).
pub fn strip_html(html: &str) -> String {
    let mut out = String::with_capacity(html.len());
    let mut in_tag = false;
    for c in html.chars() {
        match c {
            '<' => in_tag = true,
            '>' => in_tag = false,
            _ if !in_tag => out.push(c),
            _ => {}
        }
    }
    decode_entities(&out)
}

/// Decode the standard HTML entities comrak emits when escaping `<`, `>`, `&`, `"`, `'`
/// inside code fences. `&amp;` is decoded last so `&amp;lt;` doesn't double-decode into `<`.
fn decode_entities(text: &str) -> String {
    text.replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
        .replace("&apos;", "'")
        .replace("&amp;", "&")
}

/// Words / 200 wpm, rounded up, min 1.
pub fn reading_time(text: &str) -> u32 {
    let words = text.split_whitespace().count();
    (((words as f64) / 200.0).ceil() as u32).max(1)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn renders_markdown_and_highlights_code() {
        let md = Markdown::new();
        let html = md.to_html("# Hi\n\n```rust\nlet x = 1;\n```\n");
        assert!(html.contains("<h1"));
        assert!(html.contains("x")); // code survived highlighting
    }

    #[test]
    fn strips_tags_and_counts_reading_time() {
        assert_eq!(strip_html("<p>hello <b>world</b></p>").trim(), "hello world");
        assert_eq!(reading_time(&"word ".repeat(201)), 2); // ceil(201/200)
        assert_eq!(reading_time("one two"), 1); // min 1
    }

    #[test]
    fn strip_html_decodes_entities_without_double_decoding() {
        assert_eq!(strip_html("<code>Vec&lt;T&gt; &amp;&amp; x</code>"), "Vec<T> && x");
        assert_eq!(
            strip_html("&quot;hi&quot; &#39;there&#39; &apos;you&apos;"),
            "\"hi\" 'there' 'you'"
        );
        // &amp;lt; must decode to literal "&lt;", not "<".
        assert_eq!(strip_html("&amp;lt;"), "&lt;");
    }
}

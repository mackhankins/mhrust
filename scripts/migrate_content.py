#!/usr/bin/env python3
"""One-time, throwaway migration: old Laravel blog DB rows -> flat content files
for the database-less laravel-rust blog.

NOT part of the app. Not referenced anywhere by the app at runtime.

Uses the `psql` CLI (no psycopg2) to pull rows as JSON, and hand-builds YAML
front-matter / TOML output (no PyYAML / tomli_w) to avoid dependency friction
in this environment. R2 image downloads are skipped entirely (no R2 creds
available locally) -- images are handled via local copy + a missing-images
manifest instead. See task-2 instructions for the exact rationale.
"""
from __future__ import annotations

import json
import pathlib
import shutil
import subprocess

ROOT = pathlib.Path("/Users/mackhankins/projects/mhrust")
OLD_PROJECT = pathlib.Path("/Users/mackhankins/projects/mackhankins")
DB = "mhrust_migrate"
MISSING_IMAGES_PATH = ROOT / ".superpowers/sdd/missing-images.txt"


def psql_json(query: str):
    """Run a query via psql and parse the single-row json_agg result."""
    wrapped = f"SELECT COALESCE(json_agg(t), '[]') FROM ({query}) t"
    out = subprocess.run(
        ["psql", "-A", "-t", DB, "-c", wrapped],
        check=True,
        capture_output=True,
        text=True,
    ).stdout
    return json.loads(out)


def tags_for(kind: str) -> dict[int, list[str]]:
    rows = psql_json(
        f"""
        SELECT t.taggable_id AS owner_id, tg.slug AS slug
        FROM taggables t
        JOIN tags tg ON tg.id = t.tag_id
        WHERE t.taggable_type LIKE '%{kind}%'
        ORDER BY t.taggable_id, tg.slug
        """
    )
    m: dict[int, list[str]] = {}
    for row in rows:
        m.setdefault(row["owner_id"], []).append(row["slug"])
    return m


def yaml_scalar(v) -> str:
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, int):
        return str(v)
    if isinstance(v, list):
        return "[" + ", ".join(json.dumps(str(x)) for x in v) + "]"
    if v is None:
        return '""'
    return json.dumps(str(v))


def yaml_frontmatter(fields: dict) -> str:
    lines = ["---"]
    for k, v in fields.items():
        lines.append(f"{k}: {yaml_scalar(v)}")
    lines.append("---\n")
    return "\n".join(lines)


def write_md(path: pathlib.Path, fm: dict, body: str | None):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(yaml_frontmatter(fm) + (body or "").strip() + "\n")


def toml_str(v) -> str:
    return json.dumps(str(v))


def toml_scalar(v) -> str:
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, int):
        return str(v)
    if isinstance(v, list):
        return "[" + ", ".join(toml_str(x) for x in v) + "]"
    return toml_str(v)


def date_only(ts: str | None) -> str:
    if not ts:
        return ""
    return ts.split("T", 1)[0]


def year_month(ts: str | None) -> str:
    if not ts:
        return ""
    # ts like "2021-01-01" or "2021-01-01T00:00:00"
    return ts[:7]


def main():
    content_dir = ROOT / "content"
    posts_dir = content_dir / "posts"
    projects_dir = content_dir / "projects"
    images_dir = ROOT / "public/images"

    post_tags = tags_for("Post")
    proj_tags = tags_for("Project")

    # ---------------- posts ----------------
    posts = psql_json("SELECT * FROM posts ORDER BY id")
    for p in posts:
        fm = {
            "title": p["title"],
            "date": date_only(p["published_at"]),
            "excerpt": p["excerpt"] or "",
            "image": p["featured_image"] or "",
            "tags": post_tags.get(p["id"], []),
            "draft": p["status"] != "published",
        }
        write_md(posts_dir / f'{p["slug"]}.md', fm, p["content"])
    print(f"posts: {len(posts)} written")

    # ---------------- projects ----------------
    projects = psql_json("SELECT * FROM projects ORDER BY sort_order, id")
    for p in projects:
        fm = {
            "name": p["name"],
            "short_description": p["short_description"] or "",
            "url": p["url"] or "",
            "repository_url": p["repository_url"] or "",
            "image": p["featured_image"] or "",
            "screenshots": p["screenshots"] or [],
            "tech_stack": p["tech_stack"] or [],
            "sort_order": p["sort_order"],
            "tags": proj_tags.get(p["id"], []),
            "draft": p["status"] != "published",
        }
        write_md(projects_dir / f'{p["slug"]}.md', fm, p["description"])
    print(f"projects: {len(projects)} written")

    # ---------------- about.toml ----------------
    quick_facts = [
        {"label": "Focus", "value": "Full-stack Development"},
        {"label": "Primary Stack", "value": "Laravel + Livewire"},
        {"label": "Specialty", "value": "Internal Tools"},
    ]
    skills = [
        {"group": "Backend", "items": ["PHP", "Laravel", "Python", "Bash", "Node.js"]},
        {"group": "Frontend", "items": ["Livewire", "Alpine.js", "React", "Tailwind"]},
        {
            "group": "Data & Infrastructure",
            "items": ["MySQL", "PostgreSQL", "Redis", "Docker", "CI/CD"],
        },
        {"group": "Tools & Interests", "items": ["Filament", "Git", "Claude", "Codex"]},
    ]

    work = psql_json(
        "SELECT * FROM work_experiences ORDER BY sort_order, start_date DESC"
    )
    certs = psql_json(
        "SELECT * FROM certifications ORDER BY sort_order, earned_at DESC"
    )

    toml_lines = []
    toml_lines.append("[profile]")
    toml_lines.append(f'name = {toml_str("Mack Hankins")}')
    toml_lines.append(f'eyebrow = {toml_str("Developer & Creator")}')
    toml_lines.append(
        f'tagline = {toml_str("Building tools, applications, and systems that solve real problems.")}'
    )
    toml_lines.append(f'avatar = {toml_str("images/avatar.jpg")}')
    toml_lines.append(f'github = {toml_str("https://github.com/mackhankins")}')
    toml_lines.append(f'x = {toml_str("https://x.com/mackhankins")}')
    toml_lines.append(f'linkedin = {toml_str("https://linkedin.com/in/mackhankins")}')
    toml_lines.append("")

    for qf in quick_facts:
        toml_lines.append("[[profile.quick_facts]]")
        toml_lines.append(f'label = {toml_str(qf["label"])}')
        toml_lines.append(f'value = {toml_str(qf["value"])}')
        toml_lines.append("")

    for sk in skills:
        toml_lines.append("[[profile.skills]]")
        toml_lines.append(f'group = {toml_str(sk["group"])}')
        toml_lines.append(f'items = {toml_scalar(sk["items"])}')
        toml_lines.append("")

    for w in work:
        toml_lines.append("[[work_experiences]]")
        toml_lines.append(f'company = {toml_str(w["company"])}')
        toml_lines.append(f'title = {toml_str(w["title"])}')
        toml_lines.append(f'description = {toml_str(w["description"] or "")}')
        toml_lines.append(f'company_url = {toml_str(w["company_url"] or "")}')
        toml_lines.append(f'start_date = {toml_str(year_month(w["start_date"]))}')
        if w["end_date"]:
            toml_lines.append(f'end_date = {toml_str(year_month(w["end_date"]))}')
        toml_lines.append("")

    for c in certs:
        toml_lines.append("[[certifications]]")
        toml_lines.append(f'name = {toml_str(c["name"])}')
        toml_lines.append(f'issuer = {toml_str(c["issuer"])}')
        toml_lines.append(f'credential_url = {toml_str(c["credential_url"] or "")}')
        toml_lines.append(f'icon = {toml_str(c["icon"] or "")}')
        toml_lines.append(f'earned_at = {toml_str(year_month(c["earned_at"]))}')
        toml_lines.append("")

    content_dir.mkdir(exist_ok=True)
    (content_dir / "about.toml").write_text("\n".join(toml_lines).rstrip() + "\n")
    print(f"about.toml written: {len(work)} work_experiences, {len(certs)} certifications")

    # ---------------- tags.toml ----------------
    tags = psql_json("SELECT slug, name FROM tags ORDER BY slug")
    tag_lines = ["[names]"]
    for t in tags:
        tag_lines.append(f'{t["slug"]} = {toml_str(t["name"])}')
    (content_dir / "tags.toml").write_text("\n".join(tag_lines) + "\n")
    print(f"tags.toml written: {len(tags)} tags")

    # ---------------- images: local copy + missing manifest ----------------
    images_dir.mkdir(parents=True, exist_ok=True)
    (images_dir / "posts").mkdir(parents=True, exist_ok=True)

    local_post_images = sorted(
        (OLD_PROJECT / "storage/app/public/posts").glob("*")
    )
    for src in local_post_images:
        dest = images_dir / "posts" / src.name
        shutil.copy2(src, dest)
        print(f"copied local post image: {src.name}")

    for name in ("avatar.jpg", "og-default.png"):
        src = OLD_PROJECT / "public/images" / name
        if src.exists():
            shutil.copy2(src, images_dir / name)
            print(f"copied {name}")
        else:
            print(f"WARNING: expected {src} not found")

    # Collect every image key referenced by the DB.
    keys: set[str] = set()
    for p in posts:
        if p["featured_image"]:
            keys.add(p["featured_image"])
    for p in projects:
        if p["featured_image"]:
            keys.add(p["featured_image"])
        for s in p["screenshots"] or []:
            keys.add(s)

    missing = sorted(k for k in keys if not (images_dir / k).exists())
    MISSING_IMAGES_PATH.parent.mkdir(parents=True, exist_ok=True)
    MISSING_IMAGES_PATH.write_text("\n".join(missing) + ("\n" if missing else ""))
    print(
        f"images: {len(keys)} referenced, {len(keys) - len(missing)} present, "
        f"{len(missing)} missing (see {MISSING_IMAGES_PATH})"
    )


if __name__ == "__main__":
    main()

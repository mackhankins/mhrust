import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Post, Project } from '@/types';

interface Props {
    name: string;
    slug: string;
    posts: Post[];
    projects: Project[];
}

export default function TagShow({ name, posts, projects }: Props) {
    return (
        <SiteLayout>
            <header className="py-8">
                <p className="text-sm uppercase tracking-widest text-muted">Tag</p>
                <h1 className="text-4xl font-bold">{name}</h1>
                <p className="mt-1 text-muted">
                    {posts.length} posts, {projects.length} projects
                </p>
            </header>
            {posts.length > 0 && (
                <section className="mb-10">
                    <h2 className="mb-3 text-xs uppercase tracking-widest text-muted">Stuff</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {posts.map((p) => (
                            <Link key={p.slug} href={`/blog/${p.slug}`} className="rounded-lg border border-line p-5">
                                <div className="text-xs text-muted">
                                    {p.date} · {p.reading_time} min read
                                </div>
                                <div className="mt-1 font-medium">{p.title}</div>
                                <p className="mt-1 text-muted line-clamp-2">{p.excerpt}</p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
            {projects.length > 0 && (
                <section>
                    <h2 className="mb-3 text-xs uppercase tracking-widest text-muted">Things</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {projects.map((p) => (
                            <Link
                                key={p.slug}
                                href={`/projects/${p.slug}`}
                                className="rounded-lg border border-line p-5"
                            >
                                <div className="font-medium">{p.name}</div>
                                <p className="mt-1 text-muted line-clamp-2">{p.short_description}</p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </SiteLayout>
    );
}

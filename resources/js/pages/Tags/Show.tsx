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
            <header className="py-8 md:py-12">
                <p className="text-eyebrow fade-up">Tagged</p>
                <h1 className="text-page-title mt-3 fade-up" style={{ animationDelay: '70ms' }}>
                    {name}
                </h1>
                <p className="mt-4 text-muted fade-up" style={{ animationDelay: '140ms' }}>
                    {posts.length} {posts.length === 1 ? 'post' : 'posts'} · {projects.length}{' '}
                    {projects.length === 1 ? 'project' : 'projects'}
                </p>
            </header>
            {posts.length === 0 && projects.length === 0 ? (
                <p className="mt-10 border-t border-line pt-10 text-muted">Nothing tagged here yet.</p>
            ) : (
                <div className="space-y-14">
                    {posts.length > 0 && (
                        <section>
                            <h2 className="text-eyebrow border-t border-line pt-8">Stuff</h2>
                            <div className="mt-4 -space-y-px">
                                {posts.map((p) => (
                                    <Link
                                        key={p.slug}
                                        href={`/blog/${p.slug}`}
                                        className="row-link border-t border-line py-6 first:border-t-0"
                                    >
                                        <div className="text-eyebrow">
                                            {p.date} · {p.reading_time} min read
                                        </div>
                                        <div className="row-title mt-2 flex items-center gap-2 text-list-title">
                                            {p.title}
                                            <span className="row-arrow text-base" aria-hidden="true">
                                                →
                                            </span>
                                        </div>
                                        <p className="mt-2 line-clamp-2 text-muted">{p.excerpt}</p>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                    {projects.length > 0 && (
                        <section>
                            <h2 className="text-eyebrow border-t border-line pt-8">Things</h2>
                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                {projects.map((p) => (
                                    <Link
                                        key={p.slug}
                                        href={`/projects/${p.slug}`}
                                        className="surface surface-interactive group flex flex-col p-6"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <h3 className="row-title text-list-title transition-colors group-hover:text-accent">
                                                {p.name}
                                            </h3>
                                            <span className="row-arrow mt-1.5 text-accent" aria-hidden="true">
                                                →
                                            </span>
                                        </div>
                                        <p className="mt-2 text-sm leading-relaxed text-muted">
                                            {p.short_description}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            )}
        </SiteLayout>
    );
}

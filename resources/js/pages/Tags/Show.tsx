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
            <header className="py-6 md:py-10 fade-up">
                <p className="text-eyebrow">Tag</p>
                <h1 className="text-page-title mt-3">{name}</h1>
                <p className="mt-3 text-muted">
                    {posts.length} {posts.length === 1 ? 'post' : 'posts'}, {projects.length}{' '}
                    {projects.length === 1 ? 'project' : 'projects'}
                </p>
            </header>
            {posts.length === 0 && projects.length === 0 ? (
                <p className="mt-10 text-muted">Nothing tagged here yet.</p>
            ) : (
                <>
                    {posts.length > 0 && (
                        <section className="mt-4">
                            <h2 className="text-eyebrow border-t border-line pt-8">Stuff</h2>
                            <div className="mt-4 divide-y divide-line">
                                {posts.map((p) => (
                                    <Link key={p.slug} href={`/blog/${p.slug}`} className="row-link block py-6">
                                        <div className="text-eyebrow !text-[0.72rem]">
                                            {p.date} · {p.reading_time} min read
                                        </div>
                                        <div className="row-title mt-1.5 text-list-title">{p.title}</div>
                                        <p className="mt-2 text-muted line-clamp-2">{p.excerpt}</p>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                    {projects.length > 0 && (
                        <section className="mt-12">
                            <h2 className="text-eyebrow border-t border-line pt-8">Things</h2>
                            <div className="mt-4 divide-y divide-line">
                                {projects.map((p) => (
                                    <Link key={p.slug} href={`/projects/${p.slug}`} className="row-link block py-6">
                                        <div className="row-title text-list-title">{p.name}</div>
                                        <p className="mt-2 text-muted line-clamp-2">{p.short_description}</p>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </>
            )}
        </SiteLayout>
    );
}

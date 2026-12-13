import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Post } from '@/types';

export default function BlogIndex({ posts }: { posts: Post[] }) {
    return (
        <SiteLayout>
            <header className="py-8 md:py-12">
                <p className="text-eyebrow fade-up">Stuff</p>
                <h1 className="text-page-title mt-3 fade-up" style={{ animationDelay: '70ms' }}>
                    Writing &amp; Thoughts
                </h1>
                <p className="mt-4 max-w-prose text-muted fade-up" style={{ animationDelay: '140ms' }}>
                    Essays, notes, and field reports.
                </p>
            </header>
            {posts.length === 0 ? (
                <p className="mt-10 border-t border-line pt-10 text-muted">
                    Nothing published yet — check back soon.
                </p>
            ) : (
                <div className="mt-4 -space-y-px border-t border-line">
                    {posts.map((p, i) => (
                        <Link
                            key={p.slug}
                            href={`/blog/${p.slug}`}
                            className="row-link fade-up border-t border-line first:border-t-0"
                            style={{ animationDelay: `${90 + i * 60}ms` }}
                        >
                            <div className="flex flex-col gap-5 py-7 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
                                <div className="min-w-0 flex-1">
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
                                    {p.tags.length > 0 && (
                                        <div className="mt-3.5 flex flex-wrap gap-2">
                                            {p.tags.map((t) => (
                                                <span key={t.slug} className="chip">
                                                    {t.name}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {p.image && (
                                    <img
                                        src={p.image}
                                        alt=""
                                        loading="lazy"
                                        className="h-28 w-full flex-none rounded-lg border border-line object-cover sm:w-48"
                                    />
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </SiteLayout>
    );
}

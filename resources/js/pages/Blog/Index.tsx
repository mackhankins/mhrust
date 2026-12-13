import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Post } from '@/types';

export default function BlogIndex({ posts }: { posts: Post[] }) {
    return (
        <SiteLayout>
            <header className="py-6 md:py-10 fade-up">
                <p className="text-eyebrow">Stuff</p>
                <h1 className="text-page-title mt-3">Writing &amp; Thoughts</h1>
                <p className="mt-3 max-w-prose text-muted">Essays, notes, and field reports.</p>
            </header>
            {posts.length === 0 ? (
                <p className="mt-10 text-muted">Nothing published yet — check back soon.</p>
            ) : (
                <div className="mt-6 divide-y divide-line border-t border-line">
                    {posts.map((p) => (
                        <Link
                            key={p.slug}
                            href={`/blog/${p.slug}`}
                            className="row-link flex flex-col gap-4 py-7 sm:flex-row sm:items-start sm:justify-between sm:gap-10"
                        >
                            <div className="flex-1">
                                <div className="text-eyebrow !text-[0.72rem]">
                                    {p.date} · {p.reading_time} min read
                                </div>
                                <div className="row-title mt-1.5 text-list-title">{p.title}</div>
                                <p className="mt-2 text-muted line-clamp-2">{p.excerpt}</p>
                                {p.tags.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-2">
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
                                    className="h-28 w-full flex-none rounded-lg object-cover sm:w-44"
                                />
                            )}
                        </Link>
                    ))}
                </div>
            )}
        </SiteLayout>
    );
}

import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Post } from '@/types';

export default function BlogIndex({ posts }: { posts: Post[] }) {
    return (
        <SiteLayout>
            <header className="py-8">
                <p className="text-sm uppercase tracking-widest text-muted">Stuff</p>
                <h1 className="text-4xl font-bold">Writing &amp; Thoughts</h1>
            </header>
            {posts.length === 0 ? (
                <p className="text-muted">No posts published yet.</p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {posts.map((p) => (
                        <Link key={p.slug} href={`/blog/${p.slug}`} className="rounded-lg border border-line p-5">
                            {p.image && (
                                <img src={p.image} alt="" className="mb-3 aspect-video w-full rounded object-cover" />
                            )}
                            <div className="text-xs text-muted">
                                {p.date} · {p.reading_time} min read
                            </div>
                            <div className="mt-1 text-lg font-medium">{p.title}</div>
                            <p className="mt-1 text-muted line-clamp-3">{p.excerpt}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {p.tags.map((t) => (
                                    <span key={t.slug} className="rounded bg-panel px-2 py-0.5 text-xs text-muted">
                                        {t.name}
                                    </span>
                                ))}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </SiteLayout>
    );
}

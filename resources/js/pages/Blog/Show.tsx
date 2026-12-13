import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Post } from '@/types';

export default function BlogShow({ post }: { post: Post }) {
    return (
        <SiteLayout>
            <article className="mx-auto max-w-2xl">
                <Link href="/blog" className="text-sm text-muted">
                    ← All stuff
                </Link>
                <header className="mt-4">
                    <div className="text-sm text-muted">
                        {post.date} · {post.reading_time} min read
                    </div>
                    <h1 className="mt-2 text-4xl font-bold">{post.title}</h1>
                    {post.excerpt && <p className="mt-3 text-lg text-muted">{post.excerpt}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                        {post.tags.map((t) => (
                            <Link
                                key={t.slug}
                                href={`/tags/${t.slug}`}
                                className="rounded bg-panel px-2 py-0.5 text-xs"
                            >
                                {t.name}
                            </Link>
                        ))}
                    </div>
                </header>
                {post.image && <img src={post.image} alt="" className="mt-6 w-full rounded-lg" />}
                <div className="prose mt-8" dangerouslySetInnerHTML={{ __html: post.content_html }} />
                <Link href="/blog" className="mt-10 inline-block text-sm text-muted">
                    ← Back to all stuff
                </Link>
            </article>
        </SiteLayout>
    );
}

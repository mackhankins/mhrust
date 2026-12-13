import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Post } from '@/types';

export default function BlogShow({ post }: { post: Post }) {
    return (
        <SiteLayout>
            <article className="mx-auto max-w-[40rem]">
                <Link href="/blog" className="link-ghost text-sm">
                    ← All stuff
                </Link>
                <header className="mt-6 fade-up">
                    <div className="text-eyebrow !text-[0.72rem]">
                        {post.date} · {post.reading_time} min read
                    </div>
                    <h1 className="text-page-title mt-3">{post.title}</h1>
                    {post.excerpt && (
                        <p className="mt-4 font-serif text-xl italic leading-snug text-muted">{post.excerpt}</p>
                    )}
                    {post.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {post.tags.map((t) => (
                                <Link key={t.slug} href={`/tags/${t.slug}`} className="chip">
                                    {t.name}
                                </Link>
                            ))}
                        </div>
                    )}
                </header>
                {post.image && <img src={post.image} alt="" className="mt-8 w-full rounded-xl" />}
                <div className="prose mt-10" dangerouslySetInnerHTML={{ __html: post.content_html }} />
                <Link href="/blog" className="link-ghost mt-12 inline-block border-t border-line pt-6 text-sm">
                    ← Back to all stuff
                </Link>
            </article>
        </SiteLayout>
    );
}

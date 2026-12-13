import { Link } from '@inertiajs/react';

import ReadingProgress from '@/ReadingProgress';
import SiteLayout from '@/layouts/SiteLayout';
import type { Post } from '@/types';

export default function BlogShow({ post }: { post: Post }) {
    return (
        <SiteLayout>
            <ReadingProgress />
            <article className="mx-auto max-w-[40rem]">
                <Link href="/blog" className="link-ghost ulink text-sm">
                    ← All stuff
                </Link>
                <header className="mt-7 fade-up">
                    <div className="text-eyebrow">
                        {post.date} · {post.reading_time} min read
                    </div>
                    <h1 className="text-page-title mt-3.5">{post.title}</h1>
                    {post.excerpt && <p className="lede mt-5">{post.excerpt}</p>}
                    {post.tags.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                            {post.tags.map((t) => (
                                <Link key={t.slug} href={`/tags/${t.slug}`} className="chip">
                                    {t.name}
                                </Link>
                            ))}
                        </div>
                    )}
                </header>
                {post.image && (
                    <img
                        src={post.image}
                        alt=""
                        className="mt-9 w-full rounded-xl border border-line md:-mx-10 md:w-[calc(100%+5rem)] md:max-w-none"
                    />
                )}
                <div
                    className="prose mt-10"
                    dangerouslySetInnerHTML={{ __html: post.content_html }}
                />
                <footer className="mt-14 border-t border-line pt-7">
                    {post.tags.length > 0 && (
                        <div className="mb-6 flex flex-wrap gap-2">
                            {post.tags.map((t) => (
                                <Link key={t.slug} href={`/tags/${t.slug}`} className="chip">
                                    {t.name}
                                </Link>
                            ))}
                        </div>
                    )}
                    <Link href="/blog" className="link-ghost ulink inline-block text-sm">
                        ← Back to all stuff
                    </Link>
                </footer>
            </article>
        </SiteLayout>
    );
}

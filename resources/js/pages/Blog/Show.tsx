import { Link } from '@inertiajs/react';

import ReadingProgress from '@/ReadingProgress';
import SiteLayout from '@/layouts/SiteLayout';
import type { Post } from '@/types';

export default function BlogShow({ post }: { post: Post }) {
    return (
        <SiteLayout>
            <ReadingProgress />
            <article className="mx-auto max-w-[40rem] lg:max-w-[52rem]">
                <Link href="/blog" className="link-ghost ulink text-sm">
                    ← All stuff
                </Link>

                <div className="mt-7 lg:grid lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-x-10">
                    {/* Margin rail — meta hangs left on wide screens, stacks above the
                        title on narrow screens */}
                    <aside className="mb-8 lg:mb-0 lg:pt-1.5 lg:text-right">
                        <div className="lg:sticky lg:top-24">
                            <div className="text-eyebrow">{post.date}</div>
                            <div className="text-eyebrow mt-1.5">{post.reading_time} min read</div>
                            {post.tags.length > 0 && (
                                <div className="mt-4 flex flex-wrap gap-2 lg:justify-end">
                                    {post.tags.map((t) => (
                                        <Link key={t.slug} href={`/tags/${t.slug}`} className="chip">
                                            {t.name}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </aside>

                    <div className="min-w-0">
                        <header className="fade-up">
                            <h1 className="text-page-title">{post.title}</h1>
                            {post.excerpt && <p className="lede mt-5">{post.excerpt}</p>}
                        </header>
                        {post.image && (
                            <img
                                src={post.image}
                                alt=""
                                className="mt-9 w-full rounded-xl border border-line md:-mx-6 md:w-[calc(100%+3rem)] md:max-w-none"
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
                                        <Link
                                            key={t.slug}
                                            href={`/tags/${t.slug}`}
                                            className="chip"
                                        >
                                            {t.name}
                                        </Link>
                                    ))}
                                </div>
                            )}
                            <Link href="/blog" className="link-ghost ulink inline-block text-sm">
                                ← Back to all stuff
                            </Link>
                        </footer>
                    </div>
                </div>
            </article>
        </SiteLayout>
    );
}

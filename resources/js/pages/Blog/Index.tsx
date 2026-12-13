import { Link } from '@inertiajs/react';

import Reveal from '@/Reveal';
import SiteLayout from '@/layouts/SiteLayout';
import type { Post } from '@/types';

const ord = (i: number) => String(i + 1).padStart(2, '0');

export default function BlogIndex({ posts }: { posts: Post[] }) {
    return (
        <SiteLayout>
            <header className="py-8 md:py-12">
                <hr className="rule-top fade-up" />
                <p className="text-eyebrow fade-up py-3">Stuff — Writing &amp; Thoughts</p>
                <hr className="rule-bottom fade-up" style={{ animationDelay: '40ms' }} />
                <h1 className="text-page-title mt-7 fade-up" style={{ animationDelay: '80ms' }}>
                    Essays, notes <span className="hero-amp">&amp;</span> field reports
                </h1>
                <p className="lede mt-5 max-w-[34rem] fade-up" style={{ animationDelay: '150ms' }}>
                    Things worth writing down from the workbench.
                </p>
            </header>
            {posts.length === 0 ? (
                <p className="mt-6 border-t border-line pt-10 font-serif text-xl text-muted italic">
                    Nothing published yet — the first entry is on its way.
                </p>
            ) : (
                <div className="index mt-4 border-t border-line">
                    {posts.map((p, i) => (
                        <Reveal
                            key={p.slug}
                            className={`index-item ${i === 0 ? 'index-item--lede' : ''}`}
                            delay={i * 60}
                        >
                            <Link href={`/blog/${p.slug}`} className="index-link">
                                <span className="index-num">{ord(i)}</span>
                                <span className="min-w-0">
                                    <span className="text-eyebrow block">
                                        {p.date} · {p.reading_time} min read
                                    </span>
                                    <span className="index-title block">{p.title}</span>
                                    <span className="mt-2 block line-clamp-2 text-muted">
                                        {p.excerpt}
                                    </span>
                                    {p.image && (
                                        <img
                                            src={p.image}
                                            alt=""
                                            loading="lazy"
                                            className="index-thumb"
                                        />
                                    )}
                                    {p.tags.length > 0 && (
                                        <span className="mt-3.5 flex flex-wrap gap-2">
                                            {p.tags.map((t) => (
                                                <span key={t.slug} className="chip">
                                                    {t.name}
                                                </span>
                                            ))}
                                        </span>
                                    )}
                                </span>
                                <span className="index-arrow" aria-hidden="true">
                                    →
                                </span>
                            </Link>
                        </Reveal>
                    ))}
                </div>
            )}
        </SiteLayout>
    );
}

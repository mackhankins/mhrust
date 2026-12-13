import { Link } from '@inertiajs/react';

import Reveal from '@/Reveal';
import SiteLayout from '@/layouts/SiteLayout';
import type { Post, Project } from '@/types';

interface Props {
    name: string;
    slug: string;
    posts: Post[];
    projects: Project[];
}

const ord = (i: number) => String(i + 1).padStart(2, '0');

export default function TagShow({ name, posts, projects }: Props) {
    return (
        <SiteLayout>
            <header className="py-8 md:py-12">
                <hr className="rule-top fade-up" />
                <p className="text-eyebrow fade-up py-3">Tagged</p>
                <hr className="rule-bottom fade-up" style={{ animationDelay: '40ms' }} />
                <h1 className="text-page-title mt-7 fade-up" style={{ animationDelay: '80ms' }}>
                    {name}
                </h1>
                <p className="lede mt-5 fade-up" style={{ animationDelay: '150ms' }}>
                    {posts.length} {posts.length === 1 ? 'entry' : 'entries'} · {projects.length}{' '}
                    {projects.length === 1 ? 'thing' : 'things'}
                </p>
            </header>
            {posts.length === 0 && projects.length === 0 ? (
                <p className="mt-6 border-t border-line pt-10 font-serif text-xl text-muted italic">
                    Nothing tagged here yet.
                </p>
            ) : (
                <div className="space-y-14">
                    {posts.length > 0 && (
                        <section>
                            <h2 className="text-eyebrow text-eyebrow-accent border-t border-line pt-8">
                                Stuff
                            </h2>
                            <div className="index mt-4">
                                {posts.map((p, i) => (
                                    <Reveal key={p.slug} className="index-item" delay={i * 60}>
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
                                            </span>
                                            <span className="index-arrow" aria-hidden="true">
                                                →
                                            </span>
                                        </Link>
                                    </Reveal>
                                ))}
                            </div>
                        </section>
                    )}
                    {projects.length > 0 && (
                        <section>
                            <h2 className="text-eyebrow text-eyebrow-accent border-t border-line pt-8">
                                Things
                            </h2>
                            <div className="index mt-4">
                                {projects.map((p, i) => (
                                    <Reveal key={p.slug} className="index-item" delay={i * 60}>
                                        <Link href={`/projects/${p.slug}`} className="index-link">
                                            <span className="index-num">{ord(i)}</span>
                                            <span className="min-w-0">
                                                <span className="index-title block">{p.name}</span>
                                                <span className="mt-2 block text-muted">
                                                    {p.short_description}
                                                </span>
                                            </span>
                                            <span className="index-arrow" aria-hidden="true">
                                                →
                                            </span>
                                        </Link>
                                    </Reveal>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            )}
        </SiteLayout>
    );
}

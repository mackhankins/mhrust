import { Link } from '@inertiajs/react';

import Reveal from '@/Reveal';
import SiteLayout from '@/layouts/SiteLayout';
import type { Project } from '@/types';

const ord = (i: number) => String(i + 1).padStart(2, '0');

export default function ProjectsIndex({ projects }: { projects: Project[] }) {
    return (
        <SiteLayout>
            <header className="py-8 md:py-12">
                <hr className="rule-top fade-up" />
                <p className="text-eyebrow fade-up py-3">Things — Products &amp; Experiments</p>
                <hr className="rule-bottom fade-up" style={{ animationDelay: '40ms' }} />
                <h1 className="text-page-title mt-7 fade-up" style={{ animationDelay: '80ms' }}>
                    Things I&apos;ve built
                </h1>
                <p className="lede mt-5 max-w-[34rem] fade-up" style={{ animationDelay: '150ms' }}>
                    Products, experiments, and side projects — in roughly reverse order.
                </p>
            </header>
            {projects.length === 0 ? (
                <p className="mt-6 border-t border-line pt-10 font-serif text-xl text-muted italic">
                    Nothing here yet — check back soon.
                </p>
            ) : (
                <div className="index mt-4 border-t border-line">
                    {projects.map((p, i) => (
                        <Reveal
                            key={p.slug}
                            className={`index-item ${i === 0 ? 'index-item--lede' : ''}`}
                            delay={i * 60}
                        >
                            <Link href={`/projects/${p.slug}`} className="index-link">
                                <span className="index-num">{ord(i)}</span>
                                <span className="min-w-0">
                                    <span className="index-title block">{p.name}</span>
                                    <span className="mt-2 block text-muted">
                                        {p.short_description}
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
                                            {p.tags.slice(0, 4).map((t) => (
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

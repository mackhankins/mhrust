import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Project } from '@/types';

export default function ProjectsIndex({ projects }: { projects: Project[] }) {
    return (
        <SiteLayout>
            <header className="py-8 md:py-12">
                <p className="text-eyebrow fade-up">Things</p>
                <h1 className="text-page-title mt-3 fade-up" style={{ animationDelay: '70ms' }}>
                    Things I&apos;ve built
                </h1>
                <p className="mt-4 max-w-prose text-muted fade-up" style={{ animationDelay: '140ms' }}>
                    Products, experiments, and side projects.
                </p>
            </header>
            {projects.length === 0 ? (
                <p className="mt-10 border-t border-line pt-10 text-muted">
                    Nothing here yet — check back soon.
                </p>
            ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {projects.map((p, i) => (
                        <Link
                            key={p.slug}
                            href={`/projects/${p.slug}`}
                            className="surface surface-interactive group fade-up flex flex-col overflow-hidden"
                            style={{ animationDelay: `${90 + i * 60}ms` }}
                        >
                            {p.image && (
                                <div className="overflow-hidden border-b border-line">
                                    <img
                                        src={p.image}
                                        alt=""
                                        loading="lazy"
                                        className="aspect-[16/9] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                                    />
                                </div>
                            )}
                            <div className="flex flex-1 flex-col p-6">
                                <div className="flex items-start justify-between gap-3">
                                    <h2 className="row-title text-list-title transition-colors group-hover:text-accent">
                                        {p.name}
                                    </h2>
                                    <span className="row-arrow mt-1.5 text-accent" aria-hidden="true">
                                        →
                                    </span>
                                </div>
                                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                                    {p.short_description}
                                </p>
                                {p.tags.length > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {p.tags.slice(0, 4).map((t) => (
                                            <span key={t.slug} className="chip">
                                                {t.name}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </SiteLayout>
    );
}

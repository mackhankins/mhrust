import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Project } from '@/types';

export default function ProjectsIndex({ projects }: { projects: Project[] }) {
    return (
        <SiteLayout>
            <header className="py-6 md:py-10 fade-up">
                <p className="text-eyebrow">Things</p>
                <h1 className="text-page-title mt-3">Things I&apos;ve built</h1>
                <p className="mt-3 max-w-prose text-muted">Products, experiments, and side projects.</p>
            </header>
            {projects.length === 0 ? (
                <p className="mt-10 text-muted">Nothing here yet — check back soon.</p>
            ) : (
                <div className="mt-6 divide-y divide-line border-t border-line">
                    {projects.map((p) => (
                        <Link
                            key={p.slug}
                            href={`/projects/${p.slug}`}
                            className="row-link flex flex-col gap-4 py-7 sm:flex-row sm:items-start sm:justify-between sm:gap-10"
                        >
                            <div className="flex-1">
                                <div className="row-title text-list-title">{p.name}</div>
                                <p className="mt-2 text-muted line-clamp-2">{p.short_description}</p>
                                {p.tags.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {p.tags.slice(0, 4).map((t) => (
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

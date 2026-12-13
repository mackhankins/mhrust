import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Project } from '@/types';

export default function ProjectsIndex({ projects }: { projects: Project[] }) {
    return (
        <SiteLayout>
            <header className="py-8">
                <p className="text-sm uppercase tracking-widest text-muted">Things</p>
                <h1 className="text-4xl font-bold">Things I&apos;ve built</h1>
            </header>
            {projects.length === 0 ? (
                <p className="text-muted">Nothing here yet.</p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {projects.map((p) => (
                        <Link key={p.slug} href={`/projects/${p.slug}`} className="rounded-lg border border-line p-5">
                            {p.image && (
                                <img src={p.image} alt="" className="mb-3 aspect-video w-full rounded object-cover" />
                            )}
                            <div className="text-lg font-medium">{p.name}</div>
                            <p className="mt-1 text-muted line-clamp-2">{p.short_description}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {p.tags.slice(0, 4).map((t) => (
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

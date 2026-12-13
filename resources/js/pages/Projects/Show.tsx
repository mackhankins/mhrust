import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Project } from '@/types';

export default function ProjectShow({ project }: { project: Project }) {
    return (
        <SiteLayout>
            <article className="mx-auto max-w-2xl">
                <Link href="/projects" className="text-sm text-muted">
                    ← All things
                </Link>
                <header className="mt-4">
                    <h1 className="text-4xl font-bold">{project.name}</h1>
                    <p className="mt-2 text-lg text-muted">{project.short_description}</p>
                    <div className="mt-3 flex gap-4 text-sm">
                        {project.url && (
                            <a href={project.url} target="_blank" rel="noreferrer" className="text-accent">
                                Visit Project
                            </a>
                        )}
                        {project.repository_url && (
                            <a href={project.repository_url} target="_blank" rel="noreferrer" className="text-accent">
                                Source Code
                            </a>
                        )}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {project.tags.map((t) => (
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
                {project.image && <img src={project.image} alt="" className="mt-6 w-full rounded-lg" />}
                <div className="prose mt-8" dangerouslySetInnerHTML={{ __html: project.content_html }} />
                {project.tech_stack.length > 0 && (
                    <p className="mt-6 font-mono text-sm text-muted">Built with: {project.tech_stack.join(' · ')}</p>
                )}
                {project.screenshots.length > 0 && (
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {project.screenshots.map((s) => (
                            <img key={s} src={s} alt="" className="aspect-square w-full rounded object-cover" />
                        ))}
                    </div>
                )}
                <Link href="/projects" className="mt-10 inline-block text-sm text-muted">
                    ← Back to all things
                </Link>
            </article>
        </SiteLayout>
    );
}

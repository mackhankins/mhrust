import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Project } from '@/types';

export default function ProjectShow({ project }: { project: Project }) {
    return (
        <SiteLayout>
            <article className="mx-auto max-w-[40rem]">
                <Link href="/projects" className="link-ghost text-sm">
                    ← All things
                </Link>
                <header className="mt-6 fade-up">
                    <h1 className="text-page-title">{project.name}</h1>
                    <p className="mt-4 font-serif text-xl italic leading-snug text-muted">
                        {project.short_description}
                    </p>
                    {(project.url || project.repository_url) && (
                        <div className="mt-4 flex gap-6 text-sm">
                            {project.url && (
                                <a href={project.url} target="_blank" rel="noreferrer" className="link-accent">
                                    Visit Project ↗
                                </a>
                            )}
                            {project.repository_url && (
                                <a
                                    href={project.repository_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="link-accent"
                                >
                                    Source Code ↗
                                </a>
                            )}
                        </div>
                    )}
                    {project.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {project.tags.map((t) => (
                                <Link key={t.slug} href={`/tags/${t.slug}`} className="chip">
                                    {t.name}
                                </Link>
                            ))}
                        </div>
                    )}
                </header>
                {project.image && <img src={project.image} alt="" className="mt-8 w-full rounded-xl" />}
                <div className="prose mt-10" dangerouslySetInnerHTML={{ __html: project.content_html }} />
                {project.tech_stack.length > 0 && (
                    <p className="mt-8 border-t border-line pt-6 text-sm text-muted">
                        <span className="text-ink">Built with</span> — {project.tech_stack.join(' · ')}
                    </p>
                )}
                {project.screenshots.length > 0 && (
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {project.screenshots.map((s) => (
                            <img
                                key={s}
                                src={s}
                                alt=""
                                className="aspect-square w-full rounded-lg border border-line object-cover"
                            />
                        ))}
                    </div>
                )}
                <Link href="/projects" className="link-ghost mt-12 inline-block border-t border-line pt-6 text-sm">
                    ← Back to all things
                </Link>
            </article>
        </SiteLayout>
    );
}

import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Project } from '@/types';

export default function ProjectShow({ project }: { project: Project }) {
    return (
        <SiteLayout>
            <article className="mx-auto max-w-[40rem]">
                <Link href="/projects" className="link-ghost ulink text-sm">
                    ← All things
                </Link>
                <header className="mt-7 fade-up">
                    <h1 className="text-page-title">{project.name}</h1>
                    <p className="lede mt-5">{project.short_description}</p>
                    {(project.url || project.repository_url) && (
                        <div className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-sm">
                            {project.url && (
                                <a
                                    href={project.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="link-accent font-medium"
                                >
                                    Visit Project ↗
                                </a>
                            )}
                            {project.repository_url && (
                                <a
                                    href={project.repository_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="link-accent font-medium"
                                >
                                    Source Code ↗
                                </a>
                            )}
                        </div>
                    )}
                    {project.tags.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                            {project.tags.map((t) => (
                                <Link key={t.slug} href={`/tags/${t.slug}`} className="chip">
                                    {t.name}
                                </Link>
                            ))}
                        </div>
                    )}
                </header>
                {project.image && (
                    <img
                        src={project.image}
                        alt=""
                        className="mt-9 w-full rounded-xl border border-line md:-mx-10 md:w-[calc(100%+5rem)] md:max-w-none"
                    />
                )}
                <div
                    className="prose mt-10"
                    dangerouslySetInnerHTML={{ __html: project.content_html }}
                />
                {project.tech_stack.length > 0 && (
                    <div className="mt-10 border-t border-line pt-7">
                        <p className="text-eyebrow">Built with</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {project.tech_stack.map((t) => (
                                <span key={t} className="chip">
                                    {t}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
                {project.screenshots.length > 0 && (
                    <div className="mt-10 border-t border-line pt-7">
                        <p className="text-eyebrow">Screenshots</p>
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:-mx-10 md:w-[calc(100%+5rem)]">
                            {project.screenshots.map((s) => (
                                <img key={s} src={s} alt="" loading="lazy" className="gallery-img" />
                            ))}
                        </div>
                    </div>
                )}
                <footer className="mt-14 border-t border-line pt-7">
                    <Link href="/projects" className="link-ghost ulink inline-block text-sm">
                        ← Back to all things
                    </Link>
                </footer>
            </article>
        </SiteLayout>
    );
}

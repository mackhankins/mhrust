import { Link } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Project } from '@/types';

export default function ProjectShow({ project }: { project: Project }) {
    return (
        <SiteLayout>
            <article className="mx-auto max-w-[40rem] lg:max-w-[52rem]">
                <Link href="/projects" className="link-ghost ulink text-sm">
                    ← All things
                </Link>

                <div className="mt-7 lg:grid lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-x-10">
                    {/* Margin rail — links + tags hang left on wide screens */}
                    <aside className="mb-8 lg:mb-0 lg:pt-1.5 lg:text-right">
                        <div className="lg:sticky lg:top-24 space-y-5">
                            {(project.url || project.repository_url) && (
                                <div className="flex flex-col gap-2 text-sm lg:items-end">
                                    {project.url && (
                                        <a
                                            href={project.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="link-accent font-medium"
                                        >
                                            Visit ↗
                                        </a>
                                    )}
                                    {project.repository_url && (
                                        <a
                                            href={project.repository_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="link-accent font-medium"
                                        >
                                            Source ↗
                                        </a>
                                    )}
                                </div>
                            )}
                            {project.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2 lg:justify-end">
                                    {project.tags.map((t) => (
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
                            <h1 className="text-page-title">{project.name}</h1>
                            <p className="lede mt-5">{project.short_description}</p>
                        </header>
                        {project.image && (
                            <img
                                src={project.image}
                                alt=""
                                className="mt-9 w-full rounded-xl border border-line md:-mx-6 md:w-[calc(100%+3rem)] md:max-w-none"
                            />
                        )}
                        <div
                            className="prose mt-10"
                            dangerouslySetInnerHTML={{ __html: project.content_html }}
                        />
                        {project.tech_stack.length > 0 && (
                            <div className="mt-10 border-t border-line pt-7">
                                <p className="text-eyebrow text-eyebrow-accent">Built with</p>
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
                                <p className="text-eyebrow text-eyebrow-accent">Screenshots</p>
                                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {project.screenshots.map((s) => (
                                        <img
                                            key={s}
                                            src={s}
                                            alt=""
                                            loading="lazy"
                                            className="gallery-img"
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                        <footer className="mt-14 border-t border-line pt-7">
                            <Link href="/projects" className="link-ghost ulink inline-block text-sm">
                                ← Back to all things
                            </Link>
                        </footer>
                    </div>
                </div>
            </article>
        </SiteLayout>
    );
}

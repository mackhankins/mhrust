import { Link, usePage } from '@inertiajs/react';

import SiteLayout from '@/layouts/SiteLayout';
import type { Post, Project, Resume } from '@/types';

interface Props {
    posts: Post[];
    projects: Project[];
    resume: Resume;
}

export default function Home({ posts, projects, resume }: Props) {
    const profile = usePage().props.profile;
    return (
        <SiteLayout>
            <section className="pt-10 pb-14 md:pt-20 md:pb-20">
                <p className="text-eyebrow fade-up">{profile.eyebrow}</p>
                <h1 className="text-hero mt-5 fade-up" style={{ animationDelay: '70ms' }}>
                    Stuff <span className="hero-amp">&amp;</span> Things
                </h1>
                <span className="hero-rule mt-6" />
                <p
                    className="mt-6 max-w-[34rem] text-lg text-muted fade-up"
                    style={{ animationDelay: '140ms' }}
                >
                    {profile.tagline}
                </p>
                <div
                    className="mt-9 flex flex-wrap items-center gap-7 fade-up"
                    style={{ animationDelay: '210ms' }}
                >
                    <Link
                        href="/blog"
                        className="group inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-[0_1px_2px_rgba(37,99,235,.25)] transition-transform duration-200 hover:-translate-y-0.5 dark:text-[#101114]"
                    >
                        Read Stuff
                        <span className="transition-transform duration-200 group-hover:translate-x-1">
                            →
                        </span>
                    </Link>
                    <Link href="/projects" className="ulink text-sm text-muted hover:text-ink">
                        View Things
                    </Link>
                </div>
            </section>

            <section className="border-t border-line py-12 md:py-16">
                <h2 className="text-eyebrow">Latest Stuff</h2>
                <div className="mt-7 -space-y-px">
                    {posts.map((p, i) => (
                        <Link
                            key={p.slug}
                            href={`/blog/${p.slug}`}
                            className={`row-link fade-up border-t border-line first:border-t-0 ${
                                i === 0 ? 'py-7' : 'py-6'
                            }`}
                            style={{ animationDelay: `${120 + i * 70}ms` }}
                        >
                            <div className="flex items-baseline justify-between gap-6">
                                <div className="min-w-0">
                                    <div className="text-eyebrow">
                                        {p.date} · {p.reading_time} min read
                                    </div>
                                    <div
                                        className={`row-title mt-2 font-serif ${
                                            i === 0 ? 'text-2xl md:text-[1.9rem]' : 'text-xl'
                                        }`}
                                    >
                                        {p.title}
                                    </div>
                                    <p className="mt-2 line-clamp-2 text-muted">{p.excerpt}</p>
                                </div>
                                <span className="row-arrow mt-1 shrink-0 text-lg" aria-hidden="true">
                                    →
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="border-t border-line py-12 md:py-16">
                <h2 className="text-eyebrow">Featured Things</h2>
                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                    {projects.map((p) => (
                        <Link
                            key={p.slug}
                            href={`/projects/${p.slug}`}
                            className="surface surface-interactive group flex flex-col p-6"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <h3 className="row-title font-sans text-lg font-semibold tracking-tight transition-colors group-hover:text-accent">
                                    {p.name}
                                </h3>
                                <span className="row-arrow mt-1 text-accent" aria-hidden="true">
                                    →
                                </span>
                            </div>
                            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                                {p.short_description}
                            </p>
                            {p.tech_stack.length > 0 && (
                                <div className="mt-4 text-[0.78rem] tracking-wide text-faint">
                                    {p.tech_stack.slice(0, 4).join('  ·  ')}
                                </div>
                            )}
                        </Link>
                    ))}
                </div>
            </section>

            <section
                id="about"
                className="grid scroll-mt-24 gap-12 border-t border-line py-12 md:grid-cols-3 md:py-16"
            >
                <div className="md:col-span-2">
                    <h2 className="text-eyebrow">About</h2>
                    <div className="mt-7 space-y-10">
                        <div>
                            <h3 className="text-list-title">Experience</h3>
                            <div className="timeline mt-6 space-y-7">
                                {resume.work_experiences.map((e, i) => (
                                    <div key={i} className="timeline-item">
                                        <div className="text-eyebrow">
                                            {e.start_date} — {e.end_date ?? 'Present'}
                                        </div>
                                        <div className="mt-1.5 font-medium">
                                            {e.title}
                                            <span className="text-faint"> · </span>
                                            {e.company_url ? (
                                                <a href={e.company_url} className="link-accent">
                                                    {e.company}
                                                </a>
                                            ) : (
                                                e.company
                                            )}
                                        </div>
                                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                            {e.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-list-title">Certifications</h3>
                            <ul className="mt-5 space-y-3">
                                {resume.certifications.map((c, i) => (
                                    <li key={i} className="flex flex-wrap items-baseline gap-x-2 text-sm">
                                        {c.credential_url ? (
                                            <a href={c.credential_url} className="link-accent font-medium">
                                                {c.name}
                                            </a>
                                        ) : (
                                            <span className="font-medium">{c.name}</span>
                                        )}
                                        <span className="text-faint">
                                            {c.issuer} · {c.earned_at}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
                <aside className="space-y-9 md:border-l md:border-line md:pl-10">
                    {profile.quick_facts.length > 0 && (
                        <div>
                            <h3 className="text-eyebrow">Quick Facts</h3>
                            <dl className="mt-5 space-y-2.5 text-sm">
                                {profile.quick_facts.map((f, i) => (
                                    <div key={i} className="flex justify-between gap-4 border-b border-line pb-2.5">
                                        <dt className="text-faint">{f.label}</dt>
                                        <dd className="text-right font-medium">{f.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    )}
                    {profile.skills.length > 0 && (
                        <div>
                            <h3 className="text-eyebrow">Skills</h3>
                            <ul className="mt-5 space-y-4 text-sm">
                                {profile.skills.map((g, i) => (
                                    <li key={i}>
                                        <div className="font-medium">{g.group}</div>
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {g.items.map((item) => (
                                                <span key={item} className="chip">
                                                    {item}
                                                </span>
                                            ))}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </aside>
            </section>
        </SiteLayout>
    );
}

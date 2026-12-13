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
            <section className="py-10 md:py-16">
                <p className="text-eyebrow fade-up">{profile.eyebrow}</p>
                <h1 className="text-hero mt-4 fade-up" style={{ animationDelay: '60ms' }}>
                    Stuff &amp; Things
                </h1>
                <p className="mt-5 max-w-prose text-muted fade-up" style={{ animationDelay: '120ms' }}>
                    {profile.tagline}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-6 fade-up" style={{ animationDelay: '180ms' }}>
                    <Link href="/blog" className="link-accent underline-offset-4 hover:underline">
                        Read Stuff →
                    </Link>
                    <Link href="/projects" className="link-ghost">
                        View Things
                    </Link>
                </div>
            </section>

            <section className="py-10 md:py-14 border-t border-line">
                <h2 className="text-eyebrow">Latest Stuff</h2>
                <div className="mt-6 divide-y divide-line">
                    {posts.map((p, i) => (
                        <Link
                            key={p.slug}
                            href={`/blog/${p.slug}`}
                            className={`row-link py-6 ${i === 0 ? 'sm:flex sm:items-baseline sm:justify-between sm:gap-8' : ''}`}
                        >
                            <div className={i === 0 ? 'sm:max-w-xl' : ''}>
                                <div className="text-eyebrow !text-[0.72rem]">
                                    {p.date} · {p.reading_time} min read
                                </div>
                                <div
                                    className={`row-title mt-1.5 font-serif ${i === 0 ? 'text-2xl md:text-3xl' : 'text-xl'}`}
                                >
                                    {p.title}
                                </div>
                                <p className="mt-2 text-muted line-clamp-2">{p.excerpt}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="py-10 md:py-14 border-t border-line">
                <h2 className="text-eyebrow">Featured Things</h2>
                <div className="mt-6 divide-y divide-line">
                    {projects.map((p) => (
                        <Link key={p.slug} href={`/projects/${p.slug}`} className="row-link grid gap-1 py-5 sm:grid-cols-[1fr_2fr] sm:items-baseline sm:gap-8">
                            <div className="row-title font-medium">{p.name}</div>
                            <div>
                                <p className="text-muted line-clamp-2">{p.short_description}</p>
                                <div className="mt-2 text-sm text-muted">{p.tech_stack.slice(0, 4).join(' · ')}</div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <section id="about" className="py-10 md:py-14 border-t border-line grid gap-10 md:grid-cols-3">
                <div className="md:col-span-2">
                    <h2 className="text-eyebrow">About</h2>
                    <div className="mt-6 space-y-8">
                        <div>
                            <h3 className="text-list-title">Experience</h3>
                            <div className="mt-4 space-y-5">
                                {resume.work_experiences.map((e, i) => (
                                    <div key={i}>
                                        <div className="text-eyebrow !text-[0.72rem]">
                                            {e.start_date} — {e.end_date ?? 'Present'}
                                        </div>
                                        <div className="mt-1 font-medium">
                                            {e.title}
                                            {' · '}
                                            {e.company_url ? (
                                                <a href={e.company_url} className="link-accent">
                                                    {e.company}
                                                </a>
                                            ) : (
                                                e.company
                                            )}
                                        </div>
                                        <p className="mt-1 text-muted">{e.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-list-title">Certifications</h3>
                            <ul className="mt-4 space-y-2">
                                {resume.certifications.map((c, i) => (
                                    <li key={i} className="text-sm">
                                        {c.credential_url ? (
                                            <a href={c.credential_url} className="link-accent">
                                                {c.name}
                                            </a>
                                        ) : (
                                            c.name
                                        )}
                                        <span className="text-muted">
                                            {' '}
                                            — {c.issuer}, {c.earned_at}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
                <aside className="space-y-8 md:border-l md:border-line md:pl-10">
                    {profile.quick_facts.length > 0 && (
                        <div>
                            <h3 className="text-eyebrow">Quick Facts</h3>
                            <ul className="mt-4 space-y-1.5 text-sm">
                                {profile.quick_facts.map((f, i) => (
                                    <li key={i}>
                                        <span className="text-muted">{f.label}: </span>
                                        {f.value}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {profile.skills.length > 0 && (
                        <div>
                            <h3 className="text-eyebrow">Skills</h3>
                            <ul className="mt-4 space-y-2.5 text-sm">
                                {profile.skills.map((g, i) => (
                                    <li key={i}>
                                        <span className="font-medium">{g.group}</span>
                                        <br />
                                        <span className="text-muted">{g.items.join(', ')}</span>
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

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
            <section className="py-16 text-center">
                <p className="text-sm uppercase tracking-widest text-muted">{profile.eyebrow}</p>
                <h1 className="mt-3 text-5xl font-bold">Stuff &amp; Things</h1>
                <p className="mt-4 text-muted">{profile.tagline}</p>
                <div className="mt-6 flex justify-center gap-3">
                    <Link href="/blog" className="rounded bg-accent px-4 py-2 text-white">
                        Read Stuff
                    </Link>
                    <Link href="/projects" className="rounded border border-line px-4 py-2">
                        View Things
                    </Link>
                </div>
            </section>

            <section className="py-10">
                <h2 className="text-xs uppercase tracking-widest text-muted">Latest Stuff</h2>
                <div className="mt-4 divide-y divide-line">
                    {posts.map((p) => (
                        <Link key={p.slug} href={`/blog/${p.slug}`} className="block py-4">
                            <div className="text-xs text-muted">
                                {p.date} · {p.reading_time} min read
                            </div>
                            <div className="text-lg font-medium">{p.title}</div>
                            <p className="text-muted line-clamp-2">{p.excerpt}</p>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="py-10">
                <h2 className="text-xs uppercase tracking-widest text-muted">Featured Things</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {projects.map((p) => (
                        <Link key={p.slug} href={`/projects/${p.slug}`} className="rounded-lg border border-line p-4">
                            <div className="font-medium">{p.name}</div>
                            <p className="text-muted line-clamp-2">{p.short_description}</p>
                            <div className="mt-2 text-xs text-muted">{p.tech_stack.slice(0, 4).join(' · ')}</div>
                        </Link>
                    ))}
                </div>
            </section>

            <section id="about" className="py-10 grid gap-8 md:grid-cols-3">
                <div className="md:col-span-2">
                    <h2 className="text-xs uppercase tracking-widest text-muted">About</h2>
                    <div className="mt-4 space-y-6">
                        <div>
                            <h3 className="font-medium">Experience</h3>
                            {resume.work_experiences.map((e, i) => (
                                <div key={i} className="mt-3">
                                    <div className="text-sm text-muted">
                                        {e.start_date} — {e.end_date ?? 'Present'}
                                    </div>
                                    <div className="font-medium">
                                        {e.title}
                                        {' · '}
                                        {e.company_url ? <a href={e.company_url}>{e.company}</a> : e.company}
                                    </div>
                                    <p className="text-muted">{e.description}</p>
                                </div>
                            ))}
                        </div>
                        <div>
                            <h3 className="font-medium">Certifications</h3>
                            <ul className="mt-3 space-y-2">
                                {resume.certifications.map((c, i) => (
                                    <li key={i} className="text-sm">
                                        {c.credential_url ? <a href={c.credential_url}>{c.name}</a> : c.name}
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
                <aside className="space-y-6">
                    {profile.quick_facts.length > 0 && (
                        <div>
                            <h3 className="text-xs uppercase tracking-widest text-muted">Quick Facts</h3>
                            <ul className="mt-3 space-y-1 text-sm">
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
                            <h3 className="text-xs uppercase tracking-widest text-muted">Skills</h3>
                            <ul className="mt-3 space-y-2 text-sm">
                                {profile.skills.map((g, i) => (
                                    <li key={i}>
                                        <span className="font-medium">{g.group}:</span>{' '}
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

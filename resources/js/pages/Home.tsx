import { Link, usePage } from '@inertiajs/react';
import { CSSProperties } from 'react';

import Reveal from '@/Reveal';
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
            {/* Hero — masthead + system diagram ---------------------------- */}
            <section className="grid items-center gap-10 pt-8 pb-14 md:grid-cols-[minmax(0,1fr)_250px] md:gap-14 md:pt-14 md:pb-20">
                <div className="min-w-0">
                    <p className="text-eyebrow fade-up">{profile.eyebrow}</p>
                    <h1 className="text-hero mt-5">
                        <span className="mast">
                            <span className="mast-word">Stuff</span>{' '}
                            <span
                                className="mast-word hero-amp"
                                style={{ '--d': '120ms' } as CSSProperties}
                            >
                                &amp;
                            </span>{' '}
                            <span className="mast-word" style={{ '--d': '220ms' } as CSSProperties}>
                                Things
                            </span>
                        </span>
                    </h1>
                    <p
                        className="lede mt-6 max-w-[34rem] fade-up"
                        style={{ animationDelay: '480ms' }}
                    >
                        {profile.tagline}
                    </p>
                    <div
                        className="mt-8 flex flex-wrap items-center gap-7 fade-up"
                        style={{ animationDelay: '560ms' }}
                    >
                        <Link
                            href="/blog"
                            className="group inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 dark:text-[#151b25]"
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
                </div>
                <Reveal delay={140}>
                    <figure className="arch">
                        <figcaption className="arch-caption">This site, in three layers</figcaption>
                        <div className="arch-node">
                            <strong>Presentation</strong>
                            <small>React · TypeScript</small>
                        </div>
                        <div className="arch-connector">Inertia / HTTP</div>
                        <div className="arch-node arch-node--app">
                            <strong>Application</strong>
                            <small>Laravel Rust</small>
                        </div>
                        <div className="arch-connector">reads</div>
                        <div className="arch-node">
                            <strong>Content</strong>
                            <small>Markdown · Git</small>
                        </div>
                        <figcaption className="arch-legend">Lines cross module boundaries</figcaption>
                    </figure>
                </Reveal>
            </section>

            {/* Latest Stuff — calm entry list ----------------------------- */}
            {posts.length > 0 && (
                <section className="py-12 md:py-16">
                    <Reveal className="section-head">
                        <h2>Latest Stuff</h2>
                        <span>Systems · software · practice</span>
                    </Reveal>
                    <div className="mt-1">
                        {posts.map((p, i) => (
                            <Reveal key={p.slug} delay={i * 60}>
                                <Link href={`/blog/${p.slug}`} className="entry-row">
                                    <div className="entry-meta">
                                        <time>{p.date}</time>
                                        <span className="block">{p.reading_time} min read</span>
                                    </div>
                                    <div>
                                        <h3 className="entry-headline">{p.title}</h3>
                                        <p className="entry-excerpt line-clamp-2">{p.excerpt}</p>
                                    </div>
                                </Link>
                            </Reveal>
                        ))}
                    </div>
                </section>
            )}

            {/* Featured Things — calm entry list -------------------------- */}
            {projects.length > 0 && (
                <section className="py-12 md:py-16">
                    <Reveal className="section-head">
                        <h2>Featured Things</h2>
                        <span>Selected work</span>
                    </Reveal>
                    <div className="mt-1">
                        {projects.map((p, i) => (
                            <Reveal key={p.slug} delay={i * 60}>
                                <Link href={`/projects/${p.slug}`} className="entry-row">
                                    <div className="entry-meta">
                                        {p.tech_stack.slice(0, 3).map((t) => (
                                            <span key={t} className="block">
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                    <div>
                                        <h3 className="entry-headline">{p.name}</h3>
                                        <p className="entry-excerpt">{p.short_description}</p>
                                    </div>
                                </Link>
                            </Reveal>
                        ))}
                    </div>
                </section>
            )}

            {/* About ------------------------------------------------------- */}
            <section
                id="about"
                className="grid scroll-mt-24 gap-12 border-t border-line py-12 md:grid-cols-3 md:py-16"
            >
                <div className="md:col-span-2">
                    <Reveal>
                        <h2 className="text-eyebrow text-eyebrow-accent">About</h2>
                    </Reveal>
                    <div className="mt-7 space-y-10">
                        <Reveal>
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
                        </Reveal>
                        <Reveal delay={60}>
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
                        </Reveal>
                    </div>
                </div>
                <Reveal delay={80}>
                    <aside className="space-y-9 md:border-l md:border-line md:pl-10">
                        {profile.avatar && (
                            <div className="flex items-center gap-4">
                                <img
                                    src={profile.avatar}
                                    alt={profile.name}
                                    width={80}
                                    height={80}
                                    loading="lazy"
                                    className="size-20 shrink-0 rounded-full object-cover ring-1 ring-line"
                                />
                                <div>
                                    <div className="font-medium">{profile.name}</div>
                                    <div className="text-eyebrow mt-1">{profile.eyebrow}</div>
                                </div>
                            </div>
                        )}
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
                </Reveal>
            </section>
        </SiteLayout>
    );
}

import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useEffect, useState } from 'react';

function toggleTheme() {
    const el = document.documentElement;
    const dark = el.classList.toggle('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
}

export default function SiteLayout({ children }: PropsWithChildren) {
    const profile = usePage().props.profile;
    const url = usePage().url;
    const [scrolled, setScrolled] = useState(false);
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        setIsDark(document.documentElement.classList.contains('dark'));
    }, []);

    const onToggle = () => {
        toggleTheme();
        setIsDark(document.documentElement.classList.contains('dark'));
    };

    const active = (path: string) => url === path || url.startsWith(path + '/');

    return (
        <div className="flex min-h-screen flex-col">
            <nav className="site-nav" data-scrolled={scrolled}>
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
                    <Link
                        href="/"
                        aria-label={profile.name}
                        className="inline-flex min-h-11 min-w-11 shrink-0 items-center font-sans text-[1.25rem] font-semibold tracking-[-0.03em] sm:min-w-0"
                    >
                        <span className="sm:hidden">MH</span>
                        <span className="hidden sm:inline">{profile.name}</span>
                    </Link>
                    <div className="flex items-center gap-3 text-sm sm:gap-7">
                        <Link href="/blog" className="nav-link" data-active={active('/blog')}>
                            Stuff
                        </Link>
                        <Link href="/projects" className="nav-link" data-active={active('/projects')}>
                            Things
                        </Link>
                        <a href="/#about" className="nav-link">
                            About
                        </a>
                        <button
                            type="button"
                            onClick={onToggle}
                            aria-label="Toggle color theme"
                            aria-pressed={isDark}
                            className="theme-toggle"
                        >
                            <span aria-hidden="true" className="icon icon-sun">
                                <SunIcon />
                            </span>
                            <span aria-hidden="true" className="icon icon-moon">
                                <MoonIcon />
                            </span>
                        </button>
                    </div>
                </div>
            </nav>

            <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">{children}</main>

            <footer className="mt-16 border-t border-line">
                <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
                    <p className="text-eyebrow text-eyebrow-accent">Fin.</p>
                    <p className="mt-4 font-sans text-[clamp(2.4rem,1.6rem+4vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
                        Stuff <span className="hero-amp">&amp;</span> Things.
                    </p>
                    <div className="mt-10 flex flex-col gap-4 border-t border-line pt-7 text-sm text-faint sm:flex-row sm:items-center sm:justify-between">
                        <span>
                            © {new Date().getFullYear()} {profile.name}. Built with Rust &amp; care.
                        </span>
                        <div className="flex flex-wrap gap-6">
                            <a href={profile.github} className="ulink text-muted hover:text-accent">
                                GitHub
                            </a>
                            <a href={profile.x} className="ulink text-muted hover:text-accent">
                                X
                            </a>
                            <a href={profile.linkedin} className="ulink text-muted hover:text-accent">
                                LinkedIn
                            </a>
                            <a href="/feed" className="ulink text-muted hover:text-accent">
                                RSS
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function SunIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
        </svg>
    );
}

function MoonIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 14.5A8 8 0 1 1 9.5 4a6.3 6.3 0 0 0 10.5 10.5z" />
        </svg>
    );
}

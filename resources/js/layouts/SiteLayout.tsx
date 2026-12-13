import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

function toggleTheme() {
    const el = document.documentElement;
    const dark = el.classList.toggle('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
}

export default function SiteLayout({ children }: PropsWithChildren) {
    const profile = usePage().props.profile;
    return (
        <div className="min-h-screen flex flex-col">
            <nav className="sticky top-0 z-10 border-b border-line bg-page/90 backdrop-blur">
                <div className="mx-auto max-w-5xl px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="font-serif text-xl">
                        {profile.name}
                    </Link>
                    <div className="flex items-center gap-6 text-sm text-muted">
                        <Link href="/blog" className="transition-colors hover:text-ink">
                            Stuff
                        </Link>
                        <Link href="/projects" className="transition-colors hover:text-ink">
                            Things
                        </Link>
                        <a href="/#about" className="transition-colors hover:text-ink">
                            About
                        </a>
                        <button
                            onClick={toggleTheme}
                            aria-label="Toggle color theme"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-line text-base transition-colors hover:border-accent hover:text-accent"
                        >
                            <span aria-hidden="true" className="dark:hidden">
                                ☼
                            </span>
                            <span aria-hidden="true" className="hidden dark:inline">
                                ☾
                            </span>
                        </button>
                    </div>
                </div>
            </nav>
            <main className="flex-1 mx-auto w-full max-w-5xl px-6 py-12">{children}</main>
            <footer className="border-t border-line text-sm text-muted">
                <div className="mx-auto max-w-5xl px-6 py-8 flex flex-wrap items-center justify-between gap-4">
                    <span>
                        © {new Date().getFullYear()} {profile.name}. Built with Rust &amp; care.
                    </span>
                    <div className="flex gap-5">
                        <a href={profile.github} className="transition-colors hover:text-accent">
                            GitHub
                        </a>
                        <a href={profile.x} className="transition-colors hover:text-accent">
                            X
                        </a>
                        <a href={profile.linkedin} className="transition-colors hover:text-accent">
                            LinkedIn
                        </a>
                        <a href="/feed" className="transition-colors hover:text-accent">
                            RSS
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

import type { Profile } from '@/types';

function toggleTheme() {
    const el = document.documentElement;
    const dark = el.classList.toggle('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
}

export default function SiteLayout({ children }: PropsWithChildren) {
    const profile = (usePage().props as unknown as { profile: Profile }).profile;
    return (
        <div className="min-h-screen flex flex-col">
            <nav className="sticky top-0 z-10 border-b border-line bg-page/80 backdrop-blur">
                <div className="mx-auto max-w-5xl px-5 h-14 flex items-center justify-between">
                    <Link href="/" className="font-semibold">
                        {profile.name}
                    </Link>
                    <div className="flex items-center gap-6 text-sm text-muted">
                        <Link href="/blog">Stuff</Link>
                        <Link href="/projects">Things</Link>
                        <a href="/#about">About</a>
                        <button onClick={toggleTheme} aria-label="Toggle theme">
                            ◐
                        </button>
                    </div>
                </div>
            </nav>
            <main className="flex-1 mx-auto w-full max-w-5xl px-5 py-10">{children}</main>
            <footer className="border-t border-line text-sm text-muted">
                <div className="mx-auto max-w-5xl px-5 py-8 flex items-center justify-between">
                    <span>
                        © {new Date().getFullYear()} {profile.name}. Built with Rust & care.
                    </span>
                    <div className="flex gap-4">
                        <a href={profile.github}>GitHub</a>
                        <a href={profile.x}>X</a>
                        <a href={profile.linkedin}>LinkedIn</a>
                        <a href="/feed">RSS</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

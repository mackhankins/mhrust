import { useEffect } from 'react';

/**
 * Thin accent progress bar at the top of the viewport.
 * Prefers the zero-JS CSS scroll-driven animation (`animation-timeline: scroll()`);
 * falls back to a rAF-throttled scroll listener where that isn't supported.
 * Reduced-motion is handled in CSS (the bar is hidden).
 */
export default function ReadingProgress() {
    useEffect(() => {
        const supportsScrollTimeline =
            typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: scroll()');
        if (supportsScrollTimeline) return;

        const bar = document.getElementById('reading-progress');
        if (!bar) return;

        let ticking = false;
        const update = () => {
            ticking = false;
            const doc = document.documentElement;
            const max = doc.scrollHeight - doc.clientHeight;
            const ratio = max > 0 ? Math.min(1, doc.scrollTop / max) : 0;
            bar.style.setProperty('--reading-progress', String(ratio));
        };
        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(update);
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);

    return <div id="reading-progress" className="reading-progress" aria-hidden="true" />;
}

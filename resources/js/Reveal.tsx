import { CSSProperties, PropsWithChildren, useEffect, useRef, useState } from 'react';

/**
 * Reveals its children (opacity + small translateY) the first time they scroll
 * into view, via IntersectionObserver. `delay` staggers siblings. No libraries.
 * Reduced motion is honored both here (shown immediately) and in CSS.
 */
interface Props {
    className?: string;
    delay?: number;
    style?: CSSProperties;
}

export default function Reveal({
    children,
    className = '',
    delay = 0,
    style,
}: PropsWithChildren<Props>) {
    const ref = useRef<HTMLDivElement>(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        if (
            typeof matchMedia !== 'undefined' &&
            matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setShown(true);
            return;
        }

        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setShown(true);
                        io.disconnect();
                    }
                });
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={`reveal-up ${shown ? 'is-visible' : ''} ${className}`.trim()}
            style={{ transitionDelay: `${delay}ms`, ...style }}
        >
            {children}
        </div>
    );
}

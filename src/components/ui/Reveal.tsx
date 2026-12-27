import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { prefersReducedMotionOrLowPower } from '../../lib/motion.ts';

/**
 * Hides the element only if it is still below the screen when the page starts, then
 * shows it once. Without JavaScript nothing is ever hidden.
 */
export function useReveal(ref: RefObject<HTMLElement | null>, name: string, threshold = 0.15): void {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotionOrLowPower()) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add(`${name}-wait`);
    const io = new IntersectionObserver(
      ([entry]) => {
        // A jump link can land past the element, so anything above the fold line counts as seen.
        if (!entry || (!entry.isIntersecting && entry.boundingClientRect.top > 0)) return;
        io.disconnect();
        el.classList.add(`${name}-in`);
        el.classList.remove(`${name}-wait`);
      },
      { threshold: [0, threshold] , rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.classList.remove(`${name}-wait`, `${name}-in`);
    };
  }, [ref, name, threshold]);
}

export function Reveal({ children, className, delay = 0, style }: { children: ReactNode; className?: string; delay?: number; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, 'rv');
  return (
    <div ref={ref} className={className} style={delay ? ({ ...style, '--rv-delay': `${delay}s` } as CSSProperties) : style}>
      {children}
    </div>
  );
}

/** Section heading whose words jump in one at a time. Hindi is split by words, never letters. */
export function SplitHeading({ lines, id, className = 'h2', as: Tag = 'h2' }: { lines: readonly string[]; id?: string; className?: string; as?: 'h1' | 'h2' }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useReveal(ref, 'split', 0.4);
  let index = 0;
  return (
    <Tag ref={ref} id={id} className={`split ${className}`}>
      {lines.map((line, n) => (
        <span key={n} className={lines.length > 1 ? 'sm:block' : undefined}>
          {line.split(' ').map((word, i) => (
            <span key={i}>
              <span className="w" style={{ '--i': index++ } as CSSProperties}>{word}</span>{' '}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

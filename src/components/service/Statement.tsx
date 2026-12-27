import { useCallback, useRef } from 'react';
import type { Locale, ServiceSlug } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { useMotionOk, useScrollProgress } from '../../lib/hooks.ts';
import { SplitHeading } from '../ui/Reveal.tsx';

/** Pinned while the paragraph lights up word by word. */
export function Statement({ locale, slug }: { locale: Locale; slug: ServiceSlug }) {
  const copy = getCopy(locale);
  const ref = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const motionOk = useMotionOk();
  const words = copy.services.items[slug].description.join(' ').split(' ');

  useScrollProgress(ref, motionOk, useCallback((p) => {
    // Full white until the section is close, so the text is never dim for someone who jumps past it.
    const near = (ref.current?.getBoundingClientRect().top ?? 0) < window.innerHeight * 1.1;
    const spans = textRef.current?.children;
    if (!spans) return;
    const lit = p * 1.2 * spans.length;
    for (let i = 0; i < spans.length; i++) (spans[i] as HTMLElement).style.opacity = !near || i < lit ? '1' : '0.25';
  }, []));

  return (
    <section ref={ref} className={`state ${motionOk ? '' : 'state-static'}`}>
      <div className="state-stick">
        <SplitHeading lines={[copy.servicePage.statementHeading]} className="h2-statement" />
        <p ref={textRef} className="state-text">{words.map((word, i) => <span key={i}>{word} </span>)}</p>
      </div>
    </section>
  );
}

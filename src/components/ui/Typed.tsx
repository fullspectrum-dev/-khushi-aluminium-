import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../content/business.ts';
import { useInView, useMotionOk, useSettled } from '../../lib/hooks.ts';

const TYPE_MS = 45;
const HOLD_MS = 1900;
const DELETE_MS = 25;
const PAUSE_MS = 400;

function graphemes(text: string, locale: Locale): string[] {
  if (typeof Intl.Segmenter !== 'function') return text.split(/(?<=\s)/); // whole words, so matras stay attached
  return [...new Intl.Segmenter(locale, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment);
}

/**
 * Types each phrase and deletes it again. The first phrase is complete in the HTML, and
 * the letters still to come keep their space, so nothing moves. Hidden from screen readers:
 * the real heading is separate text.
 */
export function Typed({ phrases, locale, className = '' }: { phrases: readonly string[]; locale: Locale; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const motionOk = useMotionOk();
  const settled = useSettled();
  const visible = useInView(ref) && settled;
  const [state, setState] = useState({ phrase: 0, count: Infinity, deleting: false });

  const text = phrases[state.phrase % phrases.length] ?? '';
  const [parts, setParts] = useState<string[]>([text]);
  useEffect(() => setParts(graphemes(text, locale)), [text, locale]);

  const total = parts.length;
  const count = Math.min(state.count, total);

  useEffect(() => {
    if (!motionOk || !visible || total <= 1) return;
    const full = count >= total;
    const wait = state.deleting ? (count === 0 ? PAUSE_MS : DELETE_MS) : full ? HOLD_MS : TYPE_MS;
    const timer = window.setTimeout(() => {
      setState((s) => {
        if (s.deleting) {
          return count === 0
            ? { phrase: (s.phrase + 1) % phrases.length, count: 0, deleting: false }
            : { ...s, count: count - 1 };
        }
        return full ? { ...s, count: total - 1, deleting: true } : { ...s, count: count + 1 };
      });
    }, wait);
    return () => window.clearTimeout(timer);
  }, [motionOk, visible, state, count, total, phrases]);

  return (
    <div ref={ref} aria-hidden="true" className={`typed ${className}`}>
      <span className="gradient-text">{parts.slice(0, count).join('')}</span>
      {motionOk ? <span className="cursor" /> : null}
      <span className="typed-rest">{parts.slice(count).join('')}</span>
    </div>
  );
}

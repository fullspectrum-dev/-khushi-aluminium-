import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useInView, useMotionOk, useSettled } from '../../lib/hooks.ts';

/** Endless row. Pauses on hover, focus and off screen; a plain scrolling row without motion. */
export function Marquee({ children, seconds = 60, reverse = false, gap = 16, label }: { children: ReactNode; seconds?: number; reverse?: boolean; gap?: number; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const motionOk = useMotionOk();
  const settled = useSettled();
  const visible = useInView(ref);
  // The second copy is only built once the row comes near.
  const active = useInView(ref, { once: true, margin: '300px' }) && motionOk && settled;
  return (
    <div
      ref={ref}
      className={`mq fade-x ${active ? 'mq-on' : ''} ${reverse ? 'mq-rev' : ''} ${visible ? '' : 'mq-off'}`}
      style={{ '--dur': `${seconds}s`, '--gap': `${gap}px` } as CSSProperties}
      role="group"
      aria-label={label}
      tabIndex={active ? undefined : 0}
    >
      <ul className="mq-group">{children}</ul>
      {active ? <ul className="mq-group" aria-hidden="true" inert>{children}</ul> : null}
    </div>
  );
}

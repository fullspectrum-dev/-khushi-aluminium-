import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useInView, useMotionOk } from '../../lib/hooks.ts';

/** Endless row. Pauses on hover, focus and off screen; a plain scrolling row without motion. */
export function Marquee({ children, seconds = 60, reverse = false, gap = 16, label }: { children: ReactNode; seconds?: number; reverse?: boolean; gap?: number; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const motionOk = useMotionOk();
  const visible = useInView(ref);
  return (
    <div
      ref={ref}
      className={`mq fade-x ${motionOk ? 'mq-on' : ''} ${reverse ? 'mq-rev' : ''} ${visible ? '' : 'mq-off'}`}
      style={{ '--dur': `${seconds}s`, '--gap': `${gap}px` } as CSSProperties}
      role="group"
      aria-label={label}
      tabIndex={motionOk ? undefined : 0}
    >
      <ul className="mq-group">{children}</ul>
      {motionOk ? <ul className="mq-group" aria-hidden="true" inert>{children}</ul> : null}
    </div>
  );
}

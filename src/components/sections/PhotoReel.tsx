import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { getPhotoMeta } from '../../content/gallery.ts';
import { useHeld, useInView, useMotionOk } from '../../lib/hooks.ts';
import { PauseIcon, PlayIcon } from '../ui/Icons.tsx';
import { Photo } from '../ui/Photo.tsx';

/** Real photos that crossfade every five seconds with a slow zoom. Only the shown photo and the next one load. */
export function PhotoReel({ ids, locale, sizes = '100vw', priority = false, caption = true, className = '' }: { ids: readonly string[]; locale: Locale; sizes?: string; priority?: boolean; caption?: boolean; className?: string }) {
  const copy = getCopy(locale);
  const ref = useRef<HTMLDivElement>(null);
  const motionOk = useMotionOk();
  const visible = useInView(ref);
  const held = useHeld(ref);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const running = motionOk && visible && !held && !paused && ids.length > 1;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % ids.length), 5000);
    return () => window.clearTimeout(timer);
  }, [running, index, ids.length]);

  const shown = ids[index] ?? ids[0]!;
  const previous = (index - 1 + ids.length) % ids.length;
  const next = (index + 1) % ids.length;
  return (
    <div ref={ref} className={`reel ${running ? '' : 'held'} ${className}`}>
      {ids.map((id, i) =>
        i === index || (motionOk && visible && (i === next || i === previous)) ? (
          <div key={id} className={`reel-slide ${i === index ? 'on' : ''} ${motionOk && (i === index || i === previous) ? 'zoom' : ''}`} aria-hidden={i !== index}>
            <Photo id={id} locale={locale} sizes={sizes} priority={priority && i === 0} />
          </div>
        ) : null,
      )}
      {caption ? (
        <p className="reel-cap">
          <b>{getPhotoMeta(shown)?.caption[locale]}</b>
          {copy.reelPlace}
        </p>
      ) : null}
      {motionOk && ids.length > 1 ? (
        <button type="button" className="round" aria-label={paused ? copy.motion.play : copy.motion.pause} onClick={() => setPaused(!paused)}>
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
      ) : null}
    </div>
  );
}

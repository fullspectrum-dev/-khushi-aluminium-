import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { GALLERY_PHOTOS } from '../../content/gallery.ts';
import { workPath } from '../../lib/routes.ts';
import { PhotoView, usePhotoView } from '../gallery/PhotoView.tsx';
import { ButtonLink } from '../ui/Button.tsx';
import { ArrowLeftIcon, ArrowRightIcon } from '../ui/Icons.tsx';
import { Photo } from '../ui/Photo.tsx';
import { useReveal } from '../ui/Reveal.tsx';

export function WorkWall({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  const wallRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const view = usePhotoView();
  useReveal(wallRef, 'wall', 0.1);

  useEffect(() => {
    const el = wallRef.current;
    if (!el) return;
    const sync = () => {
      const run = el.scrollWidth - el.clientWidth;
      const p = run > 0 ? el.scrollLeft / run : 0;
      if (lineRef.current) lineRef.current.style.transform = `translateX(${p * 154}px)`;
      setEdge((prev) => {
        const next = { start: p < 0.01, end: p > 0.99 };
        return prev.start === next.start && prev.end === next.end ? prev : next;
      });
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    return () => el.removeEventListener('scroll', sync);
  }, []);

  const move = (dir: 1 | -1) => wallRef.current?.scrollBy({ left: dir * wallRef.current.clientWidth * 0.7, behavior: 'smooth' });

  return (
    <section aria-label={copy.wall.aria} className="later pb-8">
      <div className="wall-box">
        <div ref={wallRef} className="wall">
          {GALLERY_PHOTOS.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              className="tile"
              style={{ '--col': Math.min(9, Math.floor(i / 3)) } as CSSProperties}
              aria-label={`${photo.caption[locale]} - ${copy.wall.viewPhoto}`}
              onClick={(e) => view.open(i, e.currentTarget)}
            >
              <span className="tile-in" aria-hidden="true">
                <span className="tile-face">
                  <Photo id={photo.id} locale={locale} sizes="(max-width: 1023px) 130px, 183px" decorative />
                  <span className="tag">{copy.workPage.categories[photo.category]}</span>
                </span>
                <span className="tile-face tile-back">
                  <span>{photo.caption[locale]}<small>{copy.workPage.categories[photo.category]}</small></span>
                  <em>{copy.wall.viewPhoto} →</em>
                </span>
              </span>
            </button>
          ))}
        </div>
        <button type="button" className="round left-3 lg:left-6" disabled={edge.start} aria-label={copy.motion.previous} onClick={() => move(-1)}><ArrowLeftIcon /></button>
        <button type="button" className="round right-3 lg:right-6" disabled={edge.end} aria-label={copy.motion.next} onClick={() => move(1)}><ArrowRightIcon /></button>
      </div>
      <div className="wall-line" aria-hidden="true"><i ref={lineRef} /></div>
      <div className="text-center">
        <ButtonLink href={workPath(locale)} kind="secondary">{copy.gallery.viewAll}</ButtonLink>
      </div>
      <PhotoView photos={GALLERY_PHOTOS} view={view} locale={locale} />
    </section>
  );
}

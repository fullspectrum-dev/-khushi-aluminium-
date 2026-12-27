import { useCallback, useEffect, useRef, useState } from 'react';
import { getPrimaryContact, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import type { GalleryPhotoMeta } from '../../content/gallery.ts';
import { useFocusTrap } from '../../lib/hooks.ts';
import { buildPhotoWhatsappUrl } from '../../lib/whatsapp.ts';
import { ButtonLink } from '../ui/Button.tsx';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from '../ui/Icons.tsx';
import { maxPhotoWidth, Photo } from '../ui/Photo.tsx';

export function usePhotoView() {
  const [index, setIndex] = useState<number | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const open = useCallback((i: number, from: HTMLElement) => {
    trigger.current = from;
    setIndex(i);
  }, []);
  const close = useCallback(() => {
    setIndex(null);
    trigger.current?.focus();
  }, []);
  return { index, setIndex, open, close };
}

interface PhotoViewProps {
  photos: readonly GalleryPhotoMeta[];
  view: ReturnType<typeof usePhotoView>;
  locale: Locale;
}

/** Full-page view of one photo, laid out like a case study. */
export function PhotoView({ photos, view, locale }: PhotoViewProps) {
  const photo = view.index === null ? undefined : photos[view.index];
  return photo ? <OpenPhoto photo={photo} photos={photos} view={view} locale={locale} /> : null;
}

function OpenPhoto({ photo, photos, view, locale }: PhotoViewProps & { photo: GalleryPhotoMeta }) {
  const copy = getCopy(locale);
  const { index, setIndex, close } = view;
  const ref = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const at = index ?? 0;
  const count = photos.length;
  useFocusTrap(ref, true, close);

  useEffect(() => {
    closeButton.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, and React would take it for a cleanup function.
    ref.current?.scrollTo({ top: 0 });
  }, [at]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      setIndex((at + (event.key === 'ArrowRight' ? 1 : -1) + count) % count);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [at, count, setIndex]);

  const caption = photo.caption[locale];
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={caption} className="pv">
      <div className="pv-in">
        <div className="pv-top">
          <span>{copy.gallery.heading} • {caption}</span>
          <span className="tabular-nums whitespace-nowrap">{at + 1} / {count}</span>
        </div>
        <h2>{caption}</h2>
        <div className="btn-row">
          <ButtonLink href={buildPhotoWhatsappUrl(getPrimaryContact().id, locale, caption)}>{copy.workPage.askAboutThis}</ButtonLink>
          <button ref={closeButton} type="button" className="btn btn-secondary gap-2" onClick={close}>{copy.gallery.closeLightbox} <CloseIcon size={18} /></button>
        </div>
        {/* Never wider than the photo's own pixels, never taller than the screen. */}
        <div className="pv-photo" style={{ maxWidth: maxPhotoWidth(photo.id) }}>
          <Photo key={photo.id} id={photo.id} locale={locale} sizes={`min(94vw, ${maxPhotoWidth(photo.id)}px)`} />
        </div>
        <div className="chips">
          <span className="chip">{copy.workPage.categories[photo.category]}</span>
          {photo.serviceSlug ? <span className="chip">{copy.services.items[photo.serviceSlug].name}</span> : null}
        </div>
        <div className="pv-nav">
          <button type="button" className="btn btn-secondary btn-small gap-2" onClick={() => setIndex((at - 1 + count) % count)}><ArrowLeftIcon size={16} /> {copy.motion.previous}</button>
          <button type="button" className="btn btn-secondary btn-small gap-2" onClick={() => setIndex((at + 1) % count)}>{copy.motion.next} <ArrowRightIcon size={16} /></button>
        </div>
      </div>
    </div>
  );
}

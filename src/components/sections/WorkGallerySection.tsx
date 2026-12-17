import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { GALLERY_PHOTOS } from '../../content/gallery.ts';
import { WORK_VIDEOS } from '../../content/videos.ts';
import { VideoGrid } from '../gallery/VideoGrid.tsx';
import { workPath } from '../../lib/routes.ts';
import { Lightbox } from '../gallery/Lightbox.tsx';
import { ArrowLeftIcon, ArrowRightIcon } from '../ui/Icons.tsx';
import { AppLink } from '../ui/Link.tsx';
import { PhotoFrame } from '../ui/PhotoFrame.tsx';

/**
 * The single full black (--color-frame) section on the home page so photos glow.
 * Photos glide in an endless loop, pausing while hovered, focused or touched.
 */
export function WorkGallerySection({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).gallery;
  const featured = GALLERY_PHOTOS.filter((p) => p.featured);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const pausedRef = useRef(false);
  const holdUntilRef = useRef(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || lightboxIndex !== null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let pos = el.scrollLeft;
    let last = performance.now();
    let frame = window.requestAnimationFrame(function step(now) {
      frame = window.requestAnimationFrame(step);
      const elapsed = Math.min(now - last, 50); // no jump after a background tab
      last = now;
      if (pausedRef.current || now < holdUntilRef.current) return;
      // The list is rendered twice, so jumping back by one list width is invisible.
      const loop = (el.children[featured.length] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft; // the visitor scrolled
      pos = (pos + elapsed * 0.08) % loop; // 80px per second
      el.scrollLeft = pos;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [lightboxIndex, featured.length]);

  const scrollTrack = (direction: -1 | 1) => {
    holdUntilRef.current = performance.now() + 1500;
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-frame py-14 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2
              id="work-heading"
              className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl"
            >
              {copy.heading}
            </h2>
            <p className="mt-3 text-base text-alu sm:text-lg">{copy.lead}</p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-end">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label={copy.prevLabel}
              className="hidden h-12 w-12 items-center justify-center rounded-md border border-alu/35 text-white transition-colors hover:border-white hover:bg-white/10 md:inline-flex"
            >
              <ArrowLeftIcon size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label={copy.nextLabel}
              className="hidden h-12 w-12 items-center justify-center rounded-md border border-alu/35 text-white transition-colors hover:border-white hover:bg-white/10 md:inline-flex"
            >
              <ArrowRightIcon size={18} />
            </button>
            <AppLink
              href={workPath(locale)}
              className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-md border border-sign-yel/80 px-4 text-sm font-semibold text-sign-yel no-underline transition-colors hover:bg-sign-yel hover:text-frame"
            >
              <span>{copy.viewAll}</span>
              <ArrowRightIcon size={16} />
            </AppLink>
          </div>
        </div>
      </div>

      {/* Looping track */}
      <div
        ref={trackRef}
        onPointerEnter={() => (pausedRef.current = true)}
        onPointerLeave={() => (pausedRef.current = false)}
        onPointerCancel={() => (holdUntilRef.current = performance.now() + 1500)}
        onFocus={() => (pausedRef.current = true)}
        onBlur={() => (pausedRef.current = false)}
        className="track-scroll mt-8 flex gap-4 overflow-x-auto px-4 pb-4 sm:gap-6 sm:px-6 lg:mt-10 lg:px-[max(2rem,calc((100vw-72rem)/2+2rem))]"
      >
        {[...featured, ...featured].map((photo, idx) => (
          <div
            key={`${photo.id}-${idx}`}
            aria-hidden={idx >= featured.length || undefined}
            className="w-[76vw] shrink-0 sm:w-[380px]"
          >
            <button
              type="button"
              tabIndex={idx >= featured.length ? -1 : undefined}
              onClick={(e) => {
                triggerRef.current = e.currentTarget;
                setLightboxIndex(idx % featured.length);
              }}
              className="relative block w-full cursor-pointer border-0 bg-transparent p-0 text-left transition-transform duration-200 hover:-translate-y-0.5"
            >
              <PhotoFrame
                photo={photo}
                locale={locale}
                tone="dark"
                sizes="(max-width: 640px) 86vw, 480px"
              />
              <span className="sr-only"> - {copy.openPhotoAria}</span>
            </button>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <h3 className="mb-5 font-display text-2xl font-bold text-white sm:text-3xl">{copy.videosHeading}</h3>
        <VideoGrid videos={WORK_VIDEOS} locale={locale} />
      </div>

      <Lightbox
        photos={featured}
        activeIndex={lightboxIndex}
        locale={locale}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
        returnFocusTo={triggerRef.current}
      />
    </section>
  );
}

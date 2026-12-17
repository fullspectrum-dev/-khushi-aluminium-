import { useEffect, useRef } from 'react';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import type { GalleryPhotoMeta } from '../../content/gallery.ts';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from '../ui/Icons.tsx';
import { PhotoFrame } from '../ui/PhotoFrame.tsx';

interface LightboxProps {
  photos: readonly GalleryPhotoMeta[];
  activeIndex: number | null;
  locale: Locale;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  returnFocusTo?: HTMLElement | null;
}

export function Lightbox({
  photos,
  activeIndex,
  locale,
  onClose,
  onChangeIndex,
  returnFocusTo,
}: LightboxProps) {
  const copy = getCopy(locale).gallery;
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = activeIndex !== null && photos[activeIndex] !== undefined;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowRight' && photos.length > 1) {
        event.preventDefault();
        onChangeIndex((activeIndex + 1) % photos.length);
        return;
      }
      if (event.key === 'ArrowLeft' && photos.length > 1) {
        event.preventDefault();
        onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      returnFocusTo?.focus();
    };
  }, [isOpen, activeIndex, photos.length, onClose, onChangeIndex, returnFocusTo]);

  if (!isOpen || activeIndex === null) return null;
  const photo = photos[activeIndex]!;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption[locale]}
      className="fixed inset-0 z-50 flex flex-col bg-frame/95 text-white"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 border-b border-alu/20 px-4 py-3 sm:px-6">
        <span className="font-mono text-sm tabular-nums text-alu">
          {activeIndex + 1} / {photos.length}
        </span>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-alu/40 px-3.5 text-sm font-semibold text-white hover:bg-white/10"
        >
          <span>{copy.closeLightbox}</span>
          <CloseIcon size={18} />
        </button>
      </div>

      {/* Photo stage */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-y-auto p-4 sm:p-8"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="w-full max-w-4xl">
          <PhotoFrame
            photo={photo}
            locale={locale}
            tone="dark"
            sizes="94vw"
            aspectOverride={photo.aspectRatio === '3/4' ? 'aspect-[3/4] max-h-[68dvh] mx-auto' : 'aspect-[16/10]'}
            showCaption
          />
        </div>
      </div>

      {/* Previous / Next controls */}
      {photos.length > 1 ? (
        <div className="flex items-center justify-between gap-4 border-t border-alu/20 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + photos.length) % photos.length)}
            className="inline-flex h-12 items-center gap-2 rounded-[2px] border border-alu/40 px-4 text-sm font-semibold text-white hover:bg-white/10"
          >
            <ArrowLeftIcon size={18} />
            <span>{copy.prevLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % photos.length)}
            className="inline-flex h-12 items-center gap-2 rounded-[2px] border border-alu/40 px-4 text-sm font-semibold text-white hover:bg-white/10"
          >
            <span>{copy.nextLabel}</span>
            <ArrowRightIcon size={18} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

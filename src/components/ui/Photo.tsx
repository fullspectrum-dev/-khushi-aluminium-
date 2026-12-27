import type { CSSProperties } from 'react';
import type { Locale } from '../../content/business.ts';
import { getPhotoMeta } from '../../content/gallery.ts';
import { PHOTO_MANIFEST } from '../../content/photo-manifest.ts';

interface PhotoProps {
  id: string;
  locale: Locale;
  sizes: string;
  /** Load at once and early. Only for what is visible first. */
  priority?: boolean;
  /** The caption is already next to it, so screen readers can skip it. */
  decorative?: boolean;
}

/** One real shop photo as AVIF with a WebP fallback. */
export function Photo({ id, locale, sizes, priority = false, decorative = false }: PhotoProps) {
  const entry = PHOTO_MANIFEST[id];
  const meta = getPhotoMeta(id);
  if (!entry?.available || !meta) return null;
  const srcSet = (ext: string) => entry.widths.map((w) => `/photos/${id}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
      <img
        src={`/photos/${id}-${entry.widths[entry.widths.length - 1]}.webp`}
        srcSet={srcSet('webp')}
        sizes={sizes}
        alt={decorative ? '' : meta.alt[locale]}
        width={entry.width}
        height={entry.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
      />
    </picture>
  );
}

export function maxPhotoWidth(id: string): number {
  return PHOTO_MANIFEST[id]?.widths.at(-1) ?? 480;
}

/** A photo in a thin aluminium frame with a second, narrow photo overlapping it. */
export function FramedPhoto({ id, side, locale, sizes = '(max-width: 1023px) 210px, 183px', priority, decorative }: PhotoPropsWithSide) {
  return (
    <span className="mock" style={{ '--tint': PHOTO_MANIFEST[id]?.tint } as CSSProperties}>
      <span className="mock-main"><Photo id={id} locale={locale} sizes={sizes} priority={priority} decorative={decorative} /></span>
      <span className="mock-side"><Photo id={side} locale={locale} sizes="110px" decorative /></span>
    </span>
  );
}

interface PhotoPropsWithSide extends Omit<PhotoProps, 'sizes'> {
  side: string;
  sizes?: string;
}

import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import type { GalleryPhotoMeta } from '../../content/gallery.ts';
import { PHOTO_MANIFEST } from '../../content/photo-manifest.ts';

interface PhotoFrameProps {
  photo: GalleryPhotoMeta;
  locale: Locale;
  sizes?: string;
  priority?: boolean;
  tone?: 'light' | 'dark';
  aspectOverride?: string;
  className?: string;
  showCaption?: boolean;
  /** Show the unedited file from public/original (a copy of raw-photos/). */
  original?: boolean;
}

/**
 * Mitred-corner aluminium frame displaying either a processed real shop photo
 * (AVIF/WebP <picture>) or a clearly labelled neutral placeholder while awaiting originals.
 */
export function PhotoFrame({
  photo,
  locale,
  sizes = '(max-width: 768px) 92vw, 46vw',
  priority = false,
  tone = 'light',
  aspectOverride,
  className = '',
  showCaption = true,
  original = false,
}: PhotoFrameProps) {
  const copy = getCopy(locale).gallery;
  const entry = PHOTO_MANIFEST[photo.id];
  const isDark = tone === 'dark';
  const aspectClass = aspectOverride ?? 'aspect-square';

  const outerFrameClass = isDark
    ? 'bg-[#202325] border border-alu/35 p-2'
    : 'bg-frame p-2';
  const innerClass = isDark
    ? 'relative w-full overflow-hidden border border-alu/20 bg-[#272B2E]'
    : 'relative w-full overflow-hidden border border-alu/35 bg-wall-deep';

  const avifSrcSet =
    entry && entry.available && entry.widths.length > 0
      ? entry.widths.map((w) => `/photos/${photo.id}-${w}.avif ${w}w`).join(', ')
      : '';
  const webpSrcSet =
    entry && entry.available && entry.widths.length > 0
      ? entry.widths.map((w) => `/photos/${photo.id}-${w}.webp ${w}w`).join(', ')
      : '';
  const fallbackWidth = entry?.widths[entry.widths.length - 1] ?? 1200;

  return (
    <figure className={`m-0 flex flex-col ${className}`}>
      <div className={`relative rounded-md ${outerFrameClass}`}>
        {/* Mitred 45-degree corner lines echoing cut aluminium extrusion */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <line x1="0" y1="0" x2="2.2" y2="2.2" stroke="#C9CED0" strokeOpacity="0.45" strokeWidth="0.4" />
          <line x1="100" y1="0" x2="97.8" y2="2.2" stroke="#C9CED0" strokeOpacity="0.45" strokeWidth="0.4" />
          <line x1="0" y1="100" x2="2.2" y2="97.8" stroke="#C9CED0" strokeOpacity="0.45" strokeWidth="0.4" />
          <line x1="100" y1="100" x2="97.8" y2="97.8" stroke="#C9CED0" strokeOpacity="0.45" strokeWidth="0.4" />
        </svg>

        <div className={`${innerClass} ${aspectClass}`}>
          {original ? (
            <img
              src={`/original/${photo.id}.jpg`}
              alt={photo.alt[locale]}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : entry && entry.available && webpSrcSet ? (
            <picture>
              {avifSrcSet ? <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} /> : null}
              <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
              <img
                src={`/photos/${photo.id}-${fallbackWidth}.webp`}
                alt={photo.alt[locale]}
                width={entry.width}
                height={entry.height}
                loading={priority ? 'eager' : 'lazy'}
                decoding={priority ? 'sync' : 'async'}
                fetchPriority={priority ? 'high' : 'auto'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </picture>
          ) : (
            <div
              role="img"
              aria-label={`${photo.alt[locale]} - ${copy.placeholderTitle}`}
              className={`relative flex h-full w-full flex-col justify-between p-4 sm:p-5 ${
                isDark ? 'text-alu' : 'text-ink'
              }`}
            >
              {/* Subtle drafting crosshair */}
              <svg
                aria-hidden="true"
                viewBox="0 0 200 150"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="200"
                  y2="150"
                  stroke={isDark ? '#C9CED0' : '#17191A'}
                  strokeOpacity="0.08"
                  strokeWidth="0.8"
                />
                <line
                  x1="200"
                  y1="0"
                  x2="0"
                  y2="150"
                  stroke={isDark ? '#C9CED0' : '#17191A'}
                  strokeOpacity="0.08"
                  strokeWidth="0.8"
                />
                <rect
                  x="10"
                  y="10"
                  width="180"
                  height="130"
                  fill="none"
                  stroke={isDark ? '#C9CED0' : '#17191A'}
                  strokeOpacity="0.14"
                  strokeDasharray="4 4"
                  strokeWidth="0.7"
                />
              </svg>

              <div className="relative z-10 flex items-center justify-between gap-2 text-xs tabular-nums">
                <span className={isDark ? 'font-medium text-sign-yel' : 'font-semibold text-sign-red-text'}>
                  {copy.placeholderTitle}
                </span>
                <span className={isDark ? 'text-alu/75' : 'text-ink-soft'}>{photo.aspectRatio}</span>
              </div>

              <div className="relative z-10 my-auto py-3">
                <p
                  className={`font-display text-base font-semibold leading-snug sm:text-lg ${
                    isDark ? 'text-white' : 'text-ink'
                  }`}
                >
                  {photo.placeholderNote[locale]}
                </p>
                {photo.maskShopfrontWarning ? (
                  <p className={`mt-1.5 text-xs ${isDark ? 'text-sign-yel/90' : 'text-bronze'}`}>
                    {copy.shopfrontMaskNote}
                  </p>
                ) : null}
              </div>

              <div
                className={`relative z-10 truncate border-t pt-2 font-mono text-xs ${
                  isDark ? 'border-alu/20 text-alu/80' : 'border-frame/15 text-ink-soft'
                }`}
              >
                raw-photos/{photo.filename}
              </div>
            </div>
          )}
        </div>
      </div>

      {showCaption ? (
        <figcaption
          className={`mt-2.5 text-sm leading-snug ${isDark ? 'text-alu' : 'text-ink-soft'}`}
        >
          {photo.caption[locale]}
        </figcaption>
      ) : null}
    </figure>
  );
}

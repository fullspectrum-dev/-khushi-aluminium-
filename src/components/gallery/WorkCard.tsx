import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { GALLERY_PHOTOS, type GalleryPhotoMeta } from '../../content/gallery.ts';
import { FramedPhoto } from '../ui/Photo.tsx';

/** The next upright photo of the same kind, for the narrow frame. */
function companion(photo: GalleryPhotoMeta): string {
  const start = GALLERY_PHOTOS.indexOf(photo);
  for (let n = 1; n < GALLERY_PHOTOS.length; n++) {
    const other = GALLERY_PHOTOS[(start + n) % GALLERY_PHOTOS.length]!;
    if (other.aspectRatio === '3/4' && (other.category === photo.category || photo.category === 'shopfront')) return other.id;
  }
  return photo.id;
}

export function WorkCard({ photo, locale, onOpen }: { photo: GalleryPhotoMeta; locale: Locale; onOpen: (from: HTMLElement) => void }) {
  const copy = getCopy(locale);
  return (
    <button type="button" data-gallery-tile className="work-card" aria-label={`${photo.caption[locale]} - ${copy.gallery.openPhotoAria}`} onClick={(e) => onOpen(e.currentTarget)}>
      <FramedPhoto id={photo.id} side={companion(photo)} locale={locale} sizes="(max-width: 639px) 64vw, (max-width: 1023px) 33vw, 270px" decorative />
      <strong>{photo.caption[locale]}</strong>
      <small>{copy.workPage.categories[photo.category]}{photo.serviceSlug ? ` · ${copy.services.items[photo.serviceSlug].name}` : ''}</small>
    </button>
  );
}

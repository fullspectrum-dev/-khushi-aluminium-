import { useRef, useState } from 'react';
import { getPrimaryContact, type Locale } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { GALLERY_PHOTOS } from '../content/gallery.ts';
import { WORK_VIDEOS } from '../content/videos.ts';
import { VideoGrid } from '../components/gallery/VideoGrid.tsx';
import { buildQuickWhatsappUrl } from '../lib/whatsapp.ts';
import { Lightbox } from '../components/gallery/Lightbox.tsx';
import { WhatsAppIcon } from '../components/ui/Icons.tsx';
import { PhotoFrame } from '../components/ui/PhotoFrame.tsx';

type FilterKey = 'all' | 'windows' | 'doors' | 'workshop';

export function WorkPage({ locale }: { locale: Locale }) {
  const siteCopy = getCopy(locale);
  const copy = siteCopy.gallery;
  const pageCopy = siteCopy.workPage;
  const primary = getPrimaryContact();

  const [filter, setFilter] = useState<FilterKey>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const visiblePhotos = GALLERY_PHOTOS.filter((photo) => {
    if (filter === 'all') return true;
    if (filter === 'workshop') return photo.category === 'workshop' || photo.category === 'shopfront';
    return photo.category === filter;
  });

  const filters: readonly { key: FilterKey; label: string }[] = [
    { key: 'all', label: copy.filterAll },
    { key: 'windows', label: copy.filterWindows },
    { key: 'doors', label: copy.filterDoors },
    { key: 'workshop', label: copy.filterWorkshop },
  ];

  return (
    <section className="bg-frame py-12 text-white sm:py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl font-extrabold text-white sm:text-5xl lg:text-6xl">
              {pageCopy.heading}
            </h1>
            <p className="mt-3 text-base text-alu sm:text-lg">{pageCopy.lead}</p>
          </div>

          <a
            href={buildQuickWhatsappUrl(primary.id, locale)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-[2px] bg-wa px-5 text-sm font-bold text-white no-underline hover:bg-wa-hover lg:self-end"
          >
            <WhatsAppIcon size={18} />
            <span>{pageCopy.askOnWhatsapp}</span>
          </a>
        </div>

        {/* Filter bar */}
        <div
          role="group"
          aria-label={pageCopy.heading}
          className="mt-8 flex flex-wrap gap-2 border-y border-alu/20 py-4"
        >
          {filters.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(item.key);
                  setLightboxIndex(null);
                }}
                className={`min-h-11 rounded-[2px] border px-4 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-sign-yel bg-sign-yel text-frame'
                    : 'border-alu/35 bg-transparent text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="mt-4 max-w-3xl text-xs text-alu/85">{copy.realPhotosNote}</p>

        {/* Gallery grid */}
        {visiblePhotos.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePhotos.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                data-gallery-tile
                onClick={(e) => {
                  triggerRef.current = e.currentTarget;
                  setLightboxIndex(idx);
                }}
                className="relative block w-full cursor-pointer border-0 bg-transparent p-0 text-left transition-transform duration-200 hover:-translate-y-0.5"
              >
                <PhotoFrame
                  photo={photo}
                  locale={locale}
                  tone="dark"
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
                />
                <span className="sr-only"> - {copy.openPhotoAria}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-8 text-alu">{pageCopy.emptyCategory}</p>
        )}

        <h2 className="mt-12 mb-5 font-display text-2xl font-bold text-white sm:text-3xl">{copy.videosHeading}</h2>
        <VideoGrid videos={WORK_VIDEOS} locale={locale} />
      </div>

      <Lightbox
        photos={visiblePhotos}
        activeIndex={lightboxIndex}
        locale={locale}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
        returnFocusTo={triggerRef.current}
      />
    </section>
  );
}

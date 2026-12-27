import { useState } from 'react';
import type { Locale } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { GALLERY_PHOTOS, type PhotoCategory } from '../content/gallery.ts';
import { WORK_VIDEOS } from '../content/videos.ts';
import { enquiryPath } from '../lib/routes.ts';
import { PhotoView, usePhotoView } from '../components/gallery/PhotoView.tsx';
import { VideoGrid } from '../components/gallery/VideoGrid.tsx';
import { WorkCard } from '../components/gallery/WorkCard.tsx';
import { PhotoReel } from '../components/sections/PhotoReel.tsx';
import { ButtonLink, FlipLabel } from '../components/ui/Button.tsx';
import { CtaPanel } from '../components/ui/CtaPanel.tsx';
import { FaqSection } from '../components/ui/FaqSection.tsx';
import { Reveal, SplitHeading } from '../components/ui/Reveal.tsx';

const REEL = ['window-kitchen', 'sections-bench', 'window-arch-black', 'cupboard-loft', 'sliding-unit-six'];
const FIRST = 12;

export function WorkPage({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  const page = copy.workPage;
  const [filter, setFilter] = useState<PhotoCategory | 'all'>('all');
  const [all, setAll] = useState(false);
  const view = usePhotoView();

  const matching = (key: PhotoCategory | 'all') => (key === 'all' ? GALLERY_PHOTOS : GALLERY_PHOTOS.filter((p) => p.category === key));
  const photos = matching(filter);
  const shown = all ? photos : photos.slice(0, FIRST);
  const filters = [
    ['all', copy.gallery.filterAll],
    ['windows', copy.gallery.filterWindows],
    ['doors', copy.gallery.filterDoors],
    ['workshop', copy.gallery.filterWorkshop],
    ['shopfront', copy.gallery.filterShopfront],
  ] as const;

  return (
    <>
      <section className="w-hero">
        <PhotoReel ids={REEL} locale={locale} priority />
        <div className="wrap">
          <h1 className="h2">{page.heroHeading}</h1>
          <p className="lead">{page.lead}</p>
          <div className="btn-row">
            <ButtonLink href={enquiryPath(locale)}>{copy.hero.primaryCta}</ButtonLink>
            <ButtonLink href="#photos" kind="secondary">{copy.hero.secondaryCta}</ButtonLink>
          </div>
        </div>
      </section>

      <section id="photos" className="section" aria-labelledby="photos-heading">
        <div className="wrap">
          <SplitHeading id="photos-heading" lines={[page.heading]} />
          <p className="quiet small mt-3">{copy.gallery.realPhotosNote}</p>
          <div role="group" aria-label={page.heading} className="filters">
            {filters.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={filter === key} onClick={() => { setFilter(key); setAll(false); }}>
                {label}<small>{matching(key).length}</small>
              </button>
            ))}
          </div>
          <div className="work-grid">
            {shown.map((photo, i) => (
              <Reveal key={photo.id} delay={(i % 3) * 0.06}>
                <WorkCard photo={photo} locale={locale} onOpen={(from) => view.open(i, from)} />
              </Reveal>
            ))}
          </div>
          {shown.length < photos.length ? (
            <div className="mt-12 text-center">
              <button type="button" className="btn btn-secondary" onClick={() => setAll(true)}>
                <FlipLabel>{page.showAll.replace('{count}', String(photos.length))}</FlipLabel>
              </button>
            </div>
          ) : null}
        </div>
        <PhotoView photos={photos} view={view} locale={locale} />
      </section>

      <section className="section" aria-labelledby="videos-heading">
        <div className="wrap">
          <SplitHeading id="videos-heading" lines={[copy.gallery.videosHeading]} />
          <Reveal><VideoGrid videos={WORK_VIDEOS} locale={locale} /></Reveal>
        </div>
      </section>

      <FaqSection locale={locale} />
      <CtaPanel locale={locale} />
    </>
  );
}

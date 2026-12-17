import { useRef, useState } from 'react';
import type { Locale, ServiceSlug } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { getPhotoMeta, getPhotosForService } from '../content/gallery.ts';
import { PHOTO_MANIFEST } from '../content/photo-manifest.ts';
import { getNextServiceDefinition, getServiceDefinition } from '../content/services.ts';
import { homePath, servicePath } from '../lib/routes.ts';
import { WORK_VIDEOS } from '../content/videos.ts';
import { VideoGrid } from '../components/gallery/VideoGrid.tsx';
import { SizeEnquiryTool } from '../components/enquiry/SizeEnquiryTool.tsx';
import { Lightbox } from '../components/gallery/Lightbox.tsx';
import { ArrowRightIcon } from '../components/ui/Icons.tsx';
import { AppLink } from '../components/ui/Link.tsx';
import { PhotoFrame } from '../components/ui/PhotoFrame.tsx';
import { ServiceDrawing } from '../components/ui/ServiceDrawings.tsx';
import { TrackDivider } from '../components/ui/TrackDivider.tsx';

export function ServicePage({ locale, slug }: { locale: Locale; slug: ServiceSlug }) {
  const siteCopy = getCopy(locale);
  const pageCopy = siteCopy.servicePage;
  const serviceCopy = siteCopy.services.items[slug];
  const def = getServiceDefinition(slug);
  const nextDef = getNextServiceDefinition(slug);
  const nextCopy = siteCopy.services.items[nextDef.slug];

  const leadPhoto = def.leadPhotoId ? getPhotoMeta(def.leadPhotoId) : undefined;
  const hasRealLead = Boolean(leadPhoto && PHOTO_MANIFEST[leadPhoto.id]?.available);
  const matchingPhotos = getPhotosForService(slug);
  const videos = WORK_VIDEOS.filter((v) => v.serviceSlug === slug);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  return (
    <>
      <section className="bg-wall py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
            <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
              <li>
                <AppLink href={homePath(locale)} className="text-ink-soft hover:text-ink">
                  {pageCopy.breadcrumbHome}
                </AppLink>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <AppLink href={`${homePath(locale)}#services`} className="text-ink-soft hover:text-ink">
                  {pageCopy.breadcrumbServices}
                </AppLink>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-ink">
                {serviceCopy.name}
              </li>
            </ol>
          </nav>

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-sm font-semibold tabular-nums text-sign-red-text">
                {def.index} / 06
              </p>
              <h1 className="mt-1 font-display text-4xl font-extrabold text-ink sm:text-5xl lg:text-6xl">
                {serviceCopy.name}
              </h1>
              <div className="mt-5 space-y-3 text-base leading-relaxed text-ink-soft sm:text-lg">
                {serviceCopy.description.map((paragraph, i) => (
                  <p key={i} className="m-0">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* What to measure before contacting */}
              <div className="mt-8 border-t border-frame/25 pt-6">
                <h2 className="font-display text-2xl font-bold text-ink">
                  {serviceCopy.measureHeading}
                </h2>
                <ol className="m-0 mt-4 list-none space-y-3 p-0">
                  {serviceCopy.measurePoints.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-baseline gap-3 border-b border-frame/15 pb-3 text-base text-ink last:border-b-0"
                    >
                      <span className="font-mono text-xs font-bold tabular-nums text-sign-red-text">
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Window-framed lead visual */}
            <div className="lg:col-span-6">
              {hasRealLead && leadPhoto ? (
                <PhotoFrame
                  photo={leadPhoto}
                  locale={locale}
                  priority
                  sizes="(max-width: 1024px) 92vw, 46vw"
                />
              ) : (
                <figure className="m-0">
                  <div className="rounded-md border-2 border-frame bg-frame p-3">
                    <div className="aspect-square w-full overflow-hidden border border-alu/30 bg-[#F4F5F2]">
                      <ServiceDrawing slug={slug} label={serviceCopy.drawingLabel} />
                    </div>
                  </div>
                  <figcaption className="mt-2.5 text-sm text-ink-soft">
                    {siteCopy.services.drawingCaption}
                  </figcaption>
                </figure>
              )}
            </div>
          </div>
        </div>
      </section>

      <TrackDivider />

      {/* Matching real photos (or honest note if none exist yet) */}
      <section className="bg-frame py-12 text-white sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            {pageCopy.photosHeading}
          </h2>

          {matchingPhotos.length > 0 ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {matchingPhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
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
                    sizes="(max-width: 640px) 92vw, 30vw"
                  />
                  <span className="sr-only"> - {siteCopy.gallery.openPhotoAria}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-4 max-w-2xl border border-alu/25 bg-[#202325] p-5 text-base text-alu">
              {pageCopy.noPhotosNote}
            </p>
          )}

          {videos.length > 0 ? (
            <>
              <h2 className="mt-10 mb-5 font-display text-2xl font-bold text-white sm:text-3xl">
                {siteCopy.gallery.videosHeading}
              </h2>
              <VideoGrid videos={videos} locale={locale} />
            </>
          ) : null}
        </div>

        <Lightbox
          photos={matchingPhotos}
          activeIndex={lightboxIndex}
          locale={locale}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
          returnFocusTo={triggerRef.current}
        />
      </section>

      {/* Preselected enquiry tool */}
      <SizeEnquiryTool
        locale={locale}
        initialService={slug}
        heading={pageCopy.enquiryHeading}
      />

      <TrackDivider />

      {/* Next service link */}
      <section className="bg-wall py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 border border-frame/25 bg-surface shadow-card p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-ink-soft">{pageCopy.nextServiceLabel}</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
                {nextDef.index}. {nextCopy.name}
              </p>
            </div>
            <AppLink
              href={servicePath(locale, nextDef.slug)}
              className="inline-flex h-12 items-center gap-2 self-start whitespace-nowrap rounded-md bg-frame px-5 text-sm font-bold text-white no-underline hover:bg-bronze sm:self-auto"
            >
              <span>{nextCopy.name}</span>
              <ArrowRightIcon size={17} />
            </AppLink>
          </div>
        </div>
      </section>
    </>
  );
}

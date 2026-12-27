import { BUSINESS, getPrimaryContact, type Locale, type ServiceSlug } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { getPhotosForService } from '../content/gallery.ts';
import { SERVICES } from '../content/services.ts';
import { WORK_VIDEOS } from '../content/videos.ts';
import { buildTelHref } from '../lib/phone.ts';
import { servicePath, workPath } from '../lib/routes.ts';
import { buildQuickWhatsappUrl } from '../lib/whatsapp.ts';
import { SizeEnquiryTool } from '../components/enquiry/SizeEnquiryTool.tsx';
import { PhotoView, usePhotoView } from '../components/gallery/PhotoView.tsx';
import { WorkCard } from '../components/gallery/WorkCard.tsx';
import { LoopVideo } from '../components/sections/Bento.tsx';
import { PhotoReel } from '../components/sections/PhotoReel.tsx';
import { UpvcSection } from '../components/sections/UpvcSection.tsx';
import { Orbit } from '../components/service/Orbit.tsx';
import { ServiceHero } from '../components/service/ServiceHero.tsx';
import { Statement } from '../components/service/Statement.tsx';
import { ButtonLink } from '../components/ui/Button.tsx';
import { FaqSection } from '../components/ui/FaqSection.tsx';
import { ArrowRightIcon, ArrowUpRightIcon } from '../components/ui/Icons.tsx';
import { AppLink } from '../components/ui/Link.tsx';
import { Reveal, SplitHeading } from '../components/ui/Reveal.tsx';
import { ServiceDrawing } from '../components/ui/ServiceDrawings.tsx';
import { SERVICE_ICON, WorkIcon } from '../components/ui/WorkIcons.tsx';
import { WindowProcessSection } from '../components/window/WindowProcessSection.tsx';

export function ServicePage({ locale, slug }: { locale: Locale; slug: ServiceSlug }) {
  // Remount per service so typed lines, open questions and form values start fresh.
  return <ServiceView key={slug} locale={locale} slug={slug} />;
}

function ServiceView({ locale, slug }: { locale: Locale; slug: ServiceSlug }) {
  const copy = getCopy(locale);
  const page = copy.servicePage;
  const service = copy.services.items[slug];
  const photos = getPhotosForService(slug);
  const videos = WORK_VIDEOS.filter((v) => v.serviceSlug === slug);
  const view = usePhotoView();

  // Upright frames: the videos first, then the photos shared between the rest, up to three.
  const photoFrames = Math.max(0, Math.min(3 - videos.length, photos.length));
  const frames = Array.from({ length: photoFrames }, (_, n) => photos.filter((_p, i) => i % photoFrames === n).slice(0, 5).map((p) => p.id));

  return (
    <>
      <ServiceHero locale={locale} slug={slug} />

      <section className="section" aria-labelledby="before-heading">
        <div className="wrap">
          <SplitHeading id="before-heading" lines={[page.beforeHeading]} className="h2 centre" />
          <Reveal>
            <ol className="card before">
              {page.items[slug].measureTitles.map((title, i) => (
                <li key={title}>
                  <span className="icon-box"><span className="font-mono text-sm">{i + 1}</span></span>
                  <h3>{title}</h3>
                  <p>{service.measurePoints[i]}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <Statement locale={locale} slug={slug} />

      {slug === 'aluminium-windows' ? <WindowProcessSection locale={locale} /> : <Orbit locale={locale} slug={slug} />}

      {frames.length + videos.length > 0 ? (
        <section className="section" aria-label={page.photosHeading}>
          <div className="sreel">
            {videos.map((video) => (
              <div key={video.id} className="reel">
                <LoopVideo id={video.id} label={video.caption[locale]} locale={locale} />
                <p className="reel-cap"><b>{video.caption[locale]}</b>{copy.reelPlace}</p>
              </div>
            ))}
            {frames.map((ids) => <PhotoReel key={ids[0]} ids={ids} locale={locale} sizes="300px" />)}
          </div>
        </section>
      ) : null}

      <section className="section" aria-labelledby="list-heading">
        <div className="wrap">
          <SplitHeading id="list-heading" lines={[page.listHeading]} />
          <Reveal>
            <ol className="list">
              {SERVICES.map((s, i) => (
                <li key={s.slug}>
                  <AppLink href={servicePath(locale, s.slug)} aria-current={s.slug === slug ? 'page' : undefined}>
                    <i>{i + 1}</i>
                    <b>{copy.services.items[s.slug].name}</b>
                    <small>{s.slug === slug ? page.currentPage : copy.services.items[s.slug].indexHint}</small>
                    <ArrowRightIcon size={20} />
                  </AppLink>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="photos-heading">
        <div className="wrap">
          <SplitHeading id="photos-heading" lines={[page.photosHeading]} />
          {photos.length > 0 ? (
            <Reveal className="slider">
              {photos.map((photo, i) => <WorkCard key={photo.id} photo={photo} locale={locale} onOpen={(from) => view.open(i, from)} />)}
            </Reveal>
          ) : (
            <Reveal className="draw-card">
              <div className="svc-stage">
                <ServiceDrawing slug={slug} label={service.drawingLabel} />
                <span className="tag">{copy.carousel.drawingTag}</span>
              </div>
              <p className="lead">{page.noPhotosNote}</p>
            </Reveal>
          )}
          <div className="mt-10 text-center">
            <ButtonLink href={workPath(locale)}>{page.viewAllWork} <ArrowUpRightIcon /></ButtonLink>
          </div>
        </div>
        <PhotoView photos={photos} view={view} locale={locale} />
      </section>

      <SizeEnquiryTool locale={locale} initialService={slug} heading={page.enquiryHeading} />

      {slug === 'aluminium-windows' ? <UpvcSection locale={locale} /> : null}

      <FaqSection locale={locale} service={slug} />

      <section className="closing" data-hide-float>
        <div className="wrap">
          <Reveal>
            <h2 className="h2-closing"><span className="sweep">{page.closingHeading}</span></h2>
            <div className="btn-row mt-8 items-center">
              <ButtonLink href={buildQuickWhatsappUrl(getPrimaryContact().id, locale)}>{copy.hero.primaryCta} <ArrowUpRightIcon /></ButtonLink>
              {BUSINESS.contacts.map((person) => (
                <a key={person.id} href={buildTelHref(person.id)} className="inline-flex min-h-11 items-center gap-2 text-sm text-white/80 hover:text-white">
                  {person.name[locale]} <span className="font-mono">{person.phoneDisplay}</span>
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

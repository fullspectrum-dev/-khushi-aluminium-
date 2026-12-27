import { DISTRICTS } from '../content/areas.ts';
import { BUSINESS, type Locale } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { SERVICES } from '../content/services.ts';
import { buildMapsDirectionsHref, buildTelHref } from '../lib/phone.ts';
import { enquiryPath, servicePath } from '../lib/routes.ts';
import { VisitSection } from '../components/sections/VisitSection.tsx';
import { ButtonLink } from '../components/ui/Button.tsx';
import { FaqSection } from '../components/ui/FaqSection.tsx';
import { ArrowUpRightIcon } from '../components/ui/Icons.tsx';
import { AppLink } from '../components/ui/Link.tsx';
import { Reveal, SplitHeading } from '../components/ui/Reveal.tsx';

export function AreasPage({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  const page = copy.areasPage;
  return (
    <>
      <section className="section areas-top" aria-labelledby="areas-heading">
        <div className="wrap">
          <div className="centre">
            <SplitHeading id="areas-heading" as="h1" lines={[page.heading]} />
            <p className="lead areas-lead">{page.lead}</p>
            <div className="btn-row mt-8">
              <ButtonLink href={enquiryPath(locale)}>{copy.hero.primaryCta}</ButtonLink>
              <ButtonLink href={buildTelHref(BUSINESS.contacts[0]!.id)} kind="secondary">{copy.nav.call}</ButtonLink>
            </div>
          </div>

          {DISTRICTS.map((d) => (
            <Reveal key={d.id} className="card area-card">
              <h2>{page.districtHeading.replace('{district}', d.name[locale])}</h2>
              <p className="quiet small">{page.routeHint}</p>
              <ul className="area-list">
                {d.places.map((place) => (
                  <li key={place.mapsQuery}>
                    <a href={buildMapsDirectionsHref(place.mapsQuery)} target="_blank" rel="noopener noreferrer" aria-label={page.routeAria.replace('{place}', place.name[locale])}>
                      {place.name[locale]} <ArrowUpRightIcon />
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}

          <Reveal className="area-notes">
            <h2>{page.farHeading}</h2>
            <ol>{page.farSteps.map((step) => <li key={step}>{step}</li>)}</ol>
            <h2>{copy.services.heading}</h2>
            <ul className="chips">
              {SERVICES.map((s) => (
                <li key={s.slug}><AppLink className="area-work" href={servicePath(locale, s.slug)}>{copy.services.items[s.slug].name}</AppLink></li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
      <VisitSection locale={locale} />
      <FaqSection locale={locale} />
    </>
  );
}

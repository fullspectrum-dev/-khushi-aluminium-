import { BUSINESS, type Locale, type ServiceSlug } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { REVIEWS } from '../../content/reviews.ts';
import { SERVICES } from '../../content/services.ts';
import { Marquee } from '../ui/Marquee.tsx';
import { Photo } from '../ui/Photo.tsx';
import { Reveal, SplitHeading } from '../ui/Reveal.tsx';
import { SERVICE_ICON, WorkIcon } from '../ui/WorkIcons.tsx';

const FACE: Partial<Record<ServiceSlug, string>> = {
  'aluminium-windows': 'window-arch-black',
  'aluminium-doors': 'door-brown',
  'steel-railing': 'railing-stairs-knob',
  'glass-work': 'glass-sliding-door',
};

/** Shows real reviews once there are three; until then, what to measure for each kind of work. */
export function MeasureCards({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  const hasReviews = REVIEWS.length >= 3;
  return (
    <section aria-labelledby="measure-heading" className="later pt-32 pb-16">
      <div className="wrap centre orb mb-10">
        <SplitHeading id="measure-heading" lines={[hasReviews ? copy.measureCards.reviewsHeading : copy.measureCards.heading]} />
      </div>
      <Marquee label={hasReviews ? copy.measureCards.reviewsHeading : copy.measureCards.heading}>
        {hasReviews
          ? REVIEWS.map((review) => (
              <li key={review.name} className="card m-card">
                <p className="m-head"><span>{review.name}<br /><span className="quiet small font-normal">{review.place}</span></span></p>
                <p>{review.text[locale]}</p>
              </li>
            ))
          : SERVICES.map(({ slug }) => {
              const face = FACE[slug];
              return (
                <li key={slug} className="card m-card">
                  <h3 className="m-head">
                    {face ? <Photo id={face} locale={locale} sizes="40px" decorative /> : <span className="icon-box"><WorkIcon name={SERVICE_ICON[slug]} size={20} /></span>}
                    {copy.services.items[slug].name}
                  </h3>
                  <ul>{copy.services.items[slug].measurePoints.map((point) => <li key={point} className="dot-li">{point}</li>)}</ul>
                </li>
              );
            })}
      </Marquee>
      <Reveal className="wrap">
        <blockquote className="sign">
          <p lang="hi">“{BUSINESS.signboardStatement}”</p>
          <footer>{copy.workshop.statementNote}</footer>
        </blockquote>
      </Reveal>
    </section>
  );
}

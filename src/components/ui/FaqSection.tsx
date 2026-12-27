import { useId, useState, type ReactNode } from 'react';
import { BUSINESS, type Locale, type ServiceSlug } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { buildMapsDirectionsHref } from '../../lib/phone.ts';
import { areasPath } from '../../lib/routes.ts';
import { ArrowUpRightIcon, PlusIcon } from './Icons.tsx';
import { AppLink } from './Link.tsx';
import { Reveal, SplitHeading } from './Reveal.tsx';

export function FaqSection({ locale, service }: { locale: Locale; service?: ServiceSlug }) {
  const copy = getCopy(locale);
  const faq = copy.faq;
  const uid = useId();
  const [open, setOpen] = useState<number | null>(null);

  const where: { q: string; a: ReactNode } = {
    q: faq.whereQuestion,
    a: (
      <p>
        {BUSINESS.address.line[locale]}
        <br />
        {BUSINESS.hours.display[locale]}
        <br />
        <a className="text-link" href={buildMapsDirectionsHref()} target="_blank" rel="noopener noreferrer">
          {copy.bento.directions} <ArrowUpRightIcon />
        </a>
      </p>
    ),
  };
  const areas: { q: string; a: ReactNode } = {
    q: faq.areas.q,
    a: (
      <p>
        {faq.areas.a}
        <br />
        <AppLink className="text-link" href={areasPath(locale)}>{copy.footer.areas}</AppLink>
      </p>
    ),
  };
  const text = (item: { q: string; a: string }) => ({ q: item.q, a: <p>{item.a}</p> });
  const items = service
    ? [
        {
          q: faq.measureQuestion,
          a: <ul>{copy.services.items[service].measurePoints.map((point) => <li key={point} className="dot-li">{point}</li>)}</ul>,
        },
        text(faq.unknown),
        text(faq.cost),
        where,
        areas,
      ]
    : [text(faq.work), text(faq.measure), text(faq.unknown), text(faq.cost), where, areas, text(faq.photos)];

  return (
    <section className="section later" aria-labelledby={`${uid}-h`}>
      <div className="wrap">
        <div className="centre">
          <SplitHeading id={`${uid}-h`} lines={[faq.heading]} />
          <p className="quiet small mt-3">{faq.lead}</p>
        </div>
        <Reveal className="faq">
          {items.map((item, i) => (
            <div key={item.q} className={`faq-row ${open === i ? 'open' : ''}`}>
              <h3>
                <button type="button" className="faq-q" aria-expanded={open === i} aria-controls={`${uid}-a${i}`} onClick={() => setOpen(open === i ? null : i)}>
                  <span>{item.q}</span>
                  <PlusIcon />
                </button>
              </h3>
              <div id={`${uid}-a${i}`} className="faq-a">
                <div>{item.a}</div>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

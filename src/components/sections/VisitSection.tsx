import { useState } from 'react';
import { BUSINESS, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { buildMapsDirectionsHref, buildMapsEmbedSrc, buildTelHref } from '../../lib/phone.ts';
import { buildQuickWhatsappUrl } from '../../lib/whatsapp.ts';
import { ButtonLink } from '../ui/Button.tsx';
import { ArrowUpRightIcon, MapPinIcon } from '../ui/Icons.tsx';
import { Reveal, SplitHeading } from '../ui/Reveal.tsx';

/** Simple drawing of how to reach the shop, shown until the visitor asks for the real map. */
function Locator({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).visit;
  return (
    <svg viewBox="0 0 520 330" role="img" aria-label={BUSINESS.address.line[locale]} className="block h-auto w-full" fill="none">
      <path d="M0 65h520M0 130h520M0 195h520M0 260h520M65 0v330M130 0v330M195 0v330M325 0v330M390 0v330M455 0v330" stroke="#fff" strokeOpacity="0.05" />
      <path d="M0 122L520 106" stroke="#3a291d" strokeWidth="28" />
      <path d="M0 122L520 106" stroke="#d9a978" strokeWidth="2" strokeDasharray="14 10" />
      <path d="M266 118L262 330" stroke="#2a1e16" strokeWidth="18" />
      <path d="M266 118L262 330" stroke="#b0794f" strokeDasharray="6 6" />
      <text x="40" y="82" fontSize="15" fill="#fff">{copy.locatorHighway}</text>
      <path d="M294 146v44m-6-8l6 8 6-8" stroke="#e8c9a4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="310" y="174" fontSize="14" fill="#fff" fillOpacity="0.8">{copy.locatorSouthTurn}</text>
      <circle cx="264" cy="244" r="26" fill="#b0794f" fillOpacity="0.25" />
      <circle cx="264" cy="244" r="9" fill="#e8c9a4" stroke="#0a0a0a" strokeWidth="2" />
      <text x="302" y="242" fontSize="16" fill="#fff">{BUSINESS.shortName[locale]}</text>
      <text x="302" y="263" fontSize="13" fill="#fff" fillOpacity="0.7">{copy.locatorBazar}</text>
      <path d="M480 60V28m-7 9l7-9 7 9" stroke="#e8c9a4" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <text x="480" y="78" textAnchor="middle" fontSize="13" fill="#fff" fillOpacity="0.8">{copy.locatorNorth}</text>
    </svg>
  );
}

export function VisitSection({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).visit;
  const [mapLoaded, setMapLoaded] = useState(false);
  return (
    <section id="visit" aria-labelledby="visit-heading" className="section">
      <div className="wrap">
        <SplitHeading id="visit-heading" lines={[copy.heading]} />
        <div className="visit">
          <Reveal className="card addr">
            <p className="label">{copy.addressLabel}</p>
            <p className="big">{BUSINESS.address.line[locale]}</p>
            <div className="btn-row mt-5">
              <ButtonLink href={buildMapsDirectionsHref()} className="btn-small">{copy.directionsButton} <ArrowUpRightIcon /></ButtonLink>
              <ButtonLink href={BUSINESS.facebookUrl} kind="secondary" className="btn-small">{copy.facebookLabel} <ArrowUpRightIcon /></ButtonLink>
            </div>
          </Reveal>
          <Reveal className="card map">
            {mapLoaded ? (
              <iframe src={buildMapsEmbedSrc()} title={copy.mapIframeTitle} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="min-h-95 w-full flex-1 border-0" allowFullScreen />
            ) : (
              <>
                <div className="grid flex-1 place-items-center"><Locator locale={locale} /></div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 p-4">
                  <span className="quiet max-w-72 text-[13px]">{copy.mapCaption}</span>
                  <button type="button" className="btn btn-primary btn-small gap-2" onClick={() => setMapLoaded(true)}><MapPinIcon size={16} /> {copy.loadMapButton}</button>
                </div>
              </>
            )}
          </Reveal>
          <Reveal className="card hrs">
            <p className="label">{copy.hoursLabel}</p>
            <p className="big">{BUSINESS.hours.display[locale]}</p>
            <p className="quiet small mt-2">{copy.hoursNote}</p>
          </Reveal>
          {BUSINESS.contacts.map((person) => (
            <Reveal key={person.id} className="card md:col-span-1 lg:col-span-2">
              <p className="label">{person.role[locale]}</p>
              <p className="big">{person.name[locale]}</p>
              <a href={buildTelHref(person.id)} className="inline-flex min-h-11 items-center font-mono text-[15px] text-white/80 hover:text-white">{person.phoneDisplay}</a>
              <div className="btn-row mt-3">
                <ButtonLink href={buildTelHref(person.id)} className="btn-small">{copy.callButton}</ButtonLink>
                <ButtonLink href={buildQuickWhatsappUrl(person.id, locale)} kind="secondary" className="btn-small">{copy.whatsappButton}</ButtonLink>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

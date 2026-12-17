import { useState } from 'react';
import { BUSINESS, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import {
  buildMapsDirectionsHref,
  buildMapsEmbedSrc,
  buildTelHref,
} from '../../lib/phone.ts';
import { buildQuickWhatsappUrl } from '../../lib/whatsapp.ts';
import {
  ArrowUpRightIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from '../ui/Icons.tsx';

export function VisitSection({ locale, headingAs = 'h2' }: { locale: Locale; headingAs?: 'h1' | 'h2' }) {
  const copy = getCopy(locale).visit;
  const [mapLoaded, setMapLoaded] = useState(false);

  return (
    <section
      id="visit"
      aria-labelledby="visit-heading"
      className="bg-wall py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Address, hours, both contacts */}
          <div className="lg:col-span-6">
            {headingAs === 'h1' ? (
              <h1
                id="visit-heading"
                className="font-display text-4xl font-extrabold text-ink sm:text-5xl"
              >
                {copy.heading}
              </h1>
            ) : (
              <h2
                id="visit-heading"
                className="font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl"
              >
                {copy.heading}
              </h2>
            )}

            <dl className="m-0 mt-7 space-y-6 border-t border-frame/20 pt-6">
              <div>
                <dt className="text-xs font-semibold text-ink-soft">{copy.addressLabel}</dt>
                <dd className="m-0 mt-1 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
                  {BUSINESS.address.line[locale]}
                </dd>
                <dd className="m-0 mt-1 font-mono text-xs tabular-nums text-ink-soft">
                  {BUSINESS.geo.latitude}, {BUSINESS.geo.longitude}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-ink-soft">{copy.hoursLabel}</dt>
                <dd className="m-0 mt-1 text-lg font-semibold text-ink">
                  {BUSINESS.hours.display[locale]}
                </dd>
                <dd className="m-0 mt-0.5 text-sm text-ink-soft">{copy.hoursNote}</dd>
              </div>
            </dl>

            {/* Both contacts */}
            <div className="mt-8 border-t border-frame/20 pt-6">
              <p className="text-xs font-semibold text-ink-soft">{copy.contactsLabel}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {BUSINESS.contacts.map((person) => (
                  <div
                    key={person.id}
                    className="flex flex-col justify-between border border-frame/25 bg-surface shadow-card p-4"
                  >
                    <div>
                      <p className="text-xs text-ink-soft">{person.role[locale]}</p>
                      <p className="mt-0.5 font-display text-xl font-bold text-ink">
                        {person.name[locale]}
                      </p>
                      <a
                        href={buildTelHref(person.id)}
                        className="inline-flex min-h-11 items-center mt-1 inline-block font-mono text-sm font-semibold tabular-nums text-ink underline-offset-4 hover:underline"
                      >
                        {person.phoneDisplay}
                      </a>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <a
                        href={buildTelHref(person.id)}
                        className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-sign-red px-3 text-sm font-bold text-white no-underline hover:bg-sign-red-hover"
                      >
                        <PhoneIcon size={15} />
                        <span>{copy.callButton}</span>
                      </a>
                      <a
                        href={buildQuickWhatsappUrl(person.id, locale)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-wa px-3 text-sm font-bold text-white no-underline hover:bg-wa-hover"
                      >
                        <WhatsAppIcon size={16} />
                        <span>{copy.whatsappButton}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildMapsDirectionsHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-md bg-frame px-5 text-sm font-bold text-white no-underline hover:bg-bronze"
              >
                <MapPinIcon size={17} />
                <span>{copy.directionsButton}</span>
                <ArrowUpRightIcon size={15} />
              </a>
              <a
                href={BUSINESS.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-md border border-frame/35 px-5 text-sm font-semibold text-ink no-underline hover:bg-wall-deep"
              >
                <span>{copy.facebookLabel}</span>
                <ArrowUpRightIcon size={15} />
              </a>
            </div>
          </div>

          {/* Custom light locator drawing -> tap-to-load Google Maps iframe */}
          <div className="lg:col-span-6">
            <div className="border-2 border-frame bg-surface shadow-card p-2">
              {mapLoaded ? (
                <div className="aspect-[4/3] w-full bg-wall-deep">
                  <iframe
                    src={buildMapsEmbedSrc()}
                    title={copy.mapIframeTitle}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECEFE9]">
                  {/* Crisp schematic road locator drawing */}
                  <svg
                    viewBox="0 0 520 390"
                    role="img"
                    aria-label={BUSINESS.address.line[locale]}
                    className="h-full w-full"
                  >
                    {/* Light topographic / block grid */}
                    <rect width="520" height="390" fill="#ECEFE9" />
                    <g stroke="#17191A" strokeOpacity="0.07" strokeWidth="1">
                      {[65, 130, 195, 260, 325, 390, 455].map((x) => (
                        <line key={x} x1={x} y1="0" x2={x} y2="390" />
                      ))}
                      {[65, 130, 195, 260, 325].map((y) => (
                        <line key={y} x1="0" y1={y} x2="520" y2={y} />
                      ))}
                    </g>

                    {/* Surrounding green field patches */}
                    <rect x="28" y="210" width="160" height="120" fill="#5E8C3A" fillOpacity="0.14" />
                    <rect x="348" y="190" width="144" height="150" fill="#5E8C3A" fillOpacity="0.12" />
                    <rect x="44" y="34" width="180" height="58" fill="#5E8C3A" fillOpacity="0.1" />

                    {/* NH 28 / NH 27 Highway (west-east) */}
                    <path d="M0 132 L520 116" stroke="#17191A" strokeWidth="26" />
                    <path d="M0 132 L520 116" stroke="#E8DC2A" strokeWidth="2" strokeDasharray="14 10" />

                    {/* Highway shield/label */}
                    <rect x="44" y="80" width="200" height="28" fill="#FFFFFF" stroke="#17191A" strokeWidth="1.5" />
                    <text x="144" y="99" textAnchor="middle" fontSize="13" fontWeight="700" fill="#17191A">
                      {copy.locatorHighway}
                    </text>

                    {/* Local road turning south into Koini Bazar */}
                    <path d="M266 126 L262 390" stroke="#C9CED0" strokeWidth="18" />
                    <path d="M266 126 L262 390" stroke="#17191A" strokeWidth="1.2" strokeDasharray="6 6" />

                    {/* South arrow cue */}
                    <g stroke="#B21B16" strokeWidth="2" fill="none">
                      <line x1="292" y1="158" x2="292" y2="206" />
                      <polyline points="286,198 292,206 298,198" />
                    </g>
                    <text x="304" y="186" fontSize="13" fontWeight="600" fill="#17191A">
                      {copy.locatorSouthTurn}
                    </text>

                    {/* Koini Bazar label */}
                    <text x="180" y="294" textAnchor="middle" fontSize="14" fontWeight="600" fill="#52595B">
                      {copy.locatorBazar}
                    </text>

                    {/* Shop pin */}
                    <g transform="translate(264, 248)">
                      <circle cx="0" cy="0" r="24" fill="#D3221C" fillOpacity="0.16" />
                      <circle cx="0" cy="0" r="10" fill="#D3221C" stroke="#FFFFFF" strokeWidth="2.5" />
                    </g>
                    <rect x="164" y="206" width="200" height="30" fill="#17191A" />
                    <text x="264" y="226" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
                      {BUSINESS.shortName[locale]}
                    </text>

                    {/* North arrow */}
                    <g transform="translate(468, 44)">
                      <circle cx="0" cy="0" r="18" fill="#FFFFFF" stroke="#17191A" strokeWidth="1.5" />
                      <polygon points="0,-11 5,4 0,0 -5,4" fill="#17191A" />
                      <text x="0" y="14" textAnchor="middle" fontSize="9" fontWeight="700" fill="#17191A">
                        {copy.locatorNorth}
                      </text>
                    </g>
                  </svg>

                  {/* Tap-to-load interactive map control */}
                  <div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-between gap-2 border-t border-frame/20 bg-wall/95 p-3 sm:flex-row sm:items-center sm:px-4">
                    <span className="text-xs text-ink-soft">{copy.mapCaption}</span>
                    <button
                      type="button"
                      onClick={() => setMapLoaded(true)}
                      className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-sign-red px-4 text-sm font-bold text-white hover:bg-sign-red-hover"
                    >
                      <MapPinIcon size={16} />
                      <span>{copy.loadMapButton}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

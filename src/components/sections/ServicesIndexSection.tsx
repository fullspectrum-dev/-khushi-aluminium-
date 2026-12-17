import { useState } from 'react';
import type { Locale, ServiceSlug } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { SERVICES } from '../../content/services.ts';
import { servicePath } from '../../lib/routes.ts';
import { ArrowRightIcon } from '../ui/Icons.tsx';
import { AppLink } from '../ui/Link.tsx';
import { ServiceDrawing } from '../ui/ServiceDrawings.tsx';

/**
 * Editorial six-row service index (not a card grid).
 * - Desktop: hovering or focusing a service switches the drawing inside a fixed window frame.
 * - Mobile: each row carries its own full-width drawing.
 */
export function ServicesIndexSection({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).services;
  const [activeSlug, setActiveSlug] = useState<ServiceSlug>('aluminium-windows');

  const activeService = SERVICES.find((s) => s.slug === activeSlug) ?? SERVICES[0]!;
  const activeCopy = copy.items[activeService.slug];

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-16 bg-wall py-14 sm:py-20 md:scroll-mt-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="services-heading"
            className="font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl"
          >
            {copy.heading}
          </h2>
          <p className="mt-3 text-base text-ink-soft sm:text-lg">{copy.lead}</p>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Index list */}
          <ol className="m-0 list-none border-t border-frame/25 p-0 sm:grid sm:grid-cols-2 sm:gap-x-6 lg:col-span-7 lg:block">
            {SERVICES.map((svc) => {
              const item = copy.items[svc.slug];
              const isActive = svc.slug === activeSlug;

              return (
                <li key={svc.slug} className="border-b border-frame/25">
                  <AppLink
                    href={servicePath(locale, svc.slug)}
                    onMouseEnter={() => setActiveSlug(svc.slug)}
                    onFocus={() => setActiveSlug(svc.slug)}
                    className={`group block py-5 no-underline transition-colors sm:py-6 ${
                      isActive ? 'lg:bg-wall-deep/75 lg:px-4 lg:-mx-4' : 'lg:hover:bg-wall-deep/45 lg:px-4 lg:-mx-4'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex min-w-0 items-baseline gap-3 sm:gap-5">
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums sm:text-sm ${
                            isActive ? 'text-sign-red-text' : 'text-ink-soft'
                          }`}
                        >
                          {svc.index}.
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display text-2xl font-bold text-ink transition-colors group-hover:text-sign-red-text sm:text-3xl lg:text-[2.1rem]">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-sm text-ink-soft sm:text-base">
                            {item.indexHint}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-ink transition-transform duration-200 group-hover:translate-x-1">
                        <span className="hidden sm:inline">{copy.viewDetails}</span>
                        <ArrowRightIcon size={18} />
                      </span>
                    </div>

                    {/* Mobile full-width row visual */}
                    <div className="mt-4 max-w-md rounded-md sm:max-w-none border-2 border-frame bg-frame p-1.5 lg:hidden">
                      <div className="aspect-square w-full overflow-hidden bg-[#F4F5F2]">
                        <ServiceDrawing slug={svc.slug} label={item.drawingLabel} />
                      </div>
                    </div>
                  </AppLink>
                </li>
              );
            })}
          </ol>

          {/* Desktop sticky window-framed preview */}
          <div className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
            <div className="rounded-md border border-frame/25 bg-frame p-3">
              {/* Outer double-track top detail */}
              <div className="mb-2 flex items-center justify-between px-1 text-xs text-alu">
                <span className="font-mono tabular-nums text-sign-yel">
                  {activeService.index} / 06
                </span>
                <span className="font-display font-semibold text-white">
                  {activeCopy.name}
                </span>
              </div>

              <div className="relative overflow-hidden border border-alu/30 bg-[#F4F5F2]">
                <div className="aspect-square w-full">
                  <ServiceDrawing slug={activeService.slug} label={activeCopy.drawingLabel} />
                </div>
              </div>

              <div className="mt-3 px-1">
                <p className="text-sm leading-relaxed text-alu">{activeCopy.summary}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

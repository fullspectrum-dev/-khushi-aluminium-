import { getPrimaryContact, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { buildTelHref } from '../../lib/phone.ts';
import { PhoneIcon, WhatsAppIcon } from '../ui/Icons.tsx';
import { SlidingWindowHero } from '../window/SlidingWindowHero.tsx';

export function HeroSection({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).hero;
  const primary = getPrimaryContact();

  return (
    <section
      aria-labelledby="hero-heading"
      className="bg-wall pt-4 pb-8 sm:pt-8 sm:pb-12 lg:py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Headline & actions: above window on mobile, beside on desktop */}
          <div className="lg:col-span-5">
            <h1
              id="hero-heading"
              className="font-display text-[clamp(2rem,4.9vw,4.35rem)] font-extrabold leading-[1.16] text-ink"
            >
              {copy.headline}
            </h1>
            <p className="mt-3 max-w-xl text-base leading-[1.62] text-ink-soft sm:mt-4 sm:text-[18px] sm:leading-[1.68]">
              {copy.lead}
            </p>

            {/* Primary & secondary actions - both reachable above the fold on 360x640 */}
            <div className="mt-4 flex flex-wrap items-stretch gap-2.5 sm:mt-6 sm:gap-3">
              <a
                href="#enquiry-section"
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[2px] bg-wa px-4 py-2.5 text-sm font-bold text-white no-underline transition-colors hover:bg-wa-hover sm:flex-none sm:px-6 sm:text-base"
              >
                <WhatsAppIcon size={18} className="shrink-0" />
                <span>{copy.primaryCta}</span>
              </a>
              <a
                href={buildTelHref(primary.id)}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[2px] border-2 border-frame bg-transparent px-4 py-2.5 text-sm font-bold text-ink no-underline transition-colors hover:bg-frame hover:text-white sm:px-5 sm:text-base"
              >
                <PhoneIcon size={17} className="shrink-0" />
                <span>{copy.secondaryCta}</span>
              </a>
            </div>
          </div>

          {/* Interactive sliding window */}
          <div className="lg:col-span-7">
            <SlidingWindowHero locale={locale} variant="field" showHint />
          </div>
        </div>
      </div>
    </section>
  );
}

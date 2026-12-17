import { getPrimaryContact, type Locale } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { homePath } from '../lib/routes.ts';
import { buildQuickWhatsappUrl } from '../lib/whatsapp.ts';
import { ArrowLeftIcon, WhatsAppIcon } from '../components/ui/Icons.tsx';
import { AppLink } from '../components/ui/Link.tsx';
import { SlidingWindowHero } from '../components/window/SlidingWindowHero.tsx';

export function NotFoundPage({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).notFound;
  const primary = getPrimaryContact();

  return (
    <section className="bg-wall py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-sm font-bold tabular-nums text-sign-red-text">
              {copy.code}
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-5xl">
              {copy.heading}
            </h1>
            <p className="mt-3 text-base text-ink-soft sm:text-lg">{copy.body}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <AppLink
                href={homePath(locale)}
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-[2px] bg-frame px-5 text-sm font-bold text-white no-underline hover:bg-bronze"
              >
                <ArrowLeftIcon size={17} />
                <span>{copy.goHome}</span>
              </AppLink>
              <a
                href={buildQuickWhatsappUrl(primary.id, locale)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-[2px] bg-wa px-5 text-sm font-bold text-white no-underline hover:bg-wa-hover"
              >
                <WhatsAppIcon size={18} />
                <span>{copy.messageWhatsapp}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <SlidingWindowHero locale={locale} variant="empty-wall" showHint={false} />
          </div>
        </div>
      </div>
    </section>
  );
}

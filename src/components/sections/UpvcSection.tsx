import { getPrimaryContact, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { buildQuickWhatsappUrl } from '../../lib/whatsapp.ts';
import { WhatsAppIcon } from '../ui/Icons.tsx';

// public/upvc/<file>.webp - illustrative artwork, not photos of the shop's work.
const PICTURES = [
  { file: 'sliding-door', hi: 'uPVC स्लाइडिंग दरवाजा', en: 'uPVC sliding door' },
  { file: 'sliding-window', hi: 'uPVC स्लाइडिंग खिड़की', en: 'uPVC sliding window' },
  { file: 'double-door', hi: 'uPVC दो पल्ले का दरवाजा', en: 'uPVC double door' },
  { file: 'window-door', hi: 'uPVC खिड़की और दरवाजा', en: 'uPVC window and door' },
  { file: 'showroom', hi: 'uPVC दरवाजे और खिड़कियों के विकल्प', en: 'Choosing uPVC doors and windows' },
  { file: 'types', hi: 'खिड़की के प्रकार और फिटिंग', en: 'Window styles and fitting' },
] as const;

export function UpvcSection({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).upvc;

  return (
    <section id="upvc" aria-labelledby="upvc-heading" className="bg-wall py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 id="upvc-heading" className="font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl">
          {copy.heading}
        </h2>
        <p className="mt-3 text-base text-ink-soft sm:text-lg">{copy.lead}</p>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {PICTURES.map((picture) => (
            <figure key={picture.file} className="m-0">
              <div className="rounded-[2px] bg-frame p-2">
                <img
                  src={`/upvc/${picture.file}.webp`}
                  alt={picture[locale]}
                  loading="lazy"
                  decoding="async"
                  className="block aspect-square w-full bg-white object-contain"
                />
              </div>
              <figcaption className="mt-2.5 text-sm text-ink-soft">{picture[locale]}</figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-4 text-xs text-ink-soft">{copy.note}</p>
        <a
          href={buildQuickWhatsappUrl(getPrimaryContact().id, locale)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-[2px] bg-wa px-5 text-sm font-bold text-white no-underline hover:bg-wa-hover"
        >
          <WhatsAppIcon size={18} />
          <span>{copy.cta}</span>
        </a>
      </div>
    </section>
  );
}

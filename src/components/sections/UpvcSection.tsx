import { getPrimaryContact, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { buildQuickWhatsappUrl } from '../../lib/whatsapp.ts';
import { ButtonLink } from '../ui/Button.tsx';
import { Reveal, SplitHeading } from '../ui/Reveal.tsx';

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
  const { upvc: copy, carousel } = getCopy(locale);

  return (
    <section id="upvc" aria-labelledby="upvc-heading" className="section">
      <div className="wrap">
        <SplitHeading id="upvc-heading" lines={[copy.heading]} />
        <p className="lead mt-3">{copy.lead}</p>
        <p className="mt-2 small text-copper-3">{copy.note}</p>
        <Reveal className="upvc-grid">
          {PICTURES.map((picture) => (
            <figure key={picture.file} className="card">
              <span className="tag">{carousel.illustrationTag}</span>
              <img src={`/upvc/${picture.file}.webp`} alt={picture[locale]} loading="lazy" decoding="async" />
              <figcaption>{picture[locale]}</figcaption>
            </figure>
          ))}
        </Reveal>
        <div className="mt-8">
          <ButtonLink href={buildQuickWhatsappUrl(getPrimaryContact().id, locale)}>{copy.cta}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { getPhotoMeta, WORKSHOP_PHOTO_IDS } from '../../content/gallery.ts';
import { Photo } from '../ui/Photo.tsx';
import { Reveal, SplitHeading } from '../ui/Reveal.tsx';

export function WorkshopSection({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).workshop;
  return (
    <section id="workshop" aria-labelledby="workshop-heading" className="section">
      <div className="wrap">
        <SplitHeading id="workshop-heading" lines={[copy.heading]} />
        <p className="lead mt-3">{copy.lead}</p>
        <Reveal className="shop-grid">
          {WORKSHOP_PHOTO_IDS.map((id) => (
            <figure key={id}>
              <Photo id={id} locale={locale} sizes="(max-width: 639px) 46vw, 290px" />
              <figcaption>{getPhotoMeta(id)?.caption[locale]}</figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

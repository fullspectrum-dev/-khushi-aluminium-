import { BUSINESS, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { getPhotoMeta, WORKSHOP_PHOTO_IDS } from '../../content/gallery.ts';
import { PhotoFrame } from '../ui/PhotoFrame.tsx';

export function WorkshopSection({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).workshop;
  const photos = WORKSHOP_PHOTO_IDS.map((id) => getPhotoMeta(id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p),
  );

  const [shopfront, brownSections, bench, finished] = photos;

  return (
    <section
      id="workshop"
      aria-labelledby="workshop-heading"
      className="bg-wall py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <h2
              id="workshop-heading"
              className="font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl"
            >
              {copy.heading}
            </h2>
            <p className="mt-3 text-base text-ink-soft sm:text-lg">{copy.lead}</p>
          </div>

          {/* Exact verbatim signboard trust statement */}
          <div className="lg:col-span-6">
            <blockquote className="m-0 border border-frame/25 bg-surface shadow-card p-5 sm:p-6">
              <p lang="hi" className="m-0 font-display text-lg font-semibold leading-[1.6] text-ink sm:text-xl">
                “{BUSINESS.signboardStatement}”
              </p>
              <footer className="mt-3 text-xs font-medium text-ink-soft">
                - {BUSINESS.fullName[locale]} · {copy.statementNote}
              </footer>
            </blockquote>
          </div>
        </div>

        {/* Asymmetric editorial grid of workshop proof photos */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 sm:gap-6">
          {shopfront ? (
            <div>
              <PhotoFrame
                photo={shopfront}
                locale={locale}
                sizes="(max-width: 640px) 92vw, 56vw"
              />
            </div>
          ) : null}

          {brownSections ? (
            <div>
              <PhotoFrame
                photo={brownSections}
                locale={locale}
                sizes="(max-width: 640px) 92vw, 40vw"
              />
            </div>
          ) : null}

          {bench ? (
            <div>
              <PhotoFrame
                photo={bench}
                locale={locale}
                sizes="(max-width: 640px) 92vw, 46vw"
              />
            </div>
          ) : null}

          {finished ? (
            <div>
              <PhotoFrame
                photo={finished}
                locale={locale}
                sizes="(max-width: 640px) 92vw, 46vw"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

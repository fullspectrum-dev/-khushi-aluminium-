import type { Locale } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { SizeEnquiryTool } from '../components/enquiry/SizeEnquiryTool.tsx';
import { VisitSection } from '../components/sections/VisitSection.tsx';
import { TrackDivider } from '../components/ui/TrackDivider.tsx';

export function ContactPage({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).contactPage;

  return (
    <>
      <section className="bg-wall pt-10 pb-6 sm:pt-14 sm:pb-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold text-ink sm:text-5xl lg:text-6xl">
            {copy.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-soft sm:text-lg">{copy.lead}</p>
        </div>
      </section>
      <TrackDivider />
      <SizeEnquiryTool locale={locale} />
      <TrackDivider />
      <VisitSection locale={locale} />
    </>
  );
}

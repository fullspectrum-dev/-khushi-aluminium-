import type { Locale } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { SizeEnquiryTool } from '../components/enquiry/SizeEnquiryTool.tsx';
import { VisitSection } from '../components/sections/VisitSection.tsx';
import { WorkshopSection } from '../components/sections/WorkshopSection.tsx';
import { FaqSection } from '../components/ui/FaqSection.tsx';

export function ContactPage({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).contactPage;
  return (
    <>
      <SizeEnquiryTool locale={locale} heading={copy.heading} lead={copy.lead} pageTitle />
      <VisitSection locale={locale} />
      <WorkshopSection locale={locale} />
      <FaqSection locale={locale} />
    </>
  );
}

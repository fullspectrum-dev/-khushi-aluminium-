import type { Locale } from '../content/business.ts';
import { SizeEnquiryTool } from '../components/enquiry/SizeEnquiryTool.tsx';
import { HeroSection } from '../components/sections/HeroSection.tsx';
import { ServicesIndexSection } from '../components/sections/ServicesIndexSection.tsx';
import { UpvcSection } from '../components/sections/UpvcSection.tsx';
import { VisitSection } from '../components/sections/VisitSection.tsx';
import { WorkGallerySection } from '../components/sections/WorkGallerySection.tsx';
import { WorkshopSection } from '../components/sections/WorkshopSection.tsx';
import { TrackDivider } from '../components/ui/TrackDivider.tsx';
import { WindowProcessSection } from '../components/window/WindowProcessSection.tsx';

export function HomePage({ locale }: { locale: Locale }) {
  return (
    <>
      <HeroSection locale={locale} />
      <TrackDivider />
      <WindowProcessSection locale={locale} />
      <TrackDivider />
      <ServicesIndexSection locale={locale} />
      <WorkGallerySection locale={locale} />
      <WorkshopSection locale={locale} />
      <TrackDivider />
      <UpvcSection locale={locale} />
      <TrackDivider />
      <SizeEnquiryTool locale={locale} />
      <TrackDivider />
      <VisitSection locale={locale} />
    </>
  );
}

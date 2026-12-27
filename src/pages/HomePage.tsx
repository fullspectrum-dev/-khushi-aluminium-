import { Suspense } from 'react';
import type { Locale } from '../content/business.ts';
import { Bento } from '../components/sections/Bento.tsx';
import { HomeHero, WorkStrip } from '../components/sections/HomeHero.tsx';
import { IconDock } from '../components/sections/IconDock.tsx';
import { MeasureCards } from '../components/sections/MeasureCards.tsx';
import { PhotoReel } from '../components/sections/PhotoReel.tsx';
import { ServicesCarousel } from '../components/sections/ServicesCarousel.tsx';
import { WorkWall } from '../components/sections/WorkWall.tsx';
import { CtaPanel } from '../components/ui/CtaPanel.tsx';
import { FaqSection } from '../components/ui/FaqSection.tsx';

const REEL = ['sections-bench', 'window-kitchen', 'window-arch-black', 'sliding-unit-six', 'cupboard-loft', 'shopfront'];

export function HomePage({ locale }: { locale: Locale }) {
  return (
    <>
      <HomeHero locale={locale} />
      {/* Each boundary lets React wake that section separately, so the first tap is never kept waiting. */}
      <Suspense><WorkStrip locale={locale} /></Suspense>
      <Suspense><PhotoReel ids={REEL} locale={locale} /></Suspense>
      <Suspense><ServicesCarousel locale={locale} /></Suspense>
      <Suspense><Bento locale={locale} /></Suspense>
      <Suspense><IconDock locale={locale} /></Suspense>
      <Suspense><WorkWall locale={locale} /></Suspense>
      <Suspense><MeasureCards locale={locale} /></Suspense>
      <Suspense><FaqSection locale={locale} /></Suspense>
      <Suspense><CtaPanel locale={locale} /></Suspense>
    </>
  );
}

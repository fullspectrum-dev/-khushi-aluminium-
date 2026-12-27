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
      <WorkStrip locale={locale} />
      <PhotoReel ids={REEL} locale={locale} />
      <ServicesCarousel locale={locale} />
      <Bento locale={locale} />
      <IconDock locale={locale} />
      <WorkWall locale={locale} />
      <MeasureCards locale={locale} />
      <FaqSection locale={locale} />
      <CtaPanel locale={locale} />
    </>
  );
}

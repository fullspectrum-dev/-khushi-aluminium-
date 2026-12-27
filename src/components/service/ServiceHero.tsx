import { useCallback, useRef } from 'react';
import { BUSINESS, type Locale, type ServiceSlug } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { SERVICES } from '../../content/services.ts';
import { useMotionOk, useScrollProgress } from '../../lib/hooks.ts';
import type { ParticleField } from '../../lib/particles.ts';
import { ButtonLink } from '../ui/Button.tsx';
import { ServiceDrawing } from '../ui/ServiceDrawings.tsx';
import { Typed } from '../ui/Typed.tsx';
import { ParticleCanvas } from './ParticleCanvas.tsx';

export function ServiceHero({ locale, slug }: { locale: Locale; slug: ServiceSlug }) {
  const copy = getCopy(locale);
  const page = copy.servicePage;
  const service = copy.services.items[slug];
  const ref = useRef<HTMLElement>(null);
  const field = useRef<ParticleField | null>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const motionOk = useMotionOk();
  useScrollProgress(ref, motionOk, useCallback((p) => field.current?.setMorph(Math.min(2, p * 2.4)), []));

  // This service first, then the next two.
  const at = SERVICES.findIndex((s) => s.slug === slug);
  const shapes = [0, 1, 2].map((n) => SERVICES[(at + n) % SERVICES.length]!.slug);

  return (
    <section ref={ref} className="ph">
      <div className="ph-stick">
        {motionOk ? (
          <ParticleCanvas shapes={shapes} field={field} centreY={0.36} scale={0.23} above={textRef} />
        ) : (
          <div className="ph-art"><ServiceDrawing slug={slug} label={service.drawingLabel} /></div>
        )}
        <div className="ph-text">
          <div ref={textRef}>
            <h1>{service.name} <small>{BUSINESS.area[locale]}</small></h1>
            <Typed phrases={page.items[slug].typed} locale={locale} />
            <ButtonLink href="#enquiry-section">{page.sendSize}</ButtonLink>
          </div>
          <div className="ph-side">
            <p>{service.description[0]}</p>
            <ul className="chips">{page.items[slug].bullets.map((b) => <li key={b} className="chip">{b}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useCallback, useRef } from 'react';
import type { Locale, ServiceSlug } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { useMotionOk, useScrollProgress } from '../../lib/hooks.ts';
import type { ParticleField } from '../../lib/particles.ts';
import { ButtonLink } from '../ui/Button.tsx';
import { ParticleCanvas } from './ParticleCanvas.tsx';

/** Resting place of the four pills around the sphere, as a share of the screen from its middle. */
const SPOTS = [[-0.24, -0.14], [0.2, -0.27], [-0.22, 0.17], [0.24, 0.13]] as const;

export function Orbit({ locale, slug }: { locale: Locale; slug: ServiceSlug }) {
  const copy = getCopy(locale);
  const page = copy.servicePage;
  const ref = useRef<HTMLElement>(null);
  const pills = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const field = useRef<ParticleField | null>(null);
  const motionOk = useMotionOk();

  useScrollProgress(ref, motionOk, useCallback((p) => {
    const out = Math.max(0, Math.min(1, (p - 0.12) / 0.6));
    const ease = 1 - (1 - out) ** 3;
    field.current?.setOpen(ease);
    const narrow = window.innerWidth < 768;
    [...(pills.current?.children ?? [])].forEach((el, i) => {
      const [x, y] = SPOTS[i] ?? SPOTS[0];
      const far = 1 + ease * (narrow ? 0.9 : 0.75);
      const pill = el as HTMLElement;
      const limit = Math.max(0, (window.innerWidth - pill.offsetWidth) / 2 - 12);
      const px = Math.max(-limit, Math.min(limit, x * far * window.innerWidth));
      pill.style.transform = `translate(-50%, -50%) translate(${px}px, ${y * far * (narrow ? 1.35 : 1) * window.innerHeight}px)`;
    });
    if (text.current) {
      const show = Math.max(0, Math.min(1, (p - 0.4) / 0.3));
      text.current.style.opacity = String(show);
      text.current.style.transform = `translateY(${(1 - show) * 24}px)`;
      text.current.style.visibility = show > 0.02 ? 'visible' : 'hidden';
    }
  }, []));

  return (
    <section ref={ref} className={`orbit ${motionOk ? '' : 'orbit-static'}`}>
      <div className="orbit-stick">
        {motionOk ? <ParticleCanvas shapes={['sphere']} field={field} centreY={0.5} scale={0.27} /> : null}
        <div ref={pills} className="orbit-pills">
          {page.items[slug].bullets.slice(0, 4).map((b) => <span key={b} className="orbit-pill">{b}</span>)}
        </div>
        <div ref={text} className="orbit-copy">
          <h2 className="h2-cta">{page.orbitHeading}</h2>
          <p className="text-white/80">{copy.services.items[slug].summary}</p>
          <ButtonLink href="#enquiry-section">{page.sendSize}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

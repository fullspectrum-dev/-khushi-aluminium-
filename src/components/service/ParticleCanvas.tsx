import { useEffect, useRef, type RefObject } from 'react';
import type { ParticleField, ShapeName } from '../../lib/particles.ts';

/** Loads the particle code only when it is really going to be drawn. */
export function ParticleCanvas({ shapes, field, centreY, scale, above }: { shapes: readonly ShapeName[]; field: RefObject<ParticleField | null>; centreY: number; scale: number; above?: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = shapes.join();
  useEffect(() => {
    let live = true;
    const canvas = ref.current;
    if (!canvas) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      void import('../../lib/particles.ts').then(({ createParticles }) => {
        if (live) field.current = createParticles(canvas, key.split(',') as ShapeName[], { centreY, scale, above: above?.current });
      });
    }, { rootMargin: '300px' });
    io.observe(canvas);
    return () => {
      live = false;
      io.disconnect();
      field.current?.destroy();
      field.current = null;
    };
  }, [key, field, centreY, scale, above]);
  return <canvas ref={ref} aria-hidden="true" />;
}

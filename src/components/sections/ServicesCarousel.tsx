import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import type { CarouselKey } from '../../content/types.ts';
import { useHeld, useInView, useMotionOk } from '../../lib/hooks.ts';
import { workKindPath } from '../../lib/routes.ts';
import { AppLink } from '../ui/Link.tsx';
import { Photo } from '../ui/Photo.tsx';
import { Reveal, SplitHeading } from '../ui/Reveal.tsx';
import { ServiceDrawing } from '../ui/ServiceDrawings.tsx';

const CARDS: readonly { key: CarouselKey; photo?: string }[] = [
  { key: 'aluminium-windows', photo: 'window-arch-black' },
  { key: 'aluminium-doors', photo: 'door-brown' },
  { key: 'partitions' },
  { key: 'steel-railing', photo: 'railing-stairs-knob' },
  { key: 'glass-work', photo: 'glass-sliding-door' },
  { key: 'photo-framing' },
  { key: 'upvc' },
];

const SPEED = 34; // px per second

function Card({ locale, card }: { locale: Locale; card: (typeof CARDS)[number] }) {
  const copy = getCopy(locale);
  const text = copy.carousel.cards[card.key];
  return (
    <AppLink href={workKindPath(locale, card.key)} className="svc" draggable={false}>
      {card.photo ? <Photo id={card.photo} locale={locale} sizes="(max-width: 767px) 600px, 480px" decorative /> : null}
      {card.key === 'upvc' ? <img src="/upvc/sliding-door.webp" alt="" loading="lazy" decoding="async" draggable={false} /> : null}
      {card.key === 'upvc' ? <span className="tag">{copy.carousel.illustrationTag}</span> : null}
      {!card.photo && card.key !== 'upvc' ? (
        <>
          <Reveal className="svc-art">
            <ServiceDrawing slug={card.key} label={copy.services.items[card.key].drawingLabel} />
          </Reveal>
          <span className="tag">{copy.carousel.drawingTag}</span>
        </>
      ) : null}
      <span className="svc-veil" />
      <div className="svc-body">
        <h3 className="svc-title">
          <em>{text.first}</em> {text.rest}
        </h3>
        <div className="svc-more">
          <div>
            <p className="mt-3 mb-2">{text.sentence}</p>
            <ul>
              {text.bullets.map((b) => (
                <li key={b} className="dot-li">
                  {b}
                </li>
              ))}
            </ul>
            <p className="svc-view">{copy.services.viewDetails} →</p>
          </div>
        </div>
      </div>
    </AppLink>
  );
}

/** Endless row that moves by itself and can be dragged, swiped or scrolled. */
export function ServicesCarousel({ locale }: { locale: Locale }) {
  const { carousel } = getCopy(locale);
  const ref = useRef<HTMLDivElement>(null);
  const motionOk = useMotionOk();
  const visible = useInView(ref);
  const active = useInView(ref, { once: true, margin: '300px' }) && motionOk;
  const held = useHeld(ref);
  const [dragging, setDragging] = useState(false);
  const touchedAt = useRef(0);
  const position = useRef(-1);

  /** Width of one full set of cards. */
  const setWidth = () => {
    const el = ref.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[CARDS.length] as HTMLElement | undefined;
    return first && second ? second.offsetLeft - first.offsetLeft : 0;
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOk || !visible || held || dragging) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const width = setWidth();
      if (width > 0 && now - touchedAt.current > 1800) {
        // Start one set in, so there is something to the left as well.
        if (position.current < 0) position.current = width;
        else if (Math.abs(el.scrollLeft - position.current) > 2) position.current = el.scrollLeft;
        position.current += SPEED * dt;
        if (position.current >= width * 2) position.current -= width;
        el.scrollLeft = position.current;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [motionOk, visible, held, dragging]);

  // Mouse drag. Touch uses the browser's own scrolling.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let startX = 0;
    let startLeft = 0;
    let down = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        touchedAt.current = performance.now();
        return;
      }
      if (e.button !== 0) return;
      down = true;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const moved = e.clientX - startX;
      if (Math.abs(moved) > 6) setDragging(true);
      const width = setWidth();
      let left = startLeft - moved;
      if (motionOk && width > 0) {
        if (left < 40) {
          left += width;
          startLeft += width;
        } else if (left > width * 2) {
          left -= width;
          startLeft -= width;
        }
      }
      el.scrollLeft = left;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      // Let the click that ends the drag pass before links work again.
      window.setTimeout(() => setDragging(false), 0);
    };
    const onTouch = () => {
      touchedAt.current = performance.now();
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('touchmove', onTouch);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [motionOk]);

  return (
    <section id="services" className="section later" aria-labelledby="services-heading">
      <div className="wrap centre mb-10">
        <SplitHeading id="services-heading" lines={carousel.heading} />
      </div>
      <div className="car-box">
        <div ref={ref} className={`car ${dragging ? 'drag' : ''}`}>
          {(active ? [0, 1, 2] : [0]).flatMap((set) =>
            CARDS.map((card) => (
              <div key={`${set}-${card.key}`} className="flex-none" aria-hidden={set !== 1 && active} inert={set !== 1 && active}>
                <Card locale={locale} card={card} />
              </div>
            )),
          )}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { prefersReducedMotionOrLowPower } from '../../lib/motion.ts';
import { SplitHeading } from '../ui/Reveal.tsx';
import { WindowProcessStage } from './WindowProcessStage.tsx';

/**
 * Signature pinned 4-stage scroll section: "कैसे बनती है आपकी खिड़की".
 * - Lazy-loads GSAP + ScrollTrigger on capable clients so initial JS stays lean.
 * - Uses gsap.matchMedia(): full pinned scrub on desktop, shorter scrubbed flow on mobile.
 * - Falls back to four readable static illustrated steps when JS is off,
 *   prefers-reduced-motion is enabled, deviceMemory <= 2, or Save-Data is active.
 */
export function WindowProcessSection({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).process;
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [useStatic, setUseStatic] = useState<boolean>(true);
  const [portrait, setPortrait] = useState<boolean | null>(null);

  // Turning the phone changes whether the pinned view fits, so set it up again.
  useEffect(() => {
    const query = window.matchMedia('(orientation: portrait)');
    const sync = () => setPortrait(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (portrait === null) return;
    if (prefersReducedMotionOrLowPower()) {
      setUseStatic(true);
      return;
    }

    let active = true;
    let cleanup: (() => void) | undefined;

    void (async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (!active || !pinRef.current || !sectionRef.current) return;
        gsap.registerPlugin(ScrollTrigger);
        // Commit now: ScrollTrigger must not measure the panel while it is still hidden.
        flushSync(() => setUseStatic(false));

        // Wait one frame for the interactive pinned container layout to settle
        await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
        if (!active || !pinRef.current || !sectionRef.current) return;

        // A screen too short for the whole pinned view gets the four steps as a list instead.
        if (pinRef.current.offsetHeight > window.innerHeight - 110) {
          setUseStatic(true);
          return;
        }

        const mm = gsap.matchMedia();

        mm.add('(min-width: 1024px)', () => {
          const trigger = ScrollTrigger.create({
            trigger: pinRef.current,
            start: 'center center+=40',
            end: '+=1600',
            pin: true,
            scrub: 0.35,
            anticipatePin: 1,
            onUpdate: (self) => {
              setProgress(self.progress * 3);
            },
          });
          return () => {
            trigger.kill();
          };
        });

        mm.add('(max-width: 1023px)', () => {
          const trigger = ScrollTrigger.create({
            trigger: pinRef.current,
            start: 'top top+=92',
            end: '+=850',
            pin: true,
            scrub: 0.3,
            onUpdate: (self) => {
              setProgress(self.progress * 3);
            },
          });
          return () => {
            trigger.kill();
          };
        });

        // Refresh once fonts have loaded
        if (document.fonts && document.fonts.ready) {
          void document.fonts.ready.then(() => {
            if (active) ScrollTrigger.refresh();
          });
        }

        cleanup = () => {
          mm.revert();
        };
      } catch {
        if (active) setUseStatic(true);
      }
    })();

    return () => {
      active = false;
      cleanup?.();
    };
  }, [portrait]);

  const activeIndex = Math.min(3, Math.max(0, Math.round(progress)));
  const activeStage = copy.stages[activeIndex] ?? copy.stages[0]!;
  const widthLabel = locale === 'hi' ? 'चौड़ाई' : 'Width';
  const heightLabel = locale === 'hi' ? 'ऊँचाई' : 'Height';

  return (
    <section ref={sectionRef} id="process" aria-labelledby="process-heading" className="section overflow-x-clip">
      <div className="wrap">
        <SplitHeading id="process-heading" lines={[copy.heading]} />
        <p className="lead mt-3">{copy.lead}</p>

        <div ref={pinRef} className={useStatic ? 'hidden' : 'mt-10'}>
          <div className="proc">
            <div className="card proc-stage">
              <WindowProcessStage
                progress={progress}
                widthLabel={widthLabel}
                heightLabel={heightLabel}
                ariaLabel={`${copy.stageLabel} ${activeStage.index}: ${activeStage.title} - ${activeStage.summary}`}
              />
              <div className="proc-bar" aria-hidden="true">
                {copy.stages.map((stage, idx) => (
                  <i key={stage.id} style={{ '--p': `${Math.max(idx === 0 ? 0.25 : 0, Math.min(1, progress - (idx - 0.5))) * 100}%` } as CSSProperties} />
                ))}
              </div>
            </div>
            <div>
              <ol className="proc-tabs">
                {copy.stages.map((stage, idx) => (
                  <li key={stage.id}>
                    <button type="button" onClick={() => setProgress(idx)} aria-current={idx === activeIndex ? 'step' : undefined}>
                      <span>{stage.index}</span>{stage.title}
                    </button>
                  </li>
                ))}
              </ol>
              <div className="proc-text">
                <p className="text-lg">{activeStage.summary}</p>
                <p className="mt-2 text-[15px] text-white/70">{activeStage.detail}</p>
              </div>
            </div>
          </div>
        </div>

        {/* All four steps as a list: no JavaScript, reduced motion, weak device or data saver */}
        <ol data-testid="process-static-steps" className={useStatic ? 'proc-static' : 'hidden'}>
          {copy.stages.map((stage, idx) => (
            <li key={stage.id} className="card p-5">
              <WindowProcessStage progress={idx} widthLabel={widthLabel} heightLabel={heightLabel} ariaLabel={`${copy.stageLabel} ${stage.index}: ${stage.title}`} />
              <h3 className="mt-4 text-2xl"><span className="mr-3 font-mono text-sm text-copper-2">{stage.index}</span>{stage.title}</h3>
              <p className="mt-2">{stage.summary}</p>
              <p className="mt-1 text-[15px] text-white/70">{stage.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { prefersReducedMotionOrLowPower } from '../../lib/motion.ts';
import { WindowProcessStage } from './WindowProcessStage.tsx';

interface WindowProcessSectionProps {
  locale: Locale;
}

/**
 * Signature pinned 4-stage scroll section: "कैसे बनती है आपकी खिड़की".
 * - Lazy-loads GSAP + ScrollTrigger on capable clients so initial JS stays lean.
 * - Uses gsap.matchMedia(): full pinned scrub on desktop, shorter scrubbed flow on mobile.
 * - Falls back to four readable static illustrated steps when JS is off,
 *   prefers-reduced-motion is enabled, deviceMemory <= 2, or Save-Data is active.
 */
export function WindowProcessSection({ locale }: WindowProcessSectionProps) {
  const copy = getCopy(locale).process;
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [useStatic, setUseStatic] = useState<boolean>(true);

  useEffect(() => {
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

        const mm = gsap.matchMedia();

        mm.add('(min-width: 1024px)', () => {
          const trigger = ScrollTrigger.create({
            trigger: pinRef.current,
            start: 'top top+=72',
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
            start: 'top top+=56',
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
  }, []);

  const activeIndex = Math.min(3, Math.max(0, Math.round(progress)));
  const activeStage = copy.stages[activeIndex] ?? copy.stages[0]!;
  const widthLabel = locale === 'hi' ? 'चौड़ाई' : 'Width';
  const heightLabel = locale === 'hi' ? 'ऊँचाई' : 'Height';

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="process-heading"
      className="relative overflow-x-clip bg-wall py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="process-heading"
            className="font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl"
          >
            {copy.heading}
          </h2>
          <p className="mt-3 text-base text-ink-soft sm:text-lg">{copy.lead}</p>
        </div>

        {/* Interactive pinned canvas (progressive enhancement) */}
        <div ref={pinRef} className={useStatic ? 'hidden' : 'mt-8 sm:mt-10'}>
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <WindowProcessStage
                progress={progress}
                widthLabel={widthLabel}
                heightLabel={heightLabel}
                ariaLabel={`${copy.stageLabel} ${activeStage.index}: ${activeStage.title} - ${activeStage.summary}`}
              />
              {/* Thin horizontal two-track progress bar */}
              <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
                {copy.stages.map((stage, idx) => {
                  const fill = Math.max(0, Math.min(1, progress - (idx - 0.5)));
                  const pct = (idx === 0 ? Math.max(0.25, fill) : fill) * 100;
                  return (
                    <svg
                      key={stage.id}
                      viewBox="0 0 100 6"
                      preserveAspectRatio="none"
                      className="h-1.5 flex-1 border border-frame/20 bg-wall-deep text-ink"
                    >
                      <rect x="0" y="0" width={pct} height="6" fill="currentColor" />
                    </svg>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              {/* Interactive stage selector tabs */}
              <ol className="m-0 grid list-none grid-cols-4 gap-1.5 border-b border-frame/20 pb-3 p-0 lg:grid-cols-1 lg:gap-0 lg:border-b-0 lg:pb-0">
                {copy.stages.map((stage, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <li key={stage.id} className="lg:border-b lg:border-frame/15">
                      <button
                        type="button"
                        onClick={() => setProgress(idx)}
                        aria-current={isCurrent ? 'step' : undefined}
                        className={`flex min-h-12 w-full flex-col items-start justify-center rounded-md px-2.5 py-2 text-left transition-colors lg:flex-row lg:items-baseline lg:justify-between lg:px-3 lg:py-4 ${
                          isCurrent
                            ? 'bg-frame text-white'
                            : 'bg-transparent text-ink-soft hover:bg-wall-deep hover:text-ink'
                        }`}
                      >
                        <span className="flex items-baseline gap-2.5">
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              isCurrent ? 'text-sign-yel' : 'text-ink-soft'
                            }`}
                          >
                            {stage.index}
                          </span>
                          <span className="font-display text-base font-bold sm:text-lg lg:text-2xl">
                            {stage.title}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* Active stage explanation */}
              <div className="mt-4 min-h-[112px] border border-frame/15 bg-surface shadow-card p-4 sm:p-5">
                <p className="font-mono text-xs font-semibold tabular-nums text-sign-red-text">
                  {copy.stageLabel} {activeStage.index} / 04 - {activeStage.title}
                </p>
                <p className="mt-1.5 font-display text-lg font-bold text-ink sm:text-xl">
                  {activeStage.summary}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft sm:text-base">
                  {activeStage.detail}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Static 4-step sequence (JS off, reduced motion, low-memory, Save-Data) */}
        <ol
          data-testid="process-static-steps"
          className={
            useStatic
              ? 'm-0 mt-10 grid list-none gap-6 p-0 sm:grid-cols-2 lg:gap-8'
              : 'hidden'
          }
        >
          {copy.stages.map((stage, idx) => (
            <li
              key={stage.id}
              className="flex flex-col border border-frame/20 bg-surface shadow-card p-4 sm:p-5"
            >
              <WindowProcessStage
                progress={idx}
                widthLabel={widthLabel}
                heightLabel={heightLabel}
                ariaLabel={`${copy.stageLabel} ${stage.index}: ${stage.title}`}
              />
              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-semibold tabular-nums text-sign-red-text">
                  {stage.index}
                </span>
                <h3 className="font-display text-2xl font-bold text-ink">{stage.title}</h3>
              </div>
              <p className="mt-1.5 font-medium text-ink">{stage.summary}</p>
              <p className="mt-1 text-sm text-ink-soft">{stage.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

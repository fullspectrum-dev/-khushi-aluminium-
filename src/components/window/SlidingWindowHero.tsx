import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { MOTION, prefersReducedMotionOrLowPower } from '../../lib/motion.ts';
import { useInView } from '../../lib/hooks.ts';


interface ShutterState {
  left: number;
  right: number;
}

type ShutterSide = 'left' | 'right';

const MAX_TRAVEL_SVG = 236; // Each shutter glides 236px along its track inside the 580px wide viewBox

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * A two-track sliding window drawn in copper lines.
 * - While on screen it opens and closes both shutters in turn until someone touches it.
 * - Drag either shutter (vertical page scroll still works), or use the keyboard:
 *   arrows slide, Home closes, End opens fully, Enter or Space toggles.
 */
export function SlidingWindowHero({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).hero;
  const clipId = `win-${useId().replace(/:/g, '')}`;

  const [shutter, setShutter] = useState<ShutterState>({ left: 0, right: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const inView = useInView(svgRef, { threshold: 0.3 });
  const autoCancelledRef = useRef<boolean>(false);
  const rafIdRef = useRef<number>(0);
  const timerIdRef = useRef<number>(0);
  const activeShutterRef = useRef<ShutterSide>('right');
  const dragStartXRef = useRef<number>(0);
  const dragStartRatioRef = useRef<number>(0);

  const cancelAuto = useCallback(() => {
    autoCancelledRef.current = true;
    window.clearTimeout(timerIdRef.current);
    window.cancelAnimationFrame(rafIdRef.current);
    timerIdRef.current = 0;
    rafIdRef.current = 0;
  }, []);

  // Automatic loop across both shutters. Stops off screen, and for good once the visitor takes over.
  useEffect(() => {
    if (autoCancelledRef.current) return;
    const target = MOTION.heroTargetOpenRatio;

    if (prefersReducedMotionOrLowPower()) {
      setShutter({ left: 0, right: target });
      return;
    }

    if (!inView) return;
    let disposed = false;

    const isStopped = () => disposed || autoCancelledRef.current;

    const waitMs = (ms: number): Promise<boolean> =>
      new Promise((resolve) => {
        if (isStopped()) {
          resolve(false);
          return;
        }
        timerIdRef.current = window.setTimeout(() => {
          timerIdRef.current = 0;
          resolve(!isStopped());
        }, ms);
      });

    const tweenSide = (
      side: ShutterSide,
      from: number,
      to: number,
      durationMs: number,
      easing: (t: number) => number,
    ): Promise<boolean> =>
      new Promise((resolve) => {
        if (isStopped()) {
          resolve(false);
          return;
        }
        const startTime = performance.now();
        const delta = to - from;

        const tick = (now: number) => {
          if (isStopped()) {
            rafIdRef.current = 0;
            resolve(false);
            return;
          }
          const t = clamp01((now - startTime) / durationMs);
          const value = from + delta * easing(t);
          setShutter(side === 'left' ? { left: value, right: 0 } : { left: 0, right: value });
          if (t < 1) {
            rafIdRef.current = window.requestAnimationFrame(tick);
          } else {
            rafIdRef.current = 0;
            resolve(true);
          }
        };

        rafIdRef.current = window.requestAnimationFrame(tick);
      });

    const run = async () => {
      const openMs = MOTION.heroOpenDuration * 1000;
      const closeMs = MOTION.heroCloseDuration * 1000;
      const pauseMs = MOTION.heroLoopPause * 1000;

      if (!(await waitMs(MOTION.heroOpenDelay * 1000))) return;

      while (!isStopped()) {
        // Right pala slides open, pauses 1s, slides shut, pauses 1s
        if (!(await tweenSide('right', 0, target, openMs, easeOutCubic))) break;
        if (!(await waitMs(pauseMs))) break;
        if (!(await tweenSide('right', target, 0, closeMs, easeInOutCubic))) break;
        if (!(await waitMs(pauseMs))) break;

        // Left pala slides open, pauses 1s, slides shut, pauses 1s
        if (!(await tweenSide('left', 0, target, openMs, easeOutCubic))) break;
        if (!(await waitMs(pauseMs))) break;
        if (!(await tweenSide('left', target, 0, closeMs, easeInOutCubic))) break;
        if (!(await waitMs(pauseMs))) break;
      }
    };

    void run();

    return () => {
      disposed = true;
      window.clearTimeout(timerIdRef.current);
      window.cancelAnimationFrame(rafIdRef.current);
      timerIdRef.current = 0;
      rafIdRef.current = 0;
    };
  }, [inView]);

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    cancelAuto();

    let side: ShutterSide = 'right';
    let startRatio = shutter.right;

    if (shutter.left > 0.05) {
      side = 'left';
      startRatio = shutter.left;
    } else if (shutter.right > 0.05) {
      side = 'right';
      startRatio = shutter.right;
    } else if (svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const svgX = rect.width > 0 ? 30 + ((event.clientX - rect.left) / rect.width) * 580 : 320;
      side = svgX < 320 ? 'left' : 'right';
      startRatio = side === 'left' ? shutter.left : shutter.right;
    }

    activeShutterRef.current = side;
    dragStartXRef.current = event.clientX;
    dragStartRatioRef.current = startRatio;
    setIsDragging(true);

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic events
    }
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const travelPx = rect.width * (MAX_TRAVEL_SVG / 580);
    const deltaX = event.clientX - dragStartXRef.current;

    if (activeShutterRef.current === 'left') {
      // Dragging right opens the left shutter along the back track
      const next = clamp01(dragStartRatioRef.current + deltaX / travelPx);
      setShutter({ left: next, right: 0 });
    } else {
      // Dragging left opens the right shutter along the front track
      const next = clamp01(dragStartRatioRef.current - deltaX / travelPx);
      setShutter({ left: 0, right: next });
    }
  };

  const handlePointerEnd = (event: PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const step = 0.12;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      cancelAuto();
      setShutter((prev) =>
        prev.left > 0
          ? { left: clamp01(prev.left - step), right: 0 }
          : { left: 0, right: clamp01(prev.right + step) },
      );
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      cancelAuto();
      setShutter((prev) =>
        prev.right > 0
          ? { left: 0, right: clamp01(prev.right - step) }
          : { left: clamp01(prev.left + step), right: 0 },
      );
    } else if (event.key === 'Home') {
      event.preventDefault();
      cancelAuto();
      setShutter({ left: 0, right: 0 });
    } else if (event.key === 'End') {
      event.preventDefault();
      cancelAuto();
      setShutter({ left: 0, right: 1 });
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      cancelAuto();
      setShutter((prev) =>
        Math.max(prev.left, prev.right) > 0.35 ? { left: 0, right: 0 } : { left: 0, right: 0.78 },
      );
    }
  };

  const leftShutterShift = shutter.left * MAX_TRAVEL_SVG;
  const rightShutterShift = -(shutter.right * MAX_TRAVEL_SVG);
  const effectiveOpen = clamp01(Math.max(shutter.left, shutter.right));
  const percentOpen = Math.round(effectiveOpen * 100);

  const shutterArt = (x: number, handleX: number, arrow: string) => (
    <>
      <rect x={x} y="52" width="262" height="300" rx="2" fill="#15100c" fillOpacity="0.55" stroke="#e8c9a4" strokeWidth="2" />
      <rect x={x + 18} y="70" width="226" height="262" fill="#d9a978" fillOpacity="0.07" stroke="#b0794f" strokeWidth="1.5" />
      <path d={`M${x + 44} 306L${x + 150} 98M${x + 72} 306L${x + 178} 98M${x} 52l18 18M${x + 262} 52l-18 18M${x} 352l18-20M${x + 262} 352l-18-20`} stroke="#d9a978" strokeOpacity="0.4" strokeWidth="1.2" />
      <rect x={handleX} y="170" width="8" height="60" rx="2" fill="#e8c9a4" />
      <path d={arrow} stroke="#f2c8a9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );

  return (
    <svg
      ref={svgRef}
      viewBox="30 18 580 376"
      fill="none"
      role="slider"
      tabIndex={0}
      aria-label={copy.windowAria}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentOpen}
      aria-valuetext={`${percentOpen > 15 ? copy.windowOpenState : copy.windowClosedState} (${percentOpen}%)`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      className={`block h-auto w-full touch-pan-y select-none rounded-lg ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="64" y="48" width="512" height="316" />
        </clipPath>
        <radialGradient id={`${clipId}-sun`} cx="0.72" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d9a978" stopOpacity="0.6" />
          <stop offset="1" stopColor="#b0794f" stopOpacity="0.06" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {/* The view outside: a field, in lines */}
        <rect x="64" y="48" width="512" height="316" fill={`url(#${clipId}-sun)`} />
        <circle cx="430" cy="120" r="24" stroke="#f2c8a9" strokeWidth="1.5" />
        <path d="M64 216c60-24 110-8 170-16s90-26 150-12 130-14 192-6M64 240h512M64 276l512-14M64 320l512-20M280 240l-60 124M330 240l10 124M400 240l90 124M170 240L90 364" stroke="#e8c9a4" strokeOpacity="0.5" strokeWidth="1.4" />
        <g data-shutter="left" transform={`translate(${leftShutterShift}, 0)`}>
          {shutterArt(66, 71, 'M98 200h16m-6-6l6 6-6 6')}
        </g>
        <g data-shutter="right" transform={`translate(${rightShutterShift}, 0)`}>
          {shutterArt(312, 561, 'M542 200h-16m6-6l-6 6 6 6')}
        </g>
        <path d="M64 356h512M64 361h512" stroke="#d9a978" strokeWidth="1.4" />
      </g>
      {/* Outer frame */}
      <path d="M46 32h548v348H46zM65 49h510v314H65zM46 32l19 17M594 32l-19 17M46 380l19-17M594 380l-19-17M36 388h568" stroke="#d9a978" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

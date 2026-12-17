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
import { SlideHandleIcon } from '../ui/Icons.tsx';

interface SlidingWindowHeroProps {
  locale: Locale;
  variant?: 'field' | 'empty-wall';
  showHint?: boolean;
  className?: string;
}

interface ShutterState {
  left: number;
  right: number;
}

type ShutterSide = 'left' | 'right';

const MAX_TRAVEL_SVG = 236; // Each shutter glides 236px along its track inside the 640x430 viewBox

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
 * Signature "खिड़की" component: a fabricator-accurate black powder-coated
 * two-track sliding aluminium window rendered with crisp SVG (zero video, zero WebGL).
 * - In "field" mode, loops smoothly across both shutters (right opens, 1s wait,
 *   closes, 1s wait, left opens, 1s wait, closes, 1s wait) revealing a green paddy field.
 * - Supports touch & mouse horizontal drag on either shutter (touch-pan-y keeps scroll native).
 * - Supports keyboard (ArrowLeft/ArrowRight slide the active shutter in that direction,
 *   Home closes both, End opens fully, Enter/Space toggles).
 */
export function SlidingWindowHero({
  locale,
  variant = 'field',
  showHint = true,
  className = '',
}: SlidingWindowHeroProps) {
  const copy = getCopy(locale).hero;
  const uid = useId().replace(/:/g, '');

  const [shutter, setShutter] = useState<ShutterState>({ left: 0, right: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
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

  // Automatic alternating loop across both shutters (single calm open on 404 empty-wall)
  useEffect(() => {
    const target = variant === 'empty-wall' ? 0.56 : MOTION.heroTargetOpenRatio;

    if (prefersReducedMotionOrLowPower()) {
      setShutter({ left: 0, right: target });
      return;
    }

    let disposed = false;
    autoCancelledRef.current = false;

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

      if (variant === 'empty-wall') {
        await tweenSide('right', 0, target, openMs, easeOutCubic);
        return;
      }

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
  }, [variant]);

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
      const svgX = rect.width > 0 ? ((event.clientX - rect.left) / rect.width) * 640 : 320;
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
    const travelPx = rect.width * (MAX_TRAVEL_SVG / 640);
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
  const frostOpacity = Math.max(0.06, 0.44 - effectiveOpen * 0.36);
  const hazeOpacity = Math.max(0, 0.42 - effectiveOpen * 0.42);
  const rightSpillOpacity = shutter.right * 0.34;
  const leftSpillOpacity = shutter.left * 0.34;
  const interlockShadowOpacity = Math.max(0.14, 0.52 - effectiveOpen * 0.28);

  const clipId = `win-open-${uid}`;
  const skyGradId = `sky-grad-${uid}`;
  const spillRightGradId = `spill-right-grad-${uid}`;
  const spillLeftGradId = `spill-left-grad-${uid}`;
  const frameGradId = `frame-grad-${uid}`;
  const glassSheenId = `glass-sheen-${uid}`;

  return (
    <div className={`relative w-full select-none ${className}`}>
      <div className="relative overflow-hidden rounded-[2px] border border-frame/15 bg-wall-deep">
        <svg
          ref={svgRef}
          viewBox="0 0 640 430"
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
          className={`block h-auto w-full touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x="64" y="48" width="512" height="316" />
            </clipPath>

            <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BFD6E2" />
              <stop offset="52%" stopColor="#DDE8E4" />
              <stop offset="100%" stopColor="#F2F2E2" />
            </linearGradient>

            <linearGradient id={spillRightGradId} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFCE8" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#F7F5DF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#EEF0EC" stopOpacity="0" />
            </linearGradient>

            <linearGradient id={spillLeftGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFCE8" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#F7F5DF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#EEF0EC" stopOpacity="0" />
            </linearGradient>

            <linearGradient id={frameGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#26292B" />
              <stop offset="18%" stopColor="#17191A" />
              <stop offset="85%" stopColor="#121415" />
              <stop offset="100%" stopColor="#232628" />
            </linearGradient>

            <linearGradient id={glassSheenId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
              <stop offset="35%" stopColor="#E6EFEA" stopOpacity="0.14" />
              <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#DCE6DF" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Plastered interior wall surround */}
          <rect x="0" y="0" width="640" height="430" fill="#E6E9E3" />
          {/* Subtle vertical wall shading */}
          <rect x="0" y="0" width="640" height="388" fill="#EEF0EC" />
          <rect x="0" y="388" width="640" height="42" fill="#DCE0D8" />
          {/* Subtle plastered wall texture lines */}
          <line x1="0" y1="388" x2="640" y2="388" stroke="#17191A" strokeOpacity="0.12" strokeWidth="1" />

          {/* Recessed masonry wall reveal around the window */}
          <polygon points="32,18 608,18 594,32 46,32" fill="#CFD4CC" />
          <polygon points="32,18 46,32 46,380 32,390" fill="#C4C9C1" />
          <polygon points="608,18 594,32 594,380 608,390" fill="#D9DDD6" />
          <polygon points="32,390 46,380 594,380 608,390" fill="#B9BFB6" />

          {/* Window sill ledge */}
          <rect x="24" y="380" width="592" height="14" fill="#D6DBD3" stroke="#17191A" strokeOpacity="0.28" strokeWidth="1" />
          <rect x="24" y="394" width="592" height="5" fill="#AEB5AC" />
          {/* Soft sill drop shadow on wall */}
          <polygon points="24,399 616,399 608,412 32,412" fill="#17191A" fillOpacity="0.1" />

          {/* === OUTSIDE VIEW (clipped to inner opening) === */}
          <g clipPath={`url(#${clipId})`}>
            {variant === 'empty-wall' ? (
              <g>
                {/* Blank exterior plastered brick wall for 404 */}
                <rect x="64" y="48" width="512" height="316" fill="#D6D3CB" />
                <rect x="64" y="48" width="512" height="72" fill="#C7C4BC" />
                <g stroke="#8E8B82" strokeOpacity="0.22" strokeWidth="1">
                  <line x1="64" y1="120" x2="576" y2="120" />
                  <line x1="64" y1="184" x2="576" y2="184" />
                  <line x1="64" y1="248" x2="576" y2="248" />
                  <line x1="64" y1="312" x2="576" y2="312" />
                  <line x1="190" y1="120" x2="190" y2="184" />
                  <line x1="350" y1="120" x2="350" y2="184" />
                  <line x1="270" y1="184" x2="270" y2="248" />
                  <line x1="440" y1="184" x2="440" y2="248" />
                  <line x1="210" y1="248" x2="210" y2="312" />
                  <line x1="390" y1="248" x2="390" y2="312" />
                </g>
                <polygon points="64,48 576,48 576,84 64,66" fill="#17191A" fillOpacity="0.18" />
              </g>
            ) : (
              /* Richly layered architectural illustration of a Gopalganj green paddy field */
              <g>
                <rect x="64" y="48" width="512" height="190" fill={`url(#${skyGradId})`} />
                {/* Soft sunlit morning cloud bands */}
                <ellipse cx="195" cy="108" rx="92" ry="18" fill="#FFFFFF" fillOpacity="0.52" />
                <ellipse cx="445" cy="96" rx="112" ry="20" fill="#FFFFFF" fillOpacity="0.45" />
                <ellipse cx="515" cy="128" rx="76" ry="14" fill="#FFFDF2" fillOpacity="0.4" />
                {/* Warm pale morning sun glow */}
                <circle cx="488" cy="104" r="38" fill="#FFFCE0" fillOpacity="0.55" />
                <circle cx="488" cy="104" r="18" fill="#FFFDF2" fillOpacity="0.82" />

                {/* Distant hazy treeline (Bihar plain horizon) */}
                <path
                  d="M64 206 C100 184 128 190 156 178 C184 166 212 184 244 182 C278 180 302 162 332 174 C362 186 392 176 420 168 C452 158 486 174 516 170 C544 166 562 178 576 174 L576 226 L64 226 Z"
                  fill="#87A479"
                />
                {/* Mid-distance darker grove & palm silhouettes */}
                <path
                  d="M64 220 C96 206 130 212 166 202 C202 192 228 208 268 204 C310 200 340 190 382 204 C418 214 452 196 492 192 C528 188 556 202 576 198 L576 234 L64 234 Z"
                  fill="#5A7C45"
                />
                {/* Subtle palm trunks */}
                <g stroke="#3F5930" strokeWidth="3">
                  <path d="M462 194 L466 150" />
                  <path d="M480 194 L476 158" />
                  <path d="M162 204 L158 164" />
                </g>
                <g fill="#456334">
                  <ellipse cx="466" cy="148" rx="16" ry="5" />
                  <ellipse cx="466" cy="148" rx="12" ry="4" transform="rotate(-28 466 148)" />
                  <ellipse cx="466" cy="148" rx="12" ry="4" transform="rotate(28 466 148)" />
                  <ellipse cx="476" cy="156" rx="12" ry="4" />
                  <ellipse cx="476" cy="156" rx="10" ry="3" transform="rotate(25 476 156)" />
                  <ellipse cx="158" cy="162" rx="14" ry="4.5" />
                  <ellipse cx="158" cy="162" rx="11" ry="3.5" transform="rotate(-25 158 162)" />
                </g>

                {/* Far bright sunlit paddy fields */}
                <rect x="64" y="226" width="512" height="138" fill="#6F9D45" />
                <polygon points="64,238 576,228 576,262 64,274" fill="#7EAE4F" />
                <polygon points="64,274 576,262 576,304 64,316" fill="#5E8C3A" />
                <polygon points="64,316 576,304 576,364 64,364" fill="#4B752C" />

                {/* Earthen paddy bund (medh) paths */}
                <polygon points="64,273 576,261 576,265 64,277" fill="#9EB074" />
                <polygon points="64,315 576,303 576,307 64,319" fill="#8C9E63" />
                <polygon points="278,226 286,226 232,364 218,364" fill="#8DA064" fillOpacity="0.82" />
                <polygon points="418,226 426,226 492,364 478,364" fill="#82965A" fillOpacity="0.8" />

                {/* Gentle diagonal sunlit paddy crop rows */}
                <g stroke="#92BF60" strokeOpacity="0.45" strokeWidth="2">
                  <line x1="90" y1="358" x2="175" y2="278" />
                  <line x1="138" y1="358" x2="218" y2="276" />
                  <line x1="274" y1="358" x2="314" y2="272" />
                  <line x1="330" y1="358" x2="356" y2="270" />
                  <line x1="388" y1="358" x2="398" y2="268" />
                  <line x1="518" y1="358" x2="468" y2="266" />
                </g>

                {/* Subtle exterior MS window grille silhouette behind the sliding tracks */}
                <g stroke="#17191A" strokeOpacity="0.58" strokeWidth="4">
                  <line x1="150" y1="48" x2="150" y2="364" />
                  <line x1="236" y1="48" x2="236" y2="364" />
                  <line x1="322" y1="48" x2="322" y2="364" />
                  <line x1="408" y1="48" x2="408" y2="364" />
                  <line x1="494" y1="48" x2="494" y2="364" />
                  <line x1="64" y1="126" x2="576" y2="126" strokeWidth="3.5" />
                  <line x1="64" y1="206" x2="576" y2="206" strokeWidth="3.5" />
                  <line x1="64" y1="286" x2="576" y2="286" strokeWidth="3.5" />
                </g>
              </g>
            )}

            {/* Soft veil simulating frosted/closed distance haze - crossfades via opacity (no blur filter animation) */}
            <rect
              x="64"
              y="48"
              width="512"
              height="316"
              fill="#EEF0EC"
              fillOpacity={hazeOpacity}
            />

            {/* Top head shadow inside the opening */}
            <rect x="64" y="48" width="512" height="10" fill="#0B0C0D" fillOpacity="0.28" />

            {/* === DOUBLE BOTTOM TRACK (two mill-finish rails) === */}
            <rect x="64" y="346" width="512" height="18" fill="#1D2022" />
            {/* Back track rail */}
            <rect x="64" y="350" width="512" height="2.5" fill="#9EA6AA" />
            {/* Channel shadow */}
            <rect x="64" y="353" width="512" height="4" fill="#0B0C0D" />
            {/* Front track rail (brighter mill-finish glint) */}
            <rect x="64" y="357.5" width="512" height="2.5" fill="#C9CED0" />

            {/* === LEFT SLIDING SHUTTER (back track, glides right behind right shutter) === */}
            <g data-shutter="left" transform={`translate(${leftShutterShift}, 0)`}>
              {/* Glass pane */}
              <rect x="86" y="72" width="222" height="258" fill="#DCE6E0" fillOpacity={frostOpacity * 0.65} />
              <rect x="86" y="72" width="222" height="258" fill={`url(#${glassSheenId})`} />
              {/* Diagonal window reflection streaks */}
              <polygon points="104,312 186,84 218,84 136,312" fill="#FFFFFF" fillOpacity={frostOpacity * 0.68} />
              <polygon points="154,312 232,84 246,84 168,312" fill="#FFFFFF" fillOpacity={frostOpacity * 0.45} />
              {/* EPDM rubber gasket */}
              <rect x="84" y="70" width="226" height="262" fill="none" stroke="#0A0B0C" strokeWidth="3.5" />
              {/* Extruded black powder-coated shutter stiles & rails */}
              <rect x="66" y="52" width="262" height="20" fill={`url(#${frameGradId})`} />
              <rect x="66" y="330" width="262" height="20" fill={`url(#${frameGradId})`} />
              <rect x="66" y="52" width="20" height="298" fill="#17191A" />
              <rect x="308" y="52" width="20" height="298" fill="#17191A" />
              {/* Thin extruded aluminium edge highlights */}
              <rect x="68" y="54" width="258" height="294" fill="none" stroke="#C9CED0" strokeOpacity="0.28" strokeWidth="1" />
              <rect x="83" y="69" width="228" height="264" fill="none" stroke="#C9CED0" strokeOpacity="0.22" strokeWidth="0.9" />

              {/* Bottom rollers riding on the back track */}
              <circle cx="102" cy="350.5" r="2.6" fill="#9EA6AA" stroke="#0A0B0C" strokeWidth="1" />
              <circle cx="292" cy="350.5" r="2.6" fill="#9EA6AA" stroke="#0A0B0C" strokeWidth="1" />

              {/* Left touch-lock handle */}
              <rect x="71" y="170" width="10" height="62" rx="1" fill="#A6AEB2" stroke="#0A0B0C" strokeWidth="1.2" />
              <rect x="74" y="182" width="4" height="36" fill="#17191A" />
              {/* Micro lock indicator when closed vs open */}
              <rect
                x="74.5"
                y={shutter.left < 0.05 ? 186 : 206}
                width="3"
                height="9"
                fill={shutter.left < 0.05 ? '#D3221C' : '#5E8C3A'}
              />

              {/* Subtle pull-grip arrow mark pointing right */}
              <g stroke="#C9CED0" strokeOpacity="0.72" strokeWidth="1.4" fill="none">
                <line x1="96" y1="201" x2="108" y2="201" />
                <polyline points="103 196 108 201 103 206" />
              </g>
            </g>

            {/* === RIGHT SLIDING SHUTTER (front track, glides left over left shutter) === */}
            <g data-shutter="right" transform={`translate(${rightShutterShift}, 0)`}>
              {/* Depth drop shadow behind front shutter */}
              <rect x="304" y="52" width="12" height="302" fill="#000000" fillOpacity={interlockShadowOpacity} />

              {/* Glass pane */}
              <rect x="332" y="72" width="222" height="258" fill="#E3ECE7" fillOpacity={frostOpacity} />
              <rect x="332" y="72" width="222" height="258" fill={`url(#${glassSheenId})`} />
              {/* Diagonal reflections */}
              <polygon points="354,312 440,84 476,84 390,312" fill="#FFFFFF" fillOpacity={frostOpacity * 0.8} />
              <polygon points="408,312 490,84 504,84 422,312" fill="#FFFFFF" fillOpacity={frostOpacity * 0.55} />
              {/* EPDM rubber gasket */}
              <rect x="330" y="70" width="226" height="262" fill="none" stroke="#0A0B0C" strokeWidth="3.5" />

              {/* Extruded black powder-coated shutter rails & stiles */}
              <rect x="312" y="52" width="262" height="20" fill={`url(#${frameGradId})`} />
              <rect x="312" y="330" width="262" height="22" fill={`url(#${frameGradId})`} />
              {/* Interlock stile (left side of right shutter) */}
              <rect x="312" y="52" width="20" height="300" fill="#1E2123" />
              <line x1="322" y1="53" x2="322" y2="351" stroke="#C9CED0" strokeOpacity="0.38" strokeWidth="1" />
              <line x1="313" y1="53" x2="313" y2="351" stroke="#000000" strokeOpacity="0.7" strokeWidth="1.2" />
              {/* Locking stile (right side of right shutter) */}
              <rect x="554" y="52" width="20" height="300" fill="#1B1E20" />

              {/* Extruded edge specular highlights */}
              <rect x="314" y="54" width="258" height="296" fill="none" stroke="#C9CED0" strokeOpacity="0.34" strokeWidth="1" />
              <rect x="329" y="69" width="228" height="264" fill="none" stroke="#C9CED0" strokeOpacity="0.28" strokeWidth="0.9" />

              {/* Bottom rollers riding on the front track */}
              <circle cx="348" cy="355" r="3" fill="#C9CED0" stroke="#0A0B0C" strokeWidth="1" />
              <circle cx="538" cy="355" r="3" fill="#C9CED0" stroke="#0A0B0C" strokeWidth="1" />

              {/* Touch-lock handle (Concealed/Star lock typical on aluminium sliders) */}
              <rect x="559" y="170" width="10" height="62" rx="1" fill="#C9CED0" stroke="#0A0B0C" strokeWidth="1.2" />
              <rect x="562" y="182" width="4" height="36" fill="#17191A" />
              {/* Red micro lock dot indicator when closed vs open */}
              <rect
                x="562.5"
                y={shutter.right < 0.05 ? 186 : 206}
                width="3"
                height="9"
                fill={shutter.right < 0.05 ? '#D3221C' : '#5E8C3A'}
              />

              {/* Subtle pull-grip arrow mark pointing left */}
              <g stroke="#C9CED0" strokeOpacity="0.85" strokeWidth="1.4" fill="none">
                <line x1="544" y1="201" x2="532" y2="201" />
                <polyline points="537 196 532 201 537 206" />
              </g>
            </g>
          </g>

          {/* === OUTER POWDER-COATED ALUMINIUM FRAME === */}
          {/* Top, Bottom, Left, Right outer extrusions */}
          <rect x="46" y="32" width="548" height="18" fill={`url(#${frameGradId})`} />
          <rect x="46" y="362" width="548" height="18" fill={`url(#${frameGradId})`} />
          <rect x="46" y="32" width="20" height="348" fill="#17191A" />
          <rect x="574" y="32" width="20" height="348" fill="#17191A" />

          {/* Crisp 45-degree mitred corner joins */}
          <g stroke="#C9CED0" strokeOpacity="0.65" strokeWidth="1.2">
            <line x1="46" y1="32" x2="66" y2="50" />
            <line x1="594" y1="32" x2="574" y2="50" />
            <line x1="46" y1="380" x2="66" y2="362" />
            <line x1="594" y1="380" x2="574" y2="362" />
          </g>

          {/* Thin extruded highlight along outer & inner perimeter */}
          <rect x="47" y="33" width="546" height="346" fill="none" stroke="#C9CED0" strokeOpacity="0.4" strokeWidth="1" />
          <rect x="65" y="49" width="510" height="314" fill="none" stroke="#C9CED0" strokeOpacity="0.32" strokeWidth="1" />

          {/* Subtle drainage weep slots on outer bottom sill */}
          <rect x="118" y="370" width="18" height="3" rx="1" fill="#08090A" />
          <rect x="504" y="370" width="18" height="3" rx="1" fill="#08090A" />

          {/* Daylight spill onto the interior sill & wall from whichever shutter is open */}
          {variant === 'field' ? (
            <>
              <polygon
                points="574,50 574,362 46,380 280,50"
                fill={`url(#${spillRightGradId})`}
                fillOpacity={rightSpillOpacity}
                className="pointer-events-none"
              />
              <polygon
                points="66,50 66,362 594,380 360,50"
                fill={`url(#${spillLeftGradId})`}
                fillOpacity={leftSpillOpacity}
                className="pointer-events-none"
              />
            </>
          ) : null}
        </svg>

        {/* Quiet inline caption strip along bottom edge of frame */}
        {showHint ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-frame/15 bg-wall px-3 py-2 text-xs text-ink-soft sm:px-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <SlideHandleIcon size={14} className="shrink-0 text-sign-red-text" />
              <span>{copy.windowHint}</span>
            </span>
            {variant === 'field' ? (
              <span className="text-ink-soft">{copy.illustrationNote}</span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

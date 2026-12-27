/** Timing for the sliding window drawing: quick start, long damped settle, no bounce. */
export const MOTION = {
  heroOpenDuration: 1.2,
  heroCloseDuration: 1.05,
  heroOpenDelay: 0.25,
  heroLoopPause: 1.0,
  heroTargetOpenRatio: 0.68,
} as const;

export function prefersReducedMotionOrLowPower(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) {
    return true;
  }
  if (nav.connection?.saveData === true) {
    return true;
  }
  return false;
}

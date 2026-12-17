/**
 * Shared shutter-track motion tokens.
 * Heavy powder-coated aluminium shutter on a clean roller track:
 * crisp start, long damped settle, zero bounce.
 */
export const MOTION = {
  easeShutterCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
  easeShutterGsap: 'power3.out',
  easeTrackGsap: 'power2.inOut',
  heroOpenDuration: 1.2,
  heroCloseDuration: 1.05,
  heroOpenDelay: 0.25,
  heroLoopPause: 1.0,
  heroTargetOpenRatio: 0.68,
  drawerDuration: 0.38,
  previewSwapDuration: 0.22,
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

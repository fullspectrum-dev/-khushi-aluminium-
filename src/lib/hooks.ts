import { useEffect, useState, type RefObject } from 'react';
import { prefersReducedMotionOrLowPower } from './motion.ts';

/** False while prerendering and for visitors who want less motion or have a weak device. */
export function useMotionOk(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(!prefersReducedMotionOrLowPower()), []);
  return ok;
}

let settled = false;

/** True once the page has loaded and the browser is idle, so moving decoration never slows the first view. */
export function useSettled(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let idle = 0;
    let timer = 0;
    const done = () => {
      settled = true;
      document.documentElement.classList.add('settled'); // lets the fonts used only further down load
      setOk(true);
    };
    if (settled) {
      done();
      return;
    }
    const wait = () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(done, { timeout: 1500 });
      else timer = window.setTimeout(done, 300);
    };
    if (document.readyState === 'complete') wait();
    else window.addEventListener('load', wait, { once: true });
    return () => {
      window.removeEventListener('load', wait);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, []);
  return ok;
}

export function useInView(ref: RefObject<Element | null>, options: { once?: boolean; threshold?: number; margin?: string } = {}): boolean {
  const { once = false, threshold = 0, margin = '0px' } = options;
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const now = Boolean(entry?.isIntersecting);
        setInView(now);
        if (now && once) io.disconnect();
      },
      { threshold, rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, threshold, margin]);
  return inView;
}

/** True while the pointer or keyboard focus is inside the element. */
export function useHeld(ref: RefObject<HTMLElement | null>): boolean {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let hover = false;
    let focus = false;
    const sync = () => setHeld(hover || focus);
    const over = (e: PointerEvent) => { if (e.pointerType === 'mouse') { hover = true; sync(); } };
    const out = () => { hover = false; sync(); };
    const focusIn = (e: FocusEvent) => { focus = (e.target as HTMLElement).matches(':focus-visible'); sync(); };
    const focusOut = () => { focus = false; sync(); };
    el.addEventListener('pointerenter', over);
    el.addEventListener('pointerleave', out);
    el.addEventListener('focusin', focusIn);
    el.addEventListener('focusout', focusOut);
    return () => {
      el.removeEventListener('pointerenter', over);
      el.removeEventListener('pointerleave', out);
      el.removeEventListener('focusin', focusIn);
      el.removeEventListener('focusout', focusOut);
    };
  }, [ref]);
  return held;
}

/**
 * How far a tall section has scrolled past, from 0 (its top reaches the top of the screen)
 * to 1 (its bottom reaches the bottom). Calls back once per frame at most.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, enabled: boolean, onChange: (p: number) => void): void {
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const run = rect.height - window.innerHeight;
      onChange(run > 0 ? Math.max(0, Math.min(1, -rect.top / run)) : 0);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [ref, enabled, onChange]);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside the element, locks page scroll and closes on Escape. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !ref.current) return;
      const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      const current = document.activeElement;
      if (event.shiftKey && (current === first || !ref.current.contains(current))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (current === last || !ref.current.contains(current))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      root.style.overflow = previous;
    };
  }, [ref, active, onClose]);
}

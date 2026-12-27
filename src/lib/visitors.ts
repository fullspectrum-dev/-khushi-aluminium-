import { useEffect, useState } from 'react';

/**
 * There is no server of our own. Every visible page adds 1 to a shared public counter (Abacus)
 * every BEAT_MS, so the growth over one BEAT_MS is the number of visitors on the site now.
 */
const COUNTER = 'https://abacus.jasoncameron.dev';
const NAMESPACE = '6bb01908881240ed8754';
const BEAT_MS = 10_000;
/** One lost request on a weak network does not hide the number. */
const MAX_MISSES = 3;

type Count = number | null;
interface Reading { value: number; at: number }

/** This visitor is here, so the number starts at 1 and grows when the counter answers. */
let current: Count = 1;
let started = false;
const listeners = new Set<(count: Count) => void>();

/** Visitors now, from two readings of the counter. This page is always one of them. */
export function liveCount(before: Reading, after: Reading): number {
  const beats = (after.at - before.at) / BEAT_MS;
  return Math.max(1, Math.round((after.value - before.value) / Math.max(1, beats)));
}

async function ask(action: 'get' | 'hit'): Promise<Reading | null> {
  // Tests on a computer or the home network keep their own number.
  const local = /^(localhost|127\.|10\.|192\.168\.)/.test(location.hostname);
  try {
    const res = await fetch(`${COUNTER}/${action}/${NAMESPACE}/${local ? 'test' : 'live'}`, {
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const { value } = (await res.json()) as { value: unknown };
    return typeof value === 'number' ? { value, at: Date.now() } : null;
  } catch {
    return null;
  }
}

function show(count: Count): void {
  current = count;
  listeners.forEach((listener) => listener(count));
}

/** Runs on every page. A hidden tab stops counting and starts afresh when it is seen again. */
export function startPresence(): void {
  if (started) return;
  started = true;
  let timer = 0;
  let run = 0;

  const begin = async () => {
    window.clearInterval(timer);
    const mine = ++run;
    if (document.hidden) return;
    let misses = 0;
    let before: Reading | null = null;
    const take = (next: Reading | null) => {
      if (mine !== run) return;
      if (!next) {
        if (++misses >= MAX_MISSES) show(null);
        return;
      }
      misses = 0;
      if (before) show(liveCount(before, next));
      before = next;
    };
    timer = window.setInterval(() => void ask('hit').then(take), BEAT_MS);
    // Only a read, so reloading the page does not add a visitor.
    take(await ask('get'));
  };
  void begin();
  document.addEventListener('visibilitychange', () => void begin());
}

/** Visitors on the site now: null when unavailable. */
export function useVisitorCount(): Count {
  const [count, setCount] = useState<Count>(1);
  useEffect(() => {
    setCount(current);
    listeners.add(setCount);
    return () => void listeners.delete(setCount);
  }, []);
  return count;
}

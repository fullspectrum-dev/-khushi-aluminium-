import { useEffect, useState } from 'react';

/**
 * There is no server of our own. Every visible page adds 1 to a shared public counter (Abacus)
 * every BEAT_MS, so the growth over one BEAT_MS is the number of visitors on the site now.
 */
const COUNTER = 'https://abacus.jasoncameron.dev';
const NAMESPACE = '6bb01908881240ed8754';
const BEAT_MS = 15_000;

type Count = number | null | undefined;
interface Reading { value: number; at: number }

let current: Count;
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
    // Only a read, so reloading the page does not add a visitor.
    let before = await ask('get');
    if (mine !== run) return;
    if (!before) show(null);
    timer = window.setInterval(async () => {
      const after = await ask('hit');
      if (mine !== run) return;
      if (!after) show(null);
      else if (before) show(liveCount(before, after));
      before = after;
    }, BEAT_MS);
  };
  void begin();
  document.addEventListener('visibilitychange', () => void begin());
}

/** Visitors on the site now: undefined while loading, null when unavailable. */
export function useVisitorCount(): Count {
  const [count, setCount] = useState<Count>();
  useEffect(() => {
    setCount(current);
    listeners.add(setCount);
    return () => void listeners.delete(setCount);
  }, []);
  return count;
}

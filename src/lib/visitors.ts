import { useEffect, useState } from 'react';

/**
 * There is no server of our own. Every visible page adds 1 to a shared public counter (Abacus)
 * every BEAT_MS, so its growth per beat is the number of visitors on the site now. The growth is
 * measured over BEATS beats: an early, late or lost beat then cannot change the rounded number.
 */
const COUNTER = 'https://abacus.jasoncameron.dev';
const NAMESPACE = '6bb01908881240ed8754';
const BEAT_MS = 10_000;
const BEATS = 5;
/** The first number is shown after this many beats. */
const FIRST_BEATS = 3;
/** The counter is sometimes busy. A beat it refused is sent again, or this visitor would be missed. */
const RETRY_MS = [2500, 4500];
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

type Answer = Reading | 'refused' | null;

/** 'refused' means the counter did not take the request, so it is safe to send it again. */
async function ask(action: 'get' | 'hit'): Promise<Answer> {
  // Tests on a computer or the home network keep their own number.
  const local = /^(localhost|127\.|10\.|192\.168\.)/.test(location.hostname);
  try {
    const res = await fetch(`${COUNTER}/${action}/${NAMESPACE}/${local ? 'test' : 'live'}`, {
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 429) return 'refused';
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

  const begin = () => {
    window.clearInterval(timer);
    const mine = ++run;
    if (document.hidden) return;
    let misses = 0;
    let readings: Reading[] = [];
    const take = (next: Reading | null) => {
      if (mine !== run) return;
      if (!next) {
        if (++misses >= MAX_MISSES) show(null);
        return;
      }
      misses = 0;
      readings = [...readings, next].slice(-(BEATS + 1));
      if (readings.length > FIRST_BEATS) show(liveCount(readings[0]!, next));
    };
    const send = async (action: 'get' | 'hit') => {
      let answer = await ask(action);
      for (const wait of RETRY_MS) {
        if (answer !== 'refused' || mine !== run) break;
        await new Promise((done) => setTimeout(done, wait * (0.8 + Math.random() * 0.2)));
        if (mine !== run) return;
        answer = await ask(action);
      }
      take(answer === 'refused' ? null : answer);
    };
    timer = window.setInterval(() => void send('hit'), BEAT_MS);
    // Only a read, so reloading the page does not add a visitor.
    void send('get');
  };
  begin();
  document.addEventListener('visibilitychange', begin);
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

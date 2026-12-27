import { useEffect, useState } from 'react';

const REPORT_MS = 30_000;

type Count = number | null | undefined;

let current: Count;
let started = false;
const listeners = new Set<(count: Count) => void>();

/** Says this browser is on the site and gets back how many are. */
async function report(): Promise<void> {
  let next: number | null = null;
  try {
    const res = await fetch('/api/visitors', { method: 'POST' });
    if (res.ok) {
      const { count } = (await res.json()) as { count: unknown };
      if (typeof count === 'number') next = count;
    }
  } catch {
    // Offline or no server: the number is hidden.
  }
  current = next;
  listeners.forEach((listener) => listener(next));
}

/** Reports now and then regularly while the tab is visible. Runs on every page. */
export function startPresence(): void {
  if (started) return;
  started = true;
  const reportIfVisible = () => {
    if (!document.hidden) void report();
  };
  void report();
  window.setInterval(reportIfVisible, REPORT_MS);
  document.addEventListener('visibilitychange', reportIfVisible);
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

import './index.css';

import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import { startPresence } from './lib/visitors.ts';

const container = document.getElementById('root')!;
const hasPrerendered =
  container.childNodes.length > 0 &&
  !(
    container.childNodes.length === 1 &&
    container.childNodes[0]?.nodeType === Node.COMMENT_NODE
  );

if (hasPrerendered) {
  // The page is already complete, so the script takes over once the first photos are in, or at the first touch or key.
  const wakeEvents = ['pointerdown', 'touchstart', 'keydown'] as const;
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    wakeEvents.forEach((name) => window.removeEventListener(name, start, true));
    hydrateRoot(container, <App />);
  };
  const whenIdle = () => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(start, { timeout: 800 });
    else window.setTimeout(start, 100);
  };
  wakeEvents.forEach((name) => window.addEventListener(name, start, { capture: true, passive: true }));
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
} else {
  createRoot(container).render(<App />);
}

// Every page counts, not only the home page that shows the number.
startPresence();

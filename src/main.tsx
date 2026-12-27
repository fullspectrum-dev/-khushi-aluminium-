import './index.css';

import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';

const container = document.getElementById('root')!;
const hasPrerendered =
  container.childNodes.length > 0 &&
  !(
    container.childNodes.length === 1 &&
    container.childNodes[0]?.nodeType === Node.COMMENT_NODE
  );

if (hasPrerendered) {
  hydrateRoot(container, <App />);
} else {
  createRoot(container).render(<App />);
}

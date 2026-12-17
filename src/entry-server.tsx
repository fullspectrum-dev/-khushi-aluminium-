import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import { getPageMeta, type PageMeta } from './lib/seo.ts';

export function render(pathname: string, baseUrl: string): { html: string; meta: PageMeta } {
  const html = renderToString(<App initialPathname={pathname} />);
  const meta = getPageMeta(pathname, baseUrl);
  return { html, meta };
}

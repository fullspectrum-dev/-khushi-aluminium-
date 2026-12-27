import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import { getPageMeta, SITE_NAME, type PageMeta } from './lib/seo.ts';

export function render(pathname: string, baseUrl: string): { html: string; meta: PageMeta; siteName: string } {
  const html = renderToString(<App initialPathname={pathname} />);
  const meta = getPageMeta(pathname, baseUrl);
  return { html, meta, siteName: SITE_NAME };
}

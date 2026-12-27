import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain script without types
import { resolveSiteUrl } from '../../scripts/site-url.mjs';
import { getAllStaticPaths, switchLocalePath } from '../../src/lib/routes.ts';

const out = path.resolve(process.cwd(), 'out');
const read = (route: string) => fs.readFileSync(path.join(out, route, 'index.html'), 'utf8');
const pick = (html: string, re: RegExp) => html.match(re)?.[1] ?? '';
const pages = getAllStaticPaths().map((route) => ({ route, html: read(route) }));
const site = new URL(pick(read('/'), /rel="canonical" href="([^"]+)"/)).origin;
const url = (route: string) => (route === '/' ? `${site}/` : `${site}${route}`);

describe('search engine basics in the built pages', () => {
  it('never uses an address on this computer', () => {
    expect(resolveSiteUrl({})).toMatch(/^https:\/\//);
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'example.com' })).toBe('https://example.com');
    expect(() => resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: 'http://127.0.0.1:4173' })).toThrow();
    expect(() => resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: 'https://localhost' })).toThrow();
    for (const { route, html } of pages) expect(html, route).not.toMatch(/127\.0\.0\.1|localhost/);
    expect(fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8')).not.toMatch(/127\.0\.0\.1|localhost/);
    expect(fs.readFileSync(path.join(out, 'robots.txt'), 'utf8')).toContain(`Sitemap: ${site}/sitemap.xml`);
  });

  it('gives every page its own title, description, canonical, language links and one h1', () => {
    for (const { route, html } of pages) {
      expect(pick(html, /rel="canonical" href="([^"]+)"/), route).toBe(url(route));
      expect(html).toContain(`hreflang="hi-IN" href="${url(switchLocalePath(route, 'hi'))}"`);
      expect(html).toContain(`hreflang="en-IN" href="${url(switchLocalePath(route, 'en'))}"`);
      expect(html.match(/<h1[\s>]/g), route).toHaveLength(1);
      expect(html, route).not.toContain('noindex');
    }
    for (const { html } of pages) {
      expect(html).toContain('<meta property="og:site_name" content="Khushi Aluminium Koini Bazar NH-27"');
      expect(html).toContain('"name":"Khushi Aluminium Koini Bazar NH-27"');
    }
    const titles = pages.map(({ html }) => pick(html, /<title>([^<]+)/));
    const descriptions = pages.map(({ html }) => pick(html, /name="description" content="([^"]+)"/));
    // Both home pages carry the title the owner chose.
    expect(new Set(titles).size).toBe(pages.length - 1);
    expect(new Set(descriptions).size).toBe(pages.length);
    pages.forEach(({ route }, i) => {
      if (route === '/' || route === '/en') expect(titles[i]).toBe('Aluminium Windows, Doors &amp; Glass, Koini Bazar, Gopalganj');
      else expect(titles[i]).toMatch(/Gopalganj|गोपालगंज/);
    });
  });

  it('describes the shop in valid structured data with no reviews or ratings', () => {
    for (const { route, html } of pages) {
      const graph = JSON.parse(pick(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/))['@graph'] as Record<string, unknown>[];
      const ids = graph.map((n) => n['@id']);
      for (const ref of JSON.stringify(graph).matchAll(/\{"@id":"([^"]+)"\}/g)) expect(ids, route).toContain(ref[1]);
      expect(JSON.stringify(graph)).not.toMatch(/aggregateRating|"review"|priceRange/);
    }
  });

  it('lists every page in the sitemap, and only photos that exist', () => {
    const xml = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
    expect(locs.sort()).toEqual(pages.map(({ route }) => url(route)).sort());
    const images = [...xml.matchAll(/<image:loc>([^<]+)/g)].map((m) => m[1]!);
    expect(images.length).toBeGreaterThan(0);
    for (const image of new Set(images)) expect(fs.existsSync(path.join(out, new URL(image).pathname)), image).toBe(true);
  });

  it('keeps the 404 page out of search', () => {
    const html = fs.readFileSync(path.join(out, '404.html'), 'utf8');
    expect(html).toContain('noindex');
    expect(html).not.toContain('rel="canonical"');
  });
});

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const outDir = path.join(rootDir, 'out');

function resolveSiteUrl() {
  const strict = process.env.STRICT_SITE_URL === '1';
  const nextUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim();
  const viteUrl = (process.env.VITE_SITE_URL ?? '').trim();
  const appUrl = (process.env.APP_URL ?? '').trim();

  if (strict && !nextUrl) {
    console.error('ERROR: NEXT_PUBLIC_SITE_URL is required for production release builds.');
    process.exit(1);
  }

  const chosen = nextUrl || viteUrl || appUrl;
  if (!chosen) {
    if (process.env.NODE_ENV === 'production') {
      console.error('ERROR: NEXT_PUBLIC_SITE_URL (or APP_URL in preview) must be set when NODE_ENV=production.');
      process.exit(1);
    }
    console.warn('WARN: NEXT_PUBLIC_SITE_URL is not set; using http://127.0.0.1:4173 for local static export.');
    return 'http://127.0.0.1:4173';
  }

  return chosen.replace(/\/+$/, '');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Fonts the first screen needs, per language. Vite adds a hash to the names, so look them up. */
const PRELOAD_FONTS = {
  hi: ['poppins-devanagari-300-normal', 'poppins-devanagari-400-normal'],
  en: ['inter-latin-wght-normal'],
};

function fontPreloads(lang) {
  const files = fs.readdirSync(path.join(distDir, 'assets'));
  return PRELOAD_FONTS[lang].map((name) => {
    const file = files.find((f) => f.startsWith(name) && f.endsWith('.woff2'));
    if (!file) throw new Error(`Font ${name} not found in dist/assets.`);
    return `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin />`;
  });
}

function buildHeadTags(meta) {
  const lines = [
    ...fontPreloads(meta.htmlLang),
    `<link rel="canonical" href="${escapeHtml(meta.canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="hi-IN" href="${escapeHtml(meta.hiUrl)}" />`,
    `<link rel="alternate" hreflang="en-IN" href="${escapeHtml(meta.enUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(meta.hiUrl)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.ogImageUrl)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="${meta.htmlLang === 'hi' ? 'hi_IN' : 'en_IN'}" />`,
    `<meta property="og:site_name" content="${escapeHtml(meta.htmlLang === 'hi' ? 'खुशी एल्युमिनियम' : 'Khushi Aluminium')}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.ogImageUrl)}" />`,
  ];

  if (meta.noindex) {
    lines.push('<meta name="robots" content="noindex, follow" />');
  }

  for (const node of meta.jsonLd) {
    const safeJson = JSON.stringify(node).replace(/</g, '\\u003c');
    lines.push(`<script type="application/ld+json">${safeJson}</script>`);
  }

  return lines.join('\n    ');
}

function applyTemplate(template, html, meta) {
  let page = template;
  page = page.replace(/<html lang="[^"]*">/, `<html lang="${meta.htmlLang}">`);
  page = page.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  page = page.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
  );
  page = page.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
  );
  page = page.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
  );
  page = page.replace('<!--app-head-->', buildHeadTags(meta));
  page = page.replace('<!--app-html-->', html);
  return page;
}

const SERVICE_SLUGS = [
  'aluminium-doors',
  'aluminium-windows',
  'partitions',
  'steel-railing',
  'glass-work',
  'photo-framing',
];

const STATIC_ROUTES = [
  '/',
  '/work',
  '/contact',
  '/en',
  '/en/work',
  '/en/contact',
  ...SERVICE_SLUGS.flatMap((slug) => [`/services/${slug}`, `/en/services/${slug}`]),
];

async function main() {
  const siteUrl = resolveSiteUrl();
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run `vite build` first.');
  }

  const template = fs.readFileSync(templatePath, 'utf8');
  const ssrEntryFile = fs
    .readdirSync(ssrDir)
    .find((f) => f.startsWith('entry-server') && (f.endsWith('.js') || f.endsWith('.mjs')));
  if (!ssrEntryFile) {
    throw new Error('SSR entry bundle not found in dist-ssr/.');
  }

  const { render } = await import(pathToFileURL(path.join(ssrDir, ssrEntryFile)).href);

  // Recreate clean out/ from dist/
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.cpSync(distDir, outDir, { recursive: true });

  const writeRoute = (routePath, fileNameOverride) => {
    const { html, meta } = render(routePath, siteUrl);
    const fullHtml = applyTemplate(template, html, meta);

    let relTarget;
    if (fileNameOverride) {
      relTarget = fileNameOverride;
    } else if (routePath === '/') {
      relTarget = 'index.html';
    } else {
      relTarget = path.join(routePath.replace(/^\//, ''), 'index.html');
    }

    for (const targetRoot of [outDir, distDir]) {
      const dest = path.join(targetRoot, relTarget);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, fullHtml, 'utf8');
    }
    return meta;
  };

  const renderedMetas = [];
  for (const routePath of STATIC_ROUTES) {
    renderedMetas.push({ routePath, meta: writeRoute(routePath) });
  }
  writeRoute('/404', '404.html');

  // Generate sitemap.xml with hreflang alternates
  const sitemapEntries = renderedMetas.map(({ meta }) => {
    return `  <url>
    <loc>${escapeHtml(meta.canonicalUrl)}</loc>
    <xhtml:link rel="alternate" hreflang="hi-IN" href="${escapeHtml(meta.hiUrl)}" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="${escapeHtml(meta.enUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(meta.hiUrl)}" />
  </url>`;
  });

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries.join('\n')}
</urlset>
`;

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

  for (const targetRoot of [outDir, distDir]) {
    fs.writeFileSync(path.join(targetRoot, 'sitemap.xml'), sitemapXml, 'utf8');
    fs.writeFileSync(path.join(targetRoot, 'robots.txt'), robotsTxt, 'utf8');
  }

  // Clean up temporary SSR bundle
  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log(`Prerendered ${STATIC_ROUTES.length} routes + 404.html, sitemap.xml, robots.txt into out/ (base: ${siteUrl}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

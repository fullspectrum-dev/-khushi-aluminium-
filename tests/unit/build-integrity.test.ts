import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUSINESS } from '../../src/content/business.ts';

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (/\.(html|js|css|xml|txt|json|webmanifest)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe('static out/ build integrity and data-trap checks', () => {
  const outDir = path.resolve(process.cwd(), 'out');

  it('outputs all required static pages, sitemap, robots, headers, and 404', () => {
    expect(fs.existsSync(outDir)).toBe(true);
    const required = [
      'index.html',
      'en/index.html',
      'work/index.html',
      'en/work/index.html',
      'contact/index.html',
      'en/contact/index.html',
      'services/aluminium-windows/index.html',
      'services/aluminium-doors/index.html',
      'services/partitions/index.html',
      'services/steel-railing/index.html',
      'services/glass-work/index.html',
      'services/photo-framing/index.html',
      'en/services/aluminium-windows/index.html',
      'en/services/steel-railing/index.html',
      '404.html',
      'sitemap.xml',
      'robots.txt',
      '_headers',
      'favicon.svg',
      'og-image.png',
    ];
    for (const rel of required) {
      expect(fs.existsSync(path.join(outDir, rel)), `Missing out/${rel}`).toBe(true);
    }
  });

  it('ships exact <html lang> per locale', () => {
    const hiHtml = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
    const enHtml = fs.readFileSync(path.join(outDir, 'en/index.html'), 'utf8');
    expect(hiHtml).toContain('<html lang="hi">');
    expect(enHtml).toContain('<html lang="en">');
  });

  it('contains only the two verified phone numbers on every tel: link', () => {
    const approved = new Set(BUSINESS.contacts.map((c) => c.phoneE164));
    const files = walkFiles(outDir).filter((f) => f.endsWith('.html'));
    expect(files.length).toBeGreaterThan(0);

    let telCount = 0;
    for (const file of files) {
      const html = fs.readFileSync(file, 'utf8');
      for (const match of html.matchAll(/href="tel:([^"]+)"/g)) {
        telCount += 1;
        const number = match[1] ?? '';
        expect(approved.has(number), `Unexpected tel: ${number} in ${file}`).toBe(true);
      }
    }
    expect(telCount).toBeGreaterThan(0);
  });

  it('contains no data-trap strings or lorem ipsum anywhere in out/', () => {
    const trapDigits = ['96253', '63998'].join('');
    const trapSpaced = ['96253', '63998'].join(' ');
    const trapCity = ['kara', 'chi'].join('');
    const trapCompany = ['classic', 'glass'].join(' ');
    const forbidden = [trapDigits, trapSpaced, trapCity, trapCompany, 'lorem ipsum'];

    const files = walkFiles(outDir);
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8').toLowerCase();
      for (const term of forbidden) {
        expect(text.includes(term), `Forbidden "${term}" in ${file}`).toBe(false);
      }
    }
  });
});

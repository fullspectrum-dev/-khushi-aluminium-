import { describe, expect, it } from 'vitest';
import { getAllStaticPaths, parseRoute, switchLocalePath } from '../../src/lib/routes.ts';

describe('bilingual routing helpers', () => {
  it('parses Hindi and English routes accurately', () => {
    expect(parseRoute('/')).toEqual({ kind: 'home', locale: 'hi' });
    expect(parseRoute('/en')).toEqual({ kind: 'home', locale: 'en' });
    expect(parseRoute('/en/')).toEqual({ kind: 'home', locale: 'en' });
    expect(parseRoute('/services/aluminium-windows')).toEqual({
      kind: 'service',
      locale: 'hi',
      slug: 'aluminium-windows',
    });
    expect(parseRoute('/en/services/steel-railing')).toEqual({
      kind: 'service',
      locale: 'en',
      slug: 'steel-railing',
    });
    expect(parseRoute('/work')).toEqual({ kind: 'work', locale: 'hi' });
    expect(parseRoute('/en/contact')).toEqual({ kind: 'contact', locale: 'en' });
    expect(parseRoute('/services/unknown')).toEqual({ kind: 'not-found', locale: 'hi' });
  });

  it('keeps the visitor on the same page when switching language', () => {
    expect(switchLocalePath('/', 'en')).toBe('/en');
    expect(switchLocalePath('/en', 'hi')).toBe('/');
    expect(switchLocalePath('/services/glass-work', 'en')).toBe('/en/services/glass-work');
    expect(switchLocalePath('/en/services/photo-framing', 'hi')).toBe('/services/photo-framing');
    expect(switchLocalePath('/work', 'en')).toBe('/en/work');
    expect(switchLocalePath('/en/contact', 'hi')).toBe('/contact');
  });

  it('enumerates all 18 static bilingual routes', () => {
    expect(getAllStaticPaths()).toHaveLength(18);
  });
});

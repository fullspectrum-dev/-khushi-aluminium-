import type { Locale, ServiceSlug } from '../content/business.ts';

export const SERVICE_SLUGS: readonly ServiceSlug[] = [
  'aluminium-doors',
  'aluminium-windows',
  'partitions',
  'steel-railing',
  'glass-work',
  'photo-framing',
] as const;

export type ParsedRoute =
  | { readonly kind: 'home'; readonly locale: Locale }
  | { readonly kind: 'service'; readonly locale: Locale; readonly slug: ServiceSlug }
  | { readonly kind: 'work'; readonly locale: Locale }
  | { readonly kind: 'contact'; readonly locale: Locale }
  | { readonly kind: 'areas'; readonly locale: Locale }
  | { readonly kind: 'not-found'; readonly locale: Locale };

export function normalizePathname(rawPath: string): string {
  const withoutQuery = rawPath.split(/[?#]/)[0] ?? '/';
  if (withoutQuery === '' || withoutQuery === '/') return '/';
  const collapsed = withoutQuery.replace(/\/+/g, '/');
  return collapsed.endsWith('/') ? collapsed.slice(0, -1) : collapsed;
}

export function parseRoute(rawPath: string): ParsedRoute {
  const pathname = normalizePathname(rawPath);
  const isEnglish = pathname === '/en' || pathname.startsWith('/en/');
  const locale: Locale = isEnglish ? 'en' : 'hi';
  const rest = isEnglish ? (pathname === '/en' ? '/' : pathname.slice(3)) : pathname;

  if (rest === '/' || rest === '') return { kind: 'home', locale };
  if (rest === '/work') return { kind: 'work', locale };
  if (rest === '/contact') return { kind: 'contact', locale };
  if (rest === '/areas') return { kind: 'areas', locale };

  if (rest.startsWith('/services/')) {
    const slug = rest.slice('/services/'.length);
    if ((SERVICE_SLUGS as readonly string[]).includes(slug)) {
      return { kind: 'service', locale, slug: slug as ServiceSlug };
    }
  }

  return { kind: 'not-found', locale };
}

export function homePath(locale: Locale): string {
  return locale === 'en' ? '/en' : '/';
}

export function workPath(locale: Locale): string {
  return locale === 'en' ? '/en/work' : '/work';
}

export function contactPath(locale: Locale): string {
  return locale === 'en' ? '/en/contact' : '/contact';
}

export function areasPath(locale: Locale): string {
  return locale === 'en' ? '/en/areas' : '/areas';
}

/** The size enquiry tool on the contact page. */
export function enquiryPath(locale: Locale): string {
  return `${contactPath(locale)}#enquiry-section`;
}

export function servicePath(locale: Locale, slug: ServiceSlug): string {
  return locale === 'en' ? `/en/services/${slug}` : `/services/${slug}`;
}

/** uPVC has no page of its own; it is a section of the windows page. */
export function workKindPath(locale: Locale, key: ServiceSlug | 'upvc'): string {
  return key === 'upvc' ? `${servicePath(locale, 'aluminium-windows')}#upvc` : servicePath(locale, key);
}

export function switchLocalePath(currentPathname: string, targetLocale: Locale): string {
  const route = parseRoute(currentPathname);
  switch (route.kind) {
    case 'home':
      return homePath(targetLocale);
    case 'work':
      return workPath(targetLocale);
    case 'contact':
      return contactPath(targetLocale);
    case 'areas':
      return areasPath(targetLocale);
    case 'service':
      return servicePath(targetLocale, route.slug);
    case 'not-found':
      return homePath(targetLocale);
  }
}

export function getAllStaticPaths(): readonly string[] {
  const paths: string[] = ['/', '/work', '/contact', '/areas', '/en', '/en/work', '/en/contact', '/en/areas'];
  for (const slug of SERVICE_SLUGS) {
    paths.push(`/services/${slug}`, `/en/services/${slug}`);
  }
  return paths;
}

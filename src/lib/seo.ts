import { BUSINESS, type Locale, type ServiceSlug } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import {
  contactPath,
  homePath,
  parseRoute,
  servicePath,
  switchLocalePath,
  workPath,
} from './routes.ts';

export interface PageMeta {
  readonly locale: Locale;
  readonly htmlLang: 'hi' | 'en';
  readonly title: string;
  readonly description: string;
  readonly canonicalUrl: string;
  readonly hiUrl: string;
  readonly enUrl: string;
  readonly ogImageUrl: string;
  readonly noindex?: boolean;
  readonly jsonLd: readonly Record<string, unknown>[];
}

function joinUrl(base: string, pathname: string): string {
  const trimmed = base.replace(/\/+$/, '');
  if (pathname === '/') return `${trimmed}/`;
  return `${trimmed}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}

export function buildBusinessJsonLd(baseUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': `${joinUrl(baseUrl, '/')}#business`,
    name: BUSINESS.fullName.en,
    alternateName: BUSINESS.fullName.hi,
    url: joinUrl(baseUrl, '/'),
    image: joinUrl(baseUrl, '/og-image.png'),
    telephone: BUSINESS.contacts.map((c) => c.phoneE164),
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.address.street,
      addressLocality: BUSINESS.address.locality,
      addressRegion: BUSINESS.address.region,
      postalCode: BUSINESS.address.postalCode,
      addressCountry: BUSINESS.address.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: BUSINESS.geo.latitude,
      longitude: BUSINESS.geo.longitude,
    },
    openingHours: [BUSINESS.hours.schema],
    sameAs: [BUSINESS.facebookUrl],
    contactPoint: BUSINESS.contacts.map((c) => ({
      '@type': 'ContactPoint',
      name: c.name.en,
      telephone: c.phoneE164,
      contactType: 'customer service',
      availableLanguage: ['Hindi', 'English'],
    })),
  };
}

function buildServiceJsonLd(
  baseUrl: string,
  locale: Locale,
  slug: ServiceSlug,
): readonly Record<string, unknown>[] {
  const copy = getCopy(locale);
  const serviceCopy = copy.services.items[slug];
  const url = joinUrl(baseUrl, servicePath(locale, slug));

  const serviceNode: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: serviceCopy.name,
    description: serviceCopy.summary,
    url,
    provider: {
      '@type': 'HomeAndConstructionBusiness',
      '@id': `${joinUrl(baseUrl, '/')}#business`,
      name: BUSINESS.fullName[locale],
    },
    areaServed: {
      '@type': 'Place',
      name: BUSINESS.address.line.en,
    },
  };

  const breadcrumbNode: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: copy.servicePage.breadcrumbHome,
        item: joinUrl(baseUrl, homePath(locale)),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: serviceCopy.name,
        item: url,
      },
    ],
  };

  return [buildBusinessJsonLd(baseUrl), serviceNode, breadcrumbNode];
}

export function getPageMeta(rawPathname: string, baseUrl: string): PageMeta {
  const route = parseRoute(rawPathname);
  const copy = getCopy(route.locale);
  const hiPath = switchLocalePath(rawPathname, 'hi');
  const enPath = switchLocalePath(rawPathname, 'en');
  const ogImageUrl = joinUrl(baseUrl, '/og-image.png');

  switch (route.kind) {
    case 'home':
      return {
        locale: route.locale,
        htmlLang: route.locale,
        title: copy.seo.homeTitle,
        description: copy.seo.homeDescription,
        canonicalUrl: joinUrl(baseUrl, homePath(route.locale)),
        hiUrl: joinUrl(baseUrl, hiPath),
        enUrl: joinUrl(baseUrl, enPath),
        ogImageUrl,
        jsonLd: [buildBusinessJsonLd(baseUrl)],
      };
    case 'work':
      return {
        locale: route.locale,
        htmlLang: route.locale,
        title: copy.seo.workTitle,
        description: copy.seo.workDescription,
        canonicalUrl: joinUrl(baseUrl, workPath(route.locale)),
        hiUrl: joinUrl(baseUrl, hiPath),
        enUrl: joinUrl(baseUrl, enPath),
        ogImageUrl,
        jsonLd: [buildBusinessJsonLd(baseUrl)],
      };
    case 'contact':
      return {
        locale: route.locale,
        htmlLang: route.locale,
        title: copy.seo.contactTitle,
        description: copy.seo.contactDescription,
        canonicalUrl: joinUrl(baseUrl, contactPath(route.locale)),
        hiUrl: joinUrl(baseUrl, hiPath),
        enUrl: joinUrl(baseUrl, enPath),
        ogImageUrl,
        jsonLd: [buildBusinessJsonLd(baseUrl)],
      };
    case 'service': {
      const s = copy.services.items[route.slug];
      return {
        locale: route.locale,
        htmlLang: route.locale,
        title: s.seoTitle,
        description: s.seoDescription,
        canonicalUrl: joinUrl(baseUrl, servicePath(route.locale, route.slug)),
        hiUrl: joinUrl(baseUrl, hiPath),
        enUrl: joinUrl(baseUrl, enPath),
        ogImageUrl,
        jsonLd: buildServiceJsonLd(baseUrl, route.locale, route.slug),
      };
    }
    case 'not-found':
      return {
        locale: route.locale,
        htmlLang: route.locale,
        title: copy.seo.notFoundTitle,
        description: copy.seo.homeDescription,
        canonicalUrl: joinUrl(baseUrl, '/404.html'),
        hiUrl: joinUrl(baseUrl, '/'),
        enUrl: joinUrl(baseUrl, '/en'),
        ogImageUrl,
        noindex: true,
        jsonLd: [buildBusinessJsonLd(baseUrl)],
      };
  }
}

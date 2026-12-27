import { BUSINESS, type Locale, type ServiceSlug } from '../content/business.ts';
import { DISTRICTS } from '../content/areas.ts';
import { getCopy } from '../content/copy.ts';
import { GALLERY_PHOTOS, getPhotosForService, type GalleryPhotoMeta } from '../content/gallery.ts';
import { PHOTO_MANIFEST } from '../content/photo-manifest.ts';
import { SERVICES } from '../content/services.ts';
import { buildMapsPlaceHref } from './phone.ts';
import {
  homePath,
  parseRoute,
  servicePath,
  switchLocalePath,
} from './routes.ts';

/** The name Google shows above the page title. scripts/prerender.mjs uses it for og:site_name too. */
export const SITE_NAME = 'Khushi Aluminium Koini Bazar NH-27';

export interface PageMeta {
  readonly locale: Locale;
  readonly htmlLang: 'hi' | 'en';
  readonly title: string;
  readonly description: string;
  readonly canonicalUrl: string;
  readonly hiUrl: string;
  readonly enUrl: string;
  readonly ogImageUrl: string;
  /** Real photos shown on the page, for the image part of the sitemap. */
  readonly imageUrls: readonly string[];
  readonly noindex?: boolean;
  readonly jsonLd: readonly Record<string, unknown>[];
}

function joinUrl(base: string, pathname: string): string {
  const trimmed = base.replace(/\/+$/, '');
  if (pathname === '/') return `${trimmed}/`;
  return `${trimmed}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}

const businessId = (baseUrl: string) => `${joinUrl(baseUrl, '/')}#business`;
const websiteId = (baseUrl: string) => `${joinUrl(baseUrl, '/')}#website`;

/** The largest copy of each photo. */
function photoUrls(baseUrl: string, photos: readonly GalleryPhotoMeta[]): string[] {
  return photos.flatMap(({ id }) => {
    const entry = PHOTO_MANIFEST[id];
    return entry?.available ? [joinUrl(baseUrl, `/photos/${id}-${Math.max(...entry.widths)}.webp`)] : [];
  });
}

/** The two districts the shop takes enquiries from. */
const areaServed = (locale: Locale) =>
  DISTRICTS.map((d) => ({ '@type': 'AdministrativeArea', name: `${d.name[locale]}, ${locale === 'hi' ? 'बिहार' : 'Bihar'}` }));

export function buildBusinessJsonLd(baseUrl: string, locale: Locale): Record<string, unknown> {
  const copy = getCopy(locale);
  return {
    '@type': 'HomeAndConstructionBusiness',
    '@id': businessId(baseUrl),
    name: BUSINESS.fullName[locale],
    alternateName: [BUSINESS.shortName.en, BUSINESS.shortName.hi, BUSINESS.fullName[locale === 'hi' ? 'en' : 'hi']],
    description: copy.seo.homeDescription,
    url: joinUrl(baseUrl, '/'),
    logo: joinUrl(baseUrl, '/icon-512.png'),
    image: [joinUrl(baseUrl, '/og-image.png'), ...photoUrls(baseUrl, GALLERY_PHOTOS.filter((p) => p.featured)).slice(0, 6)],
    telephone: BUSINESS.contacts[0]!.phoneE164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.address.street,
      addressLocality: BUSINESS.address.locality,
      addressRegion: BUSINESS.address.region,
      postalCode: BUSINESS.address.postalCode,
      addressCountry: BUSINESS.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: BUSINESS.geo.latitude, longitude: BUSINESS.geo.longitude },
    hasMap: buildMapsPlaceHref(),
    areaServed: areaServed(locale),
    openingHours: BUSINESS.hours.schema,
    sameAs: [BUSINESS.facebookUrl],
    contactPoint: BUSINESS.contacts.map((c) => ({
      '@type': 'ContactPoint',
      name: c.name[locale],
      telephone: c.phoneE164,
      contactType: 'customer service',
      availableLanguage: ['Hindi', 'English'],
    })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: copy.services.heading,
      itemListElement: SERVICES.map((s) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: copy.services.items[s.slug].name,
          url: joinUrl(baseUrl, servicePath(locale, s.slug)),
        },
      })),
    },
  };
}

interface PageContent {
  readonly type: string;
  readonly title: string;
  readonly description: string;
  /** Name in the breadcrumb trail; the home page has none. */
  readonly crumb?: string;
  readonly photos: readonly GalleryPhotoMeta[];
  readonly service?: ServiceSlug;
}

function getPageContent(route: ReturnType<typeof parseRoute>): PageContent {
  const { seo, nav, services, footer } = getCopy(route.locale);
  switch (route.kind) {
    case 'home':
      return { type: 'WebPage', title: seo.homeTitle, description: seo.homeDescription, photos: GALLERY_PHOTOS.filter((p) => p.featured) };
    case 'work':
      return { type: 'CollectionPage', title: seo.workTitle, description: seo.workDescription, crumb: nav.work, photos: GALLERY_PHOTOS };
    case 'contact':
      return { type: 'ContactPage', title: seo.contactTitle, description: seo.contactDescription, crumb: nav.contact, photos: [] };
    case 'areas':
      return { type: 'WebPage', title: seo.areasTitle, description: seo.areasDescription, crumb: footer.areas, photos: [] };
    case 'service': {
      const s = services.items[route.slug];
      return { type: 'WebPage', title: s.seoTitle, description: s.seoDescription, crumb: s.name, photos: getPhotosForService(route.slug), service: route.slug };
    }
    case 'not-found':
      return { type: 'WebPage', title: seo.notFoundTitle, description: seo.homeDescription, photos: [] };
  }
}

export function getPageMeta(rawPathname: string, baseUrl: string): PageMeta {
  const route = parseRoute(rawPathname);
  const { locale } = route;
  const copy = getCopy(locale);
  const page = getPageContent(route);
  const found = route.kind !== 'not-found';
  const hiUrl = joinUrl(baseUrl, found ? switchLocalePath(rawPathname, 'hi') : '/');
  const enUrl = joinUrl(baseUrl, found ? switchLocalePath(rawPathname, 'en') : '/en');
  const canonicalUrl = found ? (locale === 'hi' ? hiUrl : enUrl) : joinUrl(baseUrl, '/404.html');
  const imageUrls = photoUrls(baseUrl, page.photos);

  const graph: Record<string, unknown>[] = [
    buildBusinessJsonLd(baseUrl, locale),
    {
      '@type': 'WebSite',
      '@id': websiteId(baseUrl),
      url: joinUrl(baseUrl, '/'),
      name: SITE_NAME,
      alternateName: [BUSINESS.shortName.en, BUSINESS.shortName.hi, BUSINESS.fullName.en],
      inLanguage: ['hi-IN', 'en-IN'],
      publisher: { '@id': businessId(baseUrl) },
    },
    {
      '@type': page.type,
      '@id': `${canonicalUrl}#page`,
      url: canonicalUrl,
      name: page.title,
      description: page.description,
      inLanguage: `${locale}-IN`,
      isPartOf: { '@id': websiteId(baseUrl) },
      about: { '@id': page.service ? `${canonicalUrl}#service` : businessId(baseUrl) },
      ...(imageUrls[0] ? { primaryImageOfPage: { '@type': 'ImageObject', url: imageUrls[0] } } : {}),
    },
  ];
  if (page.service) {
    const s = copy.services.items[page.service];
    graph.push({
      '@type': 'Service',
      '@id': `${canonicalUrl}#service`,
      name: s.name,
      serviceType: s.name,
      description: s.summary,
      url: canonicalUrl,
      ...(imageUrls.length > 0 ? { image: imageUrls.slice(0, 5) } : {}),
      provider: { '@id': businessId(baseUrl) },
      areaServed: areaServed(locale),
    });
  }
  if (page.crumb) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: copy.servicePage.breadcrumbHome, item: joinUrl(baseUrl, homePath(locale)) },
        { '@type': 'ListItem', position: 2, name: page.crumb, item: canonicalUrl },
      ],
    });
  }

  return {
    locale,
    htmlLang: locale,
    title: page.title,
    description: page.description,
    canonicalUrl,
    hiUrl,
    enUrl,
    ogImageUrl: joinUrl(baseUrl, '/og-image.png'),
    imageUrls,
    ...(found ? {} : { noindex: true }),
    jsonLd: found ? [{ '@context': 'https://schema.org', '@graph': graph }] : [],
  };
}

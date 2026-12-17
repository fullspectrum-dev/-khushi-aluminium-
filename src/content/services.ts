import type { ServiceSlug } from './business.ts';
import type { ServiceDefinition } from './types.ts';

export const SERVICES: readonly ServiceDefinition[] = [
  {
    slug: 'aluminium-windows',
    index: '01',
    measurementMode: 'width-height',
    supportsShutters: true,
    supportsLiveDrawing: true,
    hasRealPhotos: true,
    leadPhotoId: 'window-field-wide',
  },
  {
    slug: 'aluminium-doors',
    index: '02',
    measurementMode: 'width-height',
    supportsShutters: false,
    supportsLiveDrawing: true,
    hasRealPhotos: true,
    leadPhotoId: 'door-new',
  },
  {
    slug: 'partitions',
    index: '03',
    measurementMode: 'width-height',
    supportsShutters: false,
    supportsLiveDrawing: false,
    hasRealPhotos: false,
    leadPhotoId: null,
  },
  {
    slug: 'steel-railing',
    index: '04',
    measurementMode: 'running-length',
    supportsShutters: false,
    supportsLiveDrawing: false,
    hasRealPhotos: true,
    leadPhotoId: 'railing-welding',
  },
  {
    slug: 'glass-work',
    index: '05',
    measurementMode: 'flexible',
    supportsShutters: false,
    supportsLiveDrawing: false,
    hasRealPhotos: true,
    leadPhotoId: 'glass-sliding-door',
  },
  {
    slug: 'photo-framing',
    index: '06',
    measurementMode: 'inches-only',
    supportsShutters: false,
    supportsLiveDrawing: false,
    hasRealPhotos: false,
    leadPhotoId: null,
  },
] as const;

export function getServiceDefinition(slug: ServiceSlug): ServiceDefinition {
  return SERVICES.find((s) => s.slug === slug) ?? SERVICES[0]!;
}

export function getNextServiceDefinition(slug: ServiceSlug): ServiceDefinition {
  const idx = SERVICES.findIndex((s) => s.slug === slug);
  if (idx === -1) return SERVICES[0]!;
  return SERVICES[(idx + 1) % SERVICES.length]!;
}

import { BUSINESS, getContact, type ContactId } from '../content/business.ts';

export function buildTelHref(contactId: ContactId): string {
  return `tel:${getContact(contactId).phoneE164}`;
}

/** Route to the shop. Without a start point, Google Maps uses where the person is. */
export function buildMapsDirectionsHref(origin?: string): string {
  const { latitude, longitude } = BUSINESS.geo;
  const params = new URLSearchParams({
    api: '1',
    ...(origin ? { origin } : {}),
    destination: `${latitude},${longitude}`,
    destination_place_id: BUSINESS.googlePlaceId,
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function buildMapsPlaceHref(): string {
  const params = new URLSearchParams({ api: '1', query: BUSINESS.fullName.en, query_place_id: BUSINESS.googlePlaceId });
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

export function buildMapsEmbedSrc(): string {
  const { latitude, longitude } = BUSINESS.geo;
  return `https://maps.google.com/maps?q=${latitude},${longitude}&z=16&output=embed`;
}

export function getApprovedPhoneNumbers(): readonly string[] {
  return BUSINESS.contacts.map((c) => c.phoneE164);
}

import type { Locale } from './business.ts';

export interface Review {
  readonly name: string;
  readonly place: string;
  readonly text: Record<Locale, string>;
}

/**
 * Real customer reviews only, added with the customer's permission.
 * The home page shows "What to measure first" until there are at least three.
 */
export const REVIEWS: readonly Review[] = [];

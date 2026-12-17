import type { Locale } from './business.ts';
import { COPY_EN } from './copy.en.ts';
import { COPY_HI } from './copy.hi.ts';
import type { SiteCopy } from './types.ts';

export function getCopy(locale: Locale): SiteCopy {
  return locale === 'en' ? COPY_EN : COPY_HI;
}

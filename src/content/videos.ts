import type { Locale, ServiceSlug } from './business.ts';

export interface WorkVideo {
  /** public/videos/<id>.mp4 and <id>.jpg */
  readonly id: string;
  readonly serviceSlug: ServiceSlug | null;
  readonly width: number;
  readonly height: number;
  readonly caption: Record<Locale, string>;
}

export const WORK_VIDEOS: readonly WorkVideo[] = [
  { id: 'cutting', serviceSlug: 'aluminium-windows', width: 352, height: 360, caption: { hi: 'सेक्शन की कटिंग', en: 'Cutting the sections' } },
  { id: 'fitting', serviceSlug: 'aluminium-windows', width: 352, height: 624, caption: { hi: 'खिड़की की फिटिंग', en: 'Fitting a window' } },
  { id: 'railing', serviceSlug: 'steel-railing', width: 352, height: 624, caption: { hi: 'स्टील रेलिंग की वेल्डिंग', en: 'Welding a steel railing' } },
  { id: 'finished', serviceSlug: null, width: 352, height: 624, caption: { hi: 'तैयार काम: खिड़की और अलमारी', en: 'Finished work: windows and cupboards' } },
];

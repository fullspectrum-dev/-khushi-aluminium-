import type { Locale, ServiceSlug } from './business.ts';

export type PhotoCategory = 'windows' | 'doors' | 'workshop' | 'shopfront';

export interface GalleryPhotoMeta {
  readonly id: string;
  readonly filename: string;
  readonly category: PhotoCategory;
  readonly serviceSlug: ServiceSlug | null;
  readonly aspectRatio: '4/3' | '3/2' | '3/4' | '16/10' | '4/5';
  readonly featured: boolean;
  readonly maskShopfrontWarning?: boolean;
  readonly alt: Record<Locale, string>;
  readonly caption: Record<Locale, string>;
  readonly placeholderNote: Record<Locale, string>;
}

function photo(
  id: string,
  category: PhotoCategory,
  serviceSlug: ServiceSlug | null,
  aspectRatio: GalleryPhotoMeta['aspectRatio'],
  featured: boolean,
  caption: Record<Locale, string>,
  alt: Record<Locale, string>,
): GalleryPhotoMeta {
  return { id, filename: `${id}.jpg`, category, serviceSlug, aspectRatio, featured, caption, alt, placeholderNote: caption };
}

/** Real shop and site photos only. Originals live in raw-photos/. */
export const GALLERY_PHOTOS: readonly GalleryPhotoMeta[] = [
  photo('window-field-wide', 'windows', 'aluminium-windows', '16/10', true,
    { hi: 'खेत की तरफ खुलती काली स्लाइडिंग खिड़की', en: 'Black sliding window facing the fields' },
    { hi: 'ग्रिल लगी काली तीन पल्ले की खिड़की, बाहर हरा खेत', en: 'Black three-panel sliding window with a white grille, green fields outside' }),
  photo('window-kitchen', 'windows', 'aluminium-windows', '4/3', true,
    { hi: 'किचन काउंटर के ऊपर खिड़की', en: 'Window above a kitchen counter' },
    { hi: 'किचन काउंटर के ऊपर लगी काली स्लाइडिंग खिड़की', en: 'Black sliding window fitted above a kitchen counter' }),
  photo('window-three-panel', 'windows', 'aluminium-windows', '3/4', true,
    { hi: 'तीन पल्ले की काली खिड़की', en: 'Black three-panel window' },
    { hi: 'कमरे में लगी ग्रिल वाली काली तीन पल्ले की खिड़की', en: 'Black three-panel window with grille fitted in a room' }),
  photo('window-brown-grille', 'windows', 'aluminium-windows', '3/4', true,
    { hi: 'भूरे फ्रेम की खिड़की, ग्रिल के साथ', en: 'Brown-frame window with grille' },
    { hi: 'भूरे फ्रेम की तीन पल्ले वाली खिड़की और डिज़ाइनदार ग्रिल', en: 'Brown three-panel window with a curved-pattern grille' }),
  photo('window-arch-grille', 'windows', 'aluminium-windows', '3/4', true,
    { hi: 'मेहराबदार खिड़की, फूलदार ग्रिल', en: 'Arched window with floral grille' },
    { hi: 'बाहर से दिखती मेहराबदार खिड़की, रंगीन फूलदार ग्रिल के साथ', en: 'Arched window seen from outside with a painted floral grille' }),
  photo('window-arch-black', 'windows', 'aluminium-windows', '4/3', false,
    { hi: 'काली मेहराबदार खिड़की', en: 'Black arched window' },
    { hi: 'काली स्लाइडिंग खिड़की, ऊपर मेहराब और फूलदार ग्रिल', en: 'Black sliding window under an arch with a floral grille' }),
  photo('door-new', 'doors', 'aluminium-doors', '3/4', true,
    { hi: 'नए तैयार एल्युमिनियम दरवाजे', en: 'New aluminium doors' },
    { hi: 'प्रोटेक्टिव फिल्म लगे दो नए एल्युमिनियम दरवाजे', en: 'Two new aluminium doors with protective film still on' }),
  photo('door-brown', 'doors', 'aluminium-doors', '3/4', true,
    { hi: 'भूरा दरवाजा, फिटिंग के बाद', en: 'Brown door, fitted' },
    { hi: 'दीवार में फिट किया हुआ भूरे रंग का एल्युमिनियम दरवाजा', en: 'Brown aluminium door fitted into a wall' }),
  photo('door-floral', 'doors', 'aluminium-doors', '3/4', false,
    { hi: 'फूलदार पैनल वाला दो पल्ले का दरवाजा', en: 'Double door with floral panels' },
    { hi: 'दुकान के सामने रखा फूलदार पैनल वाला दो पल्ले का दरवाजा', en: 'Double-shutter door with floral panels standing outside the shop' }),
  photo('cupboard-wood', 'doors', null, '4/3', true,
    { hi: 'लकड़ी जैसी फिनिश की अलमारी', en: 'Wood-finish cupboards' },
    { hi: 'कमरे में लगे लकड़ी जैसी फिनिश के स्लाइडिंग पल्ले', en: 'Wood-finish sliding cupboard shutters fitted in a room' }),
  photo('sliding-shutters', 'workshop', null, '4/3', false,
    { hi: 'तैयार स्लाइडिंग पल्ले', en: 'Finished sliding shutters' },
    { hi: 'दुकान के सामने रखे लंबे लकड़ी जैसी फिनिश के स्लाइडिंग पल्ले', en: 'Long wood-finish sliding shutters standing in front of the shop' }),
  photo('glass-sliding-door', 'doors', 'glass-work', '3/4', true,
    { hi: 'स्लाइडिंग ग्लास दरवाजा', en: 'Sliding glass door' },
    { hi: 'बालकनी पर लगा बड़ा स्लाइडिंग ग्लास दरवाजा', en: 'Large sliding glass door fitted on a balcony' }),
  photo('railing-welding', 'workshop', 'steel-railing', '3/4', true,
    { hi: 'स्टील रेलिंग की वेल्डिंग', en: 'Steel railing being welded' },
    { hi: 'सीढ़ी के पास स्टील रेलिंग की वेल्डिंग करता कारीगर', en: 'A worker welding a steel railing beside a stairwell' }),
  photo('mesh-frames', 'workshop', null, '3/4', false,
    { hi: 'जाली वाले फ्रेम', en: 'Mesh frames' },
    { hi: 'वर्कबेंच पर रखे जाली लगे एल्युमिनियम फ्रेम', en: 'Aluminium frames with mesh on the workbench' }),
  photo('sections-brown', 'workshop', null, '3/4', false,
    { hi: 'भूरे एल्युमिनियम सेक्शन', en: 'Brown aluminium sections' },
    { hi: 'वर्कबेंच पर रखे कटे हुए भूरे सेक्शन', en: 'Cut brown sections on the workbench' }),
  photo('sections-bench', 'workshop', null, '4/3', false,
    { hi: 'वर्कबेंच पर सेक्शन', en: 'Sections on the workbench' },
    { hi: 'दुकान के बाहर वर्कबेंच पर रखे एल्युमिनियम सेक्शन और फ्रेम', en: 'Aluminium sections and frames on the bench outside the shop' }),
  photo('window-workshop', 'workshop', null, '3/4', false,
    { hi: 'बेंच पर तैयार स्लाइडिंग पल्ले', en: 'Finished sliding shutters on the bench' },
    { hi: 'औज़ारों के पास रखा तैयार स्लाइडिंग फ्रेम', en: 'A finished sliding unit on the bench beside the drills' }),
  photo('cutting-saw', 'workshop', null, '4/3', false,
    { hi: 'कटिंग मशीन पर काम', en: 'Cutting a section' },
    { hi: 'कटिंग मशीन पर एल्युमिनियम सेक्शन काटता कारीगर', en: 'A worker cutting an aluminium section on the chop saw' }),
  photo('delivery', 'workshop', null, '3/4', false,
    { hi: 'साइट के लिए रवाना', en: 'Off to the site' },
    { hi: 'ई-रिक्शा पर लदे एल्युमिनियम फ्रेम', en: 'Aluminium frames loaded on an e-rickshaw' }),
  photo('shopfront', 'shopfront', null, '16/10', false,
    { hi: 'कोईनी बाजार स्थित दुकान', en: 'Shopfront in Koini Bazar' },
    { hi: 'कोईनी बाजार में साइनबोर्ड के साथ खुशी एल्युमिनियम की दुकान', en: 'Khushi Aluminium shopfront with its signboard in Koini Bazar' }),
];

export const WORKSHOP_PHOTO_IDS = [
  'shopfront',
  'sections-brown',
  'sections-bench',
  'window-workshop',
] as const;

export function getPhotoMeta(id: string): GalleryPhotoMeta | undefined {
  return GALLERY_PHOTOS.find((p) => p.id === id);
}

export function getPhotosForService(slug: ServiceSlug): readonly GalleryPhotoMeta[] {
  return GALLERY_PHOTOS.filter((p) => p.serviceSlug === slug);
}

import type { Locale } from './business.ts';

export interface Place {
  readonly name: Record<Locale, string>;
  /** Start point given to Google Maps. */
  readonly mapsQuery: string;
}

export interface District {
  readonly id: 'gopalganj' | 'siwan';
  readonly name: Record<Locale, string>;
  readonly places: readonly Place[];
}

function district(id: District['id'], hi: string, en: string, places: readonly (readonly [hi: string, en: string, inside?: string])[]): District {
  return {
    id,
    name: { hi, en },
    places: places.map(([placeHi, placeEn, inside]) => ({
      name: { hi: placeHi, en: placeEn },
      mapsQuery: `${[placeEn.replace(/ \(.*\)$/, ''), inside, en].filter(Boolean).join(', ')}, Bihar`,
    })),
  };
}

/**
 * The blocks of the two districts, plus Mirzapur, which customers ask about. Each one opens the route to the shop.
 * Keep this one useful page. A separate page for each place would count as doorway spam for Google.
 */
export const DISTRICTS: readonly District[] = [
  district('gopalganj', 'गोपालगंज', 'Gopalganj', [
    ['मांझा', 'Manjha'],
    ['बरौली', 'Barauli'],
    ['मिर्ज़ापुर (बरौली)', 'Mirzapur (Barauli)', 'Barauli'],
    ['गोपालगंज शहर', 'Gopalganj town'],
    ['थावे', 'Thawe'],
    ['सिधवलिया', 'Sidhwalia'],
    ['बैकुंठपुर', 'Baikunthpur'],
    ['कुचायकोट', 'Kuchaikote'],
    ['हथुआ', 'Hathua'],
    ['उचकागाँव', 'Uchkagaon'],
    ['फुलवरिया', 'Phulwaria'],
    ['भोरे', 'Bhorey'],
    ['कटेया', 'Kateya'],
    ['विजयीपुर', 'Vijaipur'],
    ['पंचदेवरी', 'Panchdeori'],
  ]),
  district('siwan', 'सिवान', 'Siwan', [
    ['सिवान शहर', 'Siwan town'],
    ['बड़हरिया', 'Barharia'],
    ['गोरेयाकोठी', 'Goriakothi'],
    ['बसंतपुर', 'Basantpur'],
    ['लकड़ी नबीगंज', 'Lakri Nabiganj'],
    ['भगवानपुर हाट', 'Bhagwanpur Hat'],
    ['महाराजगंज', 'Maharajganj'],
    ['दरौंदा', 'Daraundha'],
    ['पचरुखी', 'Pachrukhi'],
    ['हुसैनगंज', 'Hussainganj'],
    ['हसनपुरा', 'Hasanpura'],
    ['सिसवन', 'Siswan'],
    ['रघुनाथपुर', 'Raghunathpur'],
    ['आंदर', 'Andar'],
    ['दरौली', 'Darauli'],
    ['गुठनी', 'Guthani'],
    ['मैरवा', 'Mairwa'],
    ['नौतन', 'Nautan'],
    ['जीरादेई', 'Ziradei'],
  ]),
];

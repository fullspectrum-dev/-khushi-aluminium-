export type Locale = 'hi' | 'en';

export type ContactId = 'suraj' | 'sunny';

export type ServiceSlug =
  | 'aluminium-doors'
  | 'aluminium-windows'
  | 'partitions'
  | 'steel-railing'
  | 'glass-work'
  | 'photo-framing';

export interface ContactPerson {
  readonly id: ContactId;
  readonly name: Record<Locale, string>;
  readonly role: Record<Locale, string>;
  readonly phoneDisplay: string;
  readonly phoneE164: string;
  readonly whatsappDigits: string;
}

export interface BusinessInfo {
  readonly fullName: Record<Locale, string>;
  readonly shortName: Record<Locale, string>;
  readonly contacts: readonly ContactPerson[];
  readonly address: {
    readonly line: Record<Locale, string>;
    readonly street: string;
    readonly locality: string;
    readonly region: string;
    readonly postalCode: string;
    readonly country: string;
  };
  /** Short place name for headings and page titles. */
  readonly area: Record<Locale, string>;
  readonly geo: {
    readonly latitude: number;
    readonly longitude: number;
  };
  readonly googlePlaceId: string;
  readonly hours: {
    readonly display: Record<Locale, string>;
    readonly schema: string;
  };
  readonly facebookUrl: string;
  readonly signboardStatement: string;
}

/**
 * Single source of truth for all verified Khushi Aluminium business facts.
 * No phone number, address, or opening-hours string may appear anywhere else in app code.
 */
export const BUSINESS: BusinessInfo = {
  fullName: {
    hi: 'खुशी एल्युमिनियम फेब्रीकेशन एण्ड ग्लास हाउस',
    en: 'Khushi Aluminium Fabrication & Glass House',
  },
  shortName: {
    hi: 'खुशी एल्युमिनियम',
    en: 'Khushi Aluminium',
  },
  // The first person gets every single Call and WhatsApp button.
  contacts: [
    {
      id: 'sunny',
      name: {
        hi: 'सनी भाई',
        en: 'Sunny Bhai',
      },
      role: {
        hi: 'संपर्क',
        en: 'Contact',
      },
      phoneDisplay: '+91 93280 75327',
      phoneE164: '+919328075327',
      whatsappDigits: '919328075327',
    },
    {
      id: 'suraj',
      name: {
        hi: 'सुरज भाई',
        en: 'Suraj Bhai',
      },
      role: {
        hi: 'संचालक',
        en: 'Proprietor',
      },
      phoneDisplay: '+91 96253 69398',
      phoneE164: '+919625369398',
      whatsappDigits: '919625369398',
    },
  ],
  address: {
    line: {
      hi: 'एन.एच. 28 से दक्षिण, कोईनी बाजार, गोपालगंज, बिहार 841427',
      en: 'South of NH 28 (now NH 27), Koini Bazar, Gopalganj, Bihar 841427',
    },
    street: 'South of NH 28 (now NH 27), Koini Bazar',
    locality: 'Gopalganj',
    region: 'Bihar',
    postalCode: '841427',
    country: 'IN',
  },
  area: {
    hi: 'कोईनी बाजार, गोपालगंज',
    en: 'Koini Bazar, Gopalganj',
  },
  geo: {
    latitude: 26.4237536,
    longitude: 84.5197295,
  },
  googlePlaceId: 'ChIJUyiIyVYbkzkRCo22UFDtT64',
  hours: {
    display: {
      hi: 'रोज़ाना, सुबह 9:00 से रात 9:00 बजे तक',
      en: 'Every day, 9:00 AM to 9:00 PM',
    },
    schema: 'Mo-Su 09:00-21:00',
  },
  facebookUrl: 'https://www.facebook.com/profile.php?id=61572321394134',
  signboardStatement:
    'हमारे यहाँ एल्युमिनियम की दरवाजा, खिड़की, पार्टीशन, स्टील रेलिंग, फोटो फ्रेमिंग एवं ग्लास का काम कुशल कारीगरों द्वारा कराया जाता है।',
} as const;

export function getContact(id: ContactId): ContactPerson {
  const found = BUSINESS.contacts.find((c) => c.id === id);
  return found ?? BUSINESS.contacts[0]!;
}

export function getPrimaryContact(): ContactPerson {
  return BUSINESS.contacts[0]!;
}

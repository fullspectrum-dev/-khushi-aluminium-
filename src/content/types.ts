import type { ServiceSlug } from './business.ts';

export type MeasurementMode = 'width-height' | 'running-length' | 'inches-only' | 'flexible';

export interface ProcessStageCopy {
  readonly id: 'measure' | 'cut' | 'assemble' | 'fit';
  readonly index: string;
  readonly title: string;
  readonly summary: string;
  readonly detail: string;
}

export interface ServiceDefinition {
  readonly slug: ServiceSlug;
  readonly index: string;
  readonly measurementMode: MeasurementMode;
  readonly supportsShutters: boolean;
  readonly supportsLiveDrawing: boolean;
  readonly hasRealPhotos: boolean;
  readonly leadPhotoId: string | null;
}

export interface ServiceCopy {
  readonly name: string;
  readonly shortName: string;
  readonly whatsappNoun: string;
  readonly indexHint: string;
  readonly summary: string;
  readonly description: readonly string[];
  readonly measureHeading: string;
  readonly measurePoints: readonly string[];
  readonly drawingLabel: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
}

export interface FaqCopy {
  readonly q: string;
  readonly a: string;
}

/** Work kinds that have a line icon. */
export type WorkIconName =
  | 'window'
  | 'arch'
  | 'openable'
  | 'mesh'
  | 'door'
  | 'meshDoor'
  | 'cupboard'
  | 'showcase'
  | 'railing'
  | 'partition'
  | 'glass'
  | 'frame'
  | 'upvc';

export type CarouselKey = ServiceSlug | 'upvc';

export interface CarouselCardCopy {
  /** Shown in italic. */
  readonly first: string;
  readonly rest: string;
  readonly sentence: string;
  readonly bullets: readonly string[];
}

export interface ServicePageCopy {
  /** Typed after the service name in the hero. */
  readonly typed: readonly string[];
  readonly bullets: readonly string[];
  /** Short titles for the first three measurePoints. */
  readonly measureTitles: readonly [string, string, string];
}

export interface SiteCopy {
  readonly langLabel: string;
  readonly skipToContent: string;
  readonly nav: {
    readonly work: string;
    readonly services: string;
    readonly contact: string;
    readonly call: string;
    readonly menuOpen: string;
    readonly menuClose: string;
    readonly homeAria: string;
    readonly switchLangLabel: string;
    readonly switchLangAria: string;
    readonly primaryNavAria: string;
    readonly shop: string;
    readonly groupWindows: string;
    readonly groupGlass: string;
    readonly groupSteel: string;
    readonly upvc: string;
    readonly upvcHint: string;
    readonly unsureTitle: string;
    readonly unsureText: string;
    readonly howMade: string;
    readonly howMadeHint: string;
    readonly ourWorkshop: string;
    readonly ourWorkshopHint: string;
    readonly visitShop: string;
    readonly facebook: string;
    readonly facebookHint: string;
  };
  readonly hero: {
    readonly headline: string;
    readonly lead: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
    readonly windowAria: string;
    readonly windowHint: string;
    readonly windowOpenState: string;
    readonly windowClosedState: string;
    readonly illustrationNote: string;
    readonly phrases: readonly string[];
  };
  readonly motion: {
    readonly pause: string;
    readonly play: string;
    readonly previous: string;
    readonly next: string;
  };
  readonly strip: {
    readonly line: string;
    readonly items: readonly { readonly icon: WorkIconName; readonly label: string }[];
  };
  readonly reelPlace: string;
  readonly carousel: {
    readonly heading: readonly [string, string];
    readonly illustrationTag: string;
    readonly drawingTag: string;
    readonly cards: Record<CarouselKey, CarouselCardCopy>;
  };
  readonly bento: {
    readonly heading: string;
    readonly stepsNumber: string;
    readonly stepsUnit: string;
    readonly stepsTextBefore: string;
    readonly stepsTextBold: string;
    readonly stepsTextAfter: string;
    readonly stepsLink: string;
    readonly showVideo: string;
    readonly shutterNumber: string;
    readonly shutterText: string;
    readonly kindsText: string;
    readonly seeWork: string;
    readonly photosText: string;
    readonly directions: string;
    readonly hoursNumber: string;
    readonly hoursText: string;
  };
  readonly dock: {
    readonly aria: string;
    readonly items: readonly { readonly icon: WorkIconName; readonly label: string; readonly target: CarouselKey }[];
  };
  readonly wall: {
    readonly aria: string;
    readonly viewPhoto: string;
  };
  readonly measureCards: {
    readonly heading: string;
    readonly reviewsHeading: string;
  };
  readonly faq: {
    readonly heading: string;
    readonly lead: string;
    readonly measureQuestion: string;
    readonly work: FaqCopy;
    readonly measure: FaqCopy;
    readonly unknown: FaqCopy;
    readonly cost: FaqCopy;
    readonly whereQuestion: string;
    readonly photos: FaqCopy;
  };
  readonly cta: {
    readonly heading: string;
    readonly text: string;
  };
  readonly process: {
    readonly heading: string;
    readonly lead: string;
    readonly stages: readonly ProcessStageCopy[];
    readonly stageLabel: string;
  };
  readonly services: {
    readonly heading: string;
    readonly lead: string;
    readonly viewDetails: string;
    readonly drawingCaption: string;
    readonly items: Record<ServiceSlug, ServiceCopy>;
  };
  readonly gallery: {
    readonly heading: string;
    readonly lead: string;
    readonly viewAll: string;
    readonly prevLabel: string;
    readonly nextLabel: string;
    readonly openPhotoAria: string;
    readonly videosHeading: string;
    readonly closeLightbox: string;
    readonly filterAll: string;
    readonly filterWindows: string;
    readonly filterDoors: string;
    readonly filterWorkshop: string;
    readonly filterShopfront: string;
    readonly placeholderTitle: string;
    readonly placeholderSub: string;
    readonly shopfrontMaskNote: string;
    readonly realPhotosNote: string;
  };
  readonly upvc: {
    readonly heading: string;
    readonly lead: string;
    readonly note: string;
    readonly cta: string;
  };
  readonly workshop: {
    readonly heading: string;
    readonly lead: string;
    readonly statementNote: string;
  };
  readonly enquiry: {
    readonly heading: string;
    readonly lead: string;
    readonly stepWork: string;
    readonly stepSize: string;
    readonly stepDetails: string;
    readonly stepContact: string;
    readonly unitLabel: string;
    readonly unitFeetInches: string;
    readonly unitInches: string;
    readonly widthLabel: string;
    readonly heightLabel: string;
    readonly lengthLabel: string;
    readonly feetShort: string;
    readonly inchesShort: string;
    readonly quantityLabel: string;
    readonly shuttersLabel: string;
    readonly shuttersTwo: string;
    readonly shuttersThree: string;
    readonly unknownSizeToggle: string;
    readonly unknownSizeHint: string;
    readonly areaPrefix: string;
    readonly areaUnit: string;
    readonly areaApproxNote: string;
    readonly runningLengthPrefix: string;
    readonly runningLengthUnit: string;
    readonly liveDrawingCaption: string;
    readonly liveDrawingNote: string;
    readonly nameLabel: string;
    readonly namePlaceholder: string;
    readonly placeLabel: string;
    readonly placePlaceholder: string;
    readonly noteLabel: string;
    readonly notePlaceholder: string;
    readonly choosePerson: string;
    readonly submitWhatsapp: string;
    readonly copyMessage: string;
    readonly copiedMessage: string;
    readonly copyFailed: string;
    readonly callInstead: string;
    readonly openedNotice: string;
    readonly privacyNote: string;
    readonly previewHeading: string;
    readonly errors: {
      readonly widthRequired: string;
      readonly heightRequired: string;
      readonly lengthRequired: string;
      readonly inchesRange: string;
      readonly dimensionPositive: string;
      readonly dimensionTooLarge: string;
      readonly quantityInvalid: string;
      readonly fixSummary: string;
    };
  };
  readonly visit: {
    readonly heading: string;
    readonly addressLabel: string;
    readonly hoursLabel: string;
    readonly hoursNote: string;
    readonly contactsLabel: string;
    readonly callButton: string;
    readonly whatsappButton: string;
    readonly directionsButton: string;
    readonly loadMapButton: string;
    readonly mapCaption: string;
    readonly mapIframeTitle: string;
    readonly facebookLabel: string;
    readonly locatorNorth: string;
    readonly locatorHighway: string;
    readonly locatorSouthTurn: string;
    readonly locatorBazar: string;
  };
  readonly footer: {
    readonly servicesHeading: string;
    readonly linksHeading: string;
    readonly visitHeading: string;
    readonly facebookLink: string;
    readonly homeLink: string;
    readonly rights: string;
    readonly windowsHeading: string;
    readonly glassHeading: string;
    readonly shopHeading: string;
    readonly contactHeading: string;
    readonly fiberWork: string;
  };
  readonly servicePage: {
    readonly breadcrumbHome: string;
    readonly photosHeading: string;
    readonly noPhotosNote: string;
    readonly enquiryHeading: string;
    readonly sendSize: string;
    readonly beforeHeading: string;
    readonly statementHeading: string;
    readonly orbitHeading: string;
    readonly listHeading: string;
    readonly currentPage: string;
    readonly viewAllWork: string;
    readonly closingHeading: string;
    readonly items: Record<ServiceSlug, ServicePageCopy>;
  };
  readonly workPage: {
    readonly heading: string;
    readonly lead: string;
    readonly emptyCategory: string;
    readonly heroHeading: string;
    readonly showAll: string;
    readonly categories: Record<'windows' | 'doors' | 'workshop' | 'shopfront', string>;
    readonly askAboutThis: string;
  };
  readonly contactPage: {
    readonly heading: string;
    readonly lead: string;
  };
  readonly notFound: {
    readonly code: string;
    readonly heading: string;
    readonly body: string;
    readonly goHome: string;
    readonly messageWhatsapp: string;
  };
  readonly seo: {
    readonly homeTitle: string;
    readonly homeDescription: string;
    readonly workTitle: string;
    readonly workDescription: string;
    readonly contactTitle: string;
    readonly contactDescription: string;
    readonly notFoundTitle: string;
  };
}

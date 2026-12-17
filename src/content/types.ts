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
  };
  readonly mobileBar: {
    readonly call: string;
    readonly whatsapp: string;
  };
  readonly servicePage: {
    readonly breadcrumbHome: string;
    readonly breadcrumbServices: string;
    readonly photosHeading: string;
    readonly noPhotosNote: string;
    readonly nextServiceLabel: string;
    readonly allServicesLink: string;
    readonly enquiryHeading: string;
  };
  readonly workPage: {
    readonly heading: string;
    readonly lead: string;
    readonly emptyCategory: string;
    readonly askOnWhatsapp: string;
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
    readonly windowAria: string;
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

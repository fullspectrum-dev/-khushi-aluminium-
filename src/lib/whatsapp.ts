import { z } from 'zod';
import { getContact, getPrimaryContact, type ContactId, type Locale, type ServiceSlug } from '../content/business.ts';
import { getCopy } from '../content/copy.ts';
import { getServiceDefinition } from '../content/services.ts';
import { formatCleanNumber, parseNumericInput, toTotalInches } from './measure.ts';

// Zod's faster mode builds functions from text, which the site's security policy blocks.
z.config({ jitless: true });

export type MeasurementUnit = 'ft-in' | 'in';

export interface EnquiryFormValues {
  service: ServiceSlug;
  unit: MeasurementUnit;
  widthFeet: string;
  widthInches: string;
  heightFeet: string;
  heightInches: string;
  lengthFeet: string;
  lengthInches: string;
  quantity: string;
  shutters: 2 | 3;
  unknownSize: boolean;
  name: string;
  place: string;
  note: string;
  contactId: ContactId;
}

export interface EnquiryErrors {
  width?: string;
  height?: string;
  length?: string;
  quantity?: string;
}

export interface ParsedEnquiryMetrics {
  widthTotalInches: number | null;
  heightTotalInches: number | null;
  lengthTotalInches: number | null;
  quantity: number;
  widthFeetNum: number;
  widthInchesNum: number;
  heightFeetNum: number;
  heightInchesNum: number;
  lengthFeetNum: number;
  lengthInchesNum: number;
}

const baseEnquirySchema = z.object({
  service: z.enum([
    'aluminium-doors',
    'aluminium-windows',
    'partitions',
    'steel-railing',
    'glass-work',
    'photo-framing',
  ]),
  unit: z.enum(['ft-in', 'in']),
  shutters: z.union([z.literal(2), z.literal(3)]),
  unknownSize: z.boolean(),
  contactId: z.enum(['suraj', 'sunny']),
  name: z.string().max(100),
  place: z.string().max(120),
  note: z.string().max(500),
});

export function defaultEnquiryValues(service: ServiceSlug = 'aluminium-windows'): EnquiryFormValues {
  const def = getServiceDefinition(service);
  return {
    service,
    unit: def.measurementMode === 'inches-only' ? 'in' : 'ft-in',
    widthFeet: '',
    widthInches: '',
    heightFeet: '',
    heightInches: '',
    lengthFeet: '',
    lengthInches: '',
    quantity: '1',
    shutters: 2,
    unknownSize: false,
    name: '',
    place: '',
    note: '',
    contactId: getPrimaryContact().id,
  };
}

function parseDimensionPair(
  feetRaw: string,
  inchesRaw: string,
  unit: MeasurementUnit,
  requiredMsg: string,
  errors: ReturnType<typeof getCopy>['enquiry']['errors'],
): { totalInches: number | null; feetNum: number; inchesNum: number; error?: string } {
  const effectiveUnit = unit;
  const fParsed = parseNumericInput(feetRaw);
  const iParsed = parseNumericInput(inchesRaw);

  if (effectiveUnit === 'in') {
    const rawTrimmed = inchesRaw.trim();
    if (rawTrimmed === '') {
      return { totalInches: null, feetNum: 0, inchesNum: 0, error: requiredMsg };
    }
    if (iParsed === null || iParsed <= 0) {
      return { totalInches: null, feetNum: 0, inchesNum: 0, error: errors.dimensionPositive };
    }
    if (iParsed > 2400) {
      return { totalInches: null, feetNum: 0, inchesNum: 0, error: errors.dimensionTooLarge };
    }
    return { totalInches: iParsed, feetNum: 0, inchesNum: iParsed };
  }

  const bothBlank = feetRaw.trim() === '' && inchesRaw.trim() === '';
  if (bothBlank) {
    return { totalInches: null, feetNum: 0, inchesNum: 0, error: requiredMsg };
  }
  const feetInvalid = feetRaw.trim() !== '' && fParsed === null;
  const inchesInvalid = inchesRaw.trim() !== '' && iParsed === null;
  if (feetInvalid || inchesInvalid) {
    return { totalInches: null, feetNum: 0, inchesNum: 0, error: errors.dimensionPositive };
  }

  const feetVal = fParsed ?? 0;
  const inchesVal = iParsed ?? 0;

  if (inchesVal < 0 || inchesVal >= 12) {
    return { totalInches: null, feetNum: feetVal, inchesNum: inchesVal, error: errors.inchesRange };
  }
  const total = toTotalInches(feetVal, inchesVal);
  if (total <= 0) {
    return { totalInches: null, feetNum: feetVal, inchesNum: inchesVal, error: errors.dimensionPositive };
  }
  if (total > 2400) {
    return { totalInches: null, feetNum: feetVal, inchesNum: inchesVal, error: errors.dimensionTooLarge };
  }
  return { totalInches: total, feetNum: feetVal, inchesNum: inchesVal };
}

export function validateEnquiry(
  values: EnquiryFormValues,
  locale: Locale,
): { valid: boolean; errors: EnquiryErrors; metrics: ParsedEnquiryMetrics } {
  baseEnquirySchema.parse({
    service: values.service,
    unit: values.unit,
    shutters: values.shutters,
    unknownSize: values.unknownSize,
    contactId: values.contactId,
    name: values.name,
    place: values.place,
    note: values.note,
  });

  const copy = getCopy(locale).enquiry.errors;
  const def = getServiceDefinition(values.service);
  const effectiveUnit: MeasurementUnit = def.measurementMode === 'inches-only' ? 'in' : values.unit;
  const errors: EnquiryErrors = {};

  const qtyParsed = parseNumericInput(values.quantity);
  let quantity = 1;
  if (values.quantity.trim() !== '') {
    if (qtyParsed === null || !Number.isInteger(qtyParsed) || qtyParsed < 1 || qtyParsed > 500) {
      errors.quantity = copy.quantityInvalid;
    } else {
      quantity = qtyParsed;
    }
  }

  let widthTotalInches: number | null = null;
  let heightTotalInches: number | null = null;
  let lengthTotalInches: number | null = null;
  let widthFeetNum = 0;
  let widthInchesNum = 0;
  let heightFeetNum = 0;
  let heightInchesNum = 0;
  let lengthFeetNum = 0;
  let lengthInchesNum = 0;

  if (!values.unknownSize) {
    if (def.measurementMode === 'running-length') {
      const l = parseDimensionPair(
        values.lengthFeet,
        values.lengthInches,
        effectiveUnit,
        copy.lengthRequired,
        copy,
      );
      if (l.error) errors.length = l.error;
      lengthTotalInches = l.totalInches;
      lengthFeetNum = l.feetNum;
      lengthInchesNum = l.inchesNum;
    } else {
      const w = parseDimensionPair(
        values.widthFeet,
        values.widthInches,
        effectiveUnit,
        copy.widthRequired,
        copy,
      );
      const h = parseDimensionPair(
        values.heightFeet,
        values.heightInches,
        effectiveUnit,
        copy.heightRequired,
        copy,
      );
      if (w.error) errors.width = w.error;
      if (h.error) errors.height = h.error;
      widthTotalInches = w.totalInches;
      heightTotalInches = h.totalInches;
      widthFeetNum = w.feetNum;
      widthInchesNum = w.inchesNum;
      heightFeetNum = h.feetNum;
      heightInchesNum = h.inchesNum;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    metrics: {
      widthTotalInches,
      heightTotalInches,
      lengthTotalInches,
      quantity,
      widthFeetNum,
      widthInchesNum,
      heightFeetNum,
      heightInchesNum,
      lengthFeetNum,
      lengthInchesNum,
    },
  };
}

function formatSingleDimension(
  feet: number,
  inches: number,
  unit: MeasurementUnit,
  locale: Locale,
): string {
  if (unit === 'in') {
    return locale === 'hi' ? `${formatCleanNumber(inches)} इंच` : `${formatCleanNumber(inches)} in`;
  }
  return locale === 'hi'
    ? `${formatCleanNumber(feet)} फुट ${formatCleanNumber(inches)} इंच`
    : `${formatCleanNumber(feet)} ft ${formatCleanNumber(inches)} in`;
}

export function buildWhatsappMessage(values: EnquiryFormValues, locale: Locale): string {
  const contact = getContact(values.contactId);
  const copy = getCopy(locale);
  const def = getServiceDefinition(values.service);
  const serviceCopy = copy.services.items[values.service];
  const effectiveUnit: MeasurementUnit = def.measurementMode === 'inches-only' ? 'in' : values.unit;
  const { metrics } = validateEnquiry(values, locale);

  const lines: string[] = [];

  if (locale === 'hi') {
    lines.push(`नमस्ते ${contact.name.hi},`);
    const verb = values.service === 'steel-railing' || values.service === 'photo-framing' || values.service === 'aluminium-windows'
      ? 'बनवानी है'
      : 'करवाना है';
    const opening =
      values.service === 'aluminium-doors'
        ? `मुझे ${serviceCopy.whatsappNoun} बनवाना है।`
        : values.service === 'partitions'
          ? `मुझे ${serviceCopy.whatsappNoun} बनवाना है।`
          : values.service === 'photo-framing'
            ? `मुझे ${serviceCopy.whatsappNoun} करवानी है।`
            : `मुझे ${serviceCopy.whatsappNoun} ${verb}।`;
    lines.push(opening);
    lines.push('');

    if (values.unknownSize) {
      lines.push('साइज़: अभी पक्का नहीं पता');
    } else if (def.measurementMode === 'running-length' && metrics.lengthTotalInches !== null) {
      lines.push(
        `लंबाई: ${formatSingleDimension(metrics.lengthFeetNum, metrics.lengthInchesNum, effectiveUnit, 'hi')}`,
      );
    } else if (metrics.widthTotalInches !== null && metrics.heightTotalInches !== null) {
      const wText = formatSingleDimension(metrics.widthFeetNum, metrics.widthInchesNum, effectiveUnit, 'hi');
      const hText = formatSingleDimension(metrics.heightFeetNum, metrics.heightInchesNum, effectiveUnit, 'hi');
      lines.push(`साइज़: ${wText} x ${hText}`);
    }

    if (values.quantity.trim() !== '' && metrics.quantity >= 1 && def.measurementMode !== 'running-length') {
      lines.push(`संख्या: ${metrics.quantity}`);
    }
    if (def.supportsShutters) {
      lines.push(`शटर: ${values.shutters}`);
    }
    if (values.name.trim() !== '') {
      lines.push(`नाम: ${values.name.trim()}`);
    }
    if (values.place.trim() !== '') {
      lines.push(`जगह: ${values.place.trim()}`);
    }
    if (values.note.trim() !== '') {
      lines.push(`नोट: ${values.note.trim()}`);
    }

    lines.push('');
    lines.push('(वेबसाइट से भेजा गया)');
    return lines.join('\n');
  }

  lines.push(`Hello ${contact.name.en},`);
  lines.push(`I would like to enquire about ${serviceCopy.whatsappNoun}.`);
  lines.push('');

  if (values.unknownSize) {
    lines.push('Size: Not sure yet');
  } else if (def.measurementMode === 'running-length' && metrics.lengthTotalInches !== null) {
    lines.push(
      `Length: ${formatSingleDimension(metrics.lengthFeetNum, metrics.lengthInchesNum, effectiveUnit, 'en')}`,
    );
  } else if (metrics.widthTotalInches !== null && metrics.heightTotalInches !== null) {
    const wText = formatSingleDimension(metrics.widthFeetNum, metrics.widthInchesNum, effectiveUnit, 'en');
    const hText = formatSingleDimension(metrics.heightFeetNum, metrics.heightInchesNum, effectiveUnit, 'en');
    lines.push(`Size: ${wText} x ${hText}`);
  }

  if (values.quantity.trim() !== '' && metrics.quantity >= 1 && def.measurementMode !== 'running-length') {
    lines.push(`Quantity: ${metrics.quantity}`);
  }
  if (def.supportsShutters) {
    lines.push(`Shutters: ${values.shutters}`);
  }
  if (values.name.trim() !== '') {
    lines.push(`Name: ${values.name.trim()}`);
  }
  if (values.place.trim() !== '') {
    lines.push(`Area: ${values.place.trim()}`);
  }
  if (values.note.trim() !== '') {
    lines.push(`Note: ${values.note.trim()}`);
  }

  lines.push('');
  lines.push('(Sent from website)');
  return lines.join('\n');
}

export function buildWhatsappUrl(contactId: ContactId, message: string): string {
  const digits = getContact(contactId).whatsappDigits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildQuickWhatsappUrl(contactId: ContactId, locale: Locale): string {
  const contact = getContact(contactId);
  const message =
    locale === 'hi'
      ? `नमस्ते ${contact.name.hi}, मुझे एल्युमिनियम/ग्लास के काम के बारे में बात करनी है।\n\n(वेबसाइट से भेजा गया)`
      : `Hello ${contact.name.en}, I would like to ask about aluminium or glass work.\n\n(Sent from website)`;
  return buildWhatsappUrl(contactId, message);
}

/** Question about one gallery photo, with its caption filled in. */
export function buildPhotoWhatsappUrl(contactId: ContactId, locale: Locale, caption: string): string {
  const contact = getContact(contactId);
  const message =
    locale === 'hi'
      ? `नमस्ते ${contact.name.hi}, मुझे इस काम के बारे में पूछना है: ${caption}\n\n(वेबसाइट से भेजा गया)`
      : `Hello ${contact.name.en}, I would like to ask about this work: ${caption}\n\n(Sent from website)`;
  return buildWhatsappUrl(contactId, message);
}

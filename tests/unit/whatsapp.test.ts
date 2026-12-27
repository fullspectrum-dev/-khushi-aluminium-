import { getPrimaryContact } from '../../src/content/business.ts';
import { describe, expect, it } from 'vitest';
import {
  buildWhatsappMessage,
  buildWhatsappUrl,
  defaultEnquiryValues,
  validateEnquiry,
} from '../../src/lib/whatsapp.ts';

describe('WhatsApp enquiry builder', () => {
  it('sends enquiries to Sunny Bhai unless the visitor picks someone else', () => {
    expect(getPrimaryContact().phoneE164).toBe('+919328075327');
    expect(defaultEnquiryValues().contactId).toBe('sunny');
  });

  it('formats the exact Hindi message for Suraj Bhai and drops empty lines', () => {
    const values = {
      ...defaultEnquiryValues('aluminium-windows'),
      widthFeet: '5',
      widthInches: '0',
      heightFeet: '4',
      heightInches: '0',
      quantity: '2',
      shutters: 2 as const,
      name: 'रमेश कुमार',
      place: 'कोईनी बाजार',
      note: '',
      contactId: 'suraj' as const,
    };

    const msg = buildWhatsappMessage(values, 'hi');
    expect(msg).toBe(
      [
        'नमस्ते सुरज भाई,',
        'मुझे एल्युमिनियम खिड़की बनवानी है।',
        '',
        'साइज़: 5 फुट 0 इंच x 4 फुट 0 इंच',
        'संख्या: 2',
        'शटर: 2',
        'नाम: रमेश कुमार',
        'जगह: कोईनी बाजार',
        '',
        '(वेबसाइट से भेजा गया)',
      ].join('\n'),
    );
    expect(msg).not.toContain('नोट:');

    const url = buildWhatsappUrl('suraj', msg);
    expect(url.startsWith('https://wa.me/919625369398?text=')).toBe(true);
    const decoded = decodeURIComponent(url.split('?text=')[1] ?? '');
    expect(decoded).toBe(msg);
  });

  it('accepts Devanagari digits for dimensions and quantity', () => {
    const values = {
      ...defaultEnquiryValues('aluminium-windows'),
      widthFeet: '६',
      widthInches: '६',
      heightFeet: '४',
      heightInches: '०',
      quantity: '३',
      shutters: 3 as const,
      contactId: 'sunny' as const,
    };

    const result = validateEnquiry(values, 'hi');
    expect(result.valid).toBe(true);
    expect(result.metrics.widthTotalInches).toBe(78);
    expect(result.metrics.heightTotalInches).toBe(48);
    expect(result.metrics.quantity).toBe(3);

    const url = buildWhatsappUrl('sunny', buildWhatsappMessage(values, 'hi'));
    expect(url.startsWith('https://wa.me/919328075327?text=')).toBe(true);
    expect(decodeURIComponent(url)).toContain('नमस्ते सनी भाई,');
    expect(decodeURIComponent(url)).toContain('साइज़: 6 फुट 6 इंच x 4 फुट 0 इंच');
    expect(decodeURIComponent(url)).toContain('शटर: 3');
  });

  it('builds a clean English message for English pages', () => {
    const values = {
      ...defaultEnquiryValues('steel-railing'),
      lengthFeet: '18',
      lengthInches: '0',
      name: 'Amit',
      place: 'Koini',
      contactId: 'suraj' as const,
    };
    const msg = buildWhatsappMessage(values, 'en');
    expect(msg).toContain('Hello Suraj Bhai,');
    expect(msg).toContain('Length: 18 ft 0 in');
    expect(msg).toContain('(Sent from website)');
  });

  it('uses inches only for photo framing and allows unknown size', () => {
    const frameValues = {
      ...defaultEnquiryValues('photo-framing'),
      widthInches: '12',
      heightInches: '18',
      quantity: '1',
    };
    expect(validateEnquiry(frameValues, 'en').valid).toBe(true);
    expect(buildWhatsappMessage(frameValues, 'en')).toContain('Size: 12 in x 18 in');

    const unknownValues = {
      ...defaultEnquiryValues('glass-work'),
      unknownSize: true,
    };
    expect(validateEnquiry(unknownValues, 'hi').valid).toBe(true);
    expect(buildWhatsappMessage(unknownValues, 'hi')).toContain('साइज़: अभी पक्का नहीं पता');
  });

  it('rejects missing dimensions, invalid inches (>= 12), and bad quantity', () => {
    const missing = validateEnquiry(defaultEnquiryValues('aluminium-windows'), 'hi');
    expect(missing.valid).toBe(false);
    expect(missing.errors.width).toBeTruthy();
    expect(missing.errors.height).toBeTruthy();

    const badInches = validateEnquiry(
      {
        ...defaultEnquiryValues('aluminium-doors'),
        widthFeet: '3',
        widthInches: '14',
        heightFeet: '7',
        heightInches: '0',
        quantity: '0',
      },
      'en',
    );
    expect(badInches.valid).toBe(false);
    expect(badInches.errors.width).toContain('0 and 11');
    expect(badInches.errors.quantity).toBeTruthy();
  });
});

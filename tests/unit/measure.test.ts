import { describe, expect, it } from 'vitest';
import {
  calculateAreaSqFt,
  formatAreaSqFt,
  formatFeetFromInches,
  normalizeDigits,
  parseNumericInput,
  toTotalInches,
} from '../../src/lib/measure.ts';

describe('measure utilities', () => {
  it('converts Devanagari digits to ASCII digits', () => {
    expect(normalizeDigits('०१२३४५६७८९')).toBe('0123456789');
    expect(normalizeDigits(' ५ ')).toBe('5');
    expect(normalizeDigits('4५')).toBe('45');
  });

  it('parses numeric strings safely', () => {
    expect(parseNumericInput('')).toBeNull();
    expect(parseNumericInput('   ')).toBeNull();
    expect(parseNumericInput('abc')).toBeNull();
    expect(parseNumericInput('-4')).toBeNull();
    expect(parseNumericInput('५')).toBe(5);
    expect(parseNumericInput('12.5')).toBe(12.5);
  });

  it('computes total inches and approximate square-foot area', () => {
    expect(toTotalInches(5, 0)).toBe(60);
    expect(toTotalInches(4, 6)).toBe(54);
    expect(calculateAreaSqFt(60, 48)).toBe(20);
    expect(calculateAreaSqFt(66, 48)).toBeCloseTo(22, 5);
    expect(calculateAreaSqFt(0, 48)).toBe(0);
    expect(formatAreaSqFt(20)).toBe('20');
    expect(formatAreaSqFt(18.75)).toBe('18.8');
    expect(formatFeetFromInches(180)).toBe('15');
    expect(formatFeetFromInches(186)).toBe('15.5');
  });
});

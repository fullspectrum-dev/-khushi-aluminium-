const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

/**
 * Converts Devanagari numerals (०-९) into standard ASCII digits (0-9).
 */
export function normalizeDigits(raw: string): string {
  return raw.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch).trim();
}

/**
 * Parses a sanitized integer string. Returns null when blank or invalid.
 */
export function parseNumericInput(raw: string): number | null {
  const normalized = normalizeDigits(raw);
  if (normalized === '') return null;
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function toTotalInches(feet: number, inches: number): number {
  return feet * 12 + inches;
}

/**
 * Approximate area in square feet for a single width x height opening.
 */
export function calculateAreaSqFt(widthInches: number, heightInches: number): number {
  if (widthInches <= 0 || heightInches <= 0) return 0;
  return (widthInches * heightInches) / 144;
}

export function formatAreaSqFt(sqFt: number): string {
  if (sqFt <= 0) return '0';
  const rounded = Math.round(sqFt * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatFeetFromInches(totalInches: number): string {
  if (totalInches <= 0) return '0';
  const feet = Math.round((totalInches / 12) * 10) / 10;
  return Number.isInteger(feet) ? String(feet) : feet.toFixed(1);
}

export function formatCleanNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

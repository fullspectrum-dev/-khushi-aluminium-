import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { liveCount } from '../../src/lib/visitors.ts';

describe('live visitor count', () => {
  it('is the growth of the counter over one beat', () => {
    expect(liveCount({ value: 100, at: 0 }, { value: 103, at: 10_000 })).toBe(3);
  });

  it('is not changed by one beat too many or too few in three', () => {
    expect(liveCount({ value: 100, at: 0 }, { value: 110, at: 30_000 })).toBe(3);
    expect(liveCount({ value: 100, at: 0 }, { value: 108, at: 30_000 })).toBe(3);
  });

  it('allows for a late beat and never leaves out this visitor', () => {
    expect(liveCount({ value: 100, at: 0 }, { value: 106, at: 20_000 })).toBe(3);
    expect(liveCount({ value: 100, at: 0 }, { value: 100, at: 10_000 })).toBe(1);
  });

  it('is allowed by both security header files', () => {
    for (const file of ['vercel.json', 'public/_headers']) {
      expect(fs.readFileSync(file, 'utf8')).toContain("connect-src 'self' https://abacus.jasoncameron.dev;");
    }
  });
});

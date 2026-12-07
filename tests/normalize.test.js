import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { normalize, normalizeWithMap, modelText } from '../src/normalize.js';

const cases = JSON.parse(readFileSync(new URL('./fixtures/normalize_cases.json', import.meta.url), 'utf8'));

describe('normalize() matches the Python normaliser exactly (shared fixture)', () => {
  it('has a meaningful number of fixture cases', () => {
    expect(cases.length).toBeGreaterThan(100);
  });
  it.each(cases.map((c, i) => [i, c]))('case %i', (_i, c) => {
    expect(normalize(c.input)).toBe(c.normalized);
    expect(modelText(c.input)).toBe(c.model_text);
  });
});

describe('normalizeWithMap()', () => {
  it('maps every normalised char back into the original string', () => {
    const { original, text, map } = normalizeWithMap('  Your  ACC0UNT​ is   blocked ');
    expect(text).toBe('your account is blocked');
    expect(map.length).toBe(text.length);
    const s = text.indexOf('blocked');
    expect(original.slice(map[s], map[s + 6] + 1)).toBe('blocked');
  });
  it('handles Devanagari digits and keeps highlights aligned', () => {
    const { original, text, map } = normalizeWithMap('खाता ०५ दिन');
    expect(text).toBe('खाता 05 दिन');
    expect(original[map[text.indexOf('05')]]).toBe('०');
  });
});

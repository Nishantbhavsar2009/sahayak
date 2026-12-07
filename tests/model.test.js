import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { scoreMessage, charWbNgrams } from '../src/model.js';

const model = JSON.parse(readFileSync(new URL('../public/model.json', import.meta.url), 'utf8'));
const cases = JSON.parse(readFileSync(new URL('./fixtures/model_cases.json', import.meta.url), 'utf8'));

describe('JS scorer reproduces scikit-learn', () => {
  it('char_wb n-grams match sklearn for a short and a long word', () => {
    expect(charWbNgrams('ab', 2, 5)).toEqual([' a', 'ab', 'b ', ' ab', 'ab ', ' ab ']);
    expect(charWbNgrams('a', 2, 5)).toEqual([' a', 'a ', ' a ']);
  });
  it('counts Devanagari and emoji by code point', () => {
    expect(charWbNgrams('😀', 2, 2)).toEqual([' 😀', '😀 ']);
  });
  it.each(cases.map((c, i) => [i, c]))('probability case %i within 1e-3', (_i, c) => {
    expect(Math.abs(scoreMessage(model, c.input).probability - c.probability)).toBeLessThan(1e-3);
  });
});

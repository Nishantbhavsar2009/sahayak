// Regression tests for the problems found in the independent review (REVIEW.md, 7 Dec 2026).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { runRules, analyseLinks } from '../src/rules.js';
import { classify, modelLevel, mainAdvice } from '../src/classify.js';
import { normalizeWithMap } from '../src/normalize.js';

const model = JSON.parse(readFileSync(new URL('../public/model.json', import.meta.url), 'utf8'));
const verdict = (m) => classify(m, model).verdict;
const ids = (m) => runRules(m).hits.map((h) => h.id);

describe('attacker links never get the "real website" signal', () => {
  it.each([
    'https://sbi.co.in:password@evil.com/login',
    'sbi.co.in.evil.zip',
    'https://amaz0n.in/orders',
    'https://paytm.c0m/login',
    'Visit sbi.co.in.evil.com to update.',
    'https://xn--sbi-xyz.com/login',
  ])('%s', (m) => {
    expect(ids(m)).not.toContain('safe_official_link');
    expect(ids(m)).toContain('link_lookalike');
    expect(verdict(m)).not.toBe('safe');
  });
  it('reads the real host after an "@"', () => {
    expect(analyseLinks('https://sbi.co.in:password@evil.com/login')[0].host).toBe('evil.com');
  });
  it('does not treat "Dr.Mehta" or "rs.500" as links', () => {
    expect(analyseLinks('Dr.Mehta paid rs.500 at 10.30')).toEqual([]);
  });
  it('still trusts the real amazon.in', () => {
    expect(ids('Track at amazon.in/orders')).toContain('safe_official_link');
  });
});

describe('copied reassurance cannot turn a phishing message green', () => {
  it('KYC threat + unknown link + "do not share" + "official app"', () => {
    expect(verdict('Your KYC has expired. Download our official app at https://evil.com. Do not share your OTP.')).not.toBe('safe');
  });
  it('a genuine OTP without links stays green', () => {
    expect(verdict('482913 is your OTP to log in. Do not share it with anyone. -Bank')).toBe('safe');
  });
});

describe('warnings are not demands (Hindi, Hinglish, English)', () => {
  it.each([
    'किसी को अपना ओटीपी न बताएं।',
    'ओटीपी किसी को मत बताइए।',
    'Apna OTP kisi ko mat bataiye.',
    'Do not ever share your OTP with anyone.',
    'Grandma, beware of digital arrest scams. Do not respond.',
    'Never install AnyDesk or start screen sharing with strangers.',
  ])('%s is not "Likely scam"', (m) => {
    expect(verdict(m)).not.toBe('scam');
  });
  it('"do not tell anyone your OTP" is not secrecy', () => {
    expect(ids('Do not tell anyone your OTP.')).not.toContain('secrecy');
  });
  it('a demand after a warning is still caught', () => {
    expect(verdict('Do not share your OTP. Please share your PIN with our officer.')).toBe('scam');
  });
  it('"pin code" (postal code) is not a PIN request', () => {
    expect(ids('Please send your address with pin code')).not.toContain('asks_otp');
  });
});

describe('mixed-script OTP requests are caught', () => {
  it.each(['OTP बताइए', 'मुझे अपना OTP बताएं।', 'Please send me your ओटीपी.', 'OTP bhej do jaldi'])('%s', (m) => {
    expect(ids(m)).toContain('asks_otp');
    expect(verdict(m)).toBe('scam');
  });
});

describe('blackmail gets its own advice', () => {
  it('uses the blackmail advice, not the arrest advice', () => {
    const r = classify('We have recorded your video call. Pay or we will send it to your family.', model);
    expect(mainAdvice(r)).toBe('blackmail');
  });
});

describe('emoji do not shift highlights', () => {
  it('highlights "Share OTP" exactly', () => {
    const msg = '😀😀 Share OTP now';
    const r = runRules(msg);
    const h = r.hits.find((x) => x.id === 'asks_otp');
    expect(msg.slice(...h.spans[0])).toBe('Share OTP');
  });
  it('map has one entry per UTF-16 unit', () => {
    const { text, map } = normalizeWithMap('🎉 a 😀 b');
    expect(map.length).toBe(text.length);
  });
});

describe('model output is shown as a level, not a percentage', () => {
  it('maps probabilities to levels', () => {
    expect(modelLevel(0.95)).toBe('high');
    expect(modelLevel(0.6)).toBe('medium');
    expect(modelLevel(0.1)).toBe('low');
    expect(modelLevel(null)).toBe(null);
  });
});

describe('delivery OTPs are not OTP requests', () => {
  it('"share it only with the delivery agent" stays out of asks_otp', () => {
    expect(ids('Delivery OTP 5521, share it only with the delivery agent at your door.')).not.toContain('asks_otp');
  });
  it('but "share the OTP with our executive" is still caught', () => {
    expect(ids('Delivery failed. Share the OTP with our executive to reschedule.')).toContain('asks_otp');
  });
});

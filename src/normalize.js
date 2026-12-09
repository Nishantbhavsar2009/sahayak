// Text normalisation shared by the rules engine and the classifier.
// MUST stay identical to ml/sahayak_ml/normalize.py. tests/fixtures/normalize_cases.json
// is checked by both the JS (vitest) and Python (pytest) test suites.

const ZERO_WIDTH = new Set(['\u200b', '\u200c', '\u200d', '\u2060', '\ufeff', '\u00ad']);
const DEV_DIGIT_START = 0x0966; // Devanagari digit zero
// Explicit whitespace set so Python and JS agree exactly.
const WS_CHARS = new Set(['\t', '\n', '\v', '\f', '\r', '\u001c', '\u001d', '\u001e', '\u001f', '\u0085', ' ', '\u00a0', '\u1680', '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006', '\u2007', '\u2008', '\u2009', '\u200a', '\u2028', '\u2029', '\u202f', '\u205f', '\u3000']);

/**
 * Normalise text and keep a map back to the (NFC) original so rule matches can be highlighted.
 * Steps: NFC, drop zero-width chars, lower-case, Devanagari digits -> ASCII,
 * collapse whitespace to one space and trim, then fix digit-for-letter swaps inside words.
 * @param {string} input
 * @returns {{ original: string, text: string, map: number[] }}
 *   `map[i]` is the index in `original` of normalised UTF-16 code unit `i` (so map.length === text.length).
 */
export function normalizeWithMap(input) {
  const original = String(input ?? '').normalize('NFC');
  const out = [];
  const map = [];
  let pendingSpace = false;
  let spaceAt = 0;
  let i = 0;
  for (const ch of original) {
    const start = i;
    i += ch.length;
    if (ZERO_WIDTH.has(ch)) continue;
    if (WS_CHARS.has(ch)) {
      if (out.length > 0 && !pendingSpace) {
        pendingSpace = true;
        spaceAt = start;
      }
      continue;
    }
    if (pendingSpace) {
      out.push(' ');
      map.push(spaceAt);
      pendingSpace = false;
    }
    let c = ch.toLowerCase();
    const cp = ch.codePointAt(0);
    if (cp >= DEV_DIGIT_START && cp <= DEV_DIGIT_START + 9) c = String(cp - DEV_DIGIT_START);
    for (const piece of c) {
      out.push(piece);
      // One map entry per UTF-16 code unit, because regex offsets count code units (emoji are 2).
      for (let u = 0; u < piece.length; u++) map.push(start + Math.min(u, ch.length - 1));
    }
  }
  // Digit-for-letter swaps used to dodge filters ("acc0unt", "b1ocked", "upd4te").
  // Length-preserving, so the map stays valid.
  const isLetter = (s) => s !== undefined && s >= 'a' && s <= 'z';
  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's' };
  const fixed = out.slice();
  for (let k = 1; k < out.length - 1; k++) {
    if (LEET[out[k]] !== undefined && isLetter(out[k - 1]) && isLetter(out[k + 1])) fixed[k] = LEET[out[k]];
  }
  return { original, text: fixed.join(''), map };
}

/** @param {string} input */
export function normalize(input) {
  return normalizeWithMap(input).text;
}

const URL_RE = /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|in|net|org|xyz|top|online|info|co|ly|gd|me|io|site|club|live|app|link|apk|shop|vip|cc|tk|ml|ga|cf|gq|buzz|icu|pw|biz|gov)(?:\/\S*)?/g;

/**
 * Text fed to the classifier: normalised, links replaced by a single token, every digit -> 0.
 * MUST stay identical to model_text() in normalize.py.
 * @param {string} input
 */
export function modelText(input) {
  return normalize(input).replace(URL_RE, ' xurlx ').replace(/[0-9]/g, '0').replace(/ {2,}/g, ' ').replace(/^ +| +$/g, '');
}

export { URL_RE };

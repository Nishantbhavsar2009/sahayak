// In-browser scorer for our char n-gram TF-IDF + logistic regression model.
// Reproduces scikit-learn's TfidfVectorizer(analyzer='char_wb', sublinear_tf=True, norm='l2')
// followed by LogisticRegression.decision_function. Trained in ml/train.py, exported to model.json.

import { modelText } from './normalize.js';

/**
 * scikit-learn's char_wb n-grams: pad each whitespace-separated word with one space
 * on both sides, then take n-grams of every length in [minN, maxN]. Counts code points, not UTF-16 units.
 * @param {string} text
 * @param {number} minN
 * @param {number} maxN
 */
export function charWbNgrams(text, minN, maxN) {
  const grams = [];
  for (const word of text.split(' ')) {
    if (!word) continue;
    const w = Array.from(' ' + word + ' ');
    const len = w.length;
    for (let n = minN; n <= maxN; n++) {
      let offset = 0;
      grams.push(w.slice(offset, offset + n).join(''));
      while (offset + n < len) {
        offset += 1;
        grams.push(w.slice(offset, offset + n).join(''));
      }
      if (offset === 0) break; // a short word is counted once
    }
  }
  return grams;
}

/**
 * @typedef {{ngram_range: [number, number], intercept: number, vocab: Record<string, [number, number]>}} ModelJson
 * vocab maps n-gram -> [idf, coefficient]
 */

/**
 * Score a message.
 * @param {ModelJson} model
 * @param {string} message
 * @returns {{ probability: number, logit: number, top: Array<{gram: string, contribution: number}> }}
 */
export function scoreMessage(model, message) {
  const text = modelText(message);
  const [minN, maxN] = model.ngram_range;
  const counts = new Map();
  for (const g of charWbNgrams(text, minN, maxN)) {
    if (g in model.vocab) counts.set(g, (counts.get(g) || 0) + 1);
  }
  let norm = 0;
  const weights = [];
  for (const [g, c] of counts) {
    const [idf, coef] = model.vocab[g];
    const v = (1 + Math.log(c)) * idf;
    norm += v * v;
    weights.push([g, v, coef]);
  }
  norm = Math.sqrt(norm) || 1;
  let logit = model.intercept;
  const contribs = [];
  for (const [g, v, coef] of weights) {
    const c = (v / norm) * coef;
    logit += c;
    contribs.push({ gram: g, contribution: c });
  }
  contribs.sort((a, b) => b.contribution - a.contribution);
  return { probability: 1 / (1 + Math.exp(-logit)), logit, top: contribs.slice(0, 8) };
}

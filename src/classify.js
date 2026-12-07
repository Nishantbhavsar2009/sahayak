// Combine the rules and the classifier into one verdict: 'safe' | 'careful' | 'scam'.
// The thresholds below were fixed before looking at any test-set result (see EVALUATION.md).

import { runRules } from './rules.js';
import { scoreMessage } from './model.js';

export const THRESHOLDS = { scam: 3, careful: 1.5 };
// The model can move the score by at most +/-2, so it can never make a message red on its own.
export const MODEL_SPAN = 4;

/**
 * @param {string} message
 * @param {import('./model.js').ModelJson | null} model
 * @param {{ mode?: 'combined' | 'rules' | 'model' }} [opts]  'rules'/'model' are for the ablation study
 */
export function classify(message, model, opts = {}) {
  const mode = opts.mode || 'combined';
  const rules = runRules(message);
  const ml = model ? scoreMessage(model, message) : null;
  const p = ml ? ml.probability : 0.5;

  let verdict;
  let score;
  if (mode === 'model') {
    score = p;
    verdict = p >= 0.8 ? 'scam' : p >= 0.5 ? 'careful' : 'safe';
  } else {
    const modelPart = mode === 'combined' && ml ? (p - 0.5) * MODEL_SPAN : 0;
    score = rules.scamScore - rules.safeScore + modelPart;
    if (rules.strong) verdict = 'scam';
    else if (score >= THRESHOLDS.scam) verdict = 'scam';
    else if (score >= THRESHOLDS.careful) verdict = 'careful';
    else verdict = 'safe';
  }
  const empty = rules.normalized.length === 0;
  return { verdict: empty ? 'empty' : verdict, score, probability: ml ? p : null, rules, model: ml };
}

const ADVICE_PRIORITY = ['otp', 'app', 'police', 'family', 'pay', 'call', 'link', 'general'];

/** Pick the single most important "what to do" key from the rule hits. */
export function mainAdvice(result) {
  const keys = new Set(result.rules.hits.filter((h) => h.kind === 'scam' && h.advice).map((h) => h.advice));
  return ADVICE_PRIORITY.find((k) => keys.has(k)) || 'general';
}

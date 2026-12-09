// Combine the rules and the classifier into one verdict: 'safe' | 'careful' | 'scam'.
// The thresholds below were fixed before looking at any test-set result (see EVALUATION.md).
// The safe-signal and floor logic was added on 9 Dec after the independent review (see EVALUATION.md, v2).

import { runRules } from './rules.js';
import { scoreMessage } from './model.js';

export const THRESHOLDS = { scam: 3, careful: 1.5 };
// The model can move the score by at most +/-2, so it can never make a message red on its own.
export const MODEL_SPAN = 4;
// Red flags that never end in a green verdict.
export const FLOOR_IDS = new Set(['link_lookalike', 'link_ip', 'kyc_threat', 'asks_details', 'utility_cut', 'telecom_block', 'new_number_money', 'threat_expose', 'fee_first', 'parcel_problem', 'easy_money_job', 'guaranteed_returns']);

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
    // Reassuring phrases ("do not share", "official app") are easy for a scammer to copy, so they
    // only count when every link in the message goes to a known real website.
    const untrustedLink = rules.links.some((l) => !l.official);
    const safePart = untrustedLink ? 0 : rules.safeScore;
    score = rules.scamScore - safePart + modelPart;
    if (rules.strong) verdict = 'scam';
    else if (score >= THRESHOLDS.scam) verdict = 'scam';
    else if (score >= THRESHOLDS.careful) verdict = 'careful';
    else verdict = 'safe';
    // Floor: a serious red flag (look-alike link, KYC/account threat, request for ID or bank details…)
    // is always at least "Be careful", whatever else the message says.
    if (verdict === 'safe' && rules.hits.some((h) => h.kind === 'scam' && FLOOR_IDS.has(h.id))) verdict = 'careful';
  }
  const empty = rules.normalized.length === 0;
  return { verdict: empty ? 'empty' : verdict, score, probability: ml ? p : null, rules, model: ml };
}

const ADVICE_PRIORITY = ['otp', 'blackmail', 'app', 'police', 'family', 'pay', 'call', 'link', 'general'];

/** Pick the single most important "what to do" key from the rule hits. */
export function mainAdvice(result) {
  const keys = new Set(result.rules.hits.filter((h) => h.kind === 'scam' && h.advice).map((h) => h.advice));
  return ADVICE_PRIORITY.find((k) => keys.has(k)) || 'general';
}

/** Qualitative level for the experimental model's output (it is not a calibrated probability). */
export function modelLevel(p) {
  if (p == null) return null;
  return p >= 0.8 ? 'high' : p >= 0.5 ? 'medium' : 'low';
}

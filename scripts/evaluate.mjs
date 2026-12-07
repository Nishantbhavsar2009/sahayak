// Evaluate rules only / model only / combined on the test sets and write public/metrics.json.
// Run: node scripts/evaluate.mjs   (needs data/raw/karan/data.csv; see DATA.md for how to download it)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { classify } from '../src/classify.js';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const model = JSON.parse(read('public/model.json'));
const FROZEN_COMMIT = '6bab2d9f6560ac089721063e3bc155932015c9bf';

export function parseCSV(t) {
  const rows = [];
  let r = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') {
        if (t[i + 1] === '"') { f += '"'; i++; } else q = false;
      } else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { r.push(f); f = ''; }
    else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || r.length) { r.push(f); rows.push(r); }
  const head = rows[0].map((h) => h.replace(/^﻿/, ''));
  return rows.slice(1).filter((x) => x.length === head.length).map((x) => Object.fromEntries(head.map((h, i) => [h, x[i]])));
}

const sets = {};
sets.handwritten = read('data/test/handwritten_60.jsonl').trim().split('\n').map(JSON.parse)
  .map((r) => ({ id: r.id, text: r.text, scam: r.label === 'scam', lang: r.lang, type: r.type }));
if (existsSync(new URL('data/raw/karan/data.csv', root))) {
  sets.karanverma19 = parseCSV(read('data/raw/karan/data.csv')).map((r, i) => ({ id: 'k' + i, text: r.message, scam: r.label === 'scam', lang: r.language }));
}
if (existsSync(new URL('data/raw/ridham/synthetic_audited.csv', root))) {
  sets.ridham_dev = parseCSV(read('data/raw/ridham/synthetic_audited.csv')).map((r) => ({ id: r.row_id, text: r.text, scam: r.label === 'scam', lang: r.language }));
}

function evaluate(rows, mode) {
  const out = { scams: 0, genuine: 0, flagged: 0, red: 0, false_alarms: 0, false_red: 0 };
  const per = [];
  for (const r of rows) {
    const v = classify(r.text, model, { mode }).verdict;
    per.push({ id: r.id, verdict: v });
    if (r.scam) {
      out.scams++;
      if (v !== 'safe') out.flagged++;
      if (v === 'scam') out.red++;
    } else {
      out.genuine++;
      if (v !== 'safe') out.false_alarms++;
      if (v === 'scam') out.false_red++;
    }
  }
  return { ...out, per };
}

const results = {};
for (const [name, rows] of Object.entries(sets)) {
  results[name] = {};
  // The model was trained on Ridham115, so only the rules are scored there.
  const modes = name === 'ridham_dev' ? ['rules'] : ['rules', 'model', 'combined'];
  for (const mode of modes) {
    const r = evaluate(rows, mode);
    if (name !== 'handwritten') delete r.per;
    results[name][mode] = r;
  }
  // Breakdown by language for the combined system.
  if (name !== 'ridham_dev') {
    const byLang = {};
    for (const row of rows) {
      byLang[row.lang] ??= [];
      byLang[row.lang].push(row);
    }
    results[name].combined_by_language = Object.fromEntries(
      Object.entries(byLang).map(([l, rs]) => { const e = evaluate(rs, 'combined'); delete e.per; return [l, e]; }),
    );
  }
}

const train = existsSync(new URL('ml/train_metrics.json', root)) ? JSON.parse(read('ml/train_metrics.json')) : null;
const hw = results.handwritten.combined;
const metrics = {
  generated: new Date().toISOString().slice(0, 10),
  frozen_test_commit: FROZEN_COMMIT,
  headline: { caught: hw.flagged, scams: hw.scams, false_alarms: hw.false_alarms, genuine: hw.genuine },
  results,
  handwritten_messages: sets.handwritten.map((r, i) => ({
    id: r.id, text: r.text, scam: r.scam, lang: r.lang,
    combined: results.handwritten.combined.per[i].verdict,
    rules: results.handwritten.rules.per[i].verdict,
    model: results.handwritten.model.per[i].verdict,
  })),
  model_leave_one_topic_out: train && {
    auc: train.ridham_leave_one_topic_out.auc,
    recall: train.ridham_leave_one_topic_out.recall,
    false_alarm_rate: train.ridham_leave_one_topic_out.false_alarm_rate,
    C: train.C,
    n_features: train.n_features,
  },
};
for (const k of ['rules', 'model', 'combined']) delete results.handwritten[k].per;
writeFileSync(new URL('public/metrics.json', root), JSON.stringify(metrics, null, 1));

const fmt = (r) => `caught ${r.flagged}/${r.scams} (red ${r.red}) | wrongly flagged ${r.false_alarms}/${r.genuine} (red ${r.false_red})`;
for (const [name, res] of Object.entries(results)) {
  for (const mode of ['rules', 'model', 'combined']) if (res[mode]) console.log(name.padEnd(13), mode.padEnd(9), fmt(res[mode]));
}

import { registerSW } from './sw-register.js';

const $ = (id) => document.getElementById(id);
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
const LABEL = { scam: 'Likely scam', careful: 'Be careful', safe: 'No clear signs' };

function cell(tag, text, attrs = {}) {
  const el = document.createElement(tag);
  el.textContent = text;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

function table(el, head, rows) {
  const thead = document.createElement('thead');
  const tr = document.createElement('tr');
  head.forEach((h) => tr.append(cell('th', h, { scope: 'col' })));
  thead.append(tr);
  const tbody = document.createElement('tbody');
  for (const r of rows) {
    const row = document.createElement('tr');
    r.forEach((c, i) => {
      if (c instanceof Node) {
        const td = document.createElement('td');
        td.append(c);
        row.append(td);
      } else row.append(cell(i === 0 ? 'th' : 'td', String(c), i === 0 ? { scope: 'row' } : {}));
    });
    tbody.append(row);
  }
  el.append(thead, tbody);
}

function tag(v) {
  return cell('span', LABEL[v], { class: `tag t-${v}` });
}

async function main() {
  const m = await (await fetch('/metrics.json')).json();
  const h = m.headline;
  const k = m.results.karanverma19?.combined;
  $('headline').textContent = `Caught ${h.caught} of ${h.scams} scam-style messages. Wrongly flagged ${h.false_alarms} of ${h.genuine} genuine messages. Probably optimistic: see below.`;
  $('headline-hi').textContent = k ? `बाहर से लिए 120 मैसेज में: 60 ठगी वाले मैसेज में से ${k.flagged} पकड़े, 60 सही मैसेज में से ${k.false_alarms} को ग़लती से ख़तरनाक बताया। हमारे लिखे 60 मैसेज में: ${h.caught}/30 पकड़े, ${h.false_alarms}/30 ग़लत चेतावनी।` : '';
  $('commit').textContent = m.frozen_test_commit.slice(0, 7);

  if (k) {
    $('external').textContent = `Caught ${k.flagged} of ${k.scams} scam messages (${k.red} of them as "Likely scam"). Wrongly flagged ${k.false_alarms} of ${k.genuine} genuine messages.`;
  }

  const rows = [];
  const names = { handwritten: 'Our 60 hand-written', karanverma19: 'External 120 (karanverma19)' };
  const modes = { rules: 'Rules only', model: 'Model only', combined: 'Rules + model (what the app uses)' };
  for (const [set, label] of Object.entries(names)) {
    const r = m.results[set];
    if (!r) continue;
    for (const [mode, ml] of Object.entries(modes)) {
      const x = r[mode];
      rows.push([`${label}: ${ml}`, `${x.flagged}/${x.scams} (${pct(x.flagged, x.scams)}%)`, `${x.red}/${x.scams}`, `${x.false_alarms}/${x.genuine} (${pct(x.false_alarms, x.genuine)}%)`]);
    }
  }
  table($('ablation'), ['Test', 'Scams caught', 'Of those, "Likely scam"', 'Genuine wrongly flagged'], rows);

  const lrows = [];
  for (const [set, label] of Object.entries(names)) {
    const by = m.results[set]?.combined_by_language;
    if (!by) continue;
    for (const [lang, x] of Object.entries(by)) {
      lrows.push([`${label}: ${lang}`, `${x.flagged}/${x.scams}`, `${x.false_alarms}/${x.genuine}`]);
    }
  }
  table($('bylang'), ['Test set and language', 'Scams caught', 'Genuine wrongly flagged'], lrows);

  const lo = m.model_leave_one_topic_out;
  const rd = m.results.ridham_dev?.rules;
  const parts = [];
  if (lo) {
    parts.push(
      `Model alone on synthetic Indian messages, hiding one whole topic at a time while training (e.g. train without any electricity-bill messages, then test on them): AUC ${lo.auc.toFixed(2)}, caught ${pct(lo.recall, 1)}% of scams, wrongly flagged ${pct(lo.false_alarm_rate, 1)}% of genuine look-alikes. The high false-alarm rate here is why the model is never allowed to decide alone.`,
    );
  }
  if (rd) {
    parts.push(
      `Rules alone on the same 1,580 synthetic messages: caught ${rd.flagged}/${rd.scams} (${pct(rd.flagged, rd.scams)}%), wrongly flagged ${rd.false_alarms}/${rd.genuine} (${pct(rd.false_alarms, rd.genuine)}%). We looked at this set while improving the rules, so treat it as a development check, not a test.`,
    );
  }
  $('synthetic').textContent = parts.join(' ');

  table(
    $('all'),
    ['Id', 'Message', 'Really', 'Sahayak said', 'Rules only', 'Model only'],
    m.handwritten_messages.map((x) => [x.id, x.text, x.scam ? 'Scam-style' : 'Genuine', tag(x.combined), tag(x.rules), tag(x.model)]),
  );
}

main().catch(() => {
  $('headline').textContent = 'Could not load the results. Please reload the page.';
});
registerSW();

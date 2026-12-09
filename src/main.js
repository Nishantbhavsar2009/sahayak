import { STRINGS, getLang, setLang, applyStatic } from './i18n.js';
import { classify, mainAdvice, modelLevel } from './classify.js';
import { SAMPLES } from './samples.js';
import { speak, stopSpeaking, isSpeaking, speechSupported, hasVoiceFor } from './speech.js';
import { registerSW } from './sw-register.js';

const $ = (id) => document.getElementById(id);
let lang = getLang();
let model = null;
let modelFailed = false;
let last = null; // last classification result

async function loadModel() {
  try {
    const res = await fetch('/model.json');
    if (!res.ok) throw new Error(String(res.status));
    model = await res.json();
  } catch {
    modelFailed = true;
  }
}
const modelReady = loadModel();
// Never make someone wait long for the model: after 4 s, check with the rules only.
const modelOrTimeout = Promise.race([modelReady, new Promise((r) => setTimeout(r, 4000))]);
let ocrToken = 0;

function t() {
  return STRINGS[lang];
}

function renderSamples() {
  const ul = $('samples');
  ul.replaceChildren();
  SAMPLES.forEach((s, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.dataset.sample = s.id;
    b.textContent = `${t().sampleLabel(i + 1)}: ${s.title[lang]}`;
    b.addEventListener('click', () => {
      $('message').value = s.text;
      runCheck();
    });
    li.append(b);
    ul.append(li);
  });
}

/** Build the message with <mark> around flagged spans, using text nodes only (no innerHTML). */
function renderMarked(original, hits) {
  const spans = hits.filter((h) => h.kind === 'scam').flatMap((h) => h.spans).filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [s, e] of spans) {
    const lastSpan = merged[merged.length - 1];
    if (lastSpan && s <= lastSpan[1]) lastSpan[1] = Math.max(lastSpan[1], e);
    else merged.push([s, e]);
  }
  const box = $('marked');
  box.replaceChildren();
  let pos = 0;
  for (const [s, e] of merged) {
    if (s > pos) box.append(document.createTextNode(original.slice(pos, s)));
    const m = document.createElement('mark');
    m.textContent = original.slice(s, e);
    box.append(m);
    pos = e;
  }
  if (pos < original.length) box.append(document.createTextNode(original.slice(pos)));
  return merged.length;
}

function renderResult(r) {
  const s = t();
  const v = r.verdict;
  const box = $('verdict');
  box.className = `verdict v-${v}`;
  box.querySelector('.verdict-icon').textContent = v === 'scam' ? '⛔' : v === 'careful' ? '⚠️' : '✅';
  box.querySelector('.verdict-word').textContent = s.verdict[v];
  const anyFlag = r.rules.hits.some((h) => h.kind === 'scam');
  box.querySelector('.verdict-line').textContent = v === 'safe' && anyFlag ? s.verdictLine.safeMinor : s.verdictLine[v];

  $('main-advice').textContent = v === 'safe' ? s.advice.safe : s.advice[mainAdvice(r)];

  const bad = r.rules.hits.filter((h) => h.kind === 'scam').sort((a, b) => b.weight - a.weight);
  const good = r.rules.hits.filter((h) => h.kind === 'safe');
  const ul = $('reasons');
  ul.replaceChildren();
  if (!bad.length) {
    const li = document.createElement('li');
    li.textContent = s.whyNone;
    ul.append(li);
  }
  for (const h of bad) {
    const li = document.createElement('li');
    li.textContent = h.reason[lang];
    ul.append(li);
  }
  $('good-wrap').hidden = good.length === 0;
  const gl = $('good');
  gl.replaceChildren();
  for (const h of good) {
    const li = document.createElement('li');
    li.textContent = h.reason[lang];
    gl.append(li);
  }
  $('model-line').textContent = r.probability == null ? s.modelOff : s.modelLine(modelLevel(r.probability));

  const n = renderMarked(r.rules.original, r.rules.hits);
  if (!n) $('marked').append(document.createTextNode(''));
  $('marked').setAttribute('aria-label', n ? s.highlightHeading : s.highlightNone);

  $('result').hidden = false;
}

function speechText(r, l = lang) {
  const s = STRINGS[l];
  const v = r.verdict;
  const anyFlag = r.rules.hits.some((h) => h.kind === 'scam');
  const parts = [s.verdict[v] + '.', v === 'safe' && anyFlag ? s.verdictLine.safeMinor : s.verdictLine[v]];
  const bad = r.rules.hits.filter((h) => h.kind === 'scam').sort((a, b) => b.weight - a.weight).slice(0, 3);
  for (const h of bad) parts.push(h.reason[l]);
  parts.push(s.doHeading + ': ' + (v === 'safe' ? s.advice.safe : s.advice[mainAdvice(r)]));
  // The reporting routes are always read out, whatever the verdict.
  parts.push(s.lostHeading + ' ' + s.lostBody);
  parts.push(s.noLossHeading + ' ' + s.noLossBody);
  return parts.join(' ');
}

async function runCheck() {
  const text = $('message').value;
  const err = $('form-error');
  stopSpeaking();
  updateSpeakButton();
  if (!text.trim()) {
    err.textContent = t().emptyInput;
    err.hidden = false;
    $('message').setAttribute('aria-invalid', 'true');
    $('message').focus();
    return;
  }
  err.hidden = true;
  $('message').removeAttribute('aria-invalid');
  await modelOrTimeout;
  const result = classify(text, modelFailed ? null : model);
  if (result.verdict === 'empty') {
    err.textContent = t().emptyInput;
    err.hidden = false;
    $('message').focus();
    return;
  }
  last = result;
  renderResult(last);
  $('result').focus();
  $('result').scrollIntoView({ behavior: 'auto', block: 'start' });
}

function updateSpeakButton() {
  $('speak-label').textContent = isSpeaking() ? t().stopReading : t().readAloud;
}

function applyLanguage() {
  applyStatic(lang);
  renderSamples();
  if (last && !$('result').hidden) renderResult(last);
  updateSpeakButton();
  $('speak-note').hidden = true;
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  runCheck();
});
$('clear').addEventListener('click', () => {
  $('message').value = '';
  $('result').hidden = true;
  $('form-error').hidden = true;
  $('ocr-status').textContent = '';
  ocrToken++;
  stopSpeaking();
  last = null;
  $('message').focus();
});
$('lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'hi' : 'en';
  setLang(lang);
  stopSpeaking();
  applyLanguage();
});
$('speak').addEventListener('click', () => {
  const note = $('speak-note');
  if (!speechSupported()) {
    note.textContent = t().noSpeech;
    note.hidden = false;
    return;
  }
  if (isSpeaking()) {
    stopSpeaking();
    updateSpeakButton();
    return;
  }
  if (!last) return;
  // No Hindi voice on this phone: read the English version instead of Hindi text with an English voice.
  const useEnglish = lang === 'hi' && hasVoiceFor('hi') === false;
  const { fellBack } = speak(speechText(last, useEnglish ? 'en' : lang), useEnglish ? 'en' : lang, updateSpeakButton);
  note.textContent = useEnglish || fellBack ? t().noHindiVoice : '';
  note.hidden = !(useEnglish || fellBack);
  updateSpeakButton();
});
$('shot').addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const token = ++ocrToken;
  const input = $('shot');
  input.disabled = true;
  const status = $('ocr-status');
  status.textContent = t().ocrLoading;
  try {
    const { readImage } = await import('./ocr.js');
    const text = await readImage(file, (p) => {
      if (token === ocrToken) status.textContent = `${t().ocrLoading} ${Math.round(p * 100)}%`;
    });
    if (token !== ocrToken) return; // cleared or replaced while reading
    if (!text.trim()) {
      status.textContent = t().ocrEmpty;
      return;
    }
    $('message').value = text.trim().slice(0, 5000);
    hideResult();
    status.textContent = t().ocrDone;
    $('message').focus();
  } catch (err) {
    console.error(err);
    if (token === ocrToken) status.textContent = t().ocrFail;
  } finally {
    input.disabled = false;
  }
});
// An edited message makes the old result out of date, so hide it until "Check" is pressed again.
$('message').addEventListener('input', hideResult);

function hideResult() {
  if ($('result').hidden) return;
  $('result').hidden = true;
  stopSpeaking();
  updateSpeakButton();
  last = null;
}

applyLanguage();
registerSW(() => {
  $('offline').hidden = false;
});

// Read-aloud with the Web Speech API. Voices load asynchronously, so we wait for `voiceschanged`.
let voices = [];
let speaking = false;

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

function loadVoices() {
  if (!speechSupported()) return;
  voices = window.speechSynthesis.getVoices();
}
if (speechSupported()) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

function pickVoice(prefix) {
  return voices.find((v) => v.lang.toLowerCase().replace('_', '-') === prefix + '-in') || voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
}

/**
 * Speak `text` in Hindi or English. If no Hindi voice exists, fall back to an English voice.
 * @returns {{ fellBack: boolean }}
 */
export function speak(text, lang, onChange) {
  if (!speechSupported()) return { fellBack: false };
  loadVoices();
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  let fellBack = false;
  if (lang === 'hi') {
    const v = pickVoice('hi');
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else if (voices.length) {
      fellBack = true;
      const en = pickVoice('en');
      if (en) u.voice = en;
      u.lang = en ? en.lang : 'en-IN';
    } else {
      u.lang = 'hi-IN'; // voices not listed yet; let the browser choose
    }
  } else {
    const v = pickVoice('en');
    if (v) u.voice = v;
    u.lang = v ? v.lang : 'en-IN';
  }
  u.rate = 0.9; // a little slower for older listeners
  u.onend = u.onerror = () => {
    speaking = false;
    onChange?.();
  };
  speaking = true;
  window.speechSynthesis.speak(u);
  return { fellBack };
}

/** true / false if the voice list is known, null if the browser has not listed its voices yet. */
export function hasVoiceFor(prefix) {
  if (!speechSupported()) return false;
  loadVoices();
  if (!voices.length) return null;
  return !!pickVoice(prefix);
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
  speaking = false;
}

export function isSpeaking() {
  return speaking;
}

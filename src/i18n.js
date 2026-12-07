// All user-facing strings in English and Hindi.
// The Hindi was written by the build team and still needs a review by a native speaker (see HINDI_REVIEW in the hand-off).
// Helpline facts re-checked on 7 Dec 2026 on i4c.mha.gov.in and sancharsaathi.gov.in.

export const STRINGS = {
  en: {
    title: 'Sahayak: is this message a scam?',
    tagline: 'Paste a message you got on SMS or WhatsApp. Sahayak tells you if it looks like a scam, and what to do.',
    privacy: 'Private: the message is checked on this phone. Nothing is sent anywhere.',
    skip: 'Skip to the message box',
    langButton: 'हिंदी में देखें',
    langButtonLabel: 'Switch to Hindi',
    accuracyLink: 'How accurate is this?',
    homeLink: 'Back to the checker',
    inputLabel: 'Paste or type the message here',
    inputHint: 'Tip: press and hold in the box, then tap "Paste".',
    check: 'Check this message',
    clear: 'Clear',
    screenshot: 'Read a screenshot',
    screenshotHint: 'Pick a screenshot of the message. The text is read on this phone (first time: downloads about 8 MB).',
    examples: 'Try an example message',
    examplesNote: 'These examples are made up for practice. Some are scams, some are real-looking genuine messages.',
    ocrLoading: 'Reading the screenshot…',
    ocrDone: 'Done. Check the text below, fix any mistakes, then press "Check this message".',
    ocrFail: 'Sorry, the screenshot could not be read. Please type or paste the message instead.',
    ocrEmpty: 'No text was found in that picture.',
    emptyInput: 'Please paste or type a message first.',
    resultHeading: 'Result',
    verdict: { scam: 'Likely scam', careful: 'Be careful', safe: 'Looks safe' },
    verdictLine: {
      scam: 'This message has clear signs of a scam. Do not reply, click, call or pay.',
      careful: 'Some things in this message are worrying. Check with the real company before doing anything.',
      safe: 'Sahayak found no scam signs. That does not prove it is safe, so stay alert.',
    },
    whyHeading: 'Why Sahayak thinks so',
    whyNone: 'No red flags were found.',
    goodSigns: 'Signs that it may be genuine',
    highlightHeading: 'The worrying words are marked in the message',
    highlightNone: 'Nothing was marked in this message.',
    modelLine: (pct) => `Our trained computer model says this message is ${pct}% similar to the scam messages it learned from.`,
    modelOff: 'The computer model could not load, so only the red-flag rules were used.',
    doHeading: 'What to do now',
    advice: {
      otp: 'Never share an OTP, PIN, CVV or password. Not even with someone who says they are from your bank.',
      app: 'Do not install anything from this message. Delete it.',
      police: 'Cut the call. Police, CBI and courts never arrest anyone on a phone or video call. Tell your family.',
      family: 'Before sending any money, call your family member on their old, saved number.',
      pay: 'Do not pay any money. Real prizes, jobs and loans never ask you to pay a fee first.',
      call: 'Do not call the number in the message. Call the number printed on your bill, card or passbook.',
      link: 'Do not tap the link. If you are worried, open the official app yourself.',
      general: 'Do not reply or act on it. Ask a family member if you are not sure.',
      safe: 'It looks like a normal message. Still, never share an OTP or PIN with anyone.',
    },
    lostHeading: 'Already paid money or shared an OTP?',
    lostBody: 'Act fast. Call the cyber-fraud helpline 1930 (free, all of India), or report at cybercrime.gov.in. Also call your bank to block your card or account.',
    call1930: 'Call 1930 now',
    cyberLink: 'Report at cybercrime.gov.in',
    noLossHeading: 'No money lost?',
    noLossBody: 'Good. Do not reply. You can report the message on Chakshu (Sanchar Saathi website), then delete it and block the sender.',
    chakshuLink: 'Report on Chakshu (sancharsaathi.gov.in/sfc)',
    readAloud: 'Read aloud',
    stopReading: 'Stop reading',
    noHindiVoice: 'This phone has no Hindi voice, so it will read in English.',
    noSpeech: 'Read-aloud is not available on this browser.',
    offlineReady: 'Works without internet now.',
    installHint: 'Family tip: open your browser menu and choose "Add to Home screen" so this is one tap away.',
    footerHow: 'How it works: red-flag rules written for Indian scams, plus a small model we trained ourselves. It runs fully on your phone.',
    footerLimits: 'Sahayak can be wrong. It never replaces your bank, the police or 1930.',
    footerCredits: 'Credits and source code',
    sampleLabel: (n) => `Example ${n}`,
  },
  hi: {
    title: 'सहायक: क्या यह मैसेज ठगी है?',
    tagline: 'SMS या WhatsApp पर आया मैसेज यहाँ डालें। सहायक बताएगा कि यह ठगी जैसा लगता है या नहीं, और अब क्या करें।',
    privacy: 'निजी: मैसेज इसी फ़ोन पर जाँचा जाता है। कुछ भी कहीं नहीं भेजा जाता।',
    skip: 'सीधे मैसेज बॉक्स पर जाएँ',
    langButton: 'View in English',
    langButtonLabel: 'अंग्रेज़ी में बदलें',
    accuracyLink: 'यह कितना सही है?',
    homeLink: 'वापस जाँच पर',
    inputLabel: 'मैसेज यहाँ पेस्ट करें या लिखें',
    inputHint: 'तरीका: बॉक्स में उंगली दबाकर रखें, फिर "Paste" दबाएँ।',
    check: 'यह मैसेज जाँचें',
    clear: 'मिटाएँ',
    screenshot: 'स्क्रीनशॉट से पढ़ें',
    screenshotHint: 'मैसेज का स्क्रीनशॉट चुनें। लिखावट इसी फ़ोन पर पढ़ी जाती है (पहली बार लगभग 8 MB डाउनलोड होगा)।',
    examples: 'कोई उदाहरण मैसेज आज़माएँ',
    examplesNote: 'ये उदाहरण अभ्यास के लिए बनाए गए हैं। कुछ ठगी वाले हैं, कुछ असली जैसे सही मैसेज हैं।',
    ocrLoading: 'स्क्रीनशॉट पढ़ा जा रहा है…',
    ocrDone: 'हो गया। नीचे लिखावट देख लें, कोई गलती हो तो ठीक करें, फिर "यह मैसेज जाँचें" दबाएँ।',
    ocrFail: 'माफ़ कीजिए, स्क्रीनशॉट पढ़ा नहीं जा सका। कृपया मैसेज लिखें या पेस्ट करें।',
    ocrEmpty: 'इस तस्वीर में कोई लिखावट नहीं मिली।',
    emptyInput: 'पहले कोई मैसेज पेस्ट करें या लिखें।',
    resultHeading: 'नतीजा',
    verdict: { scam: 'शायद ठगी है', careful: 'सावधान रहें', safe: 'ठीक लगता है' },
    verdictLine: {
      scam: 'इस मैसेज में ठगी के साफ़ निशान हैं। जवाब न दें, लिंक न दबाएँ, फ़ोन न करें, पैसे न दें।',
      careful: 'इस मैसेज में कुछ बातें चिंता वाली हैं। कुछ भी करने से पहले असली कंपनी से पूछ लें।',
      safe: 'सहायक को ठगी का कोई निशान नहीं मिला। फिर भी यह पक्का नहीं है, सावधान रहें।',
    },
    whyHeading: 'सहायक ऐसा क्यों कह रहा है',
    whyNone: 'कोई ख़तरे का निशान नहीं मिला।',
    goodSigns: 'असली होने के निशान',
    highlightHeading: 'मैसेज में चिंता वाले शब्दों पर निशान लगाया गया है',
    highlightNone: 'इस मैसेज में किसी शब्द पर निशान नहीं लगा।',
    modelLine: (pct) => `हमारे सिखाए हुए कंप्यूटर मॉडल के अनुसार यह मैसेज ${pct}% तक उन ठगी वाले मैसेज जैसा है जिनसे उसने सीखा।`,
    modelOff: 'कंप्यूटर मॉडल लोड नहीं हो पाया, इसलिए सिर्फ़ नियमों से जाँच हुई।',
    doHeading: 'अब क्या करें',
    advice: {
      otp: 'OTP, PIN, CVV या पासवर्ड कभी किसी को न बताएँ। बैंक वाला बनकर कोई पूछे, तब भी नहीं।',
      app: 'इस मैसेज से कोई ऐप या फ़ाइल न डालें। मैसेज मिटा दें।',
      police: 'कॉल काट दें। पुलिस, CBI या कोर्ट कभी फ़ोन या वीडियो कॉल पर गिरफ़्तार नहीं करते। परिवार को बताएँ।',
      family: 'पैसे भेजने से पहले परिवार वाले को उनके पुराने, सेव किए हुए नंबर पर फ़ोन करें।',
      pay: 'कोई पैसा न दें। असली इनाम, नौकरी या लोन में पहले फीस नहीं माँगी जाती।',
      call: 'मैसेज में दिए नंबर पर फ़ोन न करें। अपने बिल, कार्ड या पासबुक पर छपे नंबर पर फ़ोन करें।',
      link: 'लिंक न दबाएँ। चिंता हो तो ख़ुद असली ऐप खोलकर देखें।',
      general: 'जवाब न दें, कुछ न करें। पक्का न हो तो परिवार से पूछें।',
      safe: 'यह आम मैसेज लगता है। फिर भी OTP या PIN कभी किसी को न बताएँ।',
    },
    lostHeading: 'पैसे दे दिए या OTP बता दिया?',
    lostBody: 'जल्दी करें। साइबर ठगी हेल्पलाइन 1930 पर फ़ोन करें (मुफ़्त, पूरे भारत में), या cybercrime.gov.in पर शिकायत करें। अपने बैंक को भी फ़ोन करके कार्ड या खाता बंद करवाएँ।',
    call1930: 'अभी 1930 पर फ़ोन करें',
    cyberLink: 'cybercrime.gov.in पर शिकायत करें',
    noLossHeading: 'पैसे नहीं गए?',
    noLossBody: 'अच्छा है। जवाब न दें। आप यह मैसेज चक्षु (संचार साथी वेबसाइट) पर रिपोर्ट कर सकते हैं, फिर इसे मिटाकर भेजने वाले को ब्लॉक करें।',
    chakshuLink: 'चक्षु पर रिपोर्ट करें (sancharsaathi.gov.in/sfc)',
    readAloud: 'सुनें',
    stopReading: 'सुनना बंद करें',
    noHindiVoice: 'इस फ़ोन में हिंदी आवाज़ नहीं है, इसलिए अंग्रेज़ी में पढ़ा जाएगा।',
    noSpeech: 'इस ब्राउज़र में सुनने की सुविधा नहीं है।',
    offlineReady: 'अब बिना इंटरनेट के भी चलता है।',
    installHint: 'परिवार के लिए सुझाव: ब्राउज़र मेन्यू खोलें और "Add to Home screen" चुनें, ताकि यह एक बटन पर खुल जाए।',
    footerHow: 'यह कैसे काम करता है: भारतीय ठगी के लिए बनाए गए नियम, और हमारा ख़ुद सिखाया हुआ छोटा मॉडल। सब कुछ आपके फ़ोन पर ही चलता है।',
    footerLimits: 'सहायक ग़लत भी हो सकता है। यह आपके बैंक, पुलिस या 1930 की जगह नहीं लेता।',
    footerCredits: 'श्रेय और सोर्स कोड',
    sampleLabel: (n) => `उदाहरण ${n}`,
  },
};

const KEY = 'sahayak-lang';

export function getLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'en' || saved === 'hi') return saved;
  } catch { /* storage blocked */ }
  return (navigator.language || '').toLowerCase().startsWith('hi') ? 'hi' : 'en';
}

export function setLang(lang) {
  try { localStorage.setItem(KEY, lang); } catch { /* storage blocked */ }
}

/** Fill every [data-i18n] element with the string for `lang`. */
export function applyStatic(lang, root = document) {
  const s = STRINGS[lang];
  document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  for (const el of root.querySelectorAll('[data-i18n]')) {
    const v = s[el.dataset.i18n];
    if (typeof v === 'string') el.textContent = v;
  }
  for (const el of root.querySelectorAll('[data-i18n-label]')) {
    const v = s[el.dataset.i18nLabel];
    if (typeof v === 'string') el.setAttribute('aria-label', v);
  }
}

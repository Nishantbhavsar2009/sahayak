// All user-facing strings in English and Hindi.
// The Hindi was written by the build team and still needs a review by a native speaker (see HINDI_REVIEW in the hand-off).
// Helpline facts re-checked on 7 Dec 2026 on i4c.mha.gov.in and sancharsaathi.gov.in.

export const STRINGS = {
  en: {
    title: 'Sahayak: is this message a scam?',
    tagline: 'Paste a message you got on SMS or WhatsApp. Sahayak tells you if it looks like a scam, and what to do.',
    privacy: 'Private: the message is checked on this phone. It is not sent anywhere.',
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
    screenshotHint: 'Pick a screenshot of the message. The text is read on this phone. The first time, this needs internet to download about 8 MB.',
    examples: 'Try an example message',
    examplesNote: 'These examples are made up for practice. Some are scams, some are real-looking genuine messages.',
    ocrLoading: 'Reading the screenshot…',
    ocrDone: 'Done. Check the text below, fix any mistakes, then press "Check this message".',
    ocrFail: 'Sorry, the screenshot could not be read. Please type or paste the message instead.',
    ocrEmpty: 'No text was found in that picture.',
    emptyInput: 'Please paste or type a message first.',
    resultHeading: 'Result',
    verdict: { scam: 'Likely scam', careful: 'Be careful', safe: 'No clear scam signs' },
    verdictLine: {
      scam: 'This message has clear signs of a scam. Do not reply, click, call or pay.',
      careful: 'Some things in this message are worrying. Check with the real company before doing anything.',
      safe: 'Sahayak found no clear scam signs. That does not prove it is safe, so stay alert.',
      safeMinor: 'Sahayak found only small warning signs (listed below). That does not prove it is safe, so stay alert.',
    },
    whyHeading: 'Why Sahayak thinks so',
    whyNone: 'No red flags were found.',
    goodSigns: 'Signs that it may be genuine',
    highlightHeading: 'The worrying words are marked in the message',
    highlightNone: 'Nothing was marked in this message.',
    modelLine: (level) => `Second opinion from our small trained model (experimental): ${{ high: 'HIGH', medium: 'MEDIUM', low: 'LOW' }[level]} warning. It learned from example messages and can be wrong.`,
    modelOff: 'The computer model could not load, so only the red-flag rules were used.',
    doHeading: 'What to do now',
    advice: {
      otp: 'Never share an OTP, PIN, CVV or password. Not even with someone who says they are from your bank.',
      app: 'Do not install anything from this message. Keep a screenshot of it, then report it (see below).',
      blackmail: 'Do not pay and stop replying. Save screenshots and the sender\'s number. Report it at cybercrime.gov.in or call 1930; you can also go to the police. It is not your fault.',
      police: 'Cut the call. Police, CBI and courts never arrest anyone on a phone or video call. Tell your family.',
      family: 'Before sending any money, call your family member on their old, saved number.',
      pay: 'Do not pay. A demand to pay first, in a message you did not expect, is a common scam trick.',
      call: 'Do not call the number in the message. If you are worried, call the number printed on your bill, card or passbook.',
      link: 'Do not tap the link. If you are worried, open the official app yourself.',
      general: 'Do not reply or act on it. Ask a family member if you are not sure.',
      safe: 'It looks like a normal message. Still, never share an OTP or PIN with anyone. If it mentions a payment you did not make, call your bank\'s official number.',
    },
    lostHeading: 'Already paid money or shared an OTP?',
    lostBody: 'Act fast. Call the cyber-fraud helpline 1930 (free, all of India) or report at cybercrime.gov.in. Call your bank\'s official helpline at once to stop or block your card, UPI or net banking. Keep screenshots, the sender\'s number and transaction IDs.',
    call1930: 'Call 1930 now',
    cyberLink: 'Report at cybercrime.gov.in',
    noLossHeading: 'No money lost?',
    noLossBody: 'Do not reply, click or pay. Keep a screenshot and the sender\'s number. You can report the message on Chakshu (Sanchar Saathi website), then block the sender. If someone is threatening or blackmailing you, report at cybercrime.gov.in or call 1930 even if you have not paid.',
    chakshuLink: 'Report on Chakshu (sancharsaathi.gov.in/sfc)',
    readAloud: 'Read aloud',
    stopReading: 'Stop reading',
    noHindiVoice: 'This phone has no Hindi voice, so the result is read in English.',
    noSpeech: 'Read-aloud is not available on this browser.',
    offlineReady: 'Text checking now works without internet.',
    installHint: 'Family tip: open your browser menu and choose "Add to Home screen" so this is one tap away.',
    footerHow: 'How it works: red-flag rules written for Indian scams, plus a small model we trained ourselves. Both run on your phone.',
    footerLimits: 'Sahayak can be wrong. It never replaces your bank, the police or 1930.',
    footerCredits: 'Credits and source code',
    sampleLabel: (n) => `Example ${n}`,
  },
  hi: {
    title: 'सहायक: क्या यह मैसेज ठगी है?',
    tagline: 'SMS या WhatsApp पर आया मैसेज यहाँ डालें। सहायक बताएगा कि यह ठगी जैसा लगता है या नहीं, और अब क्या करें।',
    privacy: 'मैसेज आपके फ़ोन पर ही जाँचा जाता है। यह कहीं नहीं भेजा जाता।',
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
    screenshotHint: 'मैसेज का स्क्रीनशॉट चुनें। लिखावट इसी फ़ोन पर पढ़ी जाती है। पहली बार इसके लिए इंटरनेट चाहिए (लगभग 8 MB डाउनलोड होगा)।',
    examples: 'कोई उदाहरण मैसेज आज़माएँ',
    examplesNote: 'ये उदाहरण अभ्यास के लिए बनाए गए हैं। कुछ ठगी वाले हैं, कुछ आम सही मैसेज जैसे हैं।',
    ocrLoading: 'स्क्रीनशॉट पढ़ा जा रहा है…',
    ocrDone: 'हो गया। नीचे लिखावट देख लें, कोई गलती हो तो ठीक करें, फिर "यह मैसेज जाँचें" दबाएँ।',
    ocrFail: 'माफ़ कीजिए, स्क्रीनशॉट पढ़ा नहीं जा सका। कृपया मैसेज लिखें या पेस्ट करें।',
    ocrEmpty: 'इस तस्वीर में कोई लिखावट नहीं मिली।',
    emptyInput: 'पहले कोई मैसेज पेस्ट करें या लिखें।',
    resultHeading: 'नतीजा',
    verdict: { scam: 'शायद ठगी है', careful: 'सावधान रहें', safe: 'ठगी के साफ़ संकेत नहीं' },
    verdictLine: {
      scam: 'इस मैसेज में ठगी के साफ़ निशान हैं। जवाब न दें, लिंक न दबाएँ, मैसेज में दिए नंबर पर फ़ोन न करें, पैसे न दें।',
      careful: 'इस मैसेज में कुछ बातें चिंता वाली हैं। कुछ भी करने से पहले असली कंपनी से पूछ लें।',
      safe: 'सहायक को ठगी के साफ़ संकेत नहीं मिले। इसका मतलब यह पक्का नहीं कि मैसेज सुरक्षित है, सावधान रहें।',
      safeMinor: 'सहायक को सिर्फ़ छोटे चेतावनी संकेत मिले (नीचे देखें)। इसका मतलब यह पक्का नहीं कि मैसेज सुरक्षित है, सावधान रहें।',
    },
    whyHeading: 'सहायक ऐसा क्यों कह रहा है',
    whyNone: 'कोई ख़तरे का निशान नहीं मिला।',
    goodSigns: 'असली होने के निशान',
    highlightHeading: 'मैसेज में चिंता वाले शब्दों पर निशान लगाया गया है',
    highlightNone: 'इस मैसेज में किसी शब्द पर निशान नहीं लगा।',
    modelLine: (level) => `हमारे छोटे सिखाए हुए मॉडल की दूसरी राय (प्रयोग के तौर पर): ${{ high: 'ऊँची', medium: 'मध्यम', low: 'कम' }[level]} चेतावनी। इसने उदाहरण मैसेज से सीखा है और ग़लत भी हो सकता है।`,
    modelOff: 'कंप्यूटर मॉडल लोड नहीं हो पाया, इसलिए सिर्फ़ नियमों से जाँच हुई।',
    doHeading: 'अब क्या करें',
    advice: {
      otp: 'OTP, PIN, CVV या पासवर्ड कभी किसी को न बताएँ। बैंक वाला बनकर कोई पूछे, तब भी नहीं।',
      app: 'इस मैसेज से कोई ऐप या फ़ाइल न डालें। मैसेज का स्क्रीनशॉट रखें, फिर रिपोर्ट करें (नीचे देखें)।',
      blackmail: 'पैसे न दें और जवाब देना बंद करें। स्क्रीनशॉट और भेजने वाले का नंबर संभालकर रखें। cybercrime.gov.in पर शिकायत करें या 1930 पर फ़ोन करें; आप पुलिस के पास भी जा सकते हैं। इसमें आपकी कोई ग़लती नहीं है।',
      police: 'कॉल काट दें। पुलिस, CBI या कोर्ट कभी फ़ोन या वीडियो कॉल पर गिरफ़्तार नहीं करते। परिवार को बताएँ।',
      family: 'पैसे भेजने से पहले परिवार वाले को उनके पुराने, सेव किए हुए नंबर पर फ़ोन करें।',
      pay: 'पैसे न दें। अचानक आए मैसेज में पहले पैसे भरने की माँग ठगी की आम चाल है।',
      call: 'मैसेज में दिए नंबर पर फ़ोन न करें। चिंता हो तो अपने बिल, कार्ड या पासबुक पर छपे नंबर पर फ़ोन करें।',
      link: 'लिंक न दबाएँ। चिंता हो तो ख़ुद असली ऐप खोलकर देखें।',
      general: 'जवाब न दें, कुछ न करें। पक्का न हो तो परिवार से पूछें।',
      safe: 'यह आम मैसेज लगता है। फिर भी OTP या PIN कभी किसी को न बताएँ। अगर इसमें ऐसे भुगतान की बात है जो आपने नहीं किया, तो बैंक के आधिकारिक नंबर पर फ़ोन करें।',
    },
    lostHeading: 'पैसे दे दिए या OTP बता दिया?',
    lostBody: 'जल्दी करें। साइबर ठगी हेल्पलाइन 1930 पर फ़ोन करें (मुफ़्त, पूरे भारत में) या cybercrime.gov.in पर शिकायत करें। अपने बैंक के आधिकारिक हेल्पलाइन नंबर पर तुरंत फ़ोन करके कार्ड, UPI या नेट बैंकिंग रुकवाएँ। स्क्रीनशॉट, भेजने वाले का नंबर और ट्रांज़ैक्शन ID संभालकर रखें।',
    call1930: 'अभी 1930 पर फ़ोन करें',
    cyberLink: 'cybercrime.gov.in पर शिकायत करें',
    noLossHeading: 'पैसे नहीं गए?',
    noLossBody: 'जवाब न दें, लिंक न दबाएँ, पैसे न दें। मैसेज का स्क्रीनशॉट और भेजने वाले का नंबर संभालकर रखें। आप यह मैसेज चक्षु (संचार साथी वेबसाइट) पर रिपोर्ट कर सकते हैं, फिर भेजने वाले को ब्लॉक करें। अगर कोई धमका रहा है या ब्लैकमेल कर रहा है, तो पैसे न दिए हों तब भी cybercrime.gov.in पर शिकायत करें या 1930 पर फ़ोन करें।',
    chakshuLink: 'चक्षु पर रिपोर्ट करें (sancharsaathi.gov.in/sfc)',
    readAloud: 'सुनें',
    stopReading: 'सुनना बंद करें',
    noHindiVoice: 'इस फ़ोन में हिंदी आवाज़ नहीं है, इसलिए नतीजा अंग्रेज़ी में सुनाया जा रहा है।',
    noSpeech: 'इस ब्राउज़र में सुनने की सुविधा नहीं है।',
    offlineReady: 'अब मैसेज की जाँच बिना इंटरनेट के भी होती है।',
    installHint: 'परिवार के लिए सुझाव: ब्राउज़र मेन्यू खोलें और "Add to Home screen" चुनें, ताकि यह एक बटन पर खुल जाए।',
    footerHow: 'यह कैसे काम करता है: भारतीय ठगी के लिए बनाए गए नियम, और हमारा ख़ुद सिखाया हुआ छोटा मॉडल। दोनों आपके फ़ोन पर ही चलते हैं।',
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

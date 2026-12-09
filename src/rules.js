// Explainable red-flag rules for Indian scam messages (English, Hindi in Devanagari, Hinglish).
// Every rule works on normalised text (see normalize.js) and returns highlight spans in the
// original message, a weight, and a plain-language reason in English and Hindi.
//
// kind 'scam' adds weight; kind 'safe' subtracts it. `strong` rules force "Likely scam"
// whatever the classifier says (asking for an OTP/PIN, a PIN to *receive* money, an .apk file,
// "digital arrest", remote-control apps).

import { normalizeWithMap } from './normalize.js';

// Negation words. A match is ignored if one of these appears inside the match or earlier in the same
// clause (within ~30 characters): "do not share your OTP", "OTP kisi ko mat batana", "ओटीपी किसी को न बताएं".
const NEG_WORD = /(^|[^a-z\u0900-\u097f])(do not|don't|dont|never|not|mat|na|nahi|nahin|naa|kabhi nahi|मत|न|नहीं|ना|कभी नहीं)(?=$|[^a-z\u0900-\u097f])/u;
// Words that show the message is a *warning about* a scam, not the scam itself.
const WARNING_WORD = /(beware|scam|fraud|alert:? never|savdhan|saavdhan|dhokha|thagi|सावधान|ठगी|धोखा|फ़्रॉड|फ्रॉड)/u;
const CLAUSE_END = /[.!?।\n]/u;

/** The clause (sentence piece) around [s, e): from the last sentence break before s to the next one after e. */
function clauseAround(text, s, e) {
  let a = s;
  while (a > 0 && !CLAUSE_END.test(text[a - 1])) a--;
  let b = e;
  while (b < text.length && !CLAUSE_END.test(text[b])) b++;
  return [a, b];
}

// Shared pieces for "asks for a secret" patterns, in English, Hinglish and Hindi, mixed freely.
const L = '(?<![a-z0-9])';
const R = '(?![a-z0-9])';
const CRED = `${L}(otp|o\\.t\\.p|upi pin|atm pin|pin(?! ?code)|cvv|password|passcode|verification code|ओटीपी|पिन|सीवीवी|पासवर्ड)${R}`;
const ASK_EN = `${L}(share|tell|send|give|provide|forward|read out|confirm|batao|bataiye|batayiye|bataye|batayein|bata do|bata dijiye|bhejo|bhejiye|bhej do|bhej de|bhejde|share karo|share karein|share kijiye|share kar do)${R}`;
const ASK_HI = '(बताएं|बताएँ|बताइए|बताइये|बताओ|बता दें|भेजें|भेजिए|भेजो|भेज दें|शेयर करें|शेयर कीजिए|व्हाट्सएप करें|साझा करें|दे दें|दीजिए)';

/** @typedef {{en: string, hi: string}} Bi */
/**
 * @typedef {Object} Rule
 * @property {string} id
 * @property {'scam'|'safe'} kind
 * @property {number} weight
 * @property {boolean} [strong]
 * @property {string} [advice]  key into ADVICE in i18n.js
 * @property {string[]} [any]   match if any pattern matches
 * @property {string[][]} [all] every group must match (each group is an "any" list)
 * @property {boolean} [negationGuard] ignore a match preceded by "do not / mat / मत"
 * @property {Bi} reason
 */

/** @type {Rule[]} */
export const RULES = [
  // ---------- strong rules ----------
  {
    id: 'asks_otp',
    kind: 'scam',
    weight: 5,
    strong: true,
    advice: 'otp',
    negationGuard: true,
    // Delivery OTPs are meant to be told to the delivery person at your door.
    excludeClause: String.raw`only (with|to) (the |your )?delivery (agent|partner|boy|person|executive)|delivery (agent|partner|boy|person) at (your|the) door`,
    any: [
      `${ASK_EN}[^.!?।\\n]{0,40}${CRED}`,
      `${CRED}[^.!?।\\n]{0,50}(${ASK_EN}|${ASK_HI}|${L}(with|to) (our|the) (executive|agent|officer|customer care)${R})`,
      `${ASK_HI.slice(0, -1)}|मुझे)[^.!?।\\n]{0,10}${CRED}`,
      String.raw`\b(otp|pin)\b[^.!?।]{0,40}\b(whatsapp|sms) (karein|karo|kare|this number|to)`,
      String.raw`\breply (back )?with\b[^.!?।]{0,20}\b(otp|code|pin)\b`,
      String.raw`\b(verify|verifying|confirm)\b[^.!?।]{0,30}\b(security|verification|6-digit|6 digit)? ?code sent to you`,
      String.raw`\b(code|otp)\b[^.!?।]{0,40}\b(bhej de|bhejde|bhej do|forward kar)`,
    ],
    reason: {
      en: 'It asks you to share an OTP, PIN or password. Your bank will not ask for these by message or call.',
      hi: 'इसमें आपसे OTP, PIN या पासवर्ड माँगा गया है। बैंक मैसेज या कॉल पर यह नहीं माँगता।',
    },
  },
  {
    id: 'pin_to_receive',
    kind: 'scam',
    weight: 5,
    strong: true,
    advice: 'otp',
    any: [
      String.raw`\b(enter|put|type)\b[^.!?।]{0,20}\bupi pin\b[^.!?।]{0,40}\b(receive|get|credit|refund|cashback)`,
      String.raw`\b(receive|get|claim)\b[^.!?।]{0,60}\b(enter|put|approve)\b[^.!?।]{0,30}\b(upi )?pin\b`,
      String.raw`\bapprove\b[^.!?।]{0,30}\brequest\b[^.!?।]{0,40}\b(pin|receive|cashback|refund)`,
      String.raw`\b(accept|approve)\b[^.!?।]{0,10}\b(karke|kar ke|karo|kijiye)\b[^.!?।]{0,40}\bpin\b`,
      String.raw`\bpin\b[^.!?।]{0,20}\b(daal|dal|dalo|daalo|daal dijiye|enter kar)[^.!?।]{0,40}(paise|paisa|amount|refund)`,
      String.raw`(पिन डाल|पिन दर्ज)[^.!?।]{0,40}(पैसे|रुपये|राशि)`,
      String.raw`\bcollect request\b`,
    ],
    reason: {
      en: 'It asks for your UPI PIN to "receive" money. You never need a PIN to receive money, only to send it.',
      hi: 'इसमें पैसे "पाने" के लिए UPI PIN माँगा गया है। पैसे पाने के लिए PIN की ज़रूरत कभी नहीं होती, PIN सिर्फ़ पैसे भेजने में लगता है।',
    },
  },
  {
    id: 'apk_file',
    kind: 'scam',
    weight: 5,
    strong: true,
    advice: 'app',
    any: [String.raw`\.apk\b`, String.raw`\bapk (file|download)\b`, 'एपीके'],
    reason: {
      en: 'It asks you to install an app file (.apk) from a link. These apps can steal your money and messages.',
      hi: 'इसमें लिंक से ऐप फ़ाइल (.apk) डालने को कहा गया है। ऐसे ऐप आपके पैसे और मैसेज चुरा सकते हैं।',
    },
  },
  {
    id: 'digital_arrest',
    kind: 'scam',
    weight: 5,
    strong: true,
    advice: 'police',
    warningGuard: true,
    any: [
      String.raw`\bdigital(ly)? arrest`,
      'डिजिटल अरेस्ट',
      'डिजिटल गिरफ्तारी',
      String.raw`\barrest warrant\b`,
      String.raw`\bmoney laundering\b`,
      'मनी लॉन्ड्रिंग',
      String.raw`\b(mdma|narcotics|drugs)\b[^.!?।]{0,60}\b(parcel|package|courier)|\b(parcel|package|courier)\b[^.!?।]{0,80}\b(mdma|narcotics|drugs|passports)\b`,
      String.raw`\b(cbi|crime branch|cyber crime|narcotics bureau|ncb|enforcement directorate)\b[^.!?।]{0,80}\b(video call|arrest|case|warrant)`,
    ],
    reason: {
      en: 'It pretends to be police, CBI or a court and talks about arrest. There is no such thing as a "digital arrest": police do not arrest people over a phone or video call.',
      hi: 'इसमें पुलिस, CBI या कोर्ट बनकर गिरफ़्तारी की बात की गई है। "डिजिटल अरेस्ट" जैसी कोई चीज़ नहीं होती: पुलिस फ़ोन या वीडियो कॉल पर गिरफ़्तार नहीं करती।',
    },
  },
  {
    id: 'remote_access',
    kind: 'scam',
    weight: 5,
    strong: true,
    advice: 'app',
    warningGuard: true,
    any: [String.raw`\b(anydesk|any desk|teamviewer|quick ?support|rustdesk)\b`, String.raw`\bscreen ?shar(e|ing)\b`, 'एनी ?डेस्क', 'स्क्रीन शेयर'],
    reason: {
      en: 'It asks you to install a screen-sharing app. That lets a stranger control your phone.',
      hi: 'इसमें स्क्रीन-शेयर वाला ऐप डालने को कहा गया है। इससे कोई अजनबी आपका फ़ोन चला सकता है।',
    },
  },

  // ---------- scam patterns ----------
  {
    id: 'kyc_threat',
    kind: 'scam',
    weight: 3,
    advice: 'link',
    all: [
      [String.raw`\b(e-?kyc|kyc|pan card|pan|aadhaar|aadhar)\b`, 'केवाईसी', 'पैन', 'आधार'],
      [
        String.raw`\b(expir\w*|block\w*|suspend\w*|deactivat\w*|band|close|closed|update (now|immediately|today)|click)`,
        'बंद', 'ब्लॉक', 'अपडेट करने के लिए',
      ],
    ],
    reason: {
      en: 'It says your KYC, PAN or Aadhaar must be updated or your account will stop. Banks never do KYC through an SMS link.',
      hi: 'इसमें कहा गया है कि KYC, PAN या आधार अपडेट न करने पर खाता बंद हो जाएगा। बैंक कभी SMS लिंक से KYC नहीं करवाते।',
    },
  },
  {
    id: 'block_threat',
    kind: 'scam',
    weight: 2,
    advice: 'general',
    any: [
      String.raw`\b(account|a/c|card|wallet|sim|number|connection|yono|upi)\b[^.!?।]{0,50}\b(will be|has been|is|ho jayega|ho jaega|ho gaya|kar diya jayega|kar diya jaega)\b[^.!?।]{0,20}\b(blocked|suspended|deactivated|disconnected|closed|locked|block|band|kaat|cut)`,
      String.raw`\b(account|a/c|card|wallet|sim|number|connection|khata)\b[^.!?।]{0,40}\b(block|lock|band|bandh|suspend|deactivate|de-activate)\b ?(ho|kar|kar diya)? ?(raha hai|rahi hai|jayega|jaega|jayegi|jaegi|ho gaya|gaya|hoga|diya jayega)\b`,
      String.raw`(खाता|कार्ड|सिम|नंबर|कनेक्शन)[^.!?।]{0,40}(बंद|ब्लॉक|काट)[^.!?।]{0,10}(कर दिया जाएगा|हो जाएगा|किया जाएगा|हो गया)`,
    ],
    reason: {
      en: 'It threatens that your account, card, SIM or connection will be blocked or cut. Scammers use fear to rush you.',
      hi: 'इसमें धमकी है कि आपका खाता, कार्ड, सिम या कनेक्शन बंद हो जाएगा। ठग डर दिखाकर जल्दी करवाते हैं।',
    },
  },
  {
    id: 'utility_cut',
    kind: 'scam',
    weight: 3,
    advice: 'call',
    all: [
      [String.raw`\b(electricity|power|bijli|light|gas|lpg|connection)\b`, 'बिजली', 'गैस', 'कनेक्शन'],
      [String.raw`\b(disconnect\w*|cut|kaat|kat diya|katega)`, 'काट', 'कट'],
      [String.raw`\b(tonight|today|aaj|immediately|turant|officer|adhikari)\b`, 'आज', 'तुरंत', 'अधिकारी'],
    ],
    reason: {
      en: 'It says your electricity or gas will be cut today unless you act now. This threat is a very common scam; check your bill or the company\'s official app instead.',
      hi: 'इसमें कहा गया है कि अभी कुछ न किया तो आज बिजली या गैस कट जाएगी। यह धमकी बहुत आम ठगी है; इसकी जगह अपना बिल या कंपनी का असली ऐप देखें।',
    },
  },
  {
    id: 'call_mobile',
    kind: 'scam',
    weight: 1.5,
    advice: 'call',
    all: [
      [String.raw`(^|[^0-9x])(\+?91[ -]?)?[6-9][0-9]{9}([^0-9]|$)`],
      [String.raw`\b(call|contact|sampark|whatsapp|baat|reach|message)\b`, 'संपर्क', 'कॉल', 'व्हाट्सएप', 'बात करें'],
    ],
    reason: {
      en: 'It asks you to call or message a personal mobile number. Banks and power companies normally use official helpline numbers, so check the number yourself first.',
      hi: 'इसमें किसी निजी मोबाइल नंबर पर फ़ोन या मैसेज करने को कहा गया है। बैंक और बिजली कंपनियाँ आम तौर पर आधिकारिक हेल्पलाइन नंबर इस्तेमाल करती हैं, इसलिए पहले ख़ुद नंबर जाँचें।',
    },
  },
  {
    id: 'press_key',
    kind: 'scam',
    weight: 2,
    advice: 'call',
    any: [String.raw`\bpress [0-9]\b`, String.raw`[0-9] dabaye`, String.raw`[0-9] दबाएं`],
    reason: {
      en: 'It asks you to "press 1" to talk to someone. Recorded calls like this about parcels, police or your number are a common scam trick.',
      hi: 'इसमें "1 दबाएं" कहकर किसी से बात करवाने की बात है। पार्सल, पुलिस या नंबर बंद होने के बारे में ऐसी रिकॉर्ड की हुई कॉल ठगी की आम चाल है।',
    },
  },
  {
    id: 'telecom_block',
    kind: 'scam',
    weight: 3,
    advice: 'call',
    all: [
      [String.raw`\b(trai|dot|telecom department|department of telecom)\b`, 'ट्राई', 'दूरसंचार'],
      [String.raw`\b(block\w*|disconnect\w*|deactivat\w*|band|illegal)`, 'बंद', 'ब्लॉक'],
    ],
    reason: {
      en: 'It claims TRAI or the telecom department will block your number. TRAI does not call or message people to block numbers.',
      hi: 'इसमें कहा गया है कि TRAI या दूरसंचार विभाग आपका नंबर बंद कर देगा। TRAI लोगों को फ़ोन या मैसेज करके नंबर बंद नहीं करता।',
    },
  },
  {
    id: 'lottery_prize',
    kind: 'scam',
    weight: 2,
    advice: 'pay',
    any: [
      String.raw`\b(lottery|lucky draw|kbc|kaun banega crorepati|jackpot|lucky winner)\b`,
      String.raw`\byou (have )?won\b`,
      String.raw`\b(jeet gaye|jeet gayi|winner)\b`,
      String.raw`\b(aapne|apne)\b[^.!?।]{0,30}\b(jeeta|jeete|jeeti|jeet liya)`,
      'लॉटरी', 'लकी ड्रा', 'आपने [^.!?।]{0,30}जीत', 'इनाम',
      String.raw`\b(claim|redeem) (your )?(prize|reward|gift)`,
    ],
    reason: {
      en: 'It says you won a lottery or prize you never entered. Nobody wins a lottery they did not buy.',
      hi: 'इसमें कहा गया है कि आपने लॉटरी या इनाम जीता है, जिसमें आपने हिस्सा ही नहीं लिया। बिना टिकट कोई लॉटरी नहीं जीतता।',
    },
  },
  {
    id: 'fee_first',
    kind: 'scam',
    weight: 3,
    advice: 'pay',
    any: [
      String.raw`\b(processing|registration|clearance|customs|release|activation|verification|security|gst|tax) (fee|fees|charge|charges|amount)\b`,
      String.raw`\b(pay|deposit|jama)\b[^.!?।]{0,30}\b(to|karke|kar ke|kare|karein)\b[^.!?।]{0,20}\b(claim|release|receive|get|start|activate|unlock)`,
      String.raw`\b(deposit)\b[^.!?।]{0,20}(rs|₹|inr)`,
      String.raw`(rs\.?|₹|inr) ?[0-9][0-9,.]*[^.!?।]{0,12}\b(ka |ki )?(fee|fees)\b`,
      String.raw`\b(payment|fee) (of )?(rs\.?|₹|inr)? ?[0-9,.]* ?required\b`,
      'प्रोसेसिंग फीस', 'प्रोसेसिंग फ़ी', 'फीस जमा', 'फ़ी भर', 'शुल्क जमा', 'रुपये जमा करें',
    ],
    reason: {
      en: 'It asks you to pay a fee first to get a prize, parcel, job or loan. An unexpected demand like this is a common scam trick.',
      hi: 'इसमें इनाम, पार्सल, नौकरी या लोन के लिए पहले फीस भरने को कहा गया है। अचानक आई ऐसी माँग ठगी की आम चाल है।',
    },
  },
  {
    id: 'parcel_problem',
    kind: 'scam',
    weight: 2,
    advice: 'link',
    all: [
      [String.raw`\b(parcel|package|courier|shipment|fedex|dhl|india post|consignment)\b`, 'पार्सल', 'कूरियर'],
      [
        String.raw`\b(held|seized|stuck|atka|atak|on hold|incomplete address|customs|illegal|returned|will be returned|cannot be delivered|could not be delivered|failed delivery|redelivery)`,
        'अटका', 'जब्त', 'कस्टम',
      ],
    ],
    reason: {
      en: 'It says a parcel is stuck or seized. Fake courier messages try to get a "small fee" or your details.',
      hi: 'इसमें कहा गया है कि आपका पार्सल अटका या ज़ब्त है। नकली कूरियर मैसेज "छोटी फीस" या आपकी जानकारी लेना चाहते हैं।',
    },
  },
  {
    id: 'easy_money_job',
    kind: 'scam',
    weight: 3,
    advice: 'pay',
    any: [
      String.raw`\bpart[- ]?time (job|work)\b`,
      String.raw`\b(work|earn) from home\b`,
      String.raw`\bghar (baithe|baith ke|se)\b[^.!?।]{0,30}\b(kamaye|kamao|kamai|earn)`,
      'घर बैठे',
      String.raw`\blik(e|ing) (youtube )?(videos|posts)\b`,
      String.raw`\b(earn|kamaye|kamao)\b[^.!?।]{0,15}(rs|₹|inr)?[^.!?।]{0,10}[0-9][0-9,]*[^.!?।]{0,20}\b(daily|per day|roz|a day|weekly)\b`,
      String.raw`\b(daily|per day|roz)\b[^.!?।]{0,10}\b(earn|income|kamai)`,
      String.raw`\btelegram task\b`,
      String.raw`\b(kama sakte|kama sakti|kamaa sakte)\b`,
      String.raw`\b(on|par|pe) telegram\b|\btelegram (par|pe|id|@)`,
    ],
    reason: {
      en: 'It promises easy money for simple tasks. These "jobs" start with small payments and then ask you to deposit money.',
      hi: 'इसमें आसान काम के बदले आसान पैसे का वादा है। ऐसी "नौकरी" पहले थोड़ा पैसा देती है, फिर आपसे पैसे जमा करवाती है।',
    },
  },
  {
    id: 'guaranteed_returns',
    kind: 'scam',
    weight: 3,
    advice: 'pay',
    any: [
      String.raw`\bguaranteed? (daily )?(return|returns|profit|income)`,
      String.raw`\bdouble (your )?money\b`,
      String.raw`\bpaise? double\b`,
      String.raw`\b[0-9]{2,4} ?% (return|returns|profit)`,
      String.raw`\b(zero|no) risk\b`,
      String.raw`\b(stock|trading|share market) tips\b`,
      String.raw`\bipo allotment\b`,
      'पैसे डबल', 'गारंटी',
    ],
    reason: {
      en: 'It promises guaranteed or very high returns. Real investments never guarantee profit.',
      hi: 'इसमें पक्का या बहुत ज़्यादा मुनाफ़ा देने का वादा है। असली निवेश में मुनाफ़े की गारंटी कभी नहीं होती।',
    },
  },
  {
    id: 'instant_loan',
    kind: 'scam',
    weight: 2,
    advice: 'app',
    any: [
      String.raw`\b(without|no) cibil\b`,
      String.raw`\bpre-?approved (instant )?loan\b`,
      String.raw`\binstant loan\b`,
      String.raw`\bno documents?( needed| required)?\b`,
      'बिना सिबिल',
    ],
    reason: {
      en: 'It offers an instant loan with no checks. Fake loan apps steal your contacts and photos and then harass you.',
      hi: 'इसमें बिना जाँच के तुरंत लोन का ऑफ़र है। नकली लोन ऐप आपके कॉन्टैक्ट और फ़ोटो चुराकर परेशान करते हैं।',
    },
  },
  {
    id: 'new_number_money',
    kind: 'scam',
    weight: 4,
    advice: 'family',
    all: [
      [
        String.raw`\b(new number|naya number|my number changed|phone (fell|broke|is broken|kharab|kho gaya|lost|toot))`,
        String.raw`\bphone\b[^.!?।]{0,15}\b(kharab|kho gaya|toot gaya|broken|lost)`,
        'नया नंबर', 'फ़ोन खराब', 'फोन खराब',
      ],
      [String.raw`\b(send|bhej|bhejo|bhej do|transfer|pay|chahiye|need)\b`, 'भेज', 'चाहिए'],
    ],
    reason: {
      en: 'Someone says they are family on a new number and needs money. Always call the person on their old number first.',
      hi: 'कोई खुद को परिवार वाला बताकर नए नंबर से पैसे माँग रहा है। पहले उनके पुराने नंबर पर फ़ोन करके पक्का करें।',
    },
  },
  {
    id: 'secrecy',
    kind: 'scam',
    weight: 2,
    advice: 'family',
    // "Do not tell anyone your OTP" is good advice, not secrecy.
    excludeClause: String.raw`(?<![a-z])(otp|pin|cvv|password)(?![a-z])|ओटीपी|पिन|पासवर्ड`,
    any: [
      String.raw`\b(do not|don't|dont) (tell|inform) (anyone|anybody|your family|family)`,
      String.raw`\b(do not|don't|dont) (go to|inform) (the )?police\b`,
      String.raw`\bconfidential (matter|case)\b`,
      String.raw`\bkisi ko (bhi )?(mat|na) (batana|batayein|bataye|bataiye|batao)`,
      'किसी को (भी )?(मत|न) बता',
      String.raw`\b(do not|don't|dont) (call|cut the call|disconnect)\b`,
      String.raw`\b(call|phone) mat karna\b`,
      String.raw`\bcut mat (karna|kijiye|karo)\b`,
    ],
    reason: {
      en: 'It tells you to keep it secret or not to call anyone. Scammers do this so nobody can warn you.',
      hi: 'इसमें कहा गया है कि किसी को न बताएँ या फ़ोन न करें। ठग ऐसा इसलिए कहते हैं ताकि कोई आपको सावधान न कर सके।',
    },
  },
  {
    id: 'threat_expose',
    kind: 'scam',
    weight: 4,
    advice: 'blackmail',
    any: [
      String.raw`\b(video|photo|photos)\b[^.!?।]{0,30}\bviral (kar|kardenge|kar denge|ho jayega)`,
      '(वीडियो|फ़ोटो|फोटो)[^.!?।]{0,30}वायरल',
      String.raw`\b(send|share|upload|leak|viral)\b[^.!?।]{0,40}\b(video|photo|photos|pictures)\b[^.!?।]{0,50}\b(contacts|family|relatives|friends)`,
      String.raw`\bor (else )?we will (send|share|leak|post)`,
      String.raw`\brecorded your\b`,
    ],
    reason: {
      en: 'It threatens to share your video or photos unless you pay. This is blackmail, a crime.',
      hi: 'इसमें पैसे न देने पर आपका वीडियो या फ़ोटो फैलाने की धमकी है। यह ब्लैकमेल है, जो अपराध है।',
    },
  },
  {
    id: 'asks_details',
    kind: 'scam',
    weight: 2,
    advice: 'otp',
    negationGuard: true,
    any: [
      String.raw`\b(send|share|whatsapp|bhej|bhejo|provide|enter|verify)\b[^.!?।]{0,30}\b(aadhaar|aadhar|pan|bank (account )?details|card (number|details)|account details|net ?banking|login details)`,
      String.raw`(आधार|पैन|बैंक खाते? की जानकारी|कार्ड नंबर)[^.!?।]{0,40}(भेजें|व्हाट्सएप करें|शेयर करें|बताएं)`,
    ],
    reason: {
      en: 'It asks for your Aadhaar, PAN, card or bank details. Never send these to someone who messaged you first.',
      hi: 'इसमें आपका आधार, पैन, कार्ड या बैंक की जानकारी माँगी गई है। जिसने पहले मैसेज किया, उसे यह कभी न भेजें।',
    },
  },
  {
    id: 'refund_reward',
    kind: 'scam',
    weight: 2,
    advice: 'link',
    any: [
      String.raw`\b(refund|cashback|reward points?)\b[^.!?।]{0,60}\b(click|claim|redeem|verify|expire|expiring|install)`,
      String.raw`\b(eligible|selected) for\b[^.!?।]{0,40}\b(refund|reward|scheme|subsidy|gift)`,
      String.raw`\b(pm|pradhan mantri|government|sarkari) (yojana|scheme)\b[^.!?।]{0,60}(rs|₹|[0-9])`,
      'योजना के तहत',
    ],
    reason: {
      en: 'It offers a refund, reward or government money if you click or share details. Check in the official app or website yourself instead.',
      hi: 'इसमें रिफ़ंड, इनाम या सरकारी पैसे का लालच है, बस लिंक दबाएँ या जानकारी दें। इसकी जगह ख़ुद असली ऐप या वेबसाइट पर देखें।',
    },
  },
  {
    id: 'urgency',
    kind: 'scam',
    weight: 1,
    advice: 'general',
    any: [
      String.raw`\b(immediately|urgent|urgently|turant|jaldi|asap|act now|last chance|final notice|final warning)\b`,
      String.raw`\b(within|in) [0-9]+ ?(hours?|hrs?|minutes?|mins?)\b`,
      String.raw`\b(tonight|aaj raat)\b`,
      String.raw`\bexpires? today\b`,
      'तुरंत', 'जल्दी', 'आज रात', 'घंटे के अंदर',
    ],
    reason: {
      en: 'It rushes you ("immediately", "within 24 hours", "tonight"). Pressure is a classic scam trick.',
      hi: 'इसमें जल्दी करने का दबाव है ("तुरंत", "24 घंटे में", "आज रात")। दबाव डालना ठगी की पुरानी चाल है।',
    },
  },
  {
    id: 'money_ask',
    kind: 'scam',
    weight: 1,
    advice: 'pay',
    any: [
      String.raw`\b(pay|deposit|send|transfer|bhej|bhejo|bhej do|jama)\b[^.!?।]{0,25}(rs\.?|₹|inr|[0-9]{3,})`,
      String.raw`(rs\.?|₹|inr) ?[0-9][0-9,]*[^.!?।]{0,25}\b(pay|deposit|send|transfer|bhej|bhejo|chahiye)\b`,
      String.raw`(रुपये|₹)[^.!?।]{0,20}(जमा करें|भेजें|भेजो)`,
    ],
    reason: {
      en: 'It asks you to send or pay money.',
      hi: 'इसमें पैसे भेजने या भरने को कहा गया है।',
    },
  },

  // ---------- safe signals (only lower the score; never override a strong rule) ----------
  {
    id: 'safe_do_not_share',
    kind: 'safe',
    weight: 2,
    any: [
      String.raw`\b(do not|don't|dont|never) share\b`,
      String.raw`\bshare (it|this|the otp)? ?only with\b`,
      'साझा न करें', 'शेयर न करें', 'किसी को न बताएं',
      String.raw`\bkisi (ke saath|se|ko) share (na|mat)`,
    ],
    reason: {
      en: 'It tells you NOT to share the code. Real bank and delivery messages usually say this (scammers can copy it too).',
      hi: 'इसमें कोड किसी को न बताने को कहा गया है। असली बैंक और डिलीवरी मैसेज आम तौर पर ऐसा कहते हैं (ठग भी इसकी नकल कर सकते हैं)।',
    },
  },
  {
    id: 'safe_never_asks',
    kind: 'safe',
    weight: 1.5,
    any: [
      String.raw`\bnever asks? (you )?(for )?(your )?(otp|pin|kyc|password|details)`,
      String.raw`\b(at|visit) (your |the )?(nearest|any|home) (branch|store|office)`,
      String.raw`\b(nearest|home|apne|aapke|apni) branch\b`,
      String.raw`\bofficial (app|website)\b`,
      String.raw`\bno need to click\b`,
      'नजदीकी branch', 'नज़दीकी शाखा', 'नजदीकी शाखा',
    ],
    reason: {
      en: 'It sends you to the branch or the official app, or reminds you the bank never asks for your OTP. Real banks usually say this.',
      hi: 'इसमें आपको शाखा या असली ऐप पर जाने को कहा गया है, या याद दिलाया गया है कि बैंक OTP नहीं माँगता। असली बैंक आम तौर पर यही कहते हैं।',
    },
  },
  {
    id: 'safe_ignore_if_done',
    kind: 'safe',
    weight: 1,
    any: [
      String.raw`\bignore if (already )?(paid|done)\b`,
      String.raw`\bif (this was )?not (done|initiated) by you\b`,
      String.raw`\bif you have not initiated\b`,
      'अनदेखा करें', 'यदि भुगतान कर दिया',
    ],
    reason: {
      en: 'It is calm and says to ignore it if already done. Real bills and alerts often read like this.',
      hi: 'यह शांत भाषा में है और कहता है कि हो चुका हो तो अनदेखा करें। असली बिल और अलर्ट अक्सर ऐसे होते हैं।',
    },
  },
  {
    id: 'safe_masked_account',
    kind: 'safe',
    weight: 0.5,
    any: [String.raw`\b(xx+|\*\*+)[0-9]{3,4}\b`, String.raw`\bending (with )?[0-9]{4}\b`],
    reason: {
      en: 'It shows only the last digits of your account or card, like real bank alerts.',
      hi: 'इसमें आपके खाते या कार्ड के सिर्फ़ आख़िरी अंक दिखाए गए हैं, जैसे असली बैंक अलर्ट में होते हैं।',
    },
  },
];

// ---------- links ----------
const SHORTENERS = ['bit.ly', 'tinyurl.com', 'is.gd', 't.ly', 'cutt.ly', 'rb.gy', 'shorturl.at', 'goo.gl', 'ow.ly', 'tiny.cc', 'rebrand.ly', 'v.gd', 'shrtco.de', 'u.to'];
const MESSENGER_LINKS = ['t.me', 'telegram.me', 'chat.whatsapp.com', 'wa.me'];
const RISKY_TLDS = ['xyz', 'top', 'online', 'site', 'club', 'live', 'buzz', 'icu', 'tk', 'ml', 'ga', 'cf', 'gq', 'pw', 'shop', 'vip', 'info', 'click', 'link', 'cc', 'rest', 'monster'];
const BRANDS = ['sbi', 'hdfc', 'icici', 'axis', 'kotak', 'pnb', 'paytm', 'phonepe', 'gpay', 'googlepay', 'amazon', 'flipkart', 'indiapost', 'india-post', 'fedex', 'dhl', 'bluedart', 'incometax', 'uidai', 'aadhaar', 'aadhar', 'kyc', 'npci', 'rbi', 'irctc', 'bescom', 'tneb', 'msedcl', 'bses', 'echallan', 'challan', 'parivahan', 'rto', 'epfo', 'lic', 'refund', 'reward', 'rewardz'];
// Words that real companies rarely put in their own domain name but phishing sites love.
const BAIT = ['secure', 'verify', 'verification', 'auth', 'login', 'update', 'kyc', 'reward', 'refund', 'prize', 'bonus', 'claim', 'lucky', 'redelivery', 'unblock', 'reactivate'];
// Real domains we know. Matching one is only a weak "safe" hint; scammers can still quote them.
const OFFICIAL = ['sbi.co.in', 'onlinesbi.sbi', 'sbi', 'hdfcbank.com', 'icicibank.com', 'axisbank.com', 'kotak.com', 'pnbindia.in', 'paytm.com', 'phonepe.com', 'amazon.in', 'amazon.com', 'flipkart.com', 'indiapost.gov.in', 'fedex.com', 'irctc.co.in', 'uidai.gov.in', 'incometax.gov.in', 'npci.org.in', 'rbi.org.in', 'licindia.in', 'gov.in', 'nic.in', 'swiggy.com', 'zomato.com', 'jio.com', 'airtel.in', 'myntra.com', 'apollopharmacy.in', 'bsesdelhi.com', 'bses.co.in', 'bescom.org', 'tatapower.com', 'amazon.jobs', 'idfcfirstbank.com', 'bankofbaroda.in', 'canarabank.com', 'unionbankofindia.co.in', 'yesbank.in', 'indusind.com', 'cdslindia.com', 'nsdl.co.in', 'tataneu.com', 'bharatpetroleum.in', 'iocl.com', 'indane.co.in', 'hpgas.com'];

// Top-level domains we accept for links written without http:// or www. (e.g. "bit.ly/x", "sbi-kyc.xyz").
const TLDS = new Set(['com', 'in', 'net', 'org', 'xyz', 'top', 'online', 'info', 'co', 'ly', 'gd', 'me', 'io', 'site', 'club', 'live', 'app', 'link', 'apk', 'shop', 'vip', 'cc', 'tk', 'ml', 'ga', 'cf', 'gq', 'buzz', 'icu', 'pw', 'biz', 'gov', 'at', 'de', 'click', 'rest', 'monster', 'sbi', 'zip', 'mov', 'ai', 'us', 'uk', 'to', 'su', 'ru', 'cn', 'store', 'tech', 'space', 'website', 'fun', 'pro', 'asia', 'work', 'jobs', 'bank', 'one', 'world', 'today', 'news', 'page', 'dev', 'cyou', 'sbs', 'cfd', 'lol', 'win', 'bid', 'loan', 'top']);
// Candidate links. Runs on the original text (only lower-cased), never on the "acc0unt"-fixed text,
// so a host like amaz0n.in is analysed exactly as written.
const LINK_CAND = /(?:https?:\/\/|www\.)[^\s<>"'()]+|(?<![a-z0-9@._-])[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?(?:[/?#][^\s<>"'()]*)?/g;
const LEET_HOST = [[/0/g, 'o'], [/1/g, 'l'], [/3/g, 'e'], [/4/g, 'a'], [/5/g, 's'], [/7/g, 't']];

function isOfficialHost(host) {
  return OFFICIAL.some((d) => host === d || host.endsWith('.' + d));
}

/** Lower-case without changing string length, so offsets still point into the original. */
function lowerSameLength(s) {
  let out = '';
  for (const ch of s) {
    const l = ch.toLowerCase();
    out += l.length === ch.length ? l : ch;
  }
  return out;
}

/**
 * Find links in a message and describe how risky each one looks.
 * Uses the platform URL parser, so "https://sbi.co.in:x@evil.com" is read as evil.com.
 * @param {string} original NFC message text (offsets in the result refer to it)
 */
export function analyseLinks(original) {
  const text = lowerSameLength(original);
  const links = [];
  for (const m of text.matchAll(LINK_CAND)) {
    const raw = m[0].replace(/[.,;:!?\]]+$/, '');
    const hasScheme = /^(https?:\/\/|www\.)/.test(raw);
    let host = '';
    let userinfo = false;
    try {
      const u = new URL(/^https?:\/\//.test(raw) ? raw : 'http://' + raw);
      host = u.hostname.replace(/\.$/, '');
      userinfo = !!(u.username || u.password);
    } catch {
      continue;
    }
    const labels = host.split('.');
    const tld = labels[labels.length - 1];
    const rawHost = raw.replace(/^https?:\/\//, '').split(/[/?#:@]/)[0];
    // Plain numbers like "10.30" or "1.5" are prices or times, not links (the URL parser would read them as IPs).
    if (!hasScheme && /^[\d.]+$/.test(rawHost) && !/^\d{1,3}(\.\d{1,3}){3}$/.test(rawHost)) continue;
    const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
    // Without a scheme, only count it as a link if it ends in a known domain ending
    // (so "rs.500" or "Dr.Mehta" are not links) or contains one in the middle ("sbi.co.in.evil.zip").
    if (!hasScheme && !isIp && !TLDS.has(tld) && !labels.slice(1, -1).some((l) => TLDS.has(l))) continue;
    if (!hasScheme && /^\d+(\.\d+)+$/.test(host) && !isIp) continue;
    const flags = [];
    if (SHORTENERS.includes(host)) flags.push('shortener');
    if (MESSENGER_LINKS.includes(host)) flags.push('messenger');
    if (isIp) flags.push('ip');
    if (raw.startsWith('http://')) flags.push('http');
    const official = !userinfo && !host.startsWith('xn--') && !host.includes('.xn--') && isOfficialHost(host);
    if (!official) {
      if (RISKY_TLDS.includes(tld) || (!TLDS.has(tld) && !isIp)) flags.push('risky_tld');
      const parts = host.replace(/\.[a-z]+$/, '').split(/[-.]/);
      const brandy = parts.some((p) => BRANDS.some((b) => p === b || (b.length >= 4 && p.includes(b))));
      const bait = BAIT.some((w) => host.includes(w));
      const shady = parts.length > 1 || bait || RISKY_TLDS.includes(tld);
      // amaz0n.in, paytm.c0m: digits standing in for letters of a real name.
      let deleet = host;
      for (const [re, ch] of LEET_HOST) deleet = deleet.replace(re, ch);
      const leet = deleet !== host && (isOfficialHost(deleet) || isOfficialHost(deleet.replace(/l/g, 'i')) || BRANDS.some((b) => b.length >= 4 && deleet.includes(b) && !host.includes(b)));
      // A real company name hidden before an "@" or inside a longer host.
      const hidden = userinfo || host.startsWith('xn--') || host.includes('.xn--') || OFFICIAL.some((d) => d.includes('.') && host.includes(d + '.'));
      if (((brandy && shady) || bait || leet || hidden) && !SHORTENERS.includes(host) && !MESSENGER_LINKS.includes(host)) {
        flags.push('lookalike');
      }
    }
    links.push({ raw, host, official, flags, start: m.index, end: m.index + raw.length });
  }
  return links;
}

const compiled = new Map();
function re(src) {
  if (!compiled.has(src)) compiled.set(src, new RegExp(src, 'gu'));
  const r = compiled.get(src);
  r.lastIndex = 0;
  return r;
}

/**
 * All matches of one pattern. With `rule.negationGuard`, a match is skipped when a negation word
 * appears inside the match or up to 30 characters earlier in the same clause.
 * With `rule.warningGuard`, it is also skipped when the clause is a warning ("beware of … scams").
 * With `rule.excludeClause`, it is skipped when the clause matches that pattern.
 */
function findAll(src, text, rule) {
  const spans = [];
  for (const m of text.matchAll(re(src))) {
    if (m[0].length === 0) continue;
    const s = m.index;
    const e = s + m[0].length;
    if (rule.negationGuard || rule.warningGuard || rule.excludeClause) {
      const [a, b] = clauseAround(text, s, e);
      const near = text.slice(Math.max(a, s - 30), e);
      const clause = text.slice(a, b);
      if (rule.negationGuard && NEG_WORD.test(near)) continue;
      if (rule.warningGuard && (NEG_WORD.test(clause) || WARNING_WORD.test(clause))) continue;
      if (rule.excludeClause && re(rule.excludeClause).test(clause)) continue;
    }
    spans.push([s, e]);
  }
  return spans;
}

function matchRule(rule, text) {
  if (rule.any) {
    const spans = rule.any.flatMap((p) => findAll(p, text, rule));
    return spans.length ? spans : null;
  }
  if (rule.all) {
    const spans = [];
    for (const group of rule.all) {
      const g = group.flatMap((p) => findAll(p, text, rule));
      if (!g.length) return null;
      spans.push(...g);
    }
    return spans;
  }
  return null;
}

export const LINK_REASONS = {
  shortener: {
    en: 'It has a shortened link (like bit.ly) that hides where it really goes.',
    hi: 'इसमें छोटा किया हुआ लिंक (जैसे bit.ly) है, जो असली पता छिपाता है।',
  },
  lookalike: {
    en: 'The link looks like a bank or company name but is not their real website.',
    hi: 'लिंक बैंक या कंपनी के नाम जैसा दिखता है, पर यह उनकी असली वेबसाइट नहीं है।',
  },
  risky_tld: {
    en: 'The link ends in an unusual web address (like .xyz or .top) that real banks do not use.',
    hi: 'लिंक के आख़िर में अजीब पता (जैसे .xyz या .top) है, जो असली बैंक इस्तेमाल नहीं करते।',
  },
  messenger: {
    en: 'It asks you to join a Telegram or WhatsApp group through a link.',
    hi: 'इसमें लिंक से Telegram या WhatsApp ग्रुप में जुड़ने को कहा गया है।',
  },
  http: {
    en: 'The link is not secure (starts with http:// instead of https://).',
    hi: 'लिंक सुरक्षित नहीं है (https:// की जगह http:// से शुरू होता है)।',
  },
  ip: { en: 'The link is just a number address instead of a website name.', hi: 'लिंक में वेबसाइट के नाम की जगह सिर्फ़ नंबर हैं।' },
};
const LINK_WEIGHTS = { shortener: 2, lookalike: 2.5, risky_tld: 2, messenger: 1.5, http: 1, ip: 2.5 };

/**
 * Run every rule on a message.
 * @param {string} message raw message text
 * @returns {{
 *   original: string, normalized: string,
 *   hits: Array<{id: string, kind: 'scam'|'safe', weight: number, strong: boolean, advice?: string, reason: Bi, spans: number[][]}>,
 *   links: ReturnType<typeof analyseLinks>, scamScore: number, safeScore: number, strong: boolean
 * }}
 */
export function runRules(message) {
  const { original, text, map } = normalizeWithMap(message);
  const toOrig = ([s, e]) => [map[s], e < map.length ? map[e] : original.length];
  const hits = [];
  for (const rule of RULES) {
    const spans = matchRule(rule, text);
    if (!spans) continue;
    hits.push({
      id: rule.id,
      kind: rule.kind,
      weight: rule.weight,
      strong: !!rule.strong,
      advice: rule.advice,
      reason: rule.reason,
      spans: spans.map(toOrig),
    });
  }
  const links = analyseLinks(original);
  const linkFlags = new Map();
  for (const l of links) for (const f of l.flags) {
    if (!linkFlags.has(f)) linkFlags.set(f, []);
    linkFlags.get(f).push([l.start, l.end]);  // already offsets into `original`
  }
  for (const [flag, spans] of linkFlags) {
    hits.push({
      id: 'link_' + flag,
      kind: 'scam',
      weight: LINK_WEIGHTS[flag],
      strong: false,
      advice: 'link',
      reason: LINK_REASONS[flag],
      spans,
    });
  }
  if (links.length && links.every((l) => l.official)) {
    hits.push({
      id: 'safe_official_link',
      kind: 'safe',
      weight: 0.5,
      strong: false,
      reason: {
        en: 'The only link points to a real company or government website. (Still, open the app yourself instead of tapping links.)',
        hi: 'लिंक किसी असली कंपनी या सरकारी वेबसाइट का है। (फिर भी लिंक दबाने की जगह ख़ुद ऐप खोलें।)',
      },
      spans: links.map((l) => [l.start, l.end]),
    });
  }
  const scamScore = hits.filter((h) => h.kind === 'scam').reduce((a, h) => a + h.weight, 0);
  const safeScore = Math.min(3, hits.filter((h) => h.kind === 'safe').reduce((a, h) => a + h.weight, 0));
  return { original, normalized: text, hits, links, scamScore, safeScore, strong: hits.some((h) => h.strong) };
}

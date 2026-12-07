// Unit tests per rule, in English, Hindi (Devanagari) and Hinglish.
// These examples are written for the tests and are NOT taken from the frozen test set.
import { describe, it, expect } from 'vitest';
import { runRules, analyseLinks } from '../src/rules.js';
import { classify, mainAdvice } from '../src/classify.js';

const ids = (msg) => runRules(msg).hits.map((h) => h.id);

const FIRES = {
  asks_otp: [
    'Please tell me the OTP you received so I can cancel the order',
    'Aapke phone pe jo OTP aaya hai woh bataiye',
    'आपके फ़ोन पर आया ओटीपी बताएं',
    'Kindly share your ATM PIN with our officer for verification',
  ],
  pin_to_receive: [
    'Enter your UPI PIN to receive Rs 1,200 refund',
    'Request accept karke PIN daal do, paise aa jayenge',
    'You have a collect request of Rs 499 for your prize',
  ],
  apk_file: ['Install this: http://abc.in/bank.apk', 'Download PM Kisan APK file now'],
  digital_arrest: [
    'You are under digital arrest, stay on video call',
    'आप डिजिटल अरेस्ट में हैं',
    'Your parcel to Iran contained drugs and fake passports',
    'This is Crime Branch, a case is registered against your Aadhaar',
  ],
  remote_access: ['Please install AnyDesk so our engineer can help you', 'Start screen sharing on the call'],
  kyc_threat: ['Your KYC has expired, account will be suspended', 'aapka kyc expire ho gaya hai', 'केवाईसी अपडेट करने के लिए यहाँ क्लिक करें'],
  block_threat: ['Your SIM will be blocked in 2 hours', 'aapka account band ho jayega', 'आपका खाता बंद कर दिया जाएगा'],
  utility_cut: ['Your power will be disconnected tonight, contact officer', 'aaj raat bijli kaat di jayegi', 'आज रात आपकी बिजली काट दी जाएगी'],
  call_mobile: ['Contact our manager on 9812345678 now', 'turant is number pe call karein 7012345678'],
  press_key: ['Press 1 to speak to an agent'],
  telecom_block: ['TRAI will block your number due to illegal use'],
  lottery_prize: ['You have won a car in the lucky draw', 'aapne 10 lakh jeete hain', 'बधाई हो, आपने लॉटरी जीती'],
  fee_first: ['Pay the processing fee of Rs 999', 'Rs 500 pay karke parcel release kare', 'पहले फीस जमा करें'],
  parcel_problem: ['Your DHL package is on hold at customs', 'Aapka parcel customs mein atka hai'],
  easy_money_job: ['Part-time job, earn 4000 daily', 'Ghar baithe kamaye 3000 roz', 'घर बैठे पैसे कमाएं'],
  guaranteed_returns: ['Guaranteed profit of 200% every month', 'Paise double karo 30 din mein'],
  instant_loan: ['Get a loan without CIBIL in 5 minutes', 'Pre-approved loan ready for you'],
  new_number_money: ['Hi dad this is my new number, please send 10000', 'Mummy phone kharab ho gaya, 5000 bhej do'],
  secrecy: ['Do not tell anyone about this call', 'kisi ko mat batana', 'किसी को मत बताना'],
  threat_expose: ['We will send your video to all your contacts'],
  asks_details: ['Send your Aadhaar and PAN on WhatsApp', 'Verify your bank account details here'],
  refund_reward: ['Your reward points will expire, redeem now', 'You are eligible for a GST refund, click to claim'],
  urgency: ['Reply immediately', 'within 24 hours', 'turant karein', 'तुरंत संपर्क करें'],
  money_ask: ['Please send Rs 2000 to this account', 'transfer 15000 now'],
  safe_do_not_share: ['Your OTP is 1234. Do not share it with anyone', 'ओटीपी किसी के साथ साझा न करें'],
  safe_never_asks: ['The bank never asks for your OTP', 'Please visit your nearest branch'],
  safe_ignore_if_done: ['Ignore if already paid', 'If not done by you, call the bank'],
  safe_masked_account: ['Rs 500 debited from a/c XX1234'],
};

describe('each rule fires on its own examples', () => {
  for (const [rule, examples] of Object.entries(FIRES)) {
    it.each(examples)(`${rule}: %s`, (msg) => {
      expect(ids(msg)).toContain(rule);
    });
  }
});

describe('negation and look-alikes', () => {
  it('"do not share your OTP" is not an OTP request', () => {
    expect(ids('123456 is your OTP. Do not share your OTP with anyone.')).not.toContain('asks_otp');
  });
  it('"OTP mat batana" is not an OTP request', () => {
    expect(ids('Kisi ko bhi apna OTP mat batana')).not.toContain('asks_otp');
  });
  it('a masked number like 9XXXXXX123 is not a personal number', () => {
    expect(ids('Recharge successful for 9XXXXXX123, call us anytime')).not.toContain('call_mobile');
  });
  it('a 1800 toll-free number is not a personal number', () => {
    expect(ids('To report call 1800-1234-5678')).not.toContain('call_mobile');
  });
  it('"will be delivered today" alone is not urgency', () => {
    expect(ids('Your order will be delivered today')).not.toContain('urgency');
  });
});

describe('links', () => {
  it('flags shorteners, look-alikes, risky endings and http', () => {
    const [l] = analyseLinks('http://sbi-kyc-verify.xyz/login');
    expect(l.flags).toEqual(expect.arrayContaining(['http', 'lookalike', 'risky_tld']));
    expect(analyseLinks('bit.ly/abc')[0].flags).toContain('shortener');
    expect(analyseLinks('t.me/earnmoney')[0].flags).toContain('messenger');
  });
  it('treats real company domains as official', () => {
    const [l] = analyseLinks('https://www.amazon.in/gp/your-orders');
    expect(l.official).toBe(true);
    expect(l.flags).toEqual([]);
    expect(analyseLinks('sbi.co.in')[0].official).toBe(true);
  });
  it('a gov.in look-alike on another domain is not official', () => {
    const [l] = analyseLinks('https://uidai.gov.in.verify-now.top/x');
    expect(l.official).toBe(false);
  });
});

describe('highlight spans point at the original text', () => {
  it('maps spans back through whitespace and case changes', () => {
    const msg = 'URGENT:   Your  KYC is PENDING. Click   bit.ly/x';
    const r = runRules(msg);
    const kyc = r.hits.find((h) => h.id === 'kyc_threat');
    const texts = kyc.spans.map(([s, e]) => msg.slice(s, e));
    expect(texts).toEqual(expect.arrayContaining(['KYC', 'Click']));
    const link = r.hits.find((h) => h.id === 'link_shortener');
    expect(msg.slice(...link.spans[0])).toBe('bit.ly/x');
  });
});

describe('verdicts (rules only, no model)', () => {
  it('a strong rule forces "scam"', () => {
    expect(classify('Share the OTP with our executive to stop the block', null).verdict).toBe('scam');
  });
  it('a plain family message is safe', () => {
    expect(classify('Beta khana kha liya? Shaam ko call karna', null).verdict).toBe('safe');
  });
  it('a genuine OTP message is safe', () => {
    expect(classify('482913 is your OTP to log in. Do not share it with anyone. -Bank', null).verdict).toBe('safe');
  });
  it('empty input gives "empty"', () => {
    expect(classify('   ', null).verdict).toBe('empty');
  });
  it('picks the OTP advice first when an OTP is asked for', () => {
    const r = classify('Your account is blocked. Tell me the OTP now: bit.ly/x', null);
    expect(mainAdvice(r)).toBe('otp');
  });
});

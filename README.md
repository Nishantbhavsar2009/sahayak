# Sahayak (सहायक): is this message a scam?

A free, private, Hindi + English scam checker for parents and grandparents in India.
Paste (or screenshot) an SMS or WhatsApp message and get **No clear scam signs / Be careful / Likely scam**, the red flags
marked in the message, and the **one right thing to do**, read aloud if you want.

**Live demo:** https://sahayak-scam-check.vercel.app  ·  **How accurate is it?** https://sahayak-scam-check.vercel.app/accuracy.html

Built for the BUILD 4 ALL hackathon (CS4ALL, December 2026).

## Problem
Older family members in India get a steady stream of scam SMS and WhatsApp messages: "your KYC has expired,
account blocked today", "electricity will be cut tonight, call this officer", "enter your UPI PIN to receive the
refund", "you are under digital arrest". Many cannot tell which messages are fake, and do not want to bother their
children every time.

## Audience
A parent or grandparent (60+) with a basic Android phone, who reads Hindi or English, and the family member who
sets it up for them. Big text, no sign-up, no jargon, and it works on slow or no internet.

## Solution
1. Paste the message, pick a screenshot, or tap an example.
2. Sahayak shows a large verdict with colour **and** icon **and** words (never colour alone).
3. It lists the red flags in plain language ("It asks for your UPI PIN to *receive* money. You never need a PIN to
   receive money.") and marks the worrying words inside the message.
4. It gives one clear action ("Do not tap the link…"), plus the right helpline for the situation:
   - money already lost or OTP shared → **call 1930** (national cyber-fraud helpline) / **cybercrime.gov.in**, and the bank;
   - no money lost → report on **Chakshu** (sancharsaathi.gov.in/sfc), then delete and block.
   (Both channels re-checked on the official sites on 7 Dec 2026. Chakshu itself says it is not for reporting
   financial fraud that already happened.)
5. "Read aloud" speaks the result in Hindi or English (falls back to English, with a note, if the phone has no Hindi voice).
6. Genuine look-alikes we tested stay green: a real bank OTP that says "do not share" (with no other link) shows *No clear scam signs*. Green never means "guaranteed safe", so the helplines are always shown.

## Technology
- **Explainable rules engine** (`src/rules.js`): about 30 red-flag rules for Indian scam types (fake KYC, electricity/gas
  cut, UPI collect / PIN to receive, lottery/KBC, courier/customs, digital arrest/CBI, TRAI number block, job/task,
  guaranteed returns, instant loans, "new number" family scams, secrecy, sextortion threats, remote-access apps),
  with English patterns for all of them and Hindi (Devanagari) / Hinglish patterns for the common ones, plus link analysis (shorteners, look-alike domains,
  odd endings like `.xyz`, `http://`, Telegram/WhatsApp group links) and "safe signals" ("do not share this OTP").
  A negation guard (English, Hindi, Hinglish) stops "do not share your OTP" from counting as an OTP request. Copied
  reassurance cannot turn a message with an unknown link green, and look-alike links (`amaz0n.in`, `sbi.co.in.evil.com`,
  `sbi.co.in:x@evil.com`) are flagged.
- **Our own trained model** (`ml/train.py`): character 2–5-gram TF-IDF + logistic regression (scikit-learn), trained on
  7,154 messages (UCI SMS Spam + Ridham115 synthetic Indian set), exported to a 500 KB JSON file and scored in the
  browser by our own JS port of scikit-learn's maths (`src/model.js`). Character n-grams cope with Hinglish spelling.
- **Identical text normalisation in Python and JS** (`ml/sahayak_ml/normalize.py`, `src/normalize.js`: NFC, hidden
  characters, Devanagari digits, "acc0unt" → "account"), proved by a shared fixture test of 142 cases on both sides,
  and a second fixture proving the JS scorer reproduces scikit-learn's probabilities (within 0.001).
- **How the two combine** (`src/classify.js`): rule points minus safe-signal points, plus a model nudge of at most ±2.
  Very serious red flags (asking for an OTP/PIN, PIN to receive money, `.apk` files, digital arrest, screen-sharing apps)
  always mean *Likely scam*. The model can never make a message red on its own, and it is shown only as an experimental
  "high / medium / low" level, never as a percentage.
- **On-device OCR**: tesseract.js 7 with English + Hindi data, lazy-loaded only when you pick a screenshot, and served
  from this site (no CDN), so the picture never leaves the phone.
- **Offline + private**: a service worker caches the app; after the first visit, text checking works without internet
  (reading a screenshot needs one more download of about 8 MB the first time you use it). No cloud AI service receives
  your message: our small classifier runs in the browser. A Playwright test checks that no network request is made
  while checking a message. No analytics, no cookies.
- **Accessibility**: 20 px base text, 48 px+ buttons, high contrast, keyboard and screen-reader friendly (axe: 0
  violations in tests), works at 200% zoom, Hindi/English toggle, read-aloud.
- **Tests**: 399 Vitest unit tests (including regression tests for every review finding), 3 pytest tests, and 12
  Playwright end-to-end tests (axe, OCR, offline, privacy, 320 px reflow), run against the live site too.
- Stack: Vite + vanilla JS, Python 3.12 + scikit-learn 1.6 for training, Vitest + pytest + Playwright for tests, Vercel (static).

## Honest accuracy
Full details: [EVALUATION.md](EVALUATION.md) and the in-app "How accurate is this?" page.

| Test set | Scams caught (Be careful or Likely scam) | Genuine wrongly flagged |
|---|---|---|
| **External 120 messages (karanverma19, never trained on)** | **51/60** | **2/60** |
| Our 60 hand-written messages (frozen before any rules/training; used as a regression check since 9 Dec, see EVALUATION.md) | 30/30 | 0/30 |

Ablation on the external set: rules alone 36/60 caught (0 false alarms), model alone 46/60 (6 false alarms),
both together 51/60 (2 false alarms). So the trained model adds real value, and the rules keep false alarms down.

**Please read the caveats:** all test messages are made-up or synthetic, not real messages people received. The
hand-written set was written by the same team that wrote the rules, so 30/30 is likely optimistic; the external set
is the fairer number. We have not tested Sahayak with older users yet.

## Limits
- It can miss new kinds of scams and it can be wrong. It never replaces your bank, the police or 1930.
- It only knows English, Hindi and Hinglish well (the model saw some Tamil/Telugu/Bengali/Marathi-English mixes, untested).
- It only reads the message text; it cannot check who really sent it or where a link really goes.
- OCR on blurry screenshots can make mistakes, so the text is shown for checking before the verdict.
- Read-aloud depends on the voices installed on the phone.
- The Hindi wording was written by the team and still needs review by a native speaker.

## Run it yourself
```bash
npm install
npm run dev            # http://localhost:5173
npm test               # Vitest: normaliser fixture, scorer-vs-sklearn fixture, per-rule tests
npm run build && npm run e2e   # Playwright smoke test (+ axe) on the built site
BASE_URL=https://your-deploy npx playwright test   # smoke test a deployed copy
# Python side (training + tests)
uv venv -p 3.12 ml/.venv && uv pip install -p ml/.venv/bin/python scikit-learn==1.6.1 numpy pytest
npm run test:py
ml/.venv/bin/python ml/train.py && node scripts/evaluate.mjs   # needs the data, see DATA.md
```

## Credits
- **Data:** UCI SMS Spam Collection (Almeida & Hidalgo, CC BY 4.0); Ridham115/indian-scam-sms-synthetic-audited
  (CC BY 4.0); karanverma19/Indian_Multilingual_Scam_Message_Dataset (Apache-2.0, test only). See [DATA.md](DATA.md).
- **Libraries:** [tesseract.js](https://github.com/naptha/tesseract.js) and tesseract.js-core (Apache-2.0),
  @tesseract.js-data eng/hin (MIT; Tesseract traineddata, Apache-2.0), [scikit-learn](https://scikit-learn.org) (BSD-3),
  NumPy (BSD-3), [Vite](https://vite.dev) (MIT), Vitest (MIT), Playwright (Apache-2.0), axe-core (MPL-2.0), Pillow (icons, MIT-CMU).
- **Official information:** helpline 1930 and cybercrime.gov.in (Indian Cybercrime Coordination Centre, MHA);
  Chakshu on Sanchar Saathi (Department of Telecommunications).

## AI disclosure
Built with **Claude Code** (Anthropic) as the main coding assistant, with **Codex** (OpenAI) used as an independent
code reviewer. The owner, Nishant Bhavsar, chose the problem and audience, approved the design and evaluation plan,
directed the build and is responsible for it. Most of the code was generated by Claude Code following that plan. The rules, the test messages, the sample messages and the Hindi strings were
drafted with AI help; the classifier was trained by us with the code in `ml/`. No AI model runs inside the app or
receives your messages: the only "AI" in the app is our own small model, running on your phone.

## Licence
MIT (see LICENSE). Datasets keep their own licences (see DATA.md).

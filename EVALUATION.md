# Evaluation: how we measured Sahayak, and what the numbers mean

**None of these numbers is real-world accuracy.** No test set here contains real messages that real people
received, and we have not run a study with older users.

## The plan (fixed before any results)

1. Write a 60-message test set by hand (30 scam-style, 30 genuine look-alikes) and **freeze it in git before
   writing any rules or training anything**. Frozen at commit
   `6bab2d9f6560ac089721063e3bc155932015c9bf` (7 Dec 2026, 16:42 IST). It is never used for training or tuning.
2. Use a second, external set we did not write (karanverma19, 120 messages) **only** for testing.
3. Report "scams caught X/30" next to "genuine wrongly flagged Y/30". "Caught" = *Be careful* or *Likely scam*.
4. Ablation: rules only, model only, and rules + model (what the app uses).
5. The model's hyper-parameter (C) is picked by leave-one-topic-out cross-validation on the synthetic training
   set, never on a test set. The verdict thresholds (3 points = Likely scam, 1.5 = Be careful, model nudges ±2)
   were fixed in `src/classify.js` before the first test run.

## First and only test run

Run at commit `57babc5` (7 Dec 2026), with `node scripts/evaluate.mjs`. Later commits changed the UI and made
highlight spans tidier; re-running gives exactly the same numbers. We did not change rules or thresholds after
seeing these results.

| Test set | System | Scams caught | of those "Likely scam" | Genuine wrongly flagged |
|---|---|---|---|---|
| Hand-written 60 (frozen) | Rules only | 30/30 | 30 | 0/30 |
| | Model only | 27/30 | 23 | 2/30 |
| | **Rules + model** | **30/30** | 30 | **0/30** |
| External karanverma19 (120) | Rules only | 36/60 | 28 | 0/60 |
| | Model only | 46/60 | 39 | 6/60 |
| | **Rules + model** | **51/60 (85%)** | 31 | **2/60 (3%)** |

Synthetic checks (Ridham115, 1,580 LLM-written messages, **synthetic**):

- Model only, leave-one-topic-out (train without e.g. any electricity-bill messages, test on them):
  AUC 0.93, caught 90% of scams, **wrongly flagged 19% of genuine look-alikes**. This high false-alarm rate is
  why the model can never make a message red on its own.
- Rules only: caught 625/797 (78%), wrongly flagged 52/783 (7%). We looked at this set while improving the
  rules, so it is a development check, not a test.

## How to read this honestly

- **The 30/30 and 0/30 headline is almost certainly optimistic.** The same team (the owner with Claude Code)
  wrote the test messages first and then wrote the rules, so the rules may fit our own writing style even
  though we never tuned on the frozen file. Treat it as "the system does what we designed it to do".
- **The external set is the fairer number: 51/60 caught, 2/60 false alarms.** It is still small, partly
  template-generated (many legit messages end with "please act now"), and not real traffic.
- **The ablation shows the trained model adds real value:** on the external set, rules alone caught 36/60;
  adding the model raised that to 51/60, while false alarms went from 0 to 2 (the model alone had 6).
- Model-only mistakes on the hand-written set: missed a UPI "cashback" scam (s05), a "Hi Mum, new number"
  scam (s19) and a Hinglish "SBI head office, tell me the OTP" scam (s26); flagged a genuine IMPS credit alert
  (g03) and an LIC premium reminder (g23). The rules handled all five.

## Reproduce

```bash
# data (see DATA.md for sources and licences)
ml/.venv/bin/python ml/train.py        # trains, exports public/model.json, ml/train_metrics.json
node scripts/evaluate.mjs              # writes public/metrics.json (shown on /accuracy.html)
```

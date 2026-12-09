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

## Test runs

### Run 1: 57babc5 (7 Dec 2026)

This was the first run on the frozen set, made with `node scripts/evaluate.mjs`. We changed no rules or thresholds before it.

### Run 2: after the independent review (9 Dec 2026)

An independent code review (Codex, 7 Dec) found real safety bugs, so we changed the rules on 9 Dec:

- attacker links such as `sbi.co.in:x@evil.com`, `amaz0n.in` and `sbi.co.in.evil.com` no longer count as "official site";
- copied "do not share your OTP" text can no longer turn a phishing message green;
- negation now works in Hindi and Hinglish;
- OTP requests in mixed script (`OTP बताइए`) are now caught;
- the model is shown as a level, not a percentage.

Every fix has a regression test in `tests/review.test.js`.

**The frozen set caught a regression.** The first version of the mixed-script OTP rule wrongly flagged genuine
message g04 (an Amazon delivery OTP: "share it only with the delivery agent"), giving 1/30 false alarms. We then
excluded delivery-agent wording and re-ran: 0/30. Because we changed a rule *after* seeing a test result, the
hand-written set is no longer a pristine held-out test. Treat its numbers as a regression check. The external set
is the number to quote.

Results after run 2. The external numbers are unchanged from run 1; the hand-written numbers are the same as
run 1, after the g04 fix.

| Test set | System | Scams caught | of those "Likely scam" | Genuine wrongly flagged |
|---|---|---|---|---|
| **External karanverma19 (120)** | Rules only | 36/60 | 28 | 0/60 |
| | Model only | 46/60 | 39 | 6/60 |
| | **Rules + model** | **51/60 (85%)** | 31 | **2/60 (3%)** |
| Hand-written 60 (frozen, see caveat) | Rules only | 30/30 | 30 | 0/30 |
| | Model only | 27/30 | 23 | 2/30 |
| | **Rules + model** | **30/30** | 30 | **0/30** |

External set by language (rules + model): Hindi caught 15/21 scams, English 20/22, Hinglish 16/17.

### Synthetic checks

These use Ridham115: 1,580 LLM-written messages, all **synthetic**.

- Model only, leave-one-topic-out (for example, train without any electricity-bill messages, then test on them):
  AUC 0.93, caught 90% of scams, but **wrongly flagged 19% of genuine look-alikes**. This high false-alarm rate is
  why the model can never make a message red on its own.
- Rules only: caught 641/797 (80%) and wrongly flagged 58/783 (7%); run 1 was 625/797 and 52/783. We looked at
  this set while improving the rules, so it is a development check, not a test.

## How to read this honestly

- **The 30/30 and 0/30 hand-written result is almost certainly optimistic.** The same team (the owner with Claude Code)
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

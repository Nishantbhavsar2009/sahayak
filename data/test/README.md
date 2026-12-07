# Hand-written test set (frozen)

`handwritten_60.jsonl` holds 60 short messages: 30 scam-style and 30 genuine look-alikes
(bank OTPs that say "do not share", delivery updates, real-format electricity bills, family chats).
English, Hindi (Devanagari) and Hinglish.

- Written by the build team (drafted with Claude Code) on 7 Dec 2026, **before** any rules were written or any model was trained.
- None of them are real messages received by a real person. Phone numbers, links and reference numbers are made up.
- This file is frozen: it is never used for training or tuning. Its commit hash is recorded in `EVALUATION.md`.
- Honest caveat: the same team later wrote the rules, so the numbers on this set are probably optimistic.
  The external karanverma19 set is reported separately for that reason.

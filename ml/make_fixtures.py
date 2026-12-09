"""Write tests/fixtures/normalize_cases.json from the Python normaliser.

The JS test suite must reproduce every output exactly. Hand-picked edge cases plus a sample of
real dataset rows (so the check covers Devanagari, Hinglish and odd punctuation).
Run: ml/.venv/bin/python ml/make_fixtures.py
"""
import csv, json, random, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "ml"))
from sahayak_ml.normalize import normalize, model_text  # noqa: E402

EDGE = [
    "",
    "   Hello   WORLD  ",
    "Your acc0unt is b1ocked, upd4te n0w",
    "OTP 123456 do not share",
    "प्रिय ग्राहक, आपका खाता ०५ दिन में बंद",
    "Zero​width‌join‍text﻿",
    "tabs\tand\nnewlines\r\nhere",
    "non breaking space",
    "Click http://sbi-kyc.xyz/a?b=1 now",
    "visit bit.ly/abc123 or www.Example.com/x",
    "Pay at amazon.in/track today",
    "Ünïcödé ÀÇÇÉNTS",
    "é composed",
    "emoji 😀 test 🎉 ok",
    "KBC ₹25,00,000 jeeto!!!",
    "UPI PIN daalo aur paise pao",
    "rs.500 a/c xx1234",
    "İstanbul",
    "\u0085 hello \u0085",
    "a\u001cb\u001fc",
    "😀😀 Share OTP now 🎉",
    "\u2028line\u2029sep",
]


def main():
    rows = []
    for line in (ROOT / "data/test/handwritten_60.jsonl").read_text(encoding="utf-8").splitlines():
        rows.append(json.loads(line)["text"])
    ridham = ROOT / "data/raw/ridham/synthetic_audited.csv"
    if ridham.exists():
        r = [x["text"] for x in csv.DictReader(ridham.open(encoding="utf-8"))]
        random.Random(7).shuffle(r)
        rows += r[:60]
    cases = [{"input": t, "normalized": normalize(t), "model_text": model_text(t)} for t in EDGE + rows]
    out = ROOT / "tests/fixtures/normalize_cases.json"
    out.write_text(json.dumps(cases, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {len(cases)} cases")


if __name__ == "__main__":
    main()

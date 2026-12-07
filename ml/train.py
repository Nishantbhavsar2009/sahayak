"""Train Sahayak's char n-gram TF-IDF + logistic regression and export it to public/model.json.

Training data (both CC BY 4.0, see DATA.md):
  * UCI SMS Spam Collection (5,574 English SMS, ham/spam)
  * Ridham115/indian-scam-sms-synthetic-audited (1,580 synthetic Indian scam + genuine look-alike messages)

Never used for training or tuning: karanverma19 (external test) and data/test/handwritten_60.jsonl (frozen test).

Model selection: C is picked by leave-one-topic-out cross-validation on the Ridham115 set
(each fold hides one whole topic, e.g. all "electricity_bill" messages, scam and genuine),
with UCI always in the training side. This asks "does it work on a scam type it has not seen?".

Run: ml/.venv/bin/python ml/train.py
"""
import csv
import json
import sys
from pathlib import Path

import numpy as np
import sklearn
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "ml"))
from sahayak_ml.normalize import model_text  # noqa: E402

RAW = ROOT / "data/raw"
NGRAM = (2, 5)
MAX_FEATURES = 20000
C_GRID = [1, 4, 16, 32, 64]
SEED = 0


def load_uci():
    rows = []
    for line in (RAW / "uci/SMSSpamCollection").read_text(encoding="utf-8", errors="replace").splitlines():
        if "\t" not in line:
            continue
        lab, text = line.split("\t", 1)
        rows.append({"text": text, "y": 1 if lab == "spam" else 0, "group": "uci"})
    return rows


def load_ridham():
    rows = []
    with (RAW / "ridham/synthetic_audited.csv").open(encoding="utf-8") as f:
        for r in csv.DictReader(f):
            rows.append({"text": r["text"], "y": 1 if r["label"] == "scam" else 0, "group": r["topic"], "lang": r["language"]})
    return rows


def make_vec():
    return TfidfVectorizer(
        analyzer="char_wb",
        ngram_range=NGRAM,
        lowercase=False,
        sublinear_tf=True,
        min_df=2,
        max_features=MAX_FEATURES,
        dtype=np.float64,
    )


def fit(texts, y, C):
    vec = make_vec()
    X = vec.fit_transform([model_text(t) for t in texts])
    clf = LogisticRegression(C=C, class_weight="balanced", max_iter=5000, random_state=SEED)
    clf.fit(X, y)
    return vec, clf


def rates(y, p, thr=0.5):
    y = np.asarray(y)
    pred = np.asarray(p) >= thr
    tp = int(((y == 1) & pred).sum())
    fp = int(((y == 0) & pred).sum())
    n_pos = int((y == 1).sum())
    n_neg = int((y == 0).sum())
    return {"recall": tp / max(n_pos, 1), "false_alarm_rate": fp / max(n_neg, 1), "caught": tp, "scams": n_pos, "false_alarms": fp, "genuine": n_neg}


def grouped_cv(uci, ridham, C):
    topics = sorted({r["group"] for r in ridham})
    per_topic = {}
    all_y, all_p = [], []
    for t in topics:
        train = uci + [r for r in ridham if r["group"] != t]
        test = [r for r in ridham if r["group"] == t]
        vec, clf = fit([r["text"] for r in train], [r["y"] for r in train], C)
        p = clf.predict_proba(vec.transform([model_text(r["text"]) for r in test]))[:, 1]
        ys = [r["y"] for r in test]
        per_topic[t] = rates(ys, p) | {"n": len(test)}
        all_y += ys
        all_p += list(p)
    out = {"auc": float(roc_auc_score(all_y, all_p)), **rates(all_y, all_p), "per_topic": per_topic}
    return out


def main():
    uci, ridham = load_uci(), load_ridham()
    print(f"UCI {len(uci)} rows, Ridham115 {len(ridham)} rows, sklearn {sklearn.__version__}")

    cv = {}
    for C in C_GRID:
        r = grouped_cv(uci, ridham, C)
        cv[C] = r
        print(f"C={C}: leave-one-topic-out AUC {r['auc']:.3f} recall {r['recall']:.3f} false alarms {r['false_alarm_rate']:.3f}")
    best_C = max(C_GRID, key=lambda c: cv[c]["auc"])
    print("best C", best_C)

    data = uci + ridham
    vec, clf = fit([r["text"] for r in data], [r["y"] for r in data], best_C)
    idf = vec.idf_
    coef = clf.coef_[0]
    vocab = {g: [round(float(idf[i]), 5), round(float(coef[i]), 5)] for g, i in vec.vocabulary_.items() if abs(coef[i]) >= 1e-4}
    model = {
        "name": "sahayak-char-ngram-lr",
        "version": 1,
        "sklearn": sklearn.__version__,
        "ngram_range": list(NGRAM),
        "C": best_C,
        "intercept": round(float(clf.intercept_[0]), 6),
        "trained_on": {"uci_sms_spam": len(uci), "ridham115_synthetic": len(ridham)},
        "vocab": vocab,
    }
    (ROOT / "public").mkdir(exist_ok=True)
    (ROOT / "public/model.json").write_text(json.dumps(model, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"exported {len(vocab)} n-grams -> public/model.json ({(ROOT / 'public/model.json').stat().st_size / 1024:.0f} KB)")

    # Scorer fixture: the JS scorer must reproduce these probabilities.
    fx = json.loads((ROOT / "tests/fixtures/normalize_cases.json").read_text(encoding="utf-8"))
    texts = [c["input"] for c in fx]
    probs = clf.predict_proba(vec.transform([model_text(t) for t in texts]))[:, 1]
    (ROOT / "tests/fixtures/model_cases.json").write_text(
        json.dumps([{"input": t, "probability": float(p)} for t, p in zip(texts, probs)], ensure_ascii=False, indent=1), encoding="utf-8"
    )

    top = np.argsort(coef)
    inv = {i: g for g, i in vec.vocabulary_.items()}
    train_metrics = {
        "model": "char_wb 2-5 TF-IDF + logistic regression",
        "C": best_C,
        "cv_grid": {str(c): {k: v for k, v in cv[c].items() if k != "per_topic"} for c in C_GRID},
        "ridham_leave_one_topic_out": cv[best_C],
        "top_scam_ngrams": [inv[i] for i in top[::-1][:25]],
        "top_genuine_ngrams": [inv[i] for i in top[:25]],
        "n_features": len(vocab),
    }
    (ROOT / "ml/train_metrics.json").write_text(json.dumps(train_metrics, ensure_ascii=False, indent=1), encoding="utf-8")
    print("wrote ml/train_metrics.json")


if __name__ == "__main__":
    main()

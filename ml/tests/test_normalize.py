import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "ml"))
from sahayak_ml.normalize import normalize, model_text  # noqa: E402

CASES = json.loads((ROOT / "tests/fixtures/normalize_cases.json").read_text(encoding="utf-8"))


def test_fixture_size():
    assert len(CASES) > 100


def test_python_matches_fixture():
    for c in CASES:
        assert normalize(c["input"]) == c["normalized"], c["input"]
        assert model_text(c["input"]) == c["model_text"], c["input"]


def test_basic_behaviour():
    assert normalize("  A​B  C ") == "ab c"
    assert normalize("upd4te n0w") == "update now"
    assert normalize("०१२") == "012"
    assert model_text("Call 9876543210 http://x.xyz/a") == "call 0000000000 xurlx"

"""Text normalisation. MUST stay identical to src/normalize.js.

tests/fixtures/normalize_cases.json is checked by both the Python and the JS test suites.
"""
import re
import unicodedata

ZERO_WIDTH = {"\u200b", "\u200c", "\u200d", "\u2060", "\ufeff", "\u00ad"}
WS_CHARS = set("\t\n\x0b\x0c\r\x1c\x1d\x1e\x1f\x85 \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000")
DEV_DIGIT_START = 0x0966
LEET = {"0": "o", "1": "i", "3": "e", "4": "a", "5": "s"}

URL_RE = re.compile(
    r"(?:https?://|www\.)\S+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|in|net|org|xyz|top|online|info|co|ly|gd|me|io|site|club|live|app|link|apk|shop|vip|cc|tk|ml|ga|cf|gq|buzz|icu|pw|biz|gov)(?:/\S*)?",
    re.ASCII,
)


def _is_ws(ch: str) -> bool:
    return ch in WS_CHARS


def normalize(text: str) -> str:
    original = unicodedata.normalize("NFC", text or "")
    out = []
    pending_space = False
    for ch in original:
        if ch in ZERO_WIDTH:
            continue
        if _is_ws(ch):
            if out:
                pending_space = True
            continue
        if pending_space:
            out.append(" ")
            pending_space = False
        c = ch.lower()
        cp = ord(ch)
        if DEV_DIGIT_START <= cp <= DEV_DIGIT_START + 9:
            c = str(cp - DEV_DIGIT_START)
        out.extend(c)
    fixed = list(out)
    for k in range(1, len(out) - 1):
        if out[k] in LEET and "a" <= out[k - 1] <= "z" and "a" <= out[k + 1] <= "z":
            fixed[k] = LEET[out[k]]
    return "".join(fixed)


def model_text(text: str) -> str:
    t = URL_RE.sub(" xurlx ", normalize(text))
    t = re.sub(r"[0-9]", "0", t)
    t = re.sub(r" {2,}", " ", t)
    return t.strip(" ")

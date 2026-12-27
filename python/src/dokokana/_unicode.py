"""The reference uses Unicode 17 and counts JavaScript string offsets in UTF-16."""

import json
import re
import unicodedata as ud
from pathlib import Path

_DATA = json.loads((Path(__file__).parent / "data/unicode.json").read_text(encoding="utf-8"))
_OLDER = int(ud.unidata_version.split(".")[0]) < 17
_COMPATIBILITY = str.maketrans(_DATA["compatibility"])
_LOWER = str.maketrans(_DATA["lower"])
_COMBINING: dict[str, int] = _DATA["combining"]
_COMPOSITION: dict[str, str] = _DATA["composition"]
_NEW_MARKS = frozenset(_DATA["marks"])
_NEW_COMPOSITES = re.compile("[" + re.escape("".join(_COMPOSITION) + "".join(_COMBINING)) + "]")
_IGNORED = re.compile("[" + _DATA["ignored"] + "]")
_CASED = re.compile("[" + _DATA["cased"] + "]")
_PAIR = re.compile(r"[\ud800-\udbff][\udc00-\udfff]")
_ASTRAL = re.compile(r"[\U00010000-\U0010ffff]")

# ECMAScript WhiteSpace and LineTerminator. Python's \s includes U+0085 and
# U+001C..U+001F, and misses the byte order mark.
SPACE = r"\t\n\v\f\r \xa0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff"
BETWEEN = re.compile(f"[{SPACE},，、・･·=＝]+")


def code_points(text: str) -> str:
    """Treat a pair of explicit surrogate characters as one, leaving lone ones alone."""
    if _PAIR.search(text):
        return text.encode("utf-16-le", "surrogatepass").decode("utf-16-le", "surrogatepass")
    return text


def units(text: str) -> str:
    """A string with one Python character for each UTF-16 unit."""
    if not _ASTRAL.search(text):
        return text
    raw = text.encode("utf-16-le", "surrogatepass")
    return "".join(chr(raw[i] | raw[i + 1] << 8) for i in range(0, len(raw), 2))


def is_mark(char: str) -> bool:
    return ud.category(char).startswith("M") or char in _NEW_MARKS


def _class(char: str) -> int:
    return _COMBINING.get(char, ud.combining(char))


def _compose(text: str) -> str:
    # An older database treats new combining marks as starters. Restore
    # canonical order, then compose unblocked pairs, including new starters.
    ordered: list[str] = []
    marks: list[str] = []
    for char in ud.normalize("NFKD", text):
        if _class(char):
            marks.append(char)
        else:
            ordered.extend(sorted(marks, key=_class))
            marks.clear()
            ordered.append(char)
    ordered.extend(sorted(marks, key=_class))

    result: list[str] = []
    starter = -1
    previous = 0
    for char in ordered:
        current = _class(char)
        if starter >= 0 and (previous == 0 or previous < current):
            pair = result[starter] + char
            joined = _COMPOSITION.get(pair) or ud.normalize("NFC", pair)
            if len(joined) == 1:
                result[starter] = joined
                continue
        if current == 0:
            starter = len(result)
        result.append(char)
        previous = current
    return "".join(result)


def nfkc(text: str) -> str:
    if text.isascii():
        return text
    text = code_points(text)
    if _OLDER:
        text = text.translate(_COMPATIBILITY)
        if _NEW_COMPOSITES.search(text):
            return _compose(text)
    return ud.normalize("NFKC", text)


def lower(text: str) -> str:
    if not _OLDER or text.isascii():
        return text.lower()
    if "Σ" in text:
        # Only Greek final sigma needs the original casing of its neighbours.
        chars = list(text)
        before = False
        pending = -1
        for i, char in enumerate(text):
            if _IGNORED.fullmatch(char):
                continue
            cased = bool(_CASED.fullmatch(char))
            if pending >= 0 and not cased:
                chars[pending] = "ς"
            pending = i if char == "Σ" and before else -1
            before = cased
        if pending >= 0:
            chars[pending] = "ς"
        text = "".join(chars).replace("Σ", "σ")
    return text.translate(_LOWER).lower()

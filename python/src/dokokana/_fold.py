"""The written, folded and typed forms of a name."""

import json
import re
import unicodedata
from pathlib import Path

from ._unicode import SPACE, lower, nfkc

_RULES = json.loads((Path(__file__).parent / "data/rules.json").read_text(encoding="utf-8"))
_KANA = {pair[0]: pair[1:] for pair in _RULES["kana"].split()}
_VARIANTS: str = _RULES["variants"]
_PENDING: str = _RULES["pending"]
_HIRAGANA = re.compile("[ぁ-ゖ]")
_REMOVE = re.compile(f"[{SPACE}'’\\-・·.,、=|]")
_TRANSLATE = str.maketrans(_VARIANTS[::2], _VARIANTS[1::2])
_TRANSLATE.update({i: i - 0x60 for i in range(0x30A1, 0x30F7)})
_TRANSLATE.update({i: ord(unicodedata.normalize("NFD", chr(i))[0]) for i in range(0xC0, 0x250)})

_Rules = list[tuple[re.Pattern[str], str]]


def _compile(key: str) -> _Rules:
    return [(re.compile(pattern), replacement.replace("$1", r"\1")) for pattern, replacement in _RULES[key]]


_SPELLINGS = _compile("spellings")
_HEPBURN = _compile("hepburn")
_UNFINISHED = _compile("unfinished")
_SHORT = [(pattern, to) for pattern, to in _SPELLINGS if pattern.pattern in (r"o[ou]+", r"([aiue])\1+")]


def plain(text: str) -> str:
    if not isinstance(text, str):
        raise TypeError("text must be a string")
    return _REMOVE.sub("", lower(nfkc(text)).translate(_TRANSLATE))


def _romanize(text: str) -> str:
    if not _HIRAGANA.search(text) and "ー" not in text:
        return text
    letters: list[str] = []
    double = False
    for char in text:
        if char == "っ":
            double = True
            continue
        if char == "ー":
            continue
        syllable = _KANA.get(char)
        if syllable is None:
            letters.append(char)
            continue
        small_y = char in "ゃゅょ" and len(letters) >= 2 and letters[-1] == "i" and letters[-2] not in "aeiou"
        small_vowel = char in "ぁぃぅぇぉ" and "".join(letters[-2:]) in ("hu", "vu", "te", "de")
        if small_y or small_vowel:
            letters.pop()
        if double:
            letters.append(syllable[0])
            double = False
        letters.extend(syllable)
    return "".join(letters)


def _apply(text: str, rules: _Rules) -> str:
    for pattern, replacement in rules:
        text = pattern.sub(replacement, text)
    return text


def short(text: str) -> str:
    return _apply(text, _SHORT)


def _typed(text: str, letters: str) -> str:
    return _apply(letters, _HEPBURN) if _HIRAGANA.search(text) else letters


def typed(text: str) -> str:
    text = plain(text)
    return _typed(text, _romanize(text))


def both(text: str) -> tuple[str, str]:
    text = plain(text)
    letters = _romanize(text)
    return _apply(letters, _SPELLINGS), _typed(text, letters)


def fold(text: str) -> str:
    """Return the common form of a name, including its kana in Latin letters."""
    return _apply(_romanize(plain(text)), _SPELLINGS)


def query_forms(query: str) -> list[str]:
    text = plain(query)
    letters = _romanize(text)
    pending = letters[:-1] + "y" if text and text[-1] in _PENDING else ""
    for pattern, replacement in _UNFINISHED:
        letters, count = pattern.subn(replacement, letters, count=1)
        if count:
            break
    forms = [letters]
    if letters.endswith("m"):
        forms.append(letters[:-1] + "n")
    forms.append(pending)
    return [_apply(form, _SPELLINGS) for form in forms if form]

"""Generate the Unicode data used by the Rust matcher from Unicode 17."""

import json
import unicodedata as ud

if ud.unidata_version != "17.0.0":
    raise SystemExit("Use Python with Unicode 17.0.0")

decompose = {}
compose = {}
classes = {}
lower = {}
marks = []
cased = []
ignored = []
for code in range(0x110000):
    char = chr(code)
    if ud.category(char) in ("Cn", "Cs"):
        continue
    # Hangul syllables are decomposed and composed arithmetically.
    if not 0xAC00 <= code <= 0xD7A3:
        if (text := ud.normalize("NFKD", char)) != char:
            decompose[char] = text
        pair = ud.decomposition(char)
        if pair and not pair.startswith("<"):
            source = "".join(chr(int(n, 16)) for n in pair.split())
            if len(source) == 2 and ud.normalize("NFC", source) == char:
                compose[source] = char
    if combining := ud.combining(char):
        classes[char] = combining
    if (text := char.lower()) != char:
        lower[char] = text
    if ud.category(char).startswith("M"):
        marks.append(code)
    # Probe final sigma to distinguish cased and case-ignorable characters.
    if ("AΣ" + char).lower()[1] == "σ":
        cased.append(code)
    elif ("A" + char + "Σ").lower()[-1] == "ς":
        ignored.append(code)


def ranges(codes):
    result = []
    for code in codes:
        if result and result[-1][1] + 1 == code:
            result[-1][1] = code
        else:
            result.append([code, code])
    return result


print(json.dumps({
    "decompose": decompose,
    "compose": compose,
    "classes": classes,
    "lower": lower,
    "marks": ranges(marks),
    "cased": ranges(cased),
    "ignored": ranges(ignored),
    "accents": {chr(i): ud.normalize("NFD", chr(i))[0] for i in range(0xC0, 0x250)},
}))

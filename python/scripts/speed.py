"""Time each key with a prepared list. Use --profile to include a cProfile run."""

import argparse
import cProfile
import random
from statistics import median
from time import perf_counter

from dokokana import Entry, create_search

FAMILIES = [
    ("田中", "たなか"),
    ("佐藤", "さとう"),
    ("鈴木", "すずき"),
    ("高橋", "たかはし"),
    ("山田", "やまだ"),
    ("吉田", "よしだ"),
    ("伊藤", "いとう"),
    ("清水", "しみず"),
    ("山本", "やまもと"),
    ("栗原", "くりはら"),
    ("小林", "こばやし"),
    ("中村", "なかむら"),
    ("石川", "いしかわ"),
    ("渡辺", "わたなべ"),
    ("本間", "ほんま"),
]
GIVEN = [
    ("雅美", "まさみ"),
    ("結衣", "ゆい"),
    ("太郎", "たろう"),
    ("文子", "ふみこ"),
    ("淳一", "じゅんいち"),
    ("沙保里", "さおり"),
    ("一郎", "いちろう"),
    ("千秋", "ちあき"),
    ("修二", "しゅうじ"),
    ("翔", "しょう"),
    ("真", "まこと"),
    ("花子", "はなこ"),
    ("陽介", "ようすけ"),
    ("次郎", "じろう"),
    ("美咲", "みさき"),
]
INPUTS = (
    "tanaka masami",
    "takahashi yui",
    "shimizu junichi",
    "kurihara syuuji",
    "よしださおり",
    "サトウハナコ",
    "山田 太郎",
    "suzuki ichiro",
    "homma chiaki",
    "tanka masami",
    "ito umiko",
    "たなかまさに",
)


def names(size, varied):
    rng = random.Random(42)
    families = FAMILIES
    given = GIVEN
    if varied:
        # Combine stems and endings to make a larger synthetic list.
        families = FAMILIES + [
            (a + b, a + b)
            for a in [
                "あお",
                "あか",
                "いし",
                "いわ",
                "うえ",
                "おお",
                "おか",
                "かみ",
                "きた",
                "くろ",
                "さか",
                "しろ",
                "たか",
                "なか",
                "にし",
                "はし",
                "ひがし",
                "ふじ",
                "まつ",
                "やま",
            ]
            for b in [
                "い",
                "うち",
                "かみ",
                "かわ",
                "き",
                "ざき",
                "さわ",
                "しま",
                "た",
                "はら",
                "ばやし",
                "もと",
                "むら",
                "や",
                "だ",
            ]
        ]
        given = GIVEN + [
            (a + b, a + b)
            for a in [
                "あき",
                "あや",
                "いち",
                "かず",
                "きよ",
                "けん",
                "こう",
                "しん",
                "たか",
                "てる",
                "とし",
                "なお",
                "はる",
                "ひろ",
                "まさ",
                "み",
                "ゆう",
                "よし",
                "りょう",
                "れい",
            ]
            for b in ["いち", "か", "き", "こ", "すけ", "た", "たろう", "ひこ", "み", "や", "よ", "じ", "ろう"]
        ]
    for _ in range(size):
        family, first = rng.choice(families), rng.choice(given)
        yield Entry(f"{family[0]} {first[0]}", reading=f"{family[1]} {first[1]}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profile", action="store_true")
    parser.add_argument("--varied", action="store_true", help="use a larger pool of synthetic names")
    args = parser.parse_args()
    keys = [word[:i] for word in INPUTS for i in range(1, len(word) + 1)]
    for size in (1_000, 10_000, 100_000):
        items = list(names(size, args.varied))
        search = create_search(items, limit=10)
        for word in INPUTS:
            search(word)
        times = []
        for key in keys:
            start = perf_counter()
            search(key)
            times.append((perf_counter() - start) * 1000)
        p95 = sorted(times)[len(times) * 95 // 100]
        print(
            f"{size:>7} names ({len(set(items))} distinct), {len(keys)} keys, "
            f"median {median(times):.3f} ms, p95 {p95:.3f} ms"
        )
        if args.profile and size == 1_000:
            profile = cProfile.Profile()
            with profile:
                for key in keys:
                    search(key)
            profile.print_stats(sort="tottime")


if __name__ == "__main__":
    main()

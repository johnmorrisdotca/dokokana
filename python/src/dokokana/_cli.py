import argparse
from pathlib import Path

from ._entry import Entry
from ._search import create_search

_EXAMPLES: tuple[Entry, ...] = (
    Entry("田中 雅美", reading="たなか まさみ"),
    Entry("佐藤 翼", reading="さとう つばさ"),
    Entry("清水 翔", reading="しみず しょう"),
    Entry("𠮷田 沙保里", reading="よしだ さおり"),
    Entry("ジョン・スミス"),
)


def main() -> None:
    parser = argparse.ArgumentParser(description="Find Japanese names by kanji, kana or romaji.")
    parser.add_argument("query", help="the name or part of it")
    parser.add_argument("file", type=Path, nargs="?", help="UTF-8 file with one name per line")
    args = parser.parse_args()
    if args.file is None:
        names = _EXAMPLES
    else:
        try:
            with args.file.open(encoding="utf-8-sig") as source:
                names = tuple(Entry(line.rstrip("\r\n")) for line in source)
        except (OSError, UnicodeError) as error:
            parser.error(str(error))
    for result in create_search(names)(args.query):
        print(result.item.text)

"""Search a prepared list, preserving its order within each kind of match."""

import re
from collections.abc import Callable, Iterable, Mapping
from dataclasses import dataclass, field
from functools import cached_property
from typing import Generic, Literal, TypeVar

from ._entry import CreateOptions, Entry, Latin, Name, Reading, SearchOptions, prepare, read
from ._fold import plain, query_forms, typed
from ._index import Index
from ._near import Distance
from ._unicode import BETWEEN, code_points, is_mark, nfkc, units

T = TypeVar("T")
MatchKind = Literal["whole", "start", "inside", "typo", "part"]
_KINDS: tuple[MatchKind, ...] = ("whole", "start", "inside")
_KANA = re.compile("[ぁ-ヶｦ-ﾟ]")
_LATIN = re.compile("[a-z]", re.ASCII | re.IGNORECASE)


def _ranges(text: str, query: str) -> list[tuple[int, int]]:
    # A character and its following marks (including half-width dakuten)
    # occupy one span even if normalization produces several letters.
    pieces: list[str] = []
    spans: list[tuple[int, int]] = []
    offset = start = 0
    while start < len(text):
        end = start + 1
        while end < len(text) and (text[end] in "ﾞﾟ" or is_mark(text[end])):
            end += 1
        cluster = text[start:end]
        piece = units(plain(cluster))
        stop = offset + len(units(cluster))
        pieces.append(piece)
        spans.extend([(offset, stop)] * len(piece))
        offset, start = stop, end

    written = "".join(pieces)
    whole = units(plain(query))
    words = [whole] if whole in written else [units(plain(word)) for word in BETWEEN.split(query)]
    ranges = []
    for word in words:
        pos = written.find(word)
        if word and pos >= 0:
            ranges.append((spans[pos][0], spans[pos + len(word) - 1][1]))
    return sorted(ranges, key=lambda span: span[0])


@dataclass(frozen=True, slots=True)
class Found(Generic[T]):
    """The original item, its position, the kind of match and its written spans."""

    item: T
    index: int
    match: MatchKind
    _text: str = field(repr=False)
    _query: str = field(repr=False)

    @property
    def ranges(self) -> list[tuple[int, int]]:
        """Half-open UTF-16 offsets in the written name, computed on request."""
        return _ranges(self._text, self._query)


def _latin(text: str) -> bool:
    return text.isascii() and text.isalpha()


def _agree(a: str, b: str) -> int:
    for i, (left, right) in enumerate(zip(a, b, strict=False)):
        if left != right:
            return i
    return min(len(a), len(b))


def _validate(limit: int | None, typos: bool | None) -> None:
    if limit is not None and (not isinstance(limit, int) or isinstance(limit, bool)):
        raise TypeError("limit must be an integer or None")
    if typos is not None and not isinstance(typos, bool):
        raise TypeError("typos must be a bool or None")


class Search(Generic[T]):
    """A prepared list. Call it again for each new query."""

    def __init__(self, items: Iterable[T], options: CreateOptions[T]) -> None:
        _validate(options.limit, options.typos)
        if isinstance(items, (str, bytes, Mapping)) or not isinstance(items, Iterable):
            raise TypeError("items must be an iterable of names or records")
        if options.entry is not None and not callable(options.entry):
            raise TypeError("entry must be callable")
        for key, selector in (("text", options.text), ("reading", options.reading), ("latin", options.latin)):
            if selector is not None and not isinstance(selector, str) and not callable(selector):
                raise TypeError(f"{key} must be a key or a function")
        if options.entry is not None and any(s is not None for s in (options.text, options.reading, options.latin)):
            raise TypeError("use entry or individual fields")
        if options.text is None and (options.reading is not None or options.latin is not None):
            raise TypeError("text is required with reading or latin selectors")
        self._options = options
        self._items = list(items)
        self._names = [prepare(read(item, options)) for item in self._items]
        self._folded = Index(name.folded for name in self._names)
        self._holders: dict[str, list[int]] = {}
        for i, name in enumerate(self._names):
            for part in name.parts:
                if _latin(part) and len(part) >= 3:
                    self._holders.setdefault(part, []).append(i)
        self._lengths = sorted({len(part) for part in self._holders}, reverse=True)

    @cached_property
    def _typed(self) -> Index:
        return Index(name.typed for name in self._names)

    @cached_property
    def _extras(self) -> Index:
        # When the query has the same form both ways, only the extra
        # spellings need a second pass.
        def extra(name: Name) -> str:
            if name.typed == name.folded:
                return ""
            held = set(name.folded.split("|"))
            more = [form for form in name.typed.split("|") if form not in held]
            return "|" + "|".join(more) + "|" if more else ""

        return Index(extra(name) for name in self._names)

    def _direct(self, forms: list[str], raw: str, limit: int | None) -> list[tuple[int, MatchKind]]:
        ranks: dict[int, int] = {}
        exact = "|" + raw + "|"
        for form in forms:
            prefix = "|" + form
            whole = prefix + "|"
            inside = len(form) > 2 or not _latin(form)
            for hay in self._folded.containing(form if inside else prefix):
                if whole in hay:
                    rank = 0
                elif prefix in hay:
                    rank = 2
                else:
                    rank = 3
                # Different spellings can share a folded form. A later
                # exact spelling can outrank the first items of this group.
                group = self._folded.groups[hay]
                for i in group if rank == 0 else group[:limit]:
                    value = 1 if rank == 0 and exact not in self._names[i].typed else rank
                    ranks[i] = min(ranks.get(i, 3), value)
        ordered = sorted(ranks, key=lambda i: (ranks[i], i))
        return [(i, _KINDS[max(0, ranks[i] - 1)]) for i in ordered]

    def _mistaken(self, folded: str, raw: str, most: int, limit: int | None) -> list[int]:
        scores: dict[int, float] = {}
        Distance(folded, most).hits(self._folded, scores, limit)
        Distance(raw, most).hits(self._extras if raw == folded else self._typed, scores, limit)
        return sorted(scores, key=lambda i: (scores[i], i))

    def _partly(self, query: str, in_kana: bool) -> list[int]:
        words = [word for word in BETWEEN.split(query) if word]
        forms = [forms[0] for word in words if (forms := query_forms(word)) and _latin(forms[0])]
        scores: dict[int, tuple[float, int]] = {}
        if len(words) > 1:
            for form in forms:
                for i in self._holders.get(form, ()):
                    scores[i] = (scores.get(i, (0, 0))[0] + len(form), 0)
        elif forms:
            form = forms[0]
            for length in self._lengths:
                if length >= len(form):
                    continue
                for starts in (True, False):
                    part = form[:length] if starts else form[-length:]
                    rest = form[length:] if starts else form[:-length]
                    known = rest in self._holders
                    for i in self._holders.get(part, ()):
                        name = self._names[i]
                        family = part in name.leading
                        if not (
                            (known and (family or not starts))
                            or (length >= 6 and (starts or length > 6 or known))
                            or (in_kana and starts and family and length >= 5 and len(rest) >= 4)
                        ):
                            continue
                        size, near = scores.get(i, (0, 0))
                        for other in name.parts:
                            if other != part:
                                near = max(near, _agree(rest, other))
                        scores[i] = (max(size, length + (0.5 if starts and family else 0)), near)
        return sorted(scores, key=lambda i: (-scores[i][0], -scores[i][1], i))

    def __call__(
        self,
        query: str,
        options: SearchOptions | None = None,
        *,
        limit: int | None = None,
        typos: bool | None = None,
    ) -> list[Found[T]]:
        if not isinstance(query, str):
            raise TypeError("query must be a string")
        if options is not None:
            if not isinstance(options, SearchOptions):
                raise TypeError("options must be SearchOptions")
            limit = options.limit if limit is None else limit
            typos = options.typos if typos is None else typos
        _validate(limit, typos)
        if limit is None:
            limit = self._options.limit
        if typos is None:
            typos = self._options.typos
        query = code_points(query)
        forms = [units(form) for form in query_forms(query)]
        if not forms or limit == 0:
            return []
        raw = units(typed(query))
        # Negative limits slice the final result, as in the reference.
        maximum = limit if limit is not None and limit > 0 else None
        hits = self._direct(forms, raw, maximum)
        if not hits:
            first = forms[0]
            in_kana = bool(_KANA.search(query))
            least = 8 if in_kana and not _LATIN.search(nfkc(query)) else 4
            if typos is not False and len(first) >= least and _latin(first):
                most = 2 if len(first) >= (11 if in_kana else 10) else 1
                hits = [(i, "typo") for i in self._mistaken(first, raw, most, maximum)]
            seen = {i for i, _ in hits}
            hits.extend((i, "part") for i in self._partly(query, in_kana) if i not in seen)
        return [Found(self._items[i], i, kind, self._names[i].text, query) for i, kind in hits[:limit]]


def create_search(
    items: Iterable[T],
    options: CreateOptions[T] | None = None,
    *,
    entry: Callable[[T], Entry | str | Mapping[str, object]] | None = None,
    text: str | Callable[[T], str] | None = None,
    reading: str | Callable[[T], Reading | None] | None = None,
    latin: str | Callable[[T], Latin | None] | None = None,
    limit: int | None = None,
    typos: bool | None = None,
) -> Search[T]:
    """Prepare names once. Supply an entry function or field keys for custom items."""
    if options is not None:
        if not isinstance(options, CreateOptions):
            raise TypeError("options must be CreateOptions")
        if any(value is not None for value in (entry, text, reading, latin, limit, typos)):
            raise TypeError("use CreateOptions or keyword arguments")
    else:
        options = CreateOptions(entry=entry, text=text, reading=reading, latin=latin, limit=limit, typos=typos)
    return Search(items, options)

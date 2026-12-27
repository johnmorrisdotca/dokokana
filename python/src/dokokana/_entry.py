"""Input records and the forms of each name."""

from collections.abc import Callable, Iterable, Mapping, Sequence
from dataclasses import dataclass
from itertools import product
from typing import Generic, TypeVar

from ._fold import both, short
from ._unicode import BETWEEN, code_points, units

T = TypeVar("T")
Reading = str | Sequence[Sequence[str]]
Latin = str | Sequence[str]


@dataclass(frozen=True, slots=True)
class Entry:
    """A written name with optional readings and Latin spellings."""

    text: str
    reading: Reading | None = None
    latin: Latin | None = None


@dataclass(frozen=True, slots=True)
class SearchOptions:
    """Maximum number of results and whether to look for typing mistakes."""

    limit: int | None = None
    typos: bool | None = None


@dataclass(frozen=True, slots=True)
class CreateOptions(SearchOptions, Generic[T]):
    """Read each item as an entry, or select its fields by key or function."""

    entry: Callable[[T], Entry | str | Mapping[str, object]] | None = None
    text: str | Callable[[T], str] | None = None
    reading: str | Callable[[T], Reading | None] | None = None
    latin: str | Callable[[T], Latin | None] | None = None


def _get(item: T, selector: str | Callable[[T], object] | None, field: str) -> object:
    if selector is None:
        return None
    if callable(selector):
        return selector(item)
    if isinstance(item, Mapping) and selector in item:
        return item[selector]
    if not isinstance(item, Mapping) and hasattr(item, selector):
        return getattr(item, selector)
    raise TypeError(f"missing {field} field {selector!r}")


def read(item: T, options: CreateOptions[T]) -> Entry:
    value: object = item
    if options.entry is not None:
        value = options.entry(item)
    elif options.text is not None:
        value = {
            "text": _get(item, options.text, "text"),
            "reading": _get(item, options.reading, "reading"),
            "latin": _get(item, options.latin, "latin"),
        }
    if isinstance(value, str):
        return Entry(value)
    if isinstance(value, Entry):
        entry = value
    elif isinstance(value, Mapping) and "text" in value:
        entry = Entry(value["text"], value.get("reading"), value.get("latin"))
    else:
        raise TypeError("each item must give a string, an Entry or a mapping with 'text'")
    if not isinstance(entry.text, str):
        raise TypeError("text must be a string")
    if entry.latin is not None and (
        not isinstance(entry.latin, Sequence) or not all(isinstance(s, str) for s in entry.latin)
    ):
        raise TypeError("latin must be a string or a sequence of strings")
    if (
        entry.reading is not None
        and not isinstance(entry.reading, str)
        and (
            not isinstance(entry.reading, Sequence)
            or not all(
                isinstance(part, Sequence) and not isinstance(part, str) and all(isinstance(s, str) for s in part)
                for part in entry.reading
            )
        )
    ):
        raise TypeError("reading must be a string or a sequence of sequences of strings")
    return entry


def _split(text: str) -> list[str]:
    return [part for part in BETWEEN.split(code_points(text)) if part]


def _names(entry: Entry) -> Iterable[Sequence[str]]:
    yield _split(entry.text)
    if isinstance(entry.latin, str):
        yield _split(entry.latin)
    elif entry.latin is not None:
        for spelling in entry.latin:
            yield _split(spelling)
    if isinstance(entry.reading, str):
        yield _split(entry.reading)
    elif entry.reading is not None:
        yield from product(*entry.reading)


@dataclass(frozen=True, slots=True)
class Name:
    text: str
    folded: str
    typed: str
    parts: frozenset[str]
    leading: frozenset[str]


def prepare(entry: Entry) -> Name:
    folded: dict[str, None] = {}
    typed: dict[str, None] = {}
    parts: set[str] = set()
    leading: set[str] = set()
    for name in _names(entry):
        forms = list(name)
        if len(name) > 1:
            forms.append("".join(name))
            if len(name) == 2:
                forms.append(name[1] + name[0])
        for i, form in enumerate(forms):
            common, raw = both(form)
            if i < len(name):
                parts.add(common)
                if i == 0 and len(name) > 1:
                    leading.add(common)
            if common:
                folded[units(common)] = None
            if raw:
                typed[units(raw)] = None
                typed[units(short(raw))] = None
    first = "|" + "|".join(folded) + "|"
    second = "|" + "|".join(typed) + "|"
    return Name(code_points(entry.text), first, second, frozenset(parts), frozenset(leading))

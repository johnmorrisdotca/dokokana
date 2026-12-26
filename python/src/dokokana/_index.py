"""Collect identical sets of forms and search them together."""

from bisect import bisect_right
from collections.abc import Iterable, Iterator
from functools import cached_property


class Index:
    def __init__(self, forms: Iterable[str]) -> None:
        self.groups: dict[str, list[int]] = {}
        for i, hay in enumerate(forms):
            if hay:
                self.groups.setdefault(hay, []).append(i)
        self._forms = list(self.groups)
        self._joined = "\n".join(self._forms)
        self._starts = [0]
        for hay in self._forms:
            self._starts.append(self._starts[-1] + len(hay) + 1)

    def containing(self, piece: str) -> Iterator[str]:
        """Find the next group with a hit, skipping its remaining occurrences."""
        start = 0
        while (at := self._joined.find(piece, start)) >= 0:
            group = bisect_right(self._starts, at) - 1
            yield self._forms[group]
            start = self._starts[group + 1]

    @cached_property
    def marks(self) -> dict[str, tuple[int, int]]:
        # A missing letter costs a mistake. A swap can spoil three pairs.
        result = {}
        for hay in self.groups:
            letters = pairs = 0
            previous = ord("|")
            for char in hay[1:]:
                code = ord(char)
                letters |= 1 << (code & 31)
                pairs |= 1 << ((previous * 31 + code) & 63)
                previous = code
            result[hay] = (letters, pairs)
        return result

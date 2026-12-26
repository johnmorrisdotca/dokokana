"""Bounded distance from a query to a whole form or the start of one.

Myers (1999) bit vectors with Hyyrö's adjacent swap (2003). The score
is in half-mistakes. At equal distance, a whole form beats a prefix
of the query's length, which beats a prefix one letter shorter or longer.
"""

from collections.abc import Iterable
from itertools import pairwise
from math import inf

from ._index import Index


def _masks(bits: Iterable[int]) -> tuple[int, list[int]]:
    # Count distinct missing bits in one operation. Keep repeated bits
    # separately because each missing occurrence costs another mistake.
    mask = 0
    repeats = []
    for bit in bits:
        if mask & bit:
            repeats.append(bit)
        mask |= bit
    return mask, repeats


def _within(up: int, down: int, length: int, size: int, most: int) -> bool:
    # Recover the distances down this column. Beyond length + most,
    # the length difference alone rules out a match.
    distance = length
    for bit in range(min(size, length + most)):
        distance += ((up >> bit) & 1) - ((down >> bit) & 1)
        if distance <= most:
            return True
    return length <= most


class Distance:
    def __init__(self, query: str, most: int) -> None:
        self.query = query[:31]
        self.size = len(self.query)
        self.most = most
        self.places: dict[str, int] = {}
        for i, char in enumerate(self.query):
            self.places[char] = self.places.get(char, 0) | (1 << i)

    def hits(self, index: Index, scores: dict[int, float], limit: int | None) -> None:
        # A swap can touch two pieces. With 2m + 1 pieces, at least one
        # must be intact. Short pieces occur too often to help.
        count = 2 * self.most + 1
        size = self.size
        candidates: Iterable[str] = index.groups.keys()
        if size >= 3 * count:
            pieces = [self.query[i * size // count : (i + 1) * size // count] for i in range(count)]
            candidates = {hay for piece in pieces for hay in index.containing(piece)}

        codes = [ord(char) for char in self.query]
        letters, repeats = _masks(1 << (code & 31) for code in codes)
        pairs, repeated_pairs = _masks(1 << ((a * 31 + b) & 63) for a, b in pairwise(codes))
        cache: dict[str, float] = {}
        marks = index.marks
        for hay in candidates:
            held, adjacent = marks[hay]
            missing = letters & ~held
            if missing:
                count = missing.bit_count()
                if count > self.most or (repeats and count + sum(bool(bit & missing) for bit in repeats) > self.most):
                    continue
            spoiled = pairs & ~adjacent
            if spoiled:
                count = spoiled.bit_count()
                if count > 3 * self.most or (
                    repeated_pairs and count + sum(bool(bit & spoiled) for bit in repeated_pairs) > 3 * self.most
                ):
                    continue
            best = inf
            for form in hay.split("|"):
                if form:
                    if form not in cache:
                        cache[form] = self.score(form)
                    best = min(best, cache[form])
            if best < inf:
                for i in index.groups[hay][:limit]:
                    scores[i] = min(scores.get(i, inf), best)

    def score(self, form: str) -> float:
        size = self.size
        most = self.most
        top = 1 << (size - 1)
        up = -1
        down = same = before = 0
        distance = size
        shorter = level = longer = inf
        places = self.places
        for length, char in enumerate(form[: size + most], 1):
            here = places.get(char, 0)
            swapped = ((~same & here) << 1) & before
            same = (((here & up) + up) ^ up) | here | down | swapped
            more = down | ~(same | up)
            less = same & up
            if more & top:
                distance += 1
            elif less & top:
                distance -= 1
            more = (more << 1) | 1
            down = same & more
            up = (less << 1) | ~(same | more)
            before = here
            if length == size - 1:
                shorter = distance
            elif length == size:
                level = distance
            elif length == size + 1:
                longer = distance
            if length in (most + 2, most + 4) and shorter > most and not _within(up, down, length, size, most):
                # A previously seen prefix can still qualify.
                break

        best = inf
        if size - most <= len(form) <= size + most and distance <= most:
            best = 4 * distance
        if len(form) > size:
            if level <= most:
                best = min(best, 4 * level + 2)
            other = min(shorter, longer)
            if other <= most:
                best = min(best, 4 * other + 3)
        return best

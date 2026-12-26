"""Search Japanese names by writing, reading or Latin spelling."""

from ._entry import CreateOptions, Entry, SearchOptions
from ._fold import fold
from ._search import Found, MatchKind, Search, create_search

__version__ = "0.1.0"
__all__ = ["CreateOptions", "Entry", "Found", "MatchKind", "Search", "SearchOptions", "create_search", "fold"]

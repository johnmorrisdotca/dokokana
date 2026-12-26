import gzip
import json
import unittest
from pathlib import Path

from dokokana import create_search, fold
from dokokana._fold import _RULES, query_forms, typed

HERE = Path(__file__).parent
SHARED = HERE.parents[1] / "test/cases.json"
CASES = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))


class SharedCases(unittest.TestCase):
    def test_rules(self):
        if SHARED.exists():
            self.assertEqual(CASES, json.loads(SHARED.read_text(encoding="utf-8")))
        self.assertEqual(_RULES, CASES["rules"])

    def test_forms(self):
        for key, function in [("fold", fold), ("queryForms", query_forms), ("typed", typed)]:
            for case in CASES[key]:
                with self.subTest(key=key, text=case["input"]):
                    self.assertEqual(function(case["input"]), case.get("form", case.get("forms")))

    def test_search(self):
        search = create_search(CASES["list"])
        for case in CASES["search"]:
            with self.subTest(query=case["query"]):
                self.assertEqual([[f.index, f.match] for f in search(case["query"])], case["found"])

    def test_random_lists(self):
        path = HERE / "random.json.gz"
        self.assertLessEqual(path.stat().st_size, 1_000_000)
        with gzip.open(path, "rt", encoding="utf-8") as stream:
            cases = json.load(stream)
        self.assertGreaterEqual(sum(len(queries) for _, queries in cases), 20_000)
        for number, (items, queries) in enumerate(cases):
            search = create_search(items)
            for query, options, expected, common, raw, forms in queries:
                with self.subTest(number=number, query=query, options=options):
                    self.assertEqual(fold(query), common)
                    self.assertEqual(typed(query), raw)
                    self.assertEqual(query_forms(query), forms)
                    results = [[f.index, f.match, [list(span) for span in f.ranges]] for f in search(query, **options)]
                    self.assertEqual(results, expected)

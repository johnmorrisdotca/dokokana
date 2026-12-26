import unittest
from dataclasses import dataclass

from dokokana import CreateOptions, Entry, SearchOptions, create_search, fold
from dokokana._fold import typed


class SearchTests(unittest.TestCase):
    def test_items_and_selectors(self):
        @dataclass
        class Person:
            name: str
            kana: str

        people = [Person("田中 雅美", "たなか まさみ"), Person("山田 太郎", "やまだ たろう")]
        search = create_search(people, text="name", reading=lambda p: p.kana)
        found = search("masami tanaka")[0]
        self.assertIs(found.item, people[0])
        self.assertEqual((found.index, found.match, found.ranges), (0, "whole", []))
        self.assertEqual(search("田中")[0].ranges, [(0, 2)])
        records = [{"name": "田中", "kana": "たなか", "roman": ["Tana", "T. Naka"]}]
        search = create_search(records, text="name", reading="kana", latin="roman")
        self.assertIs(search("tanaka")[0].item, records[0])
        self.assertEqual(search("T. Naka")[0].match, "whole")
        search = create_search(people, CreateOptions(entry=lambda p: Entry(p.name, p.kana)))
        self.assertEqual(search("yamada")[0].index, 1)

    def test_choices_and_order(self):
        name = Entry("佐藤 翼", [["さとう", "さと"], ["つばさ", "たすく"]], ["Sato Wing", "T. Sato"])
        search = create_search([name])
        for query in ["satoh tsubasa", "tasuku sato", "さとたすく", "つばささとう", "wing sato", "sato t"]:
            self.assertEqual(search(query)[0].match, "whole")
        search = create_search(["かんな", "かな", "かな", "かなこ", "わかな"])
        self.assertEqual([f.index for f in search("かな")], [1, 2, 0, 3, 4])
        self.assertEqual([f.index for f in search("kanna", limit=1)], [0])
        self.assertEqual([f.index for f in search("kana", limit=1)], [1])
        self.assertEqual([f.match for f in search("kana")], ["whole", "whole", "whole", "start", "inside"])

    def test_options(self):
        search = create_search(["たなか", "たなか まさみ", "たなか はなこ"], limit=1, typos=False)
        self.assertEqual(search("tanka"), [])
        self.assertEqual(search("tanka", typos=True)[0].match, "typo")
        self.assertEqual(len(search("tana", SearchOptions(limit=2))), 2)
        self.assertEqual(len(search("tana", limit=-1)), 2)
        self.assertEqual(search("tana", limit=0), [])
        self.assertEqual(search("tanaka まこと")[0].match, "part")
        self.assertEqual(create_search(["tanka", "たなか"])("tanka")[0].match, "whole")

    def test_near_and_parts(self):
        search = create_search(["たなか まさみ", "たなか まこと", "たなか まさお", "やまだ まみ"])
        self.assertEqual(search("たなかまさに")[0].match, "typo")
        self.assertEqual(search("たにか"), [])
        self.assertEqual([f.index for f in search("tanakamaszz", typos=False)], [0, 2, 1])
        self.assertEqual(create_search(["zyuniti"])("zykn")[0].match, "typo")
        self.assertEqual(create_search(["乡bc"])("abcd"), [])
        self.assertEqual(create_search(["乡bcd"])("abcd")[0].match, "typo")
        self.assertEqual(create_search(["くすはら ちあき"])("kusuhara chziaki")[0].match, "typo")
        self.assertEqual(create_search(["abcdefg"])("abcedfg")[0].match, "typo")
        self.assertEqual(typed("っあ"), "aa")

    def test_empty_and_long_queries(self):
        search = create_search(["", "　", "たなか", "a", "か" * 50_000])
        for query in ["", " ", "・|", "ー", "っ", "っー", "\ufeff", " " * 100_000]:
            self.assertEqual(search(query), [])
        self.assertEqual(create_search([])("tanaka"), [])
        self.assertEqual(search("a" * 100_000)[0].index, 3)
        self.assertEqual(search("ka" * 50_000)[0].match, "whole")
        self.assertEqual(search("z" * 100_000), [])
        long_name = create_search(["abcdefghijklmnopqrstuvwxyzabcdefg"])
        self.assertEqual(long_name("abcdefghijklmnopqrstuvwxyzabcdeyx")[0].match, "typo")

    def test_wrong_types(self):
        for items, options, message in [
            ("たなか", {}, "items"),
            (None, {}, "items"),
            (["x", None], {}, "each item"),
            ([{"text": 1}], {}, "text"),
            ([{"name": "田中"}], {}, "text"),
            ([Entry("田中", reading=["たなか"])], {}, "reading"),
            ([Entry("田中", reading=[[None]])], {}, "reading"),
            ([Entry("田中", latin=[2])], {}, "latin"),
            ([Entry("田中", latin=42)], {}, "latin"),
            ([1], {"text": "name"}, "missing text"),
            ([1], {"text": 5}, "text"),
            ([1], {"entry": "name"}, "entry"),
            ([1], {"entry": lambda x: 3}, "each item"),
            (["a"], {"limit": True}, "limit"),
            (["a"], {"typos": 1}, "typos"),
            (["a"], {"reading": "kana"}, "text"),
        ]:
            with self.subTest(message=message), self.assertRaisesRegex(TypeError, message):
                create_search(items, **options)
        search = create_search(["a"])
        for value in [None, 1, b"abc", ["x"]]:
            with self.assertRaisesRegex(TypeError, "query"):
                search(value)
            with self.assertRaisesRegex(TypeError, "text"):
                fold(value)
        with self.assertRaisesRegex(TypeError, "limit"):
            search("a", limit=2.5)
        with self.assertRaisesRegex(TypeError, "typos"):
            search("a", typos="no")

import unittest

from dokokana import create_search, fold
from dokokana._fold import plain, typed


class UnicodeTests(unittest.TestCase):
    def test_ecmascript_spaces(self):
        for space in "\t\n\v\f\r \xa0\u1680\u2000\u200a\u2028\u2029\u202f\u205f\u3000\ufeff":
            self.assertEqual(fold("A" + space + "B"), "ab")
            self.assertEqual(create_search(["A" + space + "B"])("ba")[0].match, "whole")
        for char in "\x1c\x1d\x1e\x1f\x85\u180e\u200b":
            self.assertEqual(fold("A" + char + "B"), "a" + char + "b")
            self.assertEqual(create_search(["A" + char + "B"])("ba"), [])

    def test_latin_and_case(self):
        # The short-query rule uses [a-z], not Unicode \w or isalpha alone.
        self.assertEqual(create_search(["zabc"])("ab"), [])
        for letters in ["a_", "a1", "あ田", "ßa", "ıa", "漢字"]:
            self.assertEqual(create_search(["x" + letters + "z"])(letters)[0].match, "inside")
        self.assertEqual(plain("İıſKÆẞ"), "i\u0307ıskæß")
        self.assertEqual(plain("ΑΣ\u0345"), "ας\u0345")
        self.assertEqual(plain("ΑΣ\u1c89"), "ασ\u1c8a")
        self.assertEqual(plain("AΣ\u0897x"), "aσ\u0897x")
        self.assertEqual(plain("Σ"), "σ")
        self.assertEqual(plain("ΑΣΣ"), "ασς")

    def test_newer_unicode(self):
        for text, expected in [
            ("\ua7f1", "s"),
            ("\ua7f2", "c"),
            ("\U0001ccd6", "a"),
            ("\U0001e030", "а"),
            ("\U00010783", "æ"),
            ("\u1c89", "\u1c8a"),
            ("a\u0897\u0323", "ạ\u0897"),
            ("a\u1acf\u0301", "a\u1acf\u0301"),
            ("\U000105d2\u0307", "\U000105c9"),
            ("\U0001611e\U0001611e\U00016120", "\U00016128"),
        ]:
            with self.subTest(text=text):
                self.assertEqual(plain(text), expected)
        self.assertEqual(create_search(["x\u0897"])("x")[0].ranges, [(0, 2)])

    def test_utf16_offsets_and_marks(self):
        for text, query, spans in [
            ("𠮷田", "吉田", [(0, 3)]),
            ("𠮟田", "田", [(2, 3)]),
            ("𠮟", "\udf9f", [(0, 2)]),
            ("a𠮟x", "\ud842", [(1, 3)]),
            ("ｶﾞﾝﾀﾞ", "がんだ", [(0, 5)]),
            ("か\u3099んた\u3099", "がんだ", [(0, 5)]),
            ("㍿", "会社", [(0, 1)]),
            ("John Smith", "smith john", [(0, 4), (5, 10)]),
            ("Tōkyō", "to", [(0, 2)]),
            ("a\u0301\u0302", "a", [(0, 3)]),
        ]:
            with self.subTest(text=text, query=query):
                self.assertEqual(create_search([text])(query)[0].ranges, spans)

    def test_surrogates(self):
        for char in ("\ud800", "\udbff", "\udc00", "\udfff"):
            self.assertEqual(fold(char), char)
            self.assertEqual(typed(char), char)
            self.assertEqual(create_search([char])(char)[0].ranges, [(0, 1)])
            self.assertEqual(create_search(["あ" + char])("あ" + char)[0].match, "whole")
        self.assertEqual(fold("\ud842\udfb7"), "吉")
        self.assertEqual(create_search(["\ud842\udfb7田"])("吉田")[0].ranges, [(0, 3)])

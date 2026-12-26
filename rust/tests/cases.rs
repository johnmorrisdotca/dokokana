//! Compare every shared and random search with the reference results.

use dokokana::{fold, query_forms, typed, Entry, MatchKind, Search, SearchOptions};
use std::ops::Range;
use std::process::Command;

#[test]
fn generated_tables_are_current() {
    let status = Command::new("node").args(["../scripts/rust-tables.mjs", "--check"]).status().unwrap();
    assert!(status.success());
}

struct Fields<'a>(std::str::Split<'a, char>);

impl<'a> Fields<'a> {
    fn next(&mut self) -> &'a str {
        self.0.next().expect("missing field")
    }

    fn number(&mut self) -> usize {
        self.next().parse().unwrap()
    }

    fn list<T>(&mut self, mut read: impl FnMut(&mut Self) -> T) -> Vec<T> {
        (0..self.number()).map(|_| read(self)).collect()
    }

    fn entry(&mut self) -> Entry {
        let mut entry = Entry::new(self.next());
        for spelling in self.list(Self::next) {
            entry = entry.latin(spelling);
        }
        match self.next() {
            "text" => entry.reading(self.next()),
            "parts" => entry.readings(self.list(|f| f.list(Self::next))),
            other => panic!("unexpected reading: {other}"),
        }
    }

    fn cases(&mut self, random: bool) -> usize {
        let search = Search::new(self.list(Self::entry));
        let count = self.number();
        for _ in 0..count {
            let query = self.next();
            let options = SearchOptions { limit: self.next().parse().ok(), typos: self.next().parse().unwrap() };
            if random {
                assert_eq!(fold(query), self.next(), "{query:?}");
                assert_eq!(typed(query), self.next(), "{query:?}");
                assert_eq!(query_forms(query), self.list(Self::next), "{query:?}");
            }
            let hits = search.search_with(query, options);
            assert_eq!(hits.len(), self.number(), "{query:?} {options:?} {hits:?}");
            for hit in hits {
                assert_eq!(hit.index, self.number(), "{query:?} {options:?}");
                let kind = match self.next() {
                    "whole" => MatchKind::Whole,
                    "start" => MatchKind::Start,
                    "inside" => MatchKind::Inside,
                    "typo" => MatchKind::Typo,
                    "part" => MatchKind::Part,
                    other => panic!("unexpected kind: {other}"),
                };
                assert_eq!(hit.kind, kind, "{query:?} {options:?}");
                if random {
                    let expected = self.list(|f| f.number()..f.number());
                    let spans = original_spans(hit.text, hit.utf16_ranges());
                    assert_eq!(spans, expected, "{query:?} in {:?}", hit.text);
                }
                for span in hit.ranges {
                    assert!(hit.text.get(span).is_some());
                }
            }
        }
        count
    }
}

// The fixture adapter represents a split supplementary character with
// two private scalars. Restore the original bounds of a partial hit.
fn original_spans(text: &str, mut spans: Vec<Range<usize>>) -> Vec<Range<usize>> {
    let mut offset = 0;
    let mut high = false;
    for c in text.chars() {
        if high && matches!(c, '\u{e400}'..='\u{e7ff}') {
            for span in &mut spans {
                if span.start == offset {
                    span.start -= 1;
                }
                if span.end == offset {
                    span.end += 1;
                }
            }
        }
        offset += c.len_utf16();
        high = matches!(c, '\u{e000}'..='\u{e3ff}');
    }
    spans
}

#[test]
fn shared_and_random_cases() {
    let output = Command::new("node").arg("tests/fixtures.mjs").output().unwrap();
    assert!(output.status.success(), "{}", String::from_utf8_lossy(&output.stderr));
    let data = String::from_utf8(output.stdout).unwrap();
    let mut fields = Fields(data.split('\0'));
    for convert in [fold, typed] {
        for _ in 0..fields.number() {
            let input = fields.next();
            assert_eq!(convert(input), fields.next(), "{input:?}");
        }
    }
    for _ in 0..fields.number() {
        let input = fields.next();
        assert_eq!(query_forms(input), fields.list(Fields::next), "{input:?}");
    }
    assert!(fields.cases(false) > 0);
    let count: usize = (0..fields.number()).map(|_| fields.cases(true)).sum();
    assert_eq!(count, 20_000);
    assert!(fields.0.next().is_none());
}

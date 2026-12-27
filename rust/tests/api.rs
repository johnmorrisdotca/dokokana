//! Public examples and edge cases.

use dokokana::{fold, typed, Entry, MatchKind, Search, SearchOptions};
use std::ops::Range;
use std::process::Command;

#[test]
fn offsets() {
    for (text, query, bytes, units, chars) in [
        ("𠮷田", "吉田", 0..7, 0..3, 0..2),
        ("𠮟田", "田", 4..7, 2..3, 1..2),
        ("ｶﾞﾝﾀﾞ", "がんだ", 0..15, 0..5, 0..5),
        ("か\u{3099}んた\u{3099}", "がんだ", 0..15, 0..5, 0..5),
        ("㍿", "会社", 0..3, 0..1, 0..1),
        ("a\u{301}\u{302}", "a", 0..5, 0..3, 0..3),
        ("x\u{897}", "x", 0..4, 0..2, 0..2),
        ("Tōkyō", "to", 0..3, 0..2, 0..2),
    ] {
        let search = Search::new([text]);
        let hit = &search.search(query)[0];
        assert_eq!(hit.ranges, [bytes], "{text:?}");
        assert_eq!(hit.utf16_ranges(), [units]);
        assert_eq!(hit.char_ranges(), [chars]);
    }
    let search = Search::new(["John Smith", "𠮷田 沙保里", "さくら"]);
    assert_eq!(search.search("smith john")[0].ranges, [0..4, 5..10]);
    let hits = search.search("沙保里 吉田");
    assert_eq!(hits[0].ranges, [0..7, 8..17]);
    assert_eq!(hits[0].utf16_ranges(), [0..3, 4..7]);
    assert_eq!(hits[0].char_ranges(), [0..2, 3..6]);
    assert!(search.search("sakura")[0].ranges.is_empty());
}

#[test]
fn normalization() {
    for (input, expected) in [
        ("\u{a7f1}", "s"),
        ("\u{a7f2}", "c"),
        ("\u{1ccd6}", "a"),
        ("\u{1e030}", "а"),
        ("\u{10783}", "æ"),
        ("\u{1c89}", "\u{1c8a}"),
        ("a\u{897}\u{323}", "ạ\u{897}"),
        ("a\u{1acf}\u{301}", "a\u{1acf}\u{301}"),
        ("\u{105d2}\u{307}", "\u{105c9}"),
        ("\u{1611e}\u{1611e}\u{16120}", "\u{16128}"),
        ("ΑΣ\u{345}", "ας\u{345}"),
        ("ΑΣ\u{1c89}", "ασ\u{1c8a}"),
        ("AΣ\u{897}x", "aσ\u{897}x"),
        ("ΑΣΣ", "ασς"),
        ("İıſKÆẞ", "i\u{307}ıskæß"),
        ("각", "각"),
        ("각", "각"),
        ("㍿", "株式会社"),
    ] {
        assert_eq!(typed(input), expected, "{input:?}");
    }
    for space in
        "\t\n\u{b}\u{c}\r \u{a0}\u{1680}\u{2000}\u{200a}\u{2028}\u{2029}\u{202f}\u{205f}\u{3000}\u{feff}".chars()
    {
        assert_eq!(fold(&format!("A{space}B")), "ab");
    }
    for c in "\u{1c}\u{1d}\u{1e}\u{1f}\u{85}\u{180e}\u{200b}".chars() {
        assert_eq!(fold(&format!("A{c}B")), format!("a{c}b"));
    }
}

#[test]
fn choices_ranking_and_limits() {
    let search = Search::new(["かんな", "かな", "かな", "かなこ", "わかな"]);
    let hits = search.search("かな");
    assert_eq!(hits.iter().map(|h| h.index).collect::<Vec<_>>(), [1, 2, 0, 3, 4]);
    let options = SearchOptions { limit: Some(-1), typos: false };
    assert_eq!(search.search_with("kana", options).len(), 4);
    assert!(search.search_with("kana", SearchOptions { limit: Some(isize::MIN), ..options }).is_empty());
    let search = Search::new(["たなか まさみ", "たなか まこと", "たなか まさお", "やまだ まみ"]);
    let hits = search.search_with("tanakamaszz", SearchOptions { limit: None, typos: false });
    assert_eq!(hits.iter().map(|h| h.index).collect::<Vec<_>>(), [0, 2, 1]);
    assert!(hits.iter().all(|hit| hit.kind == MatchKind::Part));
    assert!(Search::new(["乡bc"]).search("abcd").is_empty());
    assert_eq!(Search::new(["乡bcd"]).search("abcd")[0].kind, MatchKind::Typo);
}

#[test]
fn empty_and_long_inputs() {
    let long = "か".repeat(50_000);
    let search = Search::new(["", "　", "たなか", "a", &long]);
    for query in ["", " ", "・|", "ー", "っ", "っー", "\u{feff}", &" ".repeat(100_000)] {
        assert!(search.search(query).is_empty());
    }
    assert!(Search::<String>::new([]).search("tanaka").is_empty());
    assert_eq!(search.search(&"a".repeat(100_000))[0].index, 3);
    assert_eq!(search.search(&"ka".repeat(50_000))[0].kind, MatchKind::Whole);
    assert!(search.search(&"z".repeat(100_000)).is_empty());
    let search = Search::new(["abcdefghijklmnopqrstuvwxyzabcdefg"]);
    assert_eq!(search.search("abcdefghijklmnopqrstuvwxyzabcdeyx")[0].kind, MatchKind::Typo);
    let empty_choices = Entry::new("森").readings([vec!["もり"], vec![]]);
    assert!(Search::new([empty_choices]).search("mori").is_empty());
    let text = "\0\u{10ffff}😀\u{301}\u{200d}a";
    let search = Search::new([text]);
    assert_eq!(search.search(text)[0].ranges, [Range { start: 0, end: text.len() }]);
}

#[test]
fn command_line() {
    let output = Command::new(env!("CARGO_BIN_EXE_dokokana")).arg("tanka").output().unwrap();
    assert!(output.status.success());
    assert_eq!(String::from_utf8(output.stdout).unwrap().trim(), "田中 雅美");
    let file = std::env::temp_dir().join(format!("dokokana-{}.txt", std::process::id()));
    std::fs::write(&file, "\u{feff}さくら\r\nたなか\n").unwrap();
    let output = Command::new(env!("CARGO_BIN_EXE_dokokana")).arg("sakura").arg(&file).output().unwrap();
    std::fs::remove_file(file).unwrap();
    assert!(output.status.success());
    assert_eq!(String::from_utf8(output.stdout).unwrap().trim(), "さくら");
}

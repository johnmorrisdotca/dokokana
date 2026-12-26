//! Search a short example list or a UTF-8 file with one name per line.

use dokokana::{Entry, Search};
use std::io::{self, Write};

fn main() -> io::Result<()> {
    let mut args = std::env::args_os().skip(1);
    let query = args.next().and_then(|s| s.into_string().ok());
    let file = args.next();
    let Some(query) = query.filter(|_| args.next().is_none()) else {
        return Err(io::Error::new(io::ErrorKind::InvalidInput, "usage: dokokana <query> [names.txt]"));
    };
    let names = if let Some(path) = file {
        let text = std::fs::read_to_string(path)?;
        text.trim_start_matches('\u{feff}').lines().map(Entry::new).collect()
    } else {
        vec![
            Entry::new("田中 雅美").reading("たなか まさみ"),
            Entry::new("佐藤 翼").reading("さとう つばさ"),
            Entry::new("清水 翔").reading("しみず しょう"),
            Entry::new("𠮷田 沙保里").reading("よしだ さおり"),
            Entry::new("ジョン・スミス"),
        ]
    };
    let mut out = io::stdout().lock();
    for hit in Search::new(names).search(&query) {
        writeln!(out, "{}", hit.text)?;
    }
    Ok(())
}

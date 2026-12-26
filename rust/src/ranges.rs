use crate::fold::plain;
use crate::unicode::{between, mark};
use std::ops::Range;

pub(crate) fn written(text: &str, query: &str) -> Vec<Range<usize>> {
    // A base and its marks, including half-width dakuten, share one span.
    // Record the original byte bounds for each byte of the normalized text.
    let mut normalized = String::new();
    let mut spans = Vec::new();
    let mut chars = text.char_indices().peekable();
    while let Some((start, _)) = chars.next() {
        while chars.peek().is_some_and(|&(_, c)| mark(c)) {
            chars.next();
        }
        let end = chars.peek().map_or(text.len(), |&(i, _)| i);
        normalized.push_str(&plain(&text[start..end]));
        spans.resize(normalized.len(), start..end);
    }
    let whole = plain(query);
    let words = if normalized.contains(&whole) { vec![whole] } else { query.split(between).map(plain).collect() };
    let mut ranges = Vec::new();
    for word in words {
        if !word.is_empty() {
            if let Some(start) = normalized.find(&word) {
                ranges.push(spans[start].start..spans[start + word.len() - 1].end);
            }
        }
    }
    ranges.sort_by_key(|r| r.start);
    ranges
}

pub(crate) fn offsets(text: &str, ranges: &[Range<usize>], width: fn(char) -> usize) -> Vec<Range<usize>> {
    let mut points = Vec::with_capacity(text.len() + 1);
    let mut offset = 0;
    for c in text.chars() {
        points.resize(points.len() + c.len_utf8(), offset);
        offset += width(c);
    }
    points.push(offset);
    ranges.iter().filter_map(|r| Some(*points.get(r.start)?..*points.get(r.end)?)).collect()
}

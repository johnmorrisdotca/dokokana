#![doc = include_str!("../README.md")]

mod entry;
mod fold;
mod near;
mod ranges;
mod search;
mod tables;
mod unicode;

pub use entry::Entry;
pub use fold::{fold, query_forms, typed};
pub use search::Search;

use std::ops::Range;

/// How a name was found.
///
/// ~~~
/// use dokokana::{MatchKind, Search};
/// let search = Search::new(["さくら", "さくらこ", "おさくら"]);
/// let kinds: Vec<_> = search.search("sakura").iter().map(|f| f.kind).collect();
/// assert_eq!(kinds, [MatchKind::Whole, MatchKind::Start, MatchKind::Inside]);
/// ~~~
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum MatchKind {
    /// A whole name or word.
    Whole,
    /// The beginning of a form.
    Start,
    /// Inside a form.
    Inside,
    /// Within the allowed typing mistakes.
    Typo,
    /// One part of the name fits.
    Part,
}

/// Settings for a prepared list or one search.
///
/// ~~~
/// use dokokana::{Search, SearchOptions};
/// let names = Search::new(["かな", "かんな"]);
/// let options = SearchOptions { limit: Some(1), typos: false };
/// assert_eq!(names.search_with("kana", options).len(), 1);
/// ~~~
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct SearchOptions {
    /// Maximum results. A negative value leaves that many off the end.
    pub limit: Option<isize>,
    /// Look for typing mistakes when there is no direct match.
    pub typos: bool,
}

impl Default for SearchOptions {
    fn default() -> Self {
        Self { limit: None, typos: true }
    }
}

/// One result. The original item is borrowed from the prepared list.
///
/// ~~~
/// use dokokana::{Found, MatchKind, Search};
/// let names = Search::new(["𠮷田 沙保里"]);
/// let results: Vec<Found<'_, &str>> = names.search("吉田");
/// let hit = &results[0];
/// assert_eq!((*hit.item, hit.index, hit.kind), ("𠮷田 沙保里", 0, MatchKind::Whole));
/// assert_eq!(&hit.text[hit.ranges[0].clone()], "𠮷田");
/// ~~~
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Found<'a, T> {
    /// The item supplied by the caller.
    pub item: &'a T,
    /// Its zero-based position in the list.
    pub index: usize,
    /// How the query matched.
    pub kind: MatchKind,
    /// The name as displayed.
    pub text: &'a str,
    /// Half-open byte ranges into the displayed name. Empty for a match by sound alone.
    pub ranges: Vec<Range<usize>>,
}

impl<T> Found<'_, T> {
    /// The written ranges in UTF-16 code units.
    ///
    /// ~~~
    /// let names = dokokana::Search::new(["𠮷田"]);
    /// assert_eq!(names.search("田")[0].utf16_ranges(), [2..3]);
    /// ~~~
    pub fn utf16_ranges(&self) -> Vec<Range<usize>> {
        ranges::offsets(self.text, &self.ranges, char::len_utf16)
    }

    /// The written ranges in Unicode scalar values.
    ///
    /// ~~~
    /// let names = dokokana::Search::new(["𠮷田"]);
    /// assert_eq!(names.search("田")[0].char_ranges(), [1..2]);
    /// ~~~
    pub fn char_ranges(&self) -> Vec<Range<usize>> {
        ranges::offsets(self.text, &self.ranges, |_| 1)
    }
}

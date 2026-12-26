use crate::entry::Name;
use crate::fold::{query, query_forms};
use crate::near::Distance;
use crate::unicode::{between, nfkc};
use crate::{ranges, Entry, Found, MatchKind, SearchOptions};
use std::cmp::Reverse;
use std::collections::{HashMap, HashSet};

#[derive(Clone, Copy, Eq, Ord, PartialEq, PartialOrd)]
enum Rank {
    Exact,
    Whole,
    Start,
    Inside,
    Typo(usize),
    Part(Reverse<usize>, Reverse<usize>),
}

impl Rank {
    fn kind(self) -> MatchKind {
        match self {
            Self::Exact | Self::Whole => MatchKind::Whole,
            Self::Start => MatchKind::Start,
            Self::Inside => MatchKind::Inside,
            Self::Typo(_) => MatchKind::Typo,
            Self::Part(..) => MatchKind::Part,
        }
    }
}

fn latin(text: &str) -> bool {
    !text.is_empty() && text.bytes().all(|b| b.is_ascii_lowercase())
}

fn direct(name: &Name, forms: &[String], raw: &str) -> Option<Rank> {
    let mut best = None;
    for form in forms {
        let inside = form.len() > 2 || !latin(form);
        for word in &name.folded {
            if word.text == *form {
                return Some(if name.typed.iter().any(|s| s.text == raw) { Rank::Exact } else { Rank::Whole });
            }
            if word.text.starts_with(form) {
                best = Some(Rank::Start);
            } else if inside && best.is_none() && word.text.contains(form) {
                best = Some(Rank::Inside);
            }
        }
    }
    best
}

fn agree(a: &str, b: &str) -> usize {
    a.bytes().zip(b.bytes()).take_while(|(a, b)| a == b).count()
}

fn part(name: &Name, words: &[String], known: &HashSet<String>, kana: bool) -> Option<Rank> {
    if words.len() > 1 {
        let size = words.iter().filter(|s| s.len() >= 3 && name.parts.contains(*s)).map(String::len).sum::<usize>();
        return (size > 0).then_some(Rank::Part(Reverse(size * 2), Reverse(0)));
    }
    let form = words.first()?;
    let mut size = 0;
    let mut near = 0;
    for word in &name.parts {
        let length = word.len();
        if length < 3 || !latin(word) || length >= form.len() {
            continue;
        }
        let family = name.leading.contains(word);
        for starts in [true, false] {
            let rest = if starts { form.strip_prefix(word) } else { form.strip_suffix(word) };
            let Some(rest) = rest else { continue };
            let other = rest.len() >= 3 && known.contains(rest);
            if (other && (family || !starts))
                || (length >= 6 && (starts || length > 6 || other))
                || (kana && starts && family && length >= 5 && rest.len() >= 4)
            {
                size = size.max(2 * length + usize::from(starts && family));
                for second in &name.parts {
                    if second != word {
                        near = near.max(agree(rest, second));
                    }
                }
            }
        }
    }
    (size > 0).then_some(Rank::Part(Reverse(size), Reverse(near)))
}

struct Group {
    name: Name,
    indices: Vec<usize>,
}

// A short Latin query must be a prefix. For longer queries the first
// three bytes must occur somewhere in the form, even for an inside hit.
// The full comparison still decides the rank.
type Index = HashMap<[u8; 3], Vec<usize>>;

fn index_name(index: &mut Index, group: usize, name: &Name) {
    let mut add = |key| {
        let groups = index.entry(key).or_default();
        if groups.last() != Some(&group) {
            groups.push(group);
        }
    };
    for word in &name.folded {
        let bytes = word.text.as_bytes();
        if let [a, rest @ ..] = bytes {
            add([*a, 0, 0]);
            if let Some(b) = rest.first() {
                add([*a, *b, 0]);
            }
        }
        for window in bytes.windows(3) {
            add([window[0], window[1], window[2]]);
        }
    }
}

fn key(form: &str) -> Option<[u8; 3]> {
    match form.as_bytes() {
        [a, b, c, ..] => Some([*a, *b, *c]),
        [a, b] if latin(form) => Some([*a, *b, 0]),
        [a] if latin(form) => Some([*a, 0, 0]),
        _ => None,
    }
}

/// A prepared list. Reuse it for each keystroke.
///
/// ~~~
/// use dokokana::{Entry, Search};
/// let search = Search::new([Entry::new("田中").reading("たなか")]);
/// assert_eq!(search.search("tana").len(), 1);
/// assert_eq!(search.search("田中").len(), 1);
/// ~~~
pub struct Search<T> {
    items: Vec<T>,
    groups: Vec<Group>,
    index: Index,
    known: HashSet<String>,
    options: SearchOptions,
}

impl<T: Clone + Into<Entry>> Search<T> {
    /// Prepare strings or entries in list order.
    ///
    /// ~~~
    /// let search = dokokana::Search::new(["さくら", "もも"]);
    /// assert_eq!(search.search("momo")[0].index, 1);
    /// ~~~
    pub fn new(items: impl IntoIterator<Item = T>) -> Self {
        Self::by(items, |item| item.clone().into())
    }
}

impl<T> Search<T> {
    /// Extract a name once per item, keeping the original records.
    ///
    /// ~~~
    /// use dokokana::{Entry, Search};
    /// let players = [(7, "清水 翔", "しみず しょう")];
    /// let names = Search::by(players, |p| Entry::new(p.1).reading(p.2));
    /// assert_eq!(names.search("shimizu")[0].item.0, 7);
    /// ~~~
    pub fn by(items: impl IntoIterator<Item = T>, read: impl Fn(&T) -> Entry) -> Self {
        let items: Vec<_> = items.into_iter().collect();
        let mut groups = Vec::new();
        let mut seen = HashMap::new();
        let mut index = Index::new();
        let mut known = HashSet::new();
        for (i, item) in items.iter().enumerate() {
            let entry = read(item);
            let group = *seen.entry(entry.clone()).or_insert_with(|| {
                let name = Name::prepare(&entry);
                index_name(&mut index, groups.len(), &name);
                known.extend(name.parts.iter().filter(|s| s.len() >= 3 && latin(s)).cloned());
                groups.push(Group { name, indices: Vec::new() });
                groups.len() - 1
            });
            groups[group].indices.push(i);
        }
        Self { items, groups, index, known, options: SearchOptions::default() }
    }

    /// Set defaults for this list.
    ///
    /// ~~~
    /// use dokokana::{Search, SearchOptions};
    /// let names = Search::new(["たなか"]).with_options(SearchOptions { typos: false, ..Default::default() });
    /// assert!(names.search("tanka").is_empty());
    /// ~~~
    pub fn with_options(mut self, options: SearchOptions) -> Self {
        self.options = options;
        self
    }

    /// Search using the list's settings. An empty query returns no results.
    ///
    /// ~~~
    /// let search = dokokana::Search::new(["たなか", "田中"]);
    /// assert_eq!(search.search("tanka")[0].kind, dokokana::MatchKind::Typo);
    /// assert!(search.search("").is_empty());
    /// ~~~
    pub fn search(&self, text: &str) -> Vec<Found<'_, T>> {
        self.search_with(text, self.options)
    }

    /// Use the supplied settings for this search.
    ///
    /// ~~~
    /// use dokokana::{Search, SearchOptions};
    /// let search = Search::new(["かな", "かんな", "かなこ"]);
    /// let options = SearchOptions { limit: Some(1), ..Default::default() };
    /// assert_eq!(search.search_with("kana", options)[0].index, 0);
    /// ~~~
    pub fn search_with(&self, text: &str, options: SearchOptions) -> Vec<Found<'_, T>> {
        let (forms, raw) = query(text);
        let Some(first) = forms.first() else { return Vec::new() };
        if self.groups.is_empty() || options.limit == Some(0) {
            return Vec::new();
        }
        let mut hits = Vec::new();
        let check = |i: usize| {
            if let Some(rank) = direct(&self.groups[i].name, &forms, &raw) {
                hits.push((rank, i));
            }
        };
        if forms.iter().any(|form| key(form).is_none()) {
            // Short non-Latin forms can match anywhere.
            (0..self.groups.len()).for_each(check);
        } else {
            let candidates = forms.iter().filter_map(|form| key(form)).filter_map(|key| self.index.get(&key));
            if forms.len() == 1 {
                candidates.flatten().copied().for_each(check);
            } else {
                let mut groups: Vec<_> = candidates.flatten().copied().collect();
                groups.sort_unstable();
                groups.dedup();
                groups.into_iter().for_each(check);
            }
        }
        if hits.is_empty() {
            self.fallback(text, first, &raw, options.typos, &mut hits);
        }
        let maximum = match options.limit {
            Some(n) if n >= 0 => n as usize,
            _ => usize::MAX,
        };
        let mut ranked = Vec::new();
        for (rank, group) in hits {
            ranked.extend(self.groups[group].indices.iter().take(maximum).map(|&i| (rank, i, group)));
        }
        ranked.sort_unstable();
        let count = match options.limit {
            Some(n) if n < 0 => ranked.len().saturating_sub(n.unsigned_abs()),
            _ => maximum,
        };
        ranked
            .into_iter()
            .take(count)
            .map(|(rank, index, group)| {
                let name = &self.groups[group].name.text;
                Found {
                    item: &self.items[index],
                    index,
                    kind: rank.kind(),
                    text: name,
                    ranges: ranges::written(name, text),
                }
            })
            .collect()
    }

    fn fallback(&self, text: &str, first: &str, raw: &str, typos: bool, hits: &mut Vec<(Rank, usize)>) {
        let kana = text.chars().any(|c| matches!(c, 'ぁ'..='ヶ' | 'ｦ'..='ﾟ'));
        let least = if kana && !nfkc(text).bytes().any(|b| b.is_ascii_alphabetic()) { 8 } else { 4 };
        let most = if first.len() >= if kana { 11 } else { 10 } { 2 } else { 1 };
        let near = (typos && first.len() >= least && latin(first))
            .then(|| (Distance::new(first, most), Distance::new(raw, most)));
        let words: Vec<_> = text
            .split(between)
            .filter(|s| !s.is_empty())
            .map(|s| query_forms(s).into_iter().next().filter(|f| latin(f)).unwrap_or_default())
            .collect();
        for (i, group) in self.groups.iter().enumerate() {
            let name = &group.name;
            let typo = near.as_ref().and_then(|(folded, typed)| {
                let common = name.folded.iter().filter_map(|s| folded.score(&s.text, s.letters));
                let spellings = name.typed.iter().filter_map(|s| typed.score(&s.text, s.letters));
                common.chain(spellings).min().map(Rank::Typo)
            });
            if let Some(rank) = typo.or_else(|| part(name, &words, &self.known, kana)) {
                hits.push((rank, i));
            }
        }
    }
}

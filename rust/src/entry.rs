use crate::fold::{both, short};
use crate::near::letters;
use crate::unicode::between;
use std::collections::HashSet;

/// A written name, its readings and any Latin spellings supplied by the caller.
///
/// ~~~
/// use dokokana::{Entry, Search};
/// let name = Entry::new("佐藤 翼")
///     .readings([["さとう", "さと"], ["つばさ", "たすく"]])
///     .latin("T. Sato");
/// let search = Search::new([name]);
/// assert_eq!(search.search("tasuku sato")[0].index, 0);
/// assert_eq!(search.search("T. Sato")[0].index, 0);
/// ~~~
#[derive(Clone, Debug, Eq, Hash, PartialEq)]
pub struct Entry {
    text: String,
    reading: Option<Reading>,
    latin: Vec<String>,
}

#[derive(Clone, Debug, Eq, Hash, PartialEq)]
enum Reading {
    Text(String),
    Parts(Vec<Vec<String>>),
}

impl Entry {
    /// Start with the name as displayed.
    ///
    /// ~~~
    /// let entry = dokokana::Entry::new("田中");
    /// assert_eq!(dokokana::Search::new([entry]).search("田中")[0].text, "田中");
    /// ~~~
    pub fn new(text: impl Into<String>) -> Self {
        Self { text: text.into(), reading: None, latin: Vec::new() }
    }

    /// Supply a reading, with spaces between parts.
    ///
    /// ~~~
    /// let name = dokokana::Entry::new("田中 雅美").reading("たなか まさみ");
    /// assert_eq!(dokokana::Search::new([name]).search("masami tanaka").len(), 1);
    /// ~~~
    pub fn reading(mut self, reading: impl Into<String>) -> Self {
        self.reading = Some(Reading::Text(reading.into()));
        self
    }

    /// Give the possible readings of each part, in order. All combinations are searched.
    ///
    /// ~~~
    /// let name = dokokana::Entry::new("佐藤 翼").readings([vec!["さとう"], vec!["つばさ", "たすく"]]);
    /// let search = dokokana::Search::new([name]);
    /// assert_eq!(search.search("tsubasa").len(), 1);
    /// assert_eq!(search.search("tasuku").len(), 1);
    /// ~~~
    pub fn readings<I, P, S>(mut self, parts: I) -> Self
    where
        I: IntoIterator<Item = P>,
        P: IntoIterator<Item = S>,
        S: Into<String>,
    {
        self.reading =
            Some(Reading::Parts(parts.into_iter().map(|p| p.into_iter().map(Into::into).collect()).collect()));
        self
    }

    /// Add one Latin spelling. Repeat for additional spellings.
    ///
    /// ~~~
    /// let name = dokokana::Entry::new("山田 太郎").latin("Taro Yamada").latin("T. Yamada");
    /// assert_eq!(dokokana::Search::new([name]).search("yamada taro").len(), 1);
    /// ~~~
    pub fn latin(mut self, spelling: impl Into<String>) -> Self {
        self.latin.push(spelling.into());
        self
    }
}

impl From<&str> for Entry {
    fn from(text: &str) -> Self {
        Self::new(text)
    }
}

impl From<String> for Entry {
    fn from(text: String) -> Self {
        Self::new(text)
    }
}

#[derive(Default)]
pub(crate) struct Name {
    pub text: String,
    pub folded: Vec<Form>,
    pub typed: Vec<Form>,
    pub parts: HashSet<String>,
    pub leading: HashSet<String>,
}

pub(crate) struct Form {
    pub text: String,
    pub letters: u32,
}

fn add(forms: &mut Vec<Form>, value: String) {
    if !value.is_empty() && !forms.iter().any(|f| f.text == value) {
        forms.push(Form { letters: letters(&value), text: value });
    }
}

impl Name {
    pub fn prepare(entry: &Entry) -> Self {
        let mut name = Self { text: entry.text.clone(), ..Self::default() };
        name.split(&entry.text);
        for spelling in &entry.latin {
            name.split(spelling);
        }
        match &entry.reading {
            Some(Reading::Text(text)) => name.split(text),
            Some(Reading::Parts(parts)) if !parts.is_empty() && parts.iter().all(|p| !p.is_empty()) => {
                // Advance the last part first, without recursion or multiplying the lengths.
                let mut choices = vec![0; parts.len()];
                loop {
                    let words: Vec<_> = parts.iter().zip(&choices).map(|(p, &i)| p[i].as_str()).collect();
                    name.words(&words);
                    let Some(i) = (0..parts.len()).rev().find(|&i| choices[i] + 1 < parts[i].len()) else {
                        break;
                    };
                    choices[i] += 1;
                    choices[i + 1..].fill(0);
                }
            }
            _ => {}
        }
        name
    }

    fn split(&mut self, text: &str) {
        let words: Vec<_> = text.split(between).filter(|s| !s.is_empty()).collect();
        self.words(&words);
    }

    fn words(&mut self, words: &[&str]) {
        for (i, word) in words.iter().enumerate() {
            let (common, raw) = both(word);
            if i == 0 && words.len() > 1 {
                self.leading.insert(common.clone());
            }
            self.parts.insert(common.clone());
            self.add(common, raw);
        }
        if words.len() > 1 {
            let (common, raw) = both(&words.concat());
            self.add(common, raw);
        }
        if let [a, b] = words {
            let (common, raw) = both(&format!("{b}{a}"));
            self.add(common, raw);
        }
    }

    fn add(&mut self, common: String, raw: String) {
        add(&mut self.folded, common);
        let brief = short(&raw);
        add(&mut self.typed, raw);
        add(&mut self.typed, brief);
    }
}

use crate::tables::{CASED, CLASSES, COMPOSE, DECOMPOSE, IGNORED, LOWER, MARKS};

pub(crate) fn lookup<K: Ord + Copy, V: Copy>(table: &[(K, V)], key: K) -> Option<V> {
    table.binary_search_by_key(&key, |&(k, _)| k).ok().map(|i| table[i].1)
}

fn contains(ranges: &[(u32, u32)], c: char) -> bool {
    let code = c as u32;
    let i = ranges.partition_point(|&(_, end)| end < code);
    ranges.get(i).is_some_and(|&(start, _)| start <= code)
}

pub(crate) fn mark(c: char) -> bool {
    matches!(c, 'ﾞ' | 'ﾟ') || contains(MARKS, c)
}

pub(crate) fn space(c: char) -> bool {
    matches!(c, '\t'..='\r' | ' ' | '\u{a0}' | '\u{1680}' | '\u{2000}'..='\u{200a}' |
        '\u{2028}' | '\u{2029}' | '\u{202f}' | '\u{205f}' | '\u{3000}' | '\u{feff}')
}

pub(crate) fn between(c: char) -> bool {
    space(c) || matches!(c, ',' | '，' | '、' | '・' | '･' | '·' | '=' | '＝')
}

fn class(c: char) -> u8 {
    lookup(CLASSES, c).unwrap_or(0)
}

const S: u32 = 0xac00;
const L: u32 = 0x1100;
const V: u32 = 0x1161;
const T: u32 = 0x11a7;
const TRAILS: u32 = 28;
const BLOCK: u32 = 21 * TRAILS;
const SYLLABLES: u32 = 19 * BLOCK;

fn decompose(c: char, out: &mut Vec<char>) {
    let code = c as u32;
    if (S..S + SYLLABLES).contains(&code) {
        let n = code - S;
        out.extend(char::from_u32(L + n / BLOCK));
        out.extend(char::from_u32(V + (n % BLOCK) / TRAILS));
        if n % TRAILS != 0 {
            out.extend(char::from_u32(T + n % TRAILS));
        }
    } else if let Some(text) = lookup(DECOMPOSE, c) {
        out.extend(text.chars());
    } else {
        out.push(c);
    }
}

fn compose(a: char, b: char) -> Option<char> {
    let (x, y) = (a as u32, b as u32);
    if (L..L + 19).contains(&x) && (V..V + 21).contains(&y) {
        return char::from_u32(S + (x - L) * BLOCK + (y - V) * TRAILS);
    }
    if (S..S + SYLLABLES).contains(&x) && (x - S) % TRAILS == 0 && (T + 1..T + TRAILS).contains(&y) {
        return char::from_u32(x + y - T);
    }
    lookup(COMPOSE, (a, b))
}

pub(crate) fn nfkc(text: &str) -> String {
    if text.is_ascii() {
        return text.to_owned();
    }
    let mut letters = Vec::with_capacity(text.len());
    for c in text.chars() {
        decompose(c, &mut letters);
    }
    // Stable order within each run of non-starters, including a leading run.
    let mut start = 0;
    for i in 0..letters.len() {
        if class(letters[i]) == 0 {
            letters[start..i].sort_by_key(|&c| class(c));
            start = i + 1;
        }
    }
    letters[start..].sort_by_key(|&c| class(c));

    let mut result = Vec::with_capacity(letters.len());
    let mut starter = None;
    let mut previous = 0;
    for c in letters {
        let current = class(c);
        if previous == 0 || previous < current {
            if let Some(i) = starter {
                if let Some(joined) = compose(result[i], c) {
                    result[i] = joined;
                    continue;
                }
            }
        }
        if current == 0 {
            starter = Some(result.len());
        }
        previous = current;
        result.push(c);
    }
    result.into_iter().collect()
}

pub(crate) fn lower(text: &str) -> String {
    if text.is_ascii() {
        return text.to_ascii_lowercase();
    }
    let mut out = String::with_capacity(text.len());
    let mut before = false;
    for (at, c) in text.char_indices() {
        if c == 'Σ'
            && before
            && !text[at + c.len_utf8()..]
                .chars()
                .find(|&next| !contains(IGNORED, next))
                .is_some_and(|next| contains(CASED, next))
        {
            out.push('ς');
        } else if let Some(s) = lookup(LOWER, c) {
            out.push_str(s);
        } else {
            out.push(c);
        }
        if !contains(IGNORED, c) {
            before = contains(CASED, c);
        }
    }
    out
}

use crate::tables::{ACCENTS, HEPBURN, KANA, PENDING, SPELLINGS, UNFINISHED, VARIANTS};
use crate::unicode::{lookup, lower, nfkc, space};

pub(crate) fn plain(text: &str) -> String {
    let normalized = lower(&nfkc(text));
    let mut out = String::with_capacity(normalized.len());
    for c in normalized.chars() {
        if space(c) || matches!(c, '\'' | '’' | '-' | '・' | '·' | '.' | ',' | '、' | '=' | '|') {
            continue;
        }
        match c {
            'ァ'..='ヶ' => out.extend(char::from_u32(c as u32 - 0x60)),
            '\u{c0}'..='\u{24f}' => out.push(lookup(ACCENTS, c).unwrap_or(c)),
            '\u{3400}'..='\u{9fff}' | '\u{f900}'..='\u{faff}' | '\u{20000}'..='\u{3ffff}' => {
                out.push(lookup(VARIANTS, c).unwrap_or(c));
            }
            _ => out.push(c),
        }
    }
    out
}

fn romanize(text: &str) -> String {
    let mut letters = String::with_capacity(text.len());
    let mut double = false;
    for c in text.chars() {
        if c == 'っ' {
            double = true;
            continue;
        }
        if c == 'ー' {
            continue;
        }
        let Some(syllable) = lookup(KANA, c) else {
            letters.push(c);
            continue;
        };
        let small_y = matches!(c, 'ゃ' | 'ゅ' | 'ょ')
            && letters
                .strip_suffix('i')
                .and_then(|s| s.chars().next_back())
                .is_some_and(|last| !"aeiou".contains(last));
        let small_vowel = matches!(c, 'ぁ' | 'ぃ' | 'ぅ' | 'ぇ' | 'ぉ')
            && ["hu", "vu", "te", "de"].iter().any(|s| letters.ends_with(s));
        if small_y || small_vowel {
            letters.pop();
        }
        if double {
            letters.extend(syllable.chars().next());
            double = false;
        }
        letters.push_str(syllable);
    }
    letters
}

// Each rule runs on the entire result of the previous rule. A look-ahead
// inspects the next letter without consuming it.
fn look_ahead(text: &str, from: &str, to: &str, set: &str, positive: bool) -> String {
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(i) = rest.find(from) {
        out.push_str(&rest[..i]);
        rest = &rest[i + from.len()..];
        let follows = rest.chars().next().is_some_and(|c| set.contains(c));
        out.push_str(if follows == positive { to } else { from });
    }
    out.push_str(rest);
    out
}

fn collapse(text: &str, first: &str, following: &str, to: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut chars = text.chars().peekable();
    while let Some(c) = chars.next() {
        if first.contains(c) {
            while chars
                .peek()
                .is_some_and(|&next| if following.is_empty() { c == next } else { following.contains(next) })
            {
                chars.next();
            }
            if !to.is_empty() {
                out.push_str(to);
                continue;
            }
        }
        out.push(c);
    }
    out
}

fn apply(mut text: String, rules: &[(&str, &str)]) -> String {
    for &(pattern, to) in rules {
        match pattern {
            "o[ou]+" => text = collapse(&text, "o", "ou", to),
            r"([aiue])\1+" => text = collapse(&text, "aiue", "", ""),
            "nn+" => text = collapse(&text, "n", "", to),
            "l+" => text = collapse(&text, "l", "", to),
            "dzu|du" => text = text.replace("dzu", to).replace("du", to),
            _ => {
                if let Some((from, test)) = pattern.split_once("(?") {
                    if text.contains(from) {
                        let set = test.trim_start_matches(['=', '!', '[']).trim_end_matches([']', ')']);
                        text = look_ahead(&text, from, to, set, test.starts_with('='));
                    }
                } else if text.contains(pattern) {
                    text = text.replace(pattern, to);
                }
            }
        }
    }
    text
}

pub(crate) fn short(text: &str) -> String {
    collapse(&collapse(text, "o", "ou", "o"), "aiue", "", "")
}

fn as_typed(plain: &str, letters: String) -> String {
    if plain.chars().any(|c| matches!(c, 'ぁ'..='ゖ')) {
        apply(letters, HEPBURN)
    } else {
        letters
    }
}

pub(crate) fn both(text: &str) -> (String, String) {
    let plain = plain(text);
    let letters = romanize(&plain);
    (apply(letters.clone(), SPELLINGS), as_typed(&plain, letters))
}

/// The common form of a name, with kana written in Latin letters.
///
/// ~~~
/// assert_eq!(dokokana::fold("Tōkyō"), dokokana::fold("とうきょう"));
/// ~~~
pub fn fold(text: &str) -> String {
    apply(romanize(&plain(text)), SPELLINGS)
}

/// The usual English spelling of kana, preserving the spelling of Latin names.
///
/// ~~~
/// assert_eq!(dokokana::typed("しみず"), "shimizu");
/// ~~~
pub fn typed(text: &str) -> String {
    let plain = plain(text);
    as_typed(&plain, romanize(&plain))
}

pub(crate) fn query(text: &str) -> (Vec<String>, String) {
    let plain = plain(text);
    let mut letters = romanize(&plain);
    let raw = as_typed(&plain, letters.clone());
    let pending = plain
        .chars()
        .next_back()
        .is_some_and(|last| PENDING.contains(last))
        .then(|| format!("{}y", letters.strip_suffix('i').unwrap_or(&letters)));
    for &(pattern, to) in UNFINISHED {
        if let Some(prefix) = letters.strip_suffix(pattern.trim_end_matches('$')) {
            letters = format!("{prefix}{to}");
            break;
        }
    }
    let alternate = letters.strip_suffix('m').map(|prefix| format!("{prefix}n"));
    let forms = std::iter::once(letters)
        .chain(alternate)
        .chain(pending)
        .filter(|s| !s.is_empty())
        .map(|s| apply(s, SPELLINGS))
        .collect();
    (forms, raw)
}

/// Search forms for a query, including an unfinished syllable.
///
/// ~~~
/// assert_eq!(dokokana::query_forms("hom"), ["hom", "hon"]);
/// ~~~
pub fn query_forms(text: &str) -> Vec<String> {
    query(text).0
}

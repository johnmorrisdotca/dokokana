#include "fold.hpp"
#include "dokokana.hpp"
#include "unicode.hpp"

namespace dokokana::detail {
#include "tables.inc"

static std::u32string clean(std::u32string_view normalized) {
    auto text = lower(normalized);
    std::size_t length = 0;
    for (auto c : text) {
        if (space(c) || std::u32string_view(U"'’-・·.,、=|").find(c) != std::u32string_view::npos) continue;
        if (c >= U'ァ' && c <= U'ヶ') c -= 0x60;
        if (c >= 0xc0 && c <= 0x24f) c = lookup(ACCENTS, c).value_or(c);
        if ((c >= 0x3400 && c <= 0x9fff) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0x20000 && c <= 0x3ffff))
            c = lookup(VARIANTS, c).value_or(c);
        text[length++] = c;
    }
    text.resize(length);
    return text;
}

std::u32string plain(std::string_view text) {
    return clean(nfkc(text));
}

static bool ends_with(std::string_view text, std::string_view end) {
    return text.size() >= end.size() && text.substr(text.size() - end.size()) == end;
}

static std::string romanize(std::u32string_view text) {
    std::string letters;
    letters.reserve(text.size());
    bool double_next = false;
    for (auto c : text) {
        if (c == U'っ') {
            double_next = true;
            continue;
        }
        if (c == U'ー') continue;
        const auto syllable = lookup(KANA, c);
        if (!syllable) {
            append(letters, c);
            continue;
        }
        const bool small_y = (c == U'ゃ' || c == U'ゅ' || c == U'ょ') && letters.size() >= 2 && letters.back() == 'i' &&
                             std::string_view("aeiou").find(letters[letters.size() - 2]) == std::string_view::npos;
        const bool small_vowel = (c == U'ぁ' || c == U'ぃ' || c == U'ぅ' || c == U'ぇ' || c == U'ぉ') &&
                                 (ends_with(letters, "hu") || ends_with(letters, "vu") || ends_with(letters, "te") ||
                                  ends_with(letters, "de"));
        if (small_y || small_vowel) letters.pop_back();
        if (double_next) letters.push_back(syllable->front());
        double_next = false;
        letters.append(*syllable);
    }
    return letters;
}

// A run keeps its first letter unless the rule supplies a replacement.
static void collapse(std::string &text, std::string_view first, std::string_view following, char replacement = 0) {
    std::size_t write = 0;
    for (std::size_t i = 0; i < text.size();) {
        const char c = text[i++];
        if (first.find(c) == std::string_view::npos) {
            text[write++] = c;
            continue;
        }
        text[write++] = replacement ? replacement : c;
        while (i < text.size() &&
               (following.empty() ? text[i] == c : following.find(text[i]) != std::string_view::npos))
            ++i;
    }
    text.resize(write);
}

std::string shorter(std::string text) {
    collapse(text, "o", "ou");
    collapse(text, "aiue", "");
    return text;
}

// Each rule sees the entire result of the preceding rule. Look-ahead
// checks the following letter without consuming it.
static void replace(std::string &text, std::string_view pattern, std::string_view to) {
    const auto look = pattern.find("(?");
    const auto from = pattern.substr(0, look);
    std::size_t at = text.find(from);
    if (at == std::string::npos) return;
    std::string result;
    result.reserve(text.size());
    std::size_t start = 0;
    do {
        const auto end = at + from.size();
        if (look != std::string_view::npos) {
            const auto set = pattern.substr(look + 4, pattern.size() - look - 6);
            const bool follows = end < text.size() && set.find(text[end]) != std::string_view::npos;
            if (follows != (pattern[look + 2] == '=')) {
                at = text.find(from, end);
                continue;
            }
        }
        result.append(text, start, at - start);
        result.append(to);
        start = end;
        at = text.find(from, end);
    } while (at != std::string::npos);
    result.append(text, start);
    text.swap(result);
}

template <class Rules> static std::string spell(std::string text, const Rules &rules) {
    for (const auto &[pattern, to] : rules) {
        if (pattern == "o[ou]+")
            collapse(text, "o", "ou", to.front());
        else if (pattern == "([aiue])\\1+")
            collapse(text, "aiue", "");
        else if (pattern == "nn+" || pattern == "l+")
            collapse(text, pattern.substr(0, 1), "", to.front());
        else if (pattern == "dzu|du") {
            replace(text, "dzu", to);
            replace(text, "du", to);
        } else {
            replace(text, pattern, to);
        }
    }
    return text;
}

static std::string as_typed(std::u32string_view text, std::string letters) {
    if (std::any_of(text.begin(), text.end(), [](auto c) { return c >= U'ぁ' && c <= U'ゖ'; }))
        return spell(std::move(letters), HEPBURN);
    return letters;
}

std::pair<std::string, std::string> both(std::string_view text) {
    const auto written = plain(text);
    auto letters = romanize(written);
    auto common = spell(letters, SPELLINGS);
    return {std::move(common), as_typed(written, std::move(letters))};
}

Query query(std::string_view text) {
    Query q;
    const auto normalized = nfkc(text);
    q.latin = std::any_of(normalized.begin(), normalized.end(),
                          [](auto c) { return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'); });
    for (std::size_t at = 0; at < text.size();) {
        const auto c = next(text, at);
        if ((c >= U'ぁ' && c <= U'ヶ') || (c >= U'ｦ' && c <= U'ﾟ')) q.kana = true;
    }
    q.written = clean(normalized);
    auto letters = romanize(q.written);
    q.raw = as_typed(q.written, letters);
    if (letters.empty()) return q;
    for (const auto &[pattern, to] : UNFINISHED) {
        const auto suffix = pattern.substr(0, pattern.size() - 1);
        if (ends_with(letters, suffix)) {
            letters.replace(letters.size() - suffix.size(), suffix.size(), to);
            break;
        }
    }
    q.forms.push_back(spell(letters, SPELLINGS));
    if (letters.back() == 'm') {
        letters.back() = 'n';
        q.forms.push_back(spell(std::move(letters), SPELLINGS));
    } else if (PENDING.find(q.written.back()) != std::u32string_view::npos) {
        letters.back() = 'y';
        q.forms.push_back(spell(std::move(letters), SPELLINGS));
    }
    return q;
}

} // namespace dokokana::detail

namespace dokokana {

std::string fold(std::string_view text) {
    return detail::spell(detail::romanize(detail::plain(text)), detail::SPELLINGS);
}

std::string typed(std::string_view text) {
    const auto written = detail::plain(text);
    return detail::as_typed(written, detail::romanize(written));
}

std::vector<std::string> query_forms(std::string_view text) {
    return detail::query(text).forms;
}

} // namespace dokokana

#include "unicode.hpp"
#include <stdexcept>

namespace dokokana::detail {
#include "tables.inc"

char32_t next(std::string_view text, std::size_t &at) {
    const auto first = static_cast<unsigned char>(text[at++]);
    if (first < 0x80) return first;
    if (first < 0xc2 || first > 0xf4) throw std::invalid_argument("Invalid UTF-8 leading byte");
    const unsigned count = first < 0xe0 ? 1 : first < 0xf0 ? 2 : 3;
    if (text.size() - at < count) throw std::invalid_argument("Truncated UTF-8 sequence");
    char32_t c = first & (0x3f >> count);
    for (unsigned i = 0; i < count; ++i) {
        const auto byte = static_cast<unsigned char>(text[at++]);
        if ((byte & 0xc0) != 0x80) throw std::invalid_argument("Invalid UTF-8 continuation byte");
        c = (c << 6) | (byte & 0x3f);
    }
    if ((count == 2 && c < 0x800) || (count == 3 && c < 0x10000) || (c >= 0xd800 && c <= 0xdfff) || c > 0x10ffff)
        throw std::invalid_argument("Invalid UTF-8 scalar value");
    return c;
}

void append(std::string &out, char32_t c) {
    if (c < 0x80) {
        out.push_back(static_cast<char>(c));
        return;
    }
    if (c < 0x800) {
        out.push_back(static_cast<char>(0xc0 | (c >> 6)));
    } else {
        if (c < 0x10000) {
            out.push_back(static_cast<char>(0xe0 | (c >> 12)));
        } else {
            out.push_back(static_cast<char>(0xf0 | (c >> 18)));
            out.push_back(static_cast<char>(0x80 | ((c >> 12) & 63)));
        }
        out.push_back(static_cast<char>(0x80 | ((c >> 6) & 63)));
    }
    out.push_back(static_cast<char>(0x80 | (c & 63)));
}

template <std::size_t N> static bool contains(const std::pair<char32_t, char32_t> (&ranges)[N], char32_t c) {
    auto it = std::lower_bound(ranges, ranges + N, c, [](auto range, char32_t key) { return range.second < key; });
    return it != ranges + N && it->first <= c;
}

bool mark(char32_t c) {
    return c == U'ﾞ' || c == U'ﾟ' || contains(MARKS, c);
}

bool space(char32_t c) {
    return (c >= 9 && c <= 13) || c == ' ' || c == 0xa0 || c == 0x1680 || (c >= 0x2000 && c <= 0x200a) || c == 0x2028 ||
           c == 0x2029 || c == 0x202f || c == 0x205f || c == 0x3000 || c == 0xfeff;
}

std::vector<std::string_view> split(std::string_view text) {
    std::vector<std::string_view> words;
    std::size_t start = 0;
    for (std::size_t at = 0; at < text.size();) {
        const auto before = at;
        const auto c = next(text, at);
        if (space(c) || std::u32string_view(U",，、・･·=＝").find(c) != std::u32string_view::npos) {
            if (start < before) words.push_back(text.substr(start, before - start));
            start = at;
        }
    }
    if (start < text.size()) words.push_back(text.substr(start));
    return words;
}

static unsigned combining(char32_t c) {
    return lookup(CLASSES, c).value_or(0);
}

// Hangul syllables are composed arithmetically, with 28 possible trails.
constexpr char32_t syllable = 0xac00, lead = 0x1100, vowel = 0x1161, trail = 0x11a7;
constexpr char32_t block = 21 * 28, count = 19 * block;

static void decompose(char32_t c, std::u32string &out) {
    if (c >= syllable && c < syllable + count) {
        const auto n = c - syllable;
        out.push_back(lead + n / block);
        out.push_back(vowel + (n % block) / 28);
        if (n % 28) out.push_back(trail + n % 28);
    } else if (auto text = lookup(DECOMPOSE, c)) {
        out.append(*text);
    } else {
        out.push_back(c);
    }
}

static std::optional<char32_t> compose(char32_t a, char32_t b) {
    if (a >= lead && a < lead + 19 && b >= vowel && b < vowel + 21)
        return syllable + (a - lead) * block + (b - vowel) * 28;
    if (a >= syllable && a < syllable + count && (a - syllable) % 28 == 0 && b > trail && b < trail + 28)
        return a + b - trail;
    return lookup(COMPOSE, std::make_pair(a, b));
}

std::u32string nfkc(std::string_view text) {
    std::u32string scalars;
    scalars.reserve(text.size());
    if (std::all_of(text.begin(), text.end(), [](unsigned char c) { return c < 128; })) {
        scalars.assign(text.begin(), text.end());
        return scalars;
    }
    for (std::size_t at = 0; at < text.size();) decompose(next(text, at), scalars);

    // Order consecutive marks stably, including a run at the beginning.
    auto start = scalars.begin();
    for (auto it = start; it != scalars.end(); ++it) {
        if (combining(*it) != 0) continue;
        if (it - start > 1) std::stable_sort(start, it, [](auto a, auto b) { return combining(a) < combining(b); });
        start = it + 1;
    }
    std::stable_sort(start, scalars.end(), [](auto a, auto b) { return combining(a) < combining(b); });

    std::u32string result;
    result.reserve(scalars.size());
    std::size_t starter = std::u32string::npos;
    unsigned previous = 0;
    for (auto c : scalars) {
        const auto current = combining(c);
        if (starter != std::u32string::npos && (previous == 0 || previous < current)) {
            if (auto joined = compose(result[starter], c)) {
                result[starter] = *joined;
                continue;
            }
        }
        if (current == 0) starter = result.size();
        previous = current;
        result.push_back(c);
    }
    return result;
}

std::u32string lower(std::u32string_view text) {
    std::u32string out;
    out.reserve(text.size());
    bool before = false;
    for (std::size_t i = 0; i < text.size(); ++i) {
        const auto c = text[i];
        if (c == U'Σ' && before) {
            auto j = i + 1;
            while (j < text.size() && contains(IGNORED, text[j])) ++j;
            out.push_back(j < text.size() && contains(CASED, text[j]) ? U'σ' : U'ς');
        } else if (auto mapped = lookup(LOWER, c)) {
            out.append(*mapped);
        } else {
            out.push_back(c);
        }
        if (!contains(IGNORED, c)) before = contains(CASED, c);
    }
    return out;
}

} // namespace dokokana::detail

#include "entry.hpp"
#include "fold.hpp"
#include "near.hpp"
#include "unicode.hpp"

namespace dokokana {

Entry::Entry(std::string_view text) : text_(text) {}

Entry &Entry::reading(std::string_view text) {
    reading_ = text;
    choices_.clear();
    return *this;
}

Entry &Entry::readings(std::vector<std::vector<std::string>> choices) {
    choices_ = std::move(choices);
    reading_.clear();
    return *this;
}

Entry &Entry::latin(std::string_view spelling) {
    latin_.emplace_back(spelling);
    return *this;
}

namespace detail {

static void add(std::vector<Form> &forms, std::string text) {
    if (text.empty() || std::any_of(forms.begin(), forms.end(), [&](const auto &f) { return f.text == text; })) return;
    const auto held = letters(text);
    forms.push_back({std::move(text), held});
}

void Name::add_words(const std::vector<std::string_view> &words) {
    const auto prepare = [&](std::string_view word, bool part, bool family) {
        auto forms = both(word);
        auto &common = forms.first;
        auto &raw = forms.second;
        if (part && !common.empty()) {
            auto it = std::find_if(parts.begin(), parts.end(), [&](const Part &p) { return p.text == common; });
            if (it == parts.end())
                parts.push_back({common, family});
            else if (family)
                it->family = true;
        }
        add(folded, std::move(common));
        add(typed, shorter(raw));
        add(typed, std::move(raw));
    };
    std::string joined;
    for (std::size_t i = 0; i < words.size(); ++i) {
        prepare(words[i], true, i == 0 && words.size() > 1);
        if (words.size() > 1) joined.append(words[i]);
    }
    if (words.size() > 1) prepare(joined, false, false);
    if (words.size() == 2) {
        joined.assign(words[1]);
        joined.append(words[0]);
        prepare(joined, false, false);
    }
}

void Name::add_choices(const std::vector<std::vector<std::string>> &choices) {
    if (choices.empty()) return;
    // Validate even the choices in a combination with an empty part.
    for (const auto &part : choices)
        for (const auto &word : part)
            for (std::size_t at = 0; at < word.size();) next(word, at);
    if (std::any_of(choices.begin(), choices.end(), [](const auto &part) { return part.empty(); })) return;

    // Advance the last part first, without recursion or multiplying sizes.
    std::vector<std::size_t> positions(choices.size());
    std::vector<std::string_view> words(choices.size());
    for (;;) {
        for (std::size_t i = 0; i < choices.size(); ++i) words[i] = choices[i][positions[i]];
        add_words(words);
        auto i = choices.size();
        while (i && positions[i - 1] + 1 == choices[i - 1].size()) --i;
        if (!i) break;
        ++positions[i - 1];
        std::fill(positions.begin() + i, positions.end(), 0);
    }
}

} // namespace detail
} // namespace dokokana

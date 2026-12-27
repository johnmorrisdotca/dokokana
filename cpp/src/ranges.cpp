#include "ranges.hpp"
#include "fold.hpp"
#include "unicode.hpp"

namespace dokokana::detail {

std::vector<Range> written(std::string_view name, std::string_view query, std::u32string_view whole) {
    // A base and its marks, including half-width dakuten, share a span.
    std::u32string normalized;
    std::vector<Range> spans;
    std::size_t start = 0;
    for (std::size_t at = 0; at < name.size();) {
        const auto before = at;
        const auto c = next(name, at);
        if (before && !mark(c)) {
            normalized.append(plain(name.substr(start, before - start)));
            spans.resize(normalized.size(), {start, before});
            start = before;
        }
    }
    normalized.append(plain(name.substr(start)));
    spans.resize(normalized.size(), {start, name.size()});

    std::vector<Range> ranges;
    const auto find = [&](std::u32string_view word) {
        if (word.empty()) return;
        const auto at = normalized.find(word);
        if (at != std::u32string::npos) ranges.push_back({spans[at].start, spans[at + word.size() - 1].end});
    };
    if (normalized.find(whole) != std::u32string::npos) {
        find(whole);
    } else {
        for (auto word : split(query)) find(plain(word));
        std::stable_sort(ranges.begin(), ranges.end(), [](Range a, Range b) { return a.start < b.start; });
    }
    return ranges;
}

static std::vector<Range> offsets(std::string_view text, const std::vector<Range> &ranges, bool utf16) {
    std::vector<Range> result;
    std::size_t at = 0, count = 0;
    const auto offset = [&](std::size_t end) {
        while (at < end && at < text.size()) {
            const auto c = next(text, at);
            count += utf16 && c > 0xffff ? 2 : 1;
        }
        return count;
    };
    for (auto range : ranges) {
        // Repeated query words may highlight the same span.
        if (range.start < at) {
            at = 0;
            count = 0;
        }
        result.push_back({offset(range.start), offset(range.end)});
    }
    return result;
}

} // namespace dokokana::detail

namespace dokokana {

std::vector<Range> Found::utf16_ranges() const {
    return detail::offsets(text, ranges, true);
}
std::vector<Range> Found::char_ranges() const {
    return detail::offsets(text, ranges, false);
}

} // namespace dokokana

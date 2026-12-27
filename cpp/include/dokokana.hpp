#pragma once

#include <cstddef>
#include <initializer_list>
#include <memory>
#include <optional>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

namespace dokokana {

// All inputs are UTF-8. Invalid text throws std::invalid_argument.
std::string fold(std::string_view text);
std::string typed(std::string_view text);
std::vector<std::string> query_forms(std::string_view text);

class Entry {
  public:
    explicit Entry(std::string_view text);
    Entry &reading(std::string_view text);
    Entry &readings(std::vector<std::vector<std::string>> choices);
    Entry &latin(std::string_view spelling);

  private:
    std::string text_;
    std::string reading_;
    std::vector<std::vector<std::string>> choices_;
    std::vector<std::string> latin_;
    friend class Search;
};

enum class MatchKind { Whole, Start, Inside, Typo, Part };

struct SearchOptions {
    std::optional<std::ptrdiff_t> limit = std::nullopt;
    bool typos = true;
};

struct Range {
    std::size_t start;
    std::size_t end;

    friend bool operator==(Range a, Range b) { return a.start == b.start && a.end == b.end; }
};

struct Found {
    std::size_t index;
    MatchKind kind;
    // Borrowed from the prepared list. Ranges are half-open byte offsets.
    std::string_view text;
    std::vector<Range> ranges;

    std::vector<Range> utf16_ranges() const;
    std::vector<Range> char_ranges() const;
};

class Search {
  public:
    explicit Search(std::vector<Entry> entries, SearchOptions options = {});
    explicit Search(std::initializer_list<std::string_view> names, SearchOptions options = {});

    template <class T>
    explicit Search(const std::vector<T> &names, SearchOptions options = {})
        : Search(by(names, [](const T &name) { return Entry(name); }, options)) {}

    template <class Items, class Read> static Search by(const Items &items, Read read, SearchOptions options = {}) {
        std::vector<Entry> entries;
        for (const auto &item : items) entries.emplace_back(read(item));
        return Search(std::move(entries), options);
    }

    std::vector<Found> search(std::string_view query) const;
    std::vector<Found> search_with(std::string_view query, SearchOptions options) const;

  private:
    struct Index;
    std::shared_ptr<const Index> index_;
    SearchOptions options_;
};

} // namespace dokokana

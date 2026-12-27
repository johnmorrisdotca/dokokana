#pragma once

#include <algorithm>
#include <optional>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

namespace dokokana::detail {

template <class Key, class Value, std::size_t N>
std::optional<Value> lookup(const std::pair<Key, Value> (&table)[N], Key key) {
    const auto end = table + N;
    auto it = std::lower_bound(table, end, key, [](const auto &row, Key k) { return row.first < k; });
    if (it == end || it->first != key) return std::nullopt;
    return it->second;
}

char32_t next(std::string_view text, std::size_t &at);
void append(std::string &out, char32_t c);
bool mark(char32_t c);
bool space(char32_t c);
std::vector<std::string_view> split(std::string_view text);
std::u32string nfkc(std::string_view text);
std::u32string lower(std::u32string_view text);

} // namespace dokokana::detail

#pragma once

#include <string>
#include <string_view>
#include <utility>
#include <vector>

namespace dokokana::detail {

std::u32string plain(std::string_view text);
std::pair<std::string, std::string> both(std::string_view text);
std::string shorter(std::string text);

struct Query {
    std::vector<std::string> forms;
    std::string raw;
    std::u32string written;
    bool kana = false;
    bool latin = false;
};

Query query(std::string_view text);

} // namespace dokokana::detail

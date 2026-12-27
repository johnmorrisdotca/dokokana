#pragma once

#include "dokokana.hpp"
#include <cstdint>

namespace dokokana::detail {

struct Form {
    std::string text;
    std::uint32_t held;
    bool also_folded = false;
};

struct Part {
    std::string text;
    bool family;
};

struct Name {
    std::string text;
    std::vector<Form> folded;
    std::vector<Form> typed;
    std::vector<Part> parts;
    std::vector<std::size_t> indices;

    void add_words(const std::vector<std::string_view> &words);
    void add_choices(const std::vector<std::vector<std::string>> &choices);
};

} // namespace dokokana::detail

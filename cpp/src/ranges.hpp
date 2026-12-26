#pragma once

#include "dokokana.hpp"

namespace dokokana::detail {
std::vector<Range> written(std::string_view name, std::string_view query, std::u32string_view whole);
}

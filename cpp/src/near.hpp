#pragma once

#include <array>
#include <cstdint>
#include <string_view>

namespace dokokana::detail {

std::uint32_t letters(std::string_view text);

class Distance {
  public:
    static constexpr unsigned none = 99;
    Distance(std::string_view query, unsigned most);
    bool possible(std::uint32_t held) const {
        auto missing = needed_ & ~held;
        for (unsigned i = 0; missing; ++i) {
            if (i == most_) return false;
            missing &= missing - 1;
        }
        return true;
    }
    unsigned score(std::string_view form) const;

  private:
    std::array<std::uint32_t, 128> places_{};
    std::array<char16_t, 31> units_{};
    std::uint32_t needed_ = 0;
    unsigned size_ = 0;
    unsigned most_;

    bool within(std::uint32_t up, std::uint32_t down, unsigned length) const;
};

} // namespace dokokana::detail

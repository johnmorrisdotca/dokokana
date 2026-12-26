#include "near.hpp"
#include "unicode.hpp"

namespace dokokana::detail {

// Read just the prefix used by the distance calculation, including a
// possible split surrogate pair at the 31-unit boundary.
class Units {
  public:
    explicit Units(std::string_view text) : text_(text) {}
    bool empty() const { return at_ == text_.size() && !low_; }
    char16_t read() {
        if (low_) return std::exchange(low_, u'\0');
        const auto byte = static_cast<unsigned char>(text_[at_]);
        if (byte < 128) {
            ++at_;
            return byte;
        }
        const auto c = next(text_, at_);
        if (c < 0x10000) return static_cast<char16_t>(c);
        low_ = static_cast<char16_t>(0xdc00 + (c & 1023));
        return static_cast<char16_t>(0xd800 + ((c - 0x10000) >> 10));
    }

  private:
    std::string_view text_;
    std::size_t at_ = 0;
    char16_t low_ = 0;
};

// A missing ASCII letter costs an edit. Collisions can only admit extra
// candidates, which the full comparison then checks.
std::uint32_t letters(std::string_view text) {
    std::uint32_t held = 0;
    for (unsigned char b : text)
        if (b < 128) held |= std::uint32_t{1} << (b & 31);
    return held;
}

Distance::Distance(std::string_view query, unsigned most) : most_(most) {
    Units units(query);
    while (size_ < units_.size() && !units.empty()) {
        const auto c = units.read();
        units_[size_] = c;
        if (c < places_.size()) {
            places_[c] |= std::uint32_t{1} << size_;
            needed_ |= std::uint32_t{1} << (c & 31);
        }
        ++size_;
    }
}

bool Distance::within(std::uint32_t up, std::uint32_t down, unsigned length) const {
    auto cell = length;
    for (unsigned i = 0; i < std::min(size_, length + most_); ++i) {
        cell += (up >> i) & 1;
        cell -= (down >> i) & 1;
        if (cell <= most_) return true;
    }
    return false;
}

// Myers' bit vectors with Hyyrö's adjacent swap, anchored at the start.
// Quarter-edit scores distinguish a whole form from the three prefix lengths.
unsigned Distance::score(std::string_view form) const {
    if (!size_ || (size_ > most_ && form.size() < size_ - most_)) return none;
    const std::uint32_t top = std::uint32_t{1} << (size_ - 1);
    std::uint32_t up = UINT32_MAX, down = 0, same = 0, before = 0;
    unsigned distance = size_, length = 0;
    unsigned shorter = size_ == 1 ? 0 : none, level = none, longer = none;
    Units units(form);
    while (!units.empty() && length <= size_ + most_) {
        const auto c = units.read();
        std::uint32_t here = 0;
        if (c < places_.size()) {
            here = places_[c];
        } else {
            for (unsigned i = 0; i < size_; ++i)
                if (units_[i] == c) here |= std::uint32_t{1} << i;
        }
        const auto swapped = ((~same & here) << 1) & before;
        same = (((here & up) + up) ^ up) | here | down | swapped;
        auto more = down | ~(same | up);
        const auto less = same & up;
        if (more & top)
            ++distance;
        else if (less & top)
            --distance;
        more = (more << 1) | 1;
        down = same & more;
        up = (less << 1) | ~(same | more);
        before = here;
        ++length;
        if (length + 1 == size_)
            shorter = distance;
        else if (length == size_)
            level = distance;
        else if (length == size_ + 1)
            longer = distance;
        if ((length == most_ + 2 || length == most_ + 4) && shorter > most_ && !within(up, down, length)) break;
    }
    unsigned best = none;
    if (units.empty() && length + most_ >= size_ && length <= size_ + most_ && distance <= most_) best = distance * 4;
    if (length > size_) {
        if (level <= most_) best = std::min(best, level * 4 + 2);
        const auto other = std::min(shorter, longer);
        if (other <= most_) best = std::min(best, other * 4 + 3);
    }
    return best;
}

} // namespace dokokana::detail

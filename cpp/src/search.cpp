#include "dokokana.hpp"
#include "entry.hpp"
#include "fold.hpp"
#include "near.hpp"
#include "ranges.hpp"
#include "unicode.hpp"
#include <limits>
#include <map>
#include <tuple>
#include <unordered_map>
#include <unordered_set>

namespace dokokana {
namespace detail {

enum class Tier { Exact, Whole, Start, Inside, Typo, Part };

struct Rank {
    Tier tier;
    std::size_t score = 0;
    std::size_t near = 0;

    MatchKind kind() const {
        switch (tier) {
        case Tier::Exact:
        case Tier::Whole:
            return MatchKind::Whole;
        case Tier::Start:
            return MatchKind::Start;
        case Tier::Inside:
            return MatchKind::Inside;
        case Tier::Typo:
            return MatchKind::Typo;
        case Tier::Part:
            return MatchKind::Part;
        }
        return MatchKind::Part;
    }

    bool operator<(const Rank &other) const {
        if (tier != other.tier) return tier < other.tier;
        if (tier == Tier::Part) return std::tie(score, near) > std::tie(other.score, other.near);
        return score < other.score;
    }
};

using Hits = std::vector<std::pair<Rank, std::size_t>>;

static bool latin(std::string_view text) {
    return !text.empty() && std::all_of(text.begin(), text.end(), [](char c) { return c >= 'a' && c <= 'z'; });
}

static Rank whole(const Name &name, std::string_view raw) {
    const bool exact = std::any_of(name.typed.begin(), name.typed.end(), [&](const Form &s) { return s.text == raw; });
    return {exact ? Tier::Exact : Tier::Whole};
}

static std::optional<Rank> direct(const Name &name, const Query &query) {
    std::optional<Rank> best;
    for (const auto &form : query.forms) {
        const bool inside = form.size() > 2 || !latin(form);
        for (const auto &word : name.folded) {
            if (word.text == form) return whole(name, query.raw);
            if (word.text.compare(0, form.size(), form) == 0)
                best = Rank{Tier::Start};
            else if (inside && !best && word.text.find(form) != std::string::npos)
                best = Rank{Tier::Inside};
        }
    }
    return best;
}

static std::size_t agree(std::string_view a, std::string_view b) {
    return std::mismatch(a.begin(), a.end(), b.begin(), b.end()).first - a.begin();
}

static std::optional<Rank> part(const Name &name, const std::vector<std::string> &words,
                                const std::unordered_set<std::string> &known, bool kana) {
    std::size_t size = 0, near = 0;
    if (words.size() > 1) {
        for (const auto &word : words) {
            if (word.size() >= 3 &&
                std::any_of(name.parts.begin(), name.parts.end(), [&](const Part &p) { return p.text == word; }))
                size += 2 * word.size();
        }
    } else if (!words.empty()) {
        const std::string_view form = words.front();
        for (const auto &word : name.parts) {
            const auto length = word.text.size();
            if (length < 3 || length >= form.size() || !latin(word.text)) continue;
            for (bool starts : {true, false}) {
                if (form.substr(starts ? 0 : form.size() - length, length) != word.text) continue;
                const auto rest = starts ? form.substr(length) : form.substr(0, form.size() - length);
                const bool other = rest.size() >= 3 && known.count(std::string(rest));
                const bool family = starts && word.family;
                if ((other && (family || !starts)) || (length >= 6 && (starts || length > 6 || other)) ||
                    (kana && family && length >= 5 && rest.size() >= 4)) {
                    size = std::max(size, 2 * length + family);
                    for (const auto &second : name.parts)
                        if (&second != &word) near = std::max(near, agree(rest, second.text));
                }
            }
        }
    }
    if (size) return Rank{Tier::Part, size, near};
    return std::nullopt;
}

// Short Latin queries need a prefix. For longer forms the first three bytes
// must occur somewhere in the candidate, even for an inside match.
static std::uint32_t key(std::string_view text) {
    const auto size = std::min<std::size_t>(3, text.size());
    // The length distinguishes a prefix from a longer key ending in NUL.
    std::uint32_t result = static_cast<std::uint32_t>(size) << 24;
    for (std::size_t i = 0; i < size; ++i)
        result |= static_cast<std::uint32_t>(static_cast<unsigned char>(text[i])) << (16 - 8 * i);
    return result;
}

} // namespace detail

using namespace detail;

struct Search::Index {
    // Keep these together so a failed check avoids loading the group's forms.
    struct Letters {
        std::uint32_t folded = 0;
        std::uint32_t typed = 0;
    };
    std::vector<Letters> masks;
    std::vector<Name> groups;
    struct Candidate {
        std::size_t group;
        Tier tier;
    };
    std::unordered_map<std::uint32_t, std::vector<Candidate>> candidates;
    std::unordered_set<std::string> known;

    void add(Name &name, std::size_t group) {
        Letters held;
        const auto record = [&](std::string_view text, Tier tier) {
            auto &list = candidates[key(text)];
            if (list.empty() || list.back().group != group)
                list.push_back({group, tier});
            else
                list.back().tier = std::min(list.back().tier, tier);
        };
        for (const auto &word : name.folded) {
            held.folded |= word.held;
            const std::string_view text = word.text;
            for (std::size_t n = 1; n <= std::min<std::size_t>(3, text.size()); ++n)
                record(text.substr(0, n), n == text.size() ? Tier::Whole : Tier::Start);
            for (std::size_t i = 1; i + 3 <= text.size(); ++i) record(text.substr(i, 3), Tier::Inside);
        }
        for (auto &word : name.typed) {
            held.typed |= word.held;
            word.also_folded =
                std::any_of(name.folded.begin(), name.folded.end(), [&](const Form &f) { return f.text == word.text; });
        }
        masks.push_back(held);
        for (const auto &word : name.parts)
            if (word.text.size() >= 3 && latin(word.text)) known.insert(word.text);
    }

    Hits find(const Query &query) const {
        Hits hits;
        const auto check = [&](std::size_t i) {
            if (auto rank = direct(groups[i], query)) hits.emplace_back(*rank, i);
        };
        if (std::any_of(query.forms.begin(), query.forms.end(), [](auto &s) { return s.size() < 3 && !latin(s); })) {
            for (std::size_t i = 0; i < groups.size(); ++i) check(i);
        } else {
            std::vector<std::size_t> indices;
            for (const auto &form : query.forms) {
                auto it = candidates.find(key(form));
                if (it == candidates.end()) continue;
                if (query.forms.size() == 1 && form.size() <= 3) {
                    // The index already knows the best match for the entire form.
                    hits.reserve(it->second.size());
                    for (const auto &candidate : it->second) {
                        const auto i = candidate.group;
                        const auto rank =
                            candidate.tier == Tier::Whole ? whole(groups[i], query.raw) : Rank{candidate.tier};
                        hits.emplace_back(rank, i);
                    }
                } else if (query.forms.size() == 1) {
                    for (const auto &candidate : it->second) check(candidate.group);
                } else {
                    for (const auto &candidate : it->second) indices.push_back(candidate.group);
                }
            }
            std::sort(indices.begin(), indices.end());
            indices.erase(std::unique(indices.begin(), indices.end()), indices.end());
            for (auto i : indices) check(i);
        }
        return hits;
    }

    void mistakes(const Query &query, Hits &hits) const {
        const auto &first = query.forms.front();
        const auto least = query.kana && !query.latin ? 8U : 4U;
        if (first.size() < least || !latin(first)) return;
        const auto most = first.size() >= (query.kana ? 11U : 10U) ? 2U : 1U;
        const Distance common(first, most), raw(query.raw, most);
        const bool same = first == query.raw;
        for (std::size_t i = 0; i < groups.size(); ++i) {
            unsigned score = Distance::none;
            if (common.possible(masks[i].folded)) {
                for (const auto &f : groups[i].folded)
                    if (common.possible(f.held)) score = std::min(score, common.score(f.text));
            }
            if (raw.possible(masks[i].typed)) {
                for (const auto &f : groups[i].typed)
                    if ((!same || !f.also_folded) && raw.possible(f.held)) score = std::min(score, raw.score(f.text));
            }
            if (score != Distance::none) hits.emplace_back(Rank{Tier::Typo, score}, i);
        }
    }

    void fallback(std::string_view text, const Query &query, bool typos, Hits &hits) const {
        if (typos) mistakes(query, hits);
        std::vector<std::string> words;
        for (auto word : split(text)) {
            auto forms = query_forms(word);
            words.push_back(!forms.empty() && latin(forms.front()) ? std::move(forms.front()) : std::string{});
        }
        // A matching part contains the first three letters of a query word
        // or, for an unbroken query, the last three letters of the query.
        std::vector<std::size_t> indices;
        const auto collect = [&](std::string_view word) {
            auto it = candidates.find(key(word));
            if (it != candidates.end())
                for (const auto &candidate : it->second) indices.push_back(candidate.group);
        };
        for (const auto &word : words)
            if (word.size() >= 3) collect(word);
        if (words.size() == 1 && words[0].size() >= 3) collect(std::string_view(words[0]).substr(words[0].size() - 3));
        std::sort(indices.begin(), indices.end());
        indices.erase(std::unique(indices.begin(), indices.end()), indices.end());
        const auto typo_end = hits.size();
        std::size_t typo = 0;
        for (auto i : indices) {
            while (typo < typo_end && hits[typo].second < i) ++typo;
            if (typo < typo_end && hits[typo].second == i) continue;
            if (auto rank = part(groups[i], words, known, query.kana)) hits.emplace_back(*rank, i);
        }
    }
};

Search::Search(std::vector<Entry> entries, SearchOptions options) : options_(options) {
    auto index = std::make_shared<Index>();
    const auto less = [](const Entry &a, const Entry &b) {
        return std::tie(a.text_, a.reading_, a.choices_, a.latin_) <
               std::tie(b.text_, b.reading_, b.choices_, b.latin_);
    };
    std::map<Entry, std::size_t, decltype(less)> seen(less);
    for (std::size_t i = 0; i < entries.size(); ++i) {
        auto [it, fresh] = seen.try_emplace(std::move(entries[i]), index->groups.size());
        if (fresh) {
            const auto &entry = it->first;
            auto &name = index->groups.emplace_back();
            name.text = entry.text_;
            name.add_words(split(entry.text_));
            for (const auto &spelling : entry.latin_) name.add_words(split(spelling));
            name.add_words(split(entry.reading_));
            name.add_choices(entry.choices_);
            index->add(name, it->second);
        }
        index->groups[it->second].indices.push_back(i);
    }
    index_ = std::move(index);
}

Search::Search(std::initializer_list<std::string_view> names, SearchOptions options)
    : Search(by(names, [](auto name) { return Entry(name); }, options)) {}

std::vector<Found> Search::search(std::string_view text) const {
    return search_with(text, options_);
}

std::vector<Found> Search::search_with(std::string_view text, SearchOptions options) const {
    const auto q = query(text);
    if (q.forms.empty() || index_->groups.empty() || options.limit == 0) return {};
    auto hits = index_->find(q);
    if (hits.empty()) index_->fallback(text, q, options.typos, hits);

    const auto limit = options.limit.value_or(std::numeric_limits<std::ptrdiff_t>::max());
    const auto maximum = limit < 0 ? std::numeric_limits<std::size_t>::max() : static_cast<std::size_t>(limit);
    std::vector<std::tuple<Rank, std::size_t, std::size_t>> ranked;
    for (const auto &[rank, group] : hits) {
        const auto &indices = index_->groups[group].indices;
        for (std::size_t i = 0; i < std::min(indices.size(), maximum); ++i)
            ranked.emplace_back(rank, indices[i], group);
    }
    auto count = std::min(maximum, ranked.size());
    if (limit < 0) {
        const auto omit = static_cast<std::size_t>(-(limit + 1)) + 1;
        count -= std::min(count, omit);
    }
    std::partial_sort(ranked.begin(), ranked.begin() + count, ranked.end());
    std::vector<Found> result;
    result.reserve(count);
    for (std::size_t i = 0; i < count; ++i) {
        const auto &[rank, index, group] = ranked[i];
        const auto &name = index_->groups[group].text;
        result.push_back({index, rank.kind(), name, written(name, text, q.written)});
    }
    return result;
}

} // namespace dokokana

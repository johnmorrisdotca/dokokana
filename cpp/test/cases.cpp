#include <dokokana.hpp>

#include <charconv>
#include <fstream>
#include <iostream>
#include <stdexcept>

using namespace dokokana;

class Fields {
    std::ifstream file;

  public:
    explicit Fields(const char *path) : file(path, std::ios::binary | std::ios::ate) {
        if (!file || file.tellg() > 2000000) throw std::runtime_error("Missing or oversized fixture");
        file.seekg(0);
    }

    std::string read() {
        std::string value;
        if (!std::getline(file, value)) throw std::runtime_error("Missing field");
        if (!value.empty() && value.back() == '\r') value.pop_back();
        return value;
    }

    template <class T> T number() {
        auto field = read();
        T value{};
        const auto end = field.data() + field.size();
        auto parsed = std::from_chars(field.data(), end, value);
        if (parsed.ec != std::errc{} || parsed.ptr != end) throw std::runtime_error("Bad number: " + field);
        return value;
    }

    std::size_t count() { return number<std::size_t>(); }

    std::vector<std::string> strings() {
        std::vector<std::string> values;
        for (auto n = count(); n; --n) values.push_back(read());
        return values;
    }

    Entry entry() {
        Entry result(read());
        for (auto &spelling : strings()) result.latin(spelling);
        const auto kind = read();
        if (kind == "text")
            result.reading(read());
        else if (kind == "parts") {
            std::vector<std::vector<std::string>> choices;
            for (auto n = count(); n; --n) choices.push_back(strings());
            result.readings(std::move(choices));
        } else
            throw std::runtime_error("Bad reading");
        return result;
    }

    SearchOptions options() {
        SearchOptions result;
        const auto limit = read();
        if (!limit.empty()) result.limit = std::stoll(limit);
        result.typos = read() == "true";
        return result;
    }

    void finish() {
        if (file.peek() != std::char_traits<char>::eof()) throw std::runtime_error("Unexpected extra fields");
    }
};

static MatchKind kind(std::string_view name) {
    if (name == "whole") return MatchKind::Whole;
    if (name == "start") return MatchKind::Start;
    if (name == "inside") return MatchKind::Inside;
    if (name == "typo") return MatchKind::Typo;
    if (name == "part") return MatchKind::Part;
    throw std::runtime_error("Unknown match kind");
}

// The Rust fixture adapter uses two private scalars for a supplementary
// character when a query contains one of its UTF-16 halves. Expand any
// partial range to the original character's bounds.
static std::vector<Range> original_spans(const Found &hit) {
    auto ranges = hit.utf16_ranges();
    std::size_t offset = 0;
    bool high = false;
    const auto text = hit.text;
    for (std::size_t i = 0; i < text.size();) {
        const auto first = static_cast<unsigned char>(text[i]);
        const auto bytes = first < 128 ? 1U : first < 0xe0 ? 2U : first < 0xf0 ? 3U : 4U;
        const bool private_unit = first == 0xee && static_cast<unsigned char>(text[i + 1]) < 0xa0;
        const bool low = private_unit && static_cast<unsigned char>(text[i + 1]) >= 0x90;
        if (high && low) {
            for (auto &range : ranges) {
                if (range.start == offset) --range.start;
                if (range.end == offset) ++range.end;
            }
        }
        high = private_unit && !low;
        offset += bytes == 4 ? 2 : 1;
        i += bytes;
    }
    return ranges;
}

static void check_forms(Fields &fields, const std::string &query) {
    if (fold(query) != fields.read()) throw std::runtime_error("fold: " + query);
    if (typed(query) != fields.read()) throw std::runtime_error("typed: " + query);
    if (query_forms(query) != fields.strings()) throw std::runtime_error("query_forms: " + query);
}

static std::size_t searches(Fields &fields, bool random) {
    std::vector<Entry> entries;
    for (auto n = fields.count(); n; --n) entries.push_back(fields.entry());
    const Search search(std::move(entries));
    const auto count = fields.count();
    for (std::size_t i = 0; i < count; ++i) {
        const auto query = fields.read();
        const auto options = fields.options();
        if (random) check_forms(fields, query);
        const auto hits = search.search_with(query, options);
        const auto expected = fields.count();
        if (hits.size() != expected)
            throw std::runtime_error("For " + query + " expected " + std::to_string(expected) + " hits, got " +
                                     std::to_string(hits.size()));
        for (const auto &hit : hits) {
            if (hit.index != fields.count() || hit.kind != kind(fields.read()))
                throw std::runtime_error("Order or match kind for " + query + " in " + std::string(hit.text));
            if (random) {
                std::vector<Range> ranges;
                for (auto n = fields.count(); n; --n) ranges.push_back({fields.count(), fields.count()});
                if (original_spans(hit) != ranges)
                    throw std::runtime_error("Ranges for " + query + " in " + std::string(hit.text));
            }
            for (auto range : hit.ranges) {
                if (range.start >= range.end || range.end > hit.text.size()) throw std::runtime_error("Bad bounds");
                typed(hit.text.substr(range.start, range.end - range.start));
            }
        }
    }
    return count;
}

void cases(const char *path) {
    Fields fields(path);
    for (auto convert : {fold, typed}) {
        for (auto n = fields.count(); n; --n) {
            const auto input = fields.read();
            if (convert(input) != fields.read()) throw std::runtime_error("Shared form: " + input);
        }
    }
    for (auto n = fields.count(); n; --n) {
        const auto input = fields.read();
        if (query_forms(input) != fields.strings()) throw std::runtime_error("Shared query forms: " + input);
    }
    const auto shared = searches(fields, false);
    std::size_t random = 0;
    for (auto n = fields.count(); n; --n) random += searches(fields, true);
    fields.finish();
    if (!shared || random != 20000) throw std::runtime_error("Unexpected case count");
    std::cout << shared << " shared searches, " << random << " random searches\n";
}

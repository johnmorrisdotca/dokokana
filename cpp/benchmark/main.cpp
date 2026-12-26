#include <dokokana.hpp>

#include <algorithm>
#include <chrono>
#include <iomanip>
#include <iostream>
#include <set>
#include <stdexcept>

using namespace dokokana;

static std::vector<std::string> lines() {
    std::vector<std::string> block;
    std::string line;
    while (std::getline(std::cin, line)) {
        if (!line.empty() && line.back() == '\r') line.pop_back();
        if (line.empty()) break;
        block.push_back(line);
    }
    return block;
}

int main(int argc, char **argv) {
    const bool profile = argc > 1 && std::string_view(argv[1]) == "--profile";
    const auto inputs = lines();
    std::vector<std::string_view> keys;
    for (const auto &word : inputs) {
        for (std::size_t i = 1; i < word.size(); ++i)
            if ((static_cast<unsigned char>(word[i]) & 0xc0) != 0x80) keys.emplace_back(word.data(), i);
        keys.push_back(word);
    }
    if (keys.empty()) throw std::runtime_error("Pipe in rust/benchmark/lists.py");
    for (const auto label : {"repeated", "varied"}) {
        const auto list = lines();
        if (list.size() != 100000) throw std::runtime_error("Expected 100000 rows");
        for (const auto size : {1000, 10000, 100000}) {
            if (profile && (std::string_view(label) != "varied" || size != 100000)) continue;
            std::vector<Entry> entries;
            std::set<std::string_view> distinct;
            for (int i = 0; i < size; ++i) {
                const std::string_view row = list[i];
                const auto tab = row.find('\t');
                if (tab == row.npos) throw std::runtime_error("Missing reading");
                entries.emplace_back(row.substr(0, tab)).reading(row.substr(tab + 1));
                distinct.insert(row);
            }
            const Search search(std::move(entries), {10, true});
            for (const auto &word : inputs) search.search(word);
            std::vector<double> times;
            std::size_t hits = 0;
            for (int round = 0; round < (profile ? 30 : 5); ++round) {
                for (auto key : keys) {
                    const auto start = std::chrono::steady_clock::now();
                    const auto results = search.search(key);
                    const auto elapsed = std::chrono::steady_clock::now() - start;
                    times.push_back(std::chrono::duration<double, std::milli>(elapsed).count());
                    hits += results.size();
                }
            }
            std::sort(times.begin(), times.end());
            std::cout << label << " " << size << " (" << distinct.size() << " distinct), " << times.size() << " keys, "
                      << hits << " hits, median " << std::fixed << std::setprecision(3) << times[times.size() / 2]
                      << " ms, p95 " << times[times.size() * 95 / 100] << " ms\n";
        }
    }
}

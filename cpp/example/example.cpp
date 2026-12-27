#include <dokokana.hpp>

int main() {
    using namespace dokokana;
    const Search names({
        Entry("田中 雅美").reading("たなか まさみ"),
        Entry("佐藤 翼").readings({{"さとう"}, {"つばさ", "たすく"}}).latin("T. Sato"),
        Entry("𠮷田 沙保里").reading("よしだ さおり"),
    });
    if (names.search("tanka").at(0).kind != MatchKind::Typo) return 1;
    if (names.search("masami tanaka").at(0).text != "田中 雅美") return 1;
    if (names.search("tasuku sato").at(0).index != 1) return 1;
    if (names.search("T. Sato").at(0).index != 1) return 1;
    if (!names.search_with("tanka", {1, false}).empty()) return 1;

    const auto hit = names.search("田").at(1);
    const auto span = hit.ranges.at(0);
    if (hit.text.substr(span.start, span.end - span.start) != "田") return 1;
    if (hit.utf16_ranges().at(0).start != 2 || hit.char_ranges().at(0).start != 1) return 1;

    const Search kana({"かんな", "かな", "かなこ"}, {1, true});
    if (kana.search("かな").at(0).index != 1) return 1;
    if (fold("Tōkyō") != fold("とうきょう")) return 1;
    if (typed("しみず") != "shimizu") return 1;
    if (query_forms("hom") != std::vector<std::string>{"hom", "hon"}) return 1;

    struct Player {
        int id;
        std::string name;
        std::string reading;
    };
    const std::vector<Player> players{{7, "清水 翔", "しみず しょう"}};
    const auto list = Search::by(players, [](const Player &p) { return Entry(p.name).reading(p.reading); });
    if (players.at(list.search("shimizu").at(0).index).id != 7) return 1;
}

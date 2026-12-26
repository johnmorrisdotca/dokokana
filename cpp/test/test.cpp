#include <dokokana.hpp>

#include <atomic>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <thread>

using namespace dokokana;

void cases(const char *path);

static void check(bool ok) {
    if (!ok) throw std::runtime_error("API check failed");
}

static void offsets() {
    const auto test = [](std::string_view name, std::string_view query, Range bytes, Range units, Range chars) {
        const Search search({name});
        const auto hits = search.search(query);
        check(hits.size() == 1);
        check(hits.front().ranges == std::vector<Range>{bytes});
        check(hits.front().utf16_ranges() == std::vector<Range>{units});
        check(hits.front().char_ranges() == std::vector<Range>{chars});
    };
    test("𠮷田", "吉田", {0, 7}, {0, 3}, {0, 2});
    test("𠮟田", "田", {4, 7}, {2, 3}, {1, 2});
    test("ｶﾞﾝﾀﾞ", "がんだ", {0, 15}, {0, 5}, {0, 5});
    test("か\u3099んた\u3099", "がんだ", {0, 15}, {0, 5}, {0, 5});
    test("㍿", "会社", {0, 3}, {0, 1}, {0, 1});
    test("a\u0301\u0302", "a", {0, 5}, {0, 3}, {0, 3});
    test("x\u0897", "x", {0, 4}, {0, 2}, {0, 2});
    test("Tōkyō", "to", {0, 3}, {0, 2}, {0, 2});
    const Search search({"John Smith", "𠮷田 沙保里", "さくら"});
    check(search.search("smith john").at(0).ranges == std::vector<Range>{{0, 4}, {5, 10}});
    const auto hit = search.search("沙保里 吉田").at(0);
    check(hit.ranges == std::vector<Range>{{0, 7}, {8, 17}});
    check(hit.utf16_ranges() == std::vector<Range>{{0, 3}, {4, 7}});
    check(hit.char_ranges() == std::vector<Range>{{0, 2}, {3, 6}});
    check(search.search("sakura").at(0).ranges.empty());
}

static void unicode() {
    for (const auto &[input, expected] :
         std::vector<std::pair<std::string_view, std::string_view>>{{"\ua7f1", "s"},
                                                                    {"\ua7f2", "c"},
                                                                    {"\U0001ccd6", "a"},
                                                                    {"\U0001e030", "а"},
                                                                    {"\U00010783", "æ"},
                                                                    {"\u1c89", "\u1c8a"},
                                                                    {"a\u0897\u0323", "ạ\u0897"},
                                                                    {"a\u1acf\u0301", "a\u1acf\u0301"},
                                                                    {"\U000105d2\u0307", "\U000105c9"},
                                                                    {"\U0001611e\U0001611e\U00016120", "\U00016128"},
                                                                    {"ΑΣ\u0345", "ας\u0345"},
                                                                    {"ΑΣ\u1c89", "ασ\u1c8a"},
                                                                    {"AΣ\u0897x", "aσ\u0897x"},
                                                                    {"ΑΣΣ", "ασς"},
                                                                    {"İıſKÆẞ", "i\u0307ıskæß"},
                                                                    {"각", "각"},
                                                                    {"각", "각"},
                                                                    {"㍿", "株式会社"}})
        check(typed(input) == expected);
    check(fold("A\t\n\v\f\r \u00a0\u1680\u2000\u200a\u2028\u2029\u202f\u205f\u3000\ufeffB") == "ab");
    check(fold("A\x1c\x1d\x1e\x1f\u0085\u180e\u200bB") == "a\x1c\x1d\x1e\x1f\u0085\u180e\u200bb");
}

static void invalid_utf8() {
    const Search search({"森"});
    const auto rejects = [](auto call) {
        try {
            call();
        } catch (const std::invalid_argument &error) {
            check(std::string_view(error.what()).find("UTF-8") != std::string_view::npos);
            return;
        }
        throw std::runtime_error("Accepted invalid UTF-8");
    };
    for (const auto bad : {"\x80", "\xbf", "\xc0\x80", "\xc1\xbf", "\xc2", "\xe0\x9f\xbf", "\xe3\x81", "\xed\xa0\x80",
                           "\xed\xbf\xbf", "\xf0\x8f\xbf\xbf", "\xf0\x90\x80", "\xf4\x90\x80\x80", "\xf5\x80\x80\x80",
                           "\xff", "a\xe3\x81x", "\xe0\x80\x80"}) {
        rejects([&] { fold(bad); });
        rejects([&] { typed(bad); });
        rejects([&] { query_forms(bad); });
        rejects([&] { search.search(bad); });
        rejects([&] { Search({bad}); });
        rejects([&] { Search({Entry("森").reading(bad)}); });
        rejects([&] { Search({Entry("森").latin(bad)}); });
        rejects([&] { Search({Entry("森").readings({{}, {bad}})}); });
    }
}

static void edge_cases() {
    const Search owned(std::vector<std::string>{"田中", "中田"});
    check(owned.search("中").at(0).text == "中田");
    const Search views(std::vector<std::string_view>{"さくら"});
    check(views.search("sakura").at(0).text == "さくら");
    const Search short_keys({std::string_view("ab\0", 3), "ab", "xab", "abd", "xabd"});
    const auto two = short_keys.search("ab");
    check(two.size() == 3 && two[0].index == 1 && two[1].index == 0 && two[2].index == 3);
    const auto three = short_keys.search("abd");
    check(three.size() == 2 && three[0].kind == MatchKind::Whole && three[1].kind == MatchKind::Inside);
    const Search search({"かんな", "かな", "かな", "かなこ", "わかな"});
    const auto hits = search.search("かな");
    check(hits.size() == 5 && hits[0].index == 1 && hits[1].index == 2 && hits[2].index == 0);
    check(search.search_with("kana", {-1, false}).size() == 4);
    check(search.search_with("kana", {std::numeric_limits<std::ptrdiff_t>::min(), false}).empty());
    check(search.search_with("kana", {0, true}).empty());
    const Search names({"たなか まさみ", "たなか まこと", "たなか まさお", "やまだ まみ"});
    const auto parts = names.search_with("tanakamaszz", {std::nullopt, false});
    check(parts.size() == 3 && parts[0].index == 0 && parts[1].index == 2 && parts[2].index == 1);
    check(parts[0].kind == MatchKind::Part);
    check(Search({"乡bc"}).search("abcd").empty());
    check(Search({"乡bcd"}).search("abcd").at(0).kind == MatchKind::Typo);
    check(Search({Entry("森").readings({{"もり"}, {}})}).search("mori").empty());
    check(Search({}).search("tanaka").empty());
    std::string long_name;
    for (int i = 0; i < 50000; ++i) long_name += "か";
    const Search long_list({"", "　", "たなか", "a", long_name});
    for (auto q : {"", " ", "・|", "ー", "っ", "っー", "\ufeff"}) check(long_list.search(q).empty());
    check(long_list.search(std::string(100000, ' ')).empty());
    check(long_list.search(std::string(100000, 'a')).at(0).index == 3);
    check(long_list.search(std::string(100000, 'z')).empty());
    check(long_list.search(fold(long_name)).at(0).kind == MatchKind::Whole);
    check(Search({"abcdefghijklmnopqrstuvwxyzabcdefg"}).search("abcdefghijklmnopqrstuvwxyzabcdeyx").at(0).kind ==
          MatchKind::Typo);
    const std::string text = std::string(1, '\0') + "\U0010ffff😀\u0301\u200da";
    check(Search({text}).search(text).at(0).ranges == std::vector<Range>{{0, text.size()}});
}

static void threads() {
    const Search search({Entry("田中 雅美").reading("たなか まさみ"), Entry("かんな"), Entry("かな")});
    std::atomic<bool> ok{true};
    std::vector<std::thread> workers;
    for (int i = 0; i < 6; ++i) {
        workers.emplace_back([&] {
            for (int n = 0; n < 100; ++n) {
                const auto hits = search.search("かな");
                const auto typo = search.search("tanka");
                const auto name = search.search("田中");
                if (hits.size() != 2 || hits[0].index != 2 || typo.size() != 1 || typo[0].kind != MatchKind::Typo ||
                    name.size() != 1 || name[0].utf16_ranges() != std::vector<Range>{{0, 2}})
                    ok = false;
            }
        });
    }
    for (auto &worker : workers) worker.join();
    check(ok);
}

int main(int argc, char **argv) {
    try {
        if (argc != 2) throw std::runtime_error("Expected the fixture path");
        cases(argv[1]);
        offsets();
        unicode();
        invalid_utf8();
        edge_cases();
        threads();
    } catch (const std::exception &error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
}

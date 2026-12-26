use dokokana::{Entry, Search, SearchOptions};
use std::collections::HashSet;
use std::hint::black_box;
use std::io::{self, Read};
use std::time::Instant;

fn main() {
    let profile = std::env::args().any(|arg| arg == "--profile");
    let mut data = String::new();
    io::stdin().read_to_string(&mut data).unwrap();
    let mut blocks = data.split("\n\n");
    let inputs: Vec<_> = blocks.next().unwrap().lines().collect();
    let keys: Vec<_> = inputs
        .iter()
        .flat_map(|word| word.char_indices().skip(1).map(|(i, _)| &word[..i]).chain(std::iter::once(*word)))
        .collect();
    for (label, block) in ["repeated", "varied"].into_iter().zip(blocks) {
        let list: Vec<_> = block.lines().map(|line| line.split_once('\t').unwrap()).collect();
        for size in [1_000, 10_000, 100_000] {
            if profile && (label != "varied" || size != 100_000) {
                continue;
            }
            let entries = list[..size].iter().map(|&(text, reading)| Entry::new(text).reading(reading));
            let search = Search::new(entries).with_options(SearchOptions { limit: Some(10), ..Default::default() });
            for word in &inputs {
                black_box(search.search(word));
            }
            let distinct = list[..size].iter().collect::<HashSet<_>>().len();
            let mut times = Vec::new();
            let mut hits = 0;
            for _ in 0..if profile { 30 } else { 5 } {
                for key in &keys {
                    let start = Instant::now();
                    let results = black_box(search.search(key));
                    times.push(start.elapsed().as_secs_f64() * 1000.0);
                    hits += results.len();
                }
            }
            times.sort_by(f64::total_cmp);
            println!(
                "{label} {size} ({distinct} distinct), {} keys, {hits} hits, median {:.3} ms, p95 {:.3} ms",
                times.len(),
                times[times.len() / 2],
                times[times.len() * 95 / 100]
            );
        }
    }
}

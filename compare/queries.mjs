import * as wanakana from 'wanakana';
import { pick } from "./lists.mjs";

export const ascii = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’-]/g, '');
// Kunrei-shiki, from the table in the Cabinet notice
const TABLE = 'あ a い i う u え e お o か ka き ki く ku け ke こ ko が ga ぎ gi ぐ gu げ ge ご go さ sa し si す su せ se そ so ざ za じ zi ず zu ぜ ze ぞ zo た ta ち ti つ tu て te と to だ da ぢ zi づ zu で de ど do な na に ni ぬ nu ね ne の no は ha ひ hi ふ hu へ he ほ ho ば ba び bi ぶ bu べ be ぼ bo ぱ pa ぴ pi ぷ pu ぺ pe ぽ po ま ma み mi む mu め me も mo や ya ゆ yu よ yo ら ra り ri る ru れ re ろ ro わ wa を o ん n'.split(' ');
const K = Object.fromEntries(Array.from({ length: TABLE.length / 2 }, (_, i) => [TABLE[i * 2], TABLE[i * 2 + 1]]));
export function kunrei(kana) {
  let out = '', double = false;
  for (const c of kana) {
    if (c === 'っ') { double = true; continue; }
    const small = { ゃ: 'ya', ゅ: 'yu', ょ: 'yo' }[c];
    if (small) { out = out.slice(0, -1) + small; continue; }
    let r = K[c] ?? c;
    if (double) { r = r[0] + r; double = false; }
    out += r;
  }
  return out;
}
// what people type: each word takes its own habits
function habits(r, kana) {
  let s = kunrei(kana);
  const swap = (re, to, p) => { s = s.replace(re, (m) => (r() < p ? to : m)); };
  swap(/sy(?=[auo])/g, 'sh', 0.7); swap(/si/g, 'shi', 0.6);
  swap(/ty(?=[auo])/g, 'ch', 0.7); swap(/ti/g, 'chi', 0.6);
  swap(/tu/g, 'tsu', 0.6); swap(/hu/g, 'fu', 0.7);
  swap(/zy(?=[auo])/g, 'j', 0.7); swap(/zi/g, 'ji', 0.7);
  s = s.replace(/o[ou]/g, () => pick(r, ['o', 'ou', 'oh', 'oo', 'ō']));
  s = s.replace(/uu/g, () => pick(r, ['u', 'uu', 'ū']));
  s = s.replace(/n(?=[bpm])/g, () => pick(r, ['n', 'm']));
  s = s.replace(/n(?![aiueoy])/g, (m) => (r() < 0.25 ? 'nn' : m));
  return s;
}
export function typo(r, s) {
  const at = 1 + Math.floor(r() * (s.length - 2)), a = 'abcdefghijklmnopqrstuvwxyz';
  const kind = pick(r, ['drop', 'add', 'change', 'swap']);
  if (kind === 'drop') return s.slice(0, at) + s.slice(at + 1);
  if (kind === 'add') return s.slice(0, at) + pick(r, a) + s.slice(at);
  if (kind === 'change') return s.slice(0, at) + pick(r, a.replace(s[at], '')) + s.slice(at + 1);
  return s.slice(0, at) + s[at + 1] + s[at] + s.slice(at + 2);
}

const parts = (english) => ascii(english).split(" ");

/** `a` is { text, kana: "family given", english: "Family Given" }; only `list` entries with a space have both parts. */
export const ways = {
  kanji: ["Kanji, full name (田中雅美)", "漢字の氏名（田中雅美）", (a) => a.text],
  family: ["Kanji, the first two characters (田中)", "漢字の最初の2文字（田中）", (a) => a.text.slice(0, 2)],
  hiragana: ["Hiragana (たなかまさみ)", "ひらがな（たなかまさみ）", (a) => a.kana.replace(" ", "")],
  katakana: ["Katakana (タナカマサミ)", "カタカナ（タナカマサミ）", (a) => wanakana.toKatakana(a.kana.replace(" ", ""), { passRomaji: true })],
  english: ["Published English spelling (tanaka masami)", "公表されている英語表記（tanaka masami）", (a) => ascii(a.english)],
  reversed: ["The other order (masami tanaka)", "名と姓が逆の順（masami tanaka）", (a) => parts(a.english).reverse().join(" ")],
  hepburn: ["Hepburn with ou and uu", "ヘボン式（ou、uu）", (a) => wanakana.toRomaji(a.kana)],
  kunrei: ["Kunrei (si, tu, hu)", "訓令式（si、tu、hu）", (a) => a.kana.split(" ").map(kunrei).join(" ")],
  mixed: ["Mixed habits (si/shi, oh/ou/o, nn)", "表記の混在（si/shi、oh/ou/o、nn）", (a, r) => a.kana.split(" ").map((k) => habits(r, k)).join(" ")],
  half: ["Half-typed: family name and 2 letters (tanaka ma)", "入力途中：姓と、名の最初の2文字（tanaka ma）", (a) => {
    const [family, given] = parts(a.english);
    return `${family} ${given.slice(0, 2)}`;
  }],
  ime: ["Half-typed during Japanese input (たなかm)", "日本語入力の途中（たなかm）", (a) => {
    const [family, given] = a.kana.split(" ");
    return family + kunrei(given)[0];
  }],
  typo: ["One typing mistake, full name", "氏名の打ち間違い1か所", (a, r) => typo(r, ascii(a.english))],
  typoFamily: ["One typing mistake, family name only (many share it)", "姓だけを入力、打ち間違い1か所（同じ姓が多い）", (a, r) => typo(r, parts(a.english)[0])],
};

export function nonsense(r, n) {
  const c = ['k', 's', 't', 'n', 'h', 'm', 'r', 'g', 'z', 'd', 'b', 'p', 'y', 'w'], v = 'aiueo', out = { 'random syllables': [], 'random letters': [], 'random kana': [] };
  for (let i = 0; i < n; i++) {
    out['random syllables'].push(Array.from({ length: 4 + Math.floor(r() * 3) }, () => pick(r, c) + pick(r, v)).join(''));
    out['random letters'].push(Array.from({ length: 5 + Math.floor(r() * 5) }, () => pick(r, 'bcdfghjklmnpqrstvwxz')).join(''));
    out['random kana'].push(Array.from({ length: 5 }, () => pick(r, 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわ')).join(''));
  }
  return out;
}

// The rules as data. test/cases.json holds the same tables for the versions in other languages.

/** Each kana and how it is spelled before the spelling rules run. */
export const KANA =
  "あa いi うu えe おo かka きki くku けke こko がga ぎgi ぐgu げge ごgo さsa しsi すsu せse そso ざza じzi ずzu ぜze ぞzo たta ちti つtu てte とto だda ぢzi づzu でde どdo なna にni ぬnu ねne のno はha ひhi ふhu へhe ほho ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa ゐi ゑe をo んn ぁa ぃi ぅu ぇe ぉo ゔvu ゃya ゅyu ょyo ゎwa ゕka ゖke";

/** Old and variant forms of kanji common in names, each followed by the form it is compared as. */
export const VARIANTS = "﨑崎髙高濵浜濱浜邊辺邉辺齋斉齊斉斎斉澤沢櫻桜廣広國国嶋島嶌島德徳眞真龍竜瀨瀬冨富槗橋𠮷吉栁柳桒桑嵜崎舘館峯峰籔藪鷗鴎曾曽惠恵榮栄瀧滝曻昇兒児靑青淸清靜静豐豊應応壽寿寬寛彌弥來来關関實実會会藏蔵條条總総淺浅穗穂禮礼鄕郷黑黒增増燿耀內内戶戸步歩每毎藝芸傳伝萬万與与圓円學学寶宝麥麦螢蛍濟済嶽岳";

/** Spellings of one sound become one spelling, and long vowels are shortened. In order. */
export const SPELLINGS: readonly (readonly [string, string])[] = [
  ["tch", "tty"],
  ["ttyi", "tti"],
  ["sh(?=[aueo])", "sy"],
  ["shi", "si"],
  ["ch(?=[aueo])", "ty"],
  ["chi", "ti"],
  ["tsu", "tu"],
  ["jy", "zy"],
  ["j(?=[aueo])", "zy"],
  ["ji", "zi"],
  ["fu", "hu"],
  ["dzu|du", "zu"],
  ["di", "zi"],
  ["dy", "zy"],
  ["cy", "ty"],
  ["wo", "o"],
  ["l+", "r"],
  ["m(?=[bpm])", "n"],
  ["oh(?![aeiouy])", "o"],
  ["o[ou]+", "o"],
  ["([aiue])\\1+", "$1"],
  ["nn+", "n"],
];

/** The end of a query that is half a syllable, and what it can still become. */
export const UNFINISHED: readonly (readonly [string, string])[] = [
  ["tch$", "t"],
  ["sh$", "s"],
  ["ch$", "t"],
  ["ts$", "t"],
  ["dz$", "z"],
  ["tc$", "t"],
  ["j$", "z"],
  ["f$", "h"],
  ["c$", "t"],
];

/** Kana that a small ゃ, ゅ or ょ may still follow, when it is the last one typed. */
export const PENDING = "きぎしじちぢにひびぴみり";

/** The usual English spelling of kana, from the spelling the table above gives. In order. */
export const HEPBURN: readonly (readonly [string, string])[] = [
  ["sy(?=[auo])", "sh"],
  ["ty(?=[auo])", "ch"],
  ["zy(?=[auo])", "j"],
  ["si", "shi"],
  ["ti", "chi"],
  ["tu", "tsu"],
  ["hu", "fu"],
  ["zi", "ji"],
];

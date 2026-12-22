// The 33 letters of Mkhedruli, the modern Georgian script.
// [letter, Latin sound, example word, its romanisation, meaning, pronunciation tip]
export const LETTERS = [
  ['ა', 'a', 'ანანასი', 'ananasi', 'pineapple', 'a as in father'],
  ['ბ', 'b', 'ბავშვი', 'bavshvi', 'child', 'b as in bed'],
  ['გ', 'g', 'გული', 'guli', 'heart', 'g as in go'],
  ['დ', 'd', 'დედა', 'deda', 'mother', 'd as in dog'],
  ['ე', 'e', 'ეზო', 'ezo', 'yard', 'e as in pet'],
  ['ვ', 'v', 'ვაშლი', 'vashli', 'apple', 'v as in van'],
  ['ზ', 'z', 'ზღვა', 'zghva', 'sea', 'z as in zoo'],
  ['თ', 't', 'თევზი', 'tevzi', 'fish', 't with a puff of air, as in top'],
  ['ი', 'i', 'ია', 'ia', 'violet', 'i as in machine'],
  ['კ', "k'", 'კატა', "k'at'a", 'cat', 'a sharp k with no puff of air'],
  ['ლ', 'l', 'ლომი', 'lomi', 'lion', 'l as in lamp'],
  ['მ', 'm', 'მზე', 'mze', 'sun', 'm as in moon'],
  ['ნ', 'n', 'ნავი', 'navi', 'boat', 'n as in net'],
  ['ო', 'o', 'ოთახი', 'otakhi', 'room', 'o as in more'],
  ['პ', "p'", 'პური', "p'uri", 'bread', 'a sharp p with no puff of air'],
  ['ჟ', 'zh', 'ჟირაფი', 'zhirapi', 'giraffe', 's as in pleasure'],
  ['რ', 'r', 'რძე', 'rdze', 'milk', 'a lightly rolled r'],
  ['ს', 's', 'სახლი', 'sakhli', 'house', 's as in sun'],
  ['ტ', "t'", 'ტყე', "t'q'e", 'forest', 'a sharp t with no puff of air'],
  ['უ', 'u', 'ურემი', 'uremi', 'cart', 'u as in rule'],
  ['ფ', 'p', 'ფიფქი', 'pipki', 'snowflake', 'p with a puff of air, as in pin'],
  ['ქ', 'k', 'ქალაქი', 'kalaki', 'city', 'k with a puff of air, as in kite'],
  ['ღ', 'gh', 'ღრუბელი', 'ghrubeli', 'cloud', 'a soft gargled g, like a French r'],
  ['ყ', "q'", 'ყვავილი', "q'vavili", 'flower', 'a sharp k from deep in the throat'],
  ['შ', 'sh', 'შაქარი', 'shakari', 'sugar', 'sh as in shop'],
  ['ჩ', 'ch', 'ჩიტი', "chit'i", 'bird', 'ch as in chair'],
  ['ც', 'ts', 'ცა', 'tsa', 'sky', 'ts as in cats'],
  ['ძ', 'dz', 'ძაღლი', 'dzaghli', 'dog', 'ds as in kids'],
  ['წ', "ts'", 'წყალი', "ts'q'ali", 'water', 'a sharp ts with no puff of air'],
  ['ჭ', "ch'", 'ჭიქა', "ch'ika", 'glass', 'a sharp ch with no puff of air'],
  ['ხ', 'kh', 'ხე', 'khe', 'tree', 'ch as in Scottish loch'],
  ['ჯ', 'j', 'ჯადოქარი', 'jadokari', 'wizard', 'j as in jam'],
  ['ჰ', 'h', 'ჰაერი', 'haeri', 'air', 'h as in hat'],
].map(([g, lat, word, rom, mean, tip], i) => ({ i, g, lat, word, rom, mean, tip }))

// Latin to Georgian for the name writer. Longest matches first.
const MAP = [
  ['tch', 'ჭ'], ['sh', 'შ'], ['ch', 'ჩ'], ['ts', 'ც'], ['dz', 'ძ'], ['kh', 'ხ'], ['gh', 'ღ'], ['zh', 'ჟ'], ['ph', 'ფ'], ['th', 'თ'],
  ['a', 'ა'], ['b', 'ბ'], ['c', 'ც'], ['d', 'დ'], ['e', 'ე'], ['f', 'ფ'], ['g', 'გ'], ['h', 'ჰ'], ['i', 'ი'], ['j', 'ჯ'], ['k', 'კ'],
  ['l', 'ლ'], ['m', 'მ'], ['n', 'ნ'], ['o', 'ო'], ['p', 'პ'], ['q', 'ყ'], ['r', 'რ'], ['s', 'ს'], ['t', 'თ'], ['u', 'უ'], ['v', 'ვ'],
  ['w', 'ვ'], ['x', 'ქს'], ['y', 'ი'], ['z', 'ზ'],
]
export function toGeorgian(text) {
  let out = '', s = text.toLowerCase(), i = 0
  while (i < s.length) {
    const hit = MAP.find(([k]) => s.startsWith(k, i))
    if (hit) { out += hit[1]; i += hit[0].length } else { out += s[i]; i++ }
  }
  return out
}

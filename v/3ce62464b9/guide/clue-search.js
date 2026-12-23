// The cheat sheet's search: how a word and a clue are compared. Used by guide.js, tools/clue-names.mjs and the tests.
const LETTERS = { ł: 'l', ø: 'o', ß: 'ss', æ: 'ae', œ: 'oe', ı: 'i', đ: 'd' };
/** Without accents, dots, dashes and capitals: "ussr" finds U.S.S.R., "zuid afrika" finds Zuid-Afrika. */
export const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[łøßæœıđ]/g, (c) => LETTERS[c]).replace(/[.,'\u2019]/g, '').replace(/[-\u2010-\u2015\s]+/g, ' ').trim();
/** The other names (clue-names.js) of every place in a clue's text. */
export const otherNames = (text, names) => { const t = ` ${text} `; return Object.entries(names).flatMap(([en, l]) => (t.includes(` ${en} `) ? l : [])); };
/** A clue's own text counts anywhere in a word; another language's name from the start of a word (Japanese has no spaces). */
export const finds = (q, text, others) => text.includes(q) || others.some((n) => n.startsWith(q) || n.includes(` ${q}`) || (/[^\u0000-\u04ff]/.test(q) && n.includes(q)));

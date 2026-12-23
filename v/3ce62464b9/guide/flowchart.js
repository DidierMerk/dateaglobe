// The guide's last figure: every question of the three steps in one drawing, after xkcd 1688 but on the guide's own paper. Everything is drawn here, no picture files: lines with a slightly unsteady hand (a seeded one, so the
// drawing is the same on every visit), fills printed a little beside their outline, Patrick Hand for the lettering.
// The dates come from guide-data.js; only the short wording and the jokes live here.
// One crowded sheet, the same on every screen (the page scales it until it fits the window): the globe on "what does
// Germany look like?" in the middle, the four Germanys round it, and from each two trails of five questions. The places are
// solved beforehand by tools/flowchart-boxes.mjs and kept in flowchart-layout.js; run the tool again when a wording changes.
// drawChart(host, data) draws it and returns { route, play, finish, clear }: the reader's own way through, in highlighter
import { LAYOUT } from './flowchart-layout.js';
import { GERMANY, ERAS, FIVES, FIRST, LAST } from './guide-data.js';

const INK = '#1f2a37', SOFT = '#6a5c3f', BRASS = '#b08a3e', PALE = '#e6d3a4', OCEAN = '#24415f', LAND = '#f3e8cf';

// --- the words: q the question, o the answer of an older globe, n of a newer one, j a remark, d a doodle; "|" breaks a line
export const HEADS = [
  { t: 'ONE HUGE EMPIRE', q: 'ARE SWEDEN AND NORWAY|ONE COUNTRY?', o: 'YES', n: 'NO' },
  { t: 'WITH A LOOSE BIT', q: 'PERSIA OR IRAN?', j: '(the cats stayed Persian)', o: 'PERSIA', n: 'IRAN', d: 'cat' },
  { t: 'CUT IN TWO', q: 'PAKISTAN ON BOTH|SIDES OF INDIA?', o: 'YES', n: 'NO,|BANGLADESH' },
  { t: 'ONE AGAIN', q: 'ONE SUDAN OR TWO?', o: 'ONE', n: 'TWO' },
];
export const COPY = [
  [{ q: 'IS BRAZIL AN EMPIRE|OR A REPUBLIC?', j: '(great coffee either way)', o: 'EMPIRE', n: 'REPUBLIC', d: 'coffee' },
    { q: 'WHICH COUNTRY DOES|TAIWAN BELONG TO?', o: 'CHINA', n: 'JAPAN' },
    { q: 'IS CUBA STILL SPANISH?', o: 'YES', n: 'NO', d: 'cigar' },
    { q: 'IS AUSTRALIA|ONE COUNTRY?', j: '(turn the globe upside down|if that helps)', o: 'NO, SIX|COLONIES', n: 'YES', d: 'boomerang' },
    { q: 'IS PANAMA ITS|OWN COUNTRY?', j: '(the hats are from Ecuador)', o: 'NO', n: 'YES', d: 'hat' }],
  [{ q: 'WHAT IS THE CONGO|CALLED?', o: 'CONGO|FREE STATE', n: 'BELGIAN|CONGO' },
    { q: 'IS SOUTH AFRICA|ONE COUNTRY?', o: 'NO, FOUR|COLONIES', n: 'YES' },
    { q: 'IS THERE AN ALBANIA?', o: 'NOT YET', n: 'YES', d: 'mountain' },
    { q: 'WHAT IS THE CAPITAL|OF RUSSIA CALLED?', j: '(it will change twice more)', o: 'ST PETERS-|BURG', n: 'PETROGRAD', d: 'dome' },
    { q: 'IS POLAND ON THE MAP?', j: '(it was gone for 123 years)', o: 'NO', n: 'IT’S BACK!' }],
  [{ q: 'RUSSIA OR U.S.S.R.?', j: '(the biggest label on the|globe, hard to miss)', o: 'RUSSIA', n: 'U.S.S.R.' },
    { q: 'WHAT IS THE CAPITAL|OF NORWAY CALLED?', o: 'CHRISTIANIA', n: 'OSLO', d: 'ship' },
    { q: 'PEKING OR PEIPING?', j: '(the duck stayed Peking)', o: 'PEKING', n: 'PEIPING', d: 'duck' },
    { q: 'CONSTANTINOPLE|OR ISTANBUL?', o: 'CONSTAN-|TINOPLE', n: 'ISTANBUL', d: 'music' },
    { q: 'DOES IT SAY|SAUDI ARABIA?', o: 'HEJAZ|AND NEJD', n: 'YES', d: 'palm' }],
  [{ q: 'IS BURMA PART|OF INDIA?', o: 'YES', n: 'NO' },
    { q: 'ARE THE BALTIC STATES|COUNTRIES?', o: 'YES,|THREE', n: 'NO,|SOVIET' },
    { q: 'WHERE IS POLAND?', o: 'FURTHER|EAST', n: 'FURTHER|WEST' },
    { q: 'IS THERE A PAKISTAN?', o: 'NO', n: 'YES' },
    { q: 'DOES IT SAY|PALESTINE OR ISRAEL?', o: 'PALESTINE', n: 'ISRAEL' }],
  [{ q: 'ONE INDOCHINA|OR TWO VIETNAMS?', o: 'INDOCHINA', n: 'TWO|VIETNAMS' },
    { q: 'GOLD COAST|OR GHANA?', o: 'GOLD|COAST', n: 'GHANA', d: 'star' },
    { q: 'IS THERE A BIG|FRENCH WEST AFRICA?', j: '(1960: a busy year|for mapmakers)', o: 'YES', n: 'NO, LOTS OF|COUNTRIES', d: 'pencil' },
    { q: 'TANGANYIKA|OR TANZANIA?', j: '(Tanganyika + Zanzibar. Clever!)', o: 'TANGANYIKA', n: 'TANZANIA', d: 'mountain' },
    { q: 'BECHUANALAND|OR BOTSWANA?', j: '(one is easier to spell)', o: 'BECHUANA-|LAND', n: 'BOTSWANA' }],
  [{ q: 'CEYLON OR SRI LANKA?', j: '(the tea still says Ceylon)', o: 'CEYLON', n: 'SRI LANKA', d: 'tea' },
    { q: 'TWO VIETNAMS OR ONE?', o: 'TWO', n: 'ONE' },
    { q: 'RHODESIA|OR ZIMBABWE?', o: 'RHODESIA', n: 'ZIMBABWE' },
    { q: 'UPPER VOLTA|OR BURKINA FASO?', o: 'UPPER|VOLTA', n: 'BURKINA|FASO', d: 'globe' },
    { q: 'BURMA OR MYANMAR?', j: '(some mapmakers were very|slow with this one)', o: 'BURMA', n: 'MYANMAR', d: 'snail' }],
  [{ q: 'IS THERE STILL|A SOVIET UNION?', o: 'YES', n: 'NO, FIFTEEN|COUNTRIES' },
    { q: 'IS THERE A|CZECHOSLOVAKIA?', j: '(they stayed friends)', o: 'YES', n: 'NO, TWO|COUNTRIES', d: 'heart' },
    { q: 'ZAIRE OR DR CONGO?', o: 'ZAIRE', n: 'DR CONGO' },
    { q: 'IS EAST TIMOR ITS|OWN COUNTRY?', o: 'NO', n: 'YES' },
    { q: 'IS MONTENEGRO ITS|OWN COUNTRY?', j: '(bring a magnifying glass)', o: 'NO', n: 'YES', d: 'lens' }],
  [{ q: 'CAPE VERDE|OR CABO VERDE?', o: 'CAPE|VERDE', n: 'CABO|VERDE', d: 'palm' },
    { q: 'CZECH REPUBLIC|OR CZECHIA?', o: 'CZECH|REPUBLIC', n: 'CZECHIA', d: 'beer' },
    { q: 'SWAZILAND|OR ESWATINI?', j: '(tired of getting mail|for Switzerland)', o: 'SWAZILAND', n: 'ESWATINI', d: 'cheese' },
    { q: 'TURKEY OR TÜRKIYE?', j: '(the bird was not consulted)', o: 'TURKEY', n: 'TÜRKIYE', d: 'turkey' },
    { q: 'GULF OF MEXICO|OR GULF OF AMERICA?', j: '(depends on who printed it)', o: 'MEXICO', n: 'AMERICA' }],
];

// --- doodles, about 30 × 30 round 0,0: [the fill (printed a little beside the line), the lines]
const DOODLES = {
  coffee: ['M-10-3 L-8 9 Q0 13 8 9 L10-3Z', 'M-10-3 L-8 9 Q0 13 8 9 L10-3 Q0-6-10-3 Q0 0 10-3 M10-1 Q18 0 9 6 M-4-8 Q-7-11-3-15 M3-8 Q0-12 4-16'],
  cigar: ['M-14 7 L8-4 L11 1 L-11 12Z', 'M-14 7 L8-4 L11 1 L-11 12Z M-8 4 L-5 9 M-5 2.5 L-2 7.5 M12-5 Q17-9 12-12 Q8-15 13-19'],
  boomerang: ['M-13 9 Q-11-9 12-12 Q15-7 9-5 Q-3-3-6 10 Q-10 14-13 9Z', 'M-13 9 Q-11-9 12-12 Q15-7 9-5 Q-3-3-6 10 Q-10 14-13 9Z M-9 0 L-5 2 M-1-9 L1-5 M12 4 Q15 1 14-2 M3 11 Q8 11 10 8'],
  hat: ['M-8 3 L-7-7 Q0-11 7-7 L8 3 Q0 7-8 3Z', 'M-15 5 Q0 14 15 5 Q12 2 8 3 L7-7 Q0-11-7-7 L-8 3 Q-12 2-15 5Z M-8 1 Q0 5 8 1 M-8 3 Q0 7 8 3'],
  mountain: ['M-15 11 L-3-11 L2-3 L6-8 L15 11Z', 'M-15 11 L-3-11 L2-3 L6-8 L15 11 M-8-2 L-5 1 L-3-2 L-1 1 L1-4 M-17 11 L17 11'],
  dome: ['M-7 2 Q-14-6 0-14 Q14-6 7 2Z', 'M-8 13 L-7 2 L7 2 L8 13 M-7 2 Q-14-6 0-14 Q14-6 7 2 M0-14 L0-20 M-3-18 L3-18 M-2 13 Q-3 7 0 6 Q3 7 2 13 M-3 1 Q-6-6 0-13 M3 1 Q6-6 0-13'],
  ship: ['M-9-13 L9-13 L8-2 L-8-2Z', 'M-14 2 Q-12 12 0 12 Q12 12 14 2 M-14 2 Q-18-6-12-9 M14 2 Q18-6 12-9 M-14 2 L14 2 M0 2 L0-17 M-9-13 L9-13 L8-2 L-8-2Z M-3-13 L-3-2 M4-13 L4-2 M-8 6 A2 2 0 1 0-7.9 6 M1 7 A2 2 0 1 0 1.1 7 M9 6 A2 2 0 1 0 9.1 6'],
  duck: ['M-11 1 Q-10 12 2 11 Q13 10 13 0 Q6 4 1 0Z', 'M-6-3 Q-6 0-10 2 Q-11 12 2 11 Q13 10 13 0 Q6 4 1 0 Q5-4 2-9 Q-3-14-7-8 L-14-6 L-7-4 M-2-8 L-1.9-7.5 M0 5 Q5 8 9 4 M-12 14 Q-8 12-4 14 Q0 16 4 14 Q8 12 12 14'],
  music: ['M-11 9 A4 3.4 0 1 0-3 8 A4 3.4 0 1 0-11 9Z', 'M-3 8 A4 3.4 0 1 0-11 9 A4 3.4 0 1 0-3 8 L-3-11 L10-14 L10 5 A4 3.4 0 1 0 2 6 A4 3.4 0 1 0 10 5 M-3-7 L10-10'],
  palm: ['M-12 13 Q0 8 13 13Z', 'M0 11 Q4 2 0-6 M0-6 Q-8-12-13-3 M0-6 Q-4-15-11-14 M0-6 Q6-15 12-12 M0-6 Q9-9 14 0 M0-6 Q-3-4-5 1 M-13 13 Q0 8 14 13'],
  star: ['M0-13 L3-4 L13-4 L5 2 L8 12 L0 6 L-8 12 L-5 2 L-13-4 L-3-4Z', 'M0-13 L3-4 L13-4 L5 2 L8 12 L0 6 L-8 12 L-5 2 L-13-4 L-3-4Z'],
  pencil: ['M-9 3 L7-13 L13-7 L-4 8Z', 'M-13 12 L-9 3 L7-13 L13-7 L-4 8Z M-9 3 L-4 8 M4-10 L10-4 M-11 8 L-9 10 M-6 14 Q0 10 5 14 Q9 17 14 12'],
  tea: ['M-11-3 Q-10 9 0 9 Q10 9 11-3Z', 'M-11-3 Q-10 9 0 9 Q10 9 11-3Z M11-1 Q17 0 9 5 M-14 12 Q0 15 14 12 M-4-3 Q-9 0-8 3 M-11 3 L-5 3 L-5 9 L-11 9Z M-1-8 Q-4-11 0-15'],
  globe: ['M-10-3 A10 10 0 1 0 10-3 A10 10 0 1 0-10-3Z', 'M-10-3 A10 10 0 1 0 10-3 A10 10 0 1 0-10-3 M-5-10 Q-1-9-3-5 Q-6-2-4 1 M2-9 Q6-7 5-3 Q2 0 5 3 M-7-13 Q-18-1-6 10 Q2 14 8 8 M-1 12 L-1 16 M-7 17 Q0 14 6 17'],
  snail: ['M-7 3 A8 8 0 1 0 9 3 A8 8 0 1 0-7 3Z', 'M9 4 A8 8 0 1 0-7 3 Q-6 9 1 9 Q6 8 6 3 Q5-1 1-1 Q-3 0-2 4 Q0 6 2 4 M-7 5 Q-10 2-11-6 M-11-6 L-14-11 M-11-6 L-8-11 M-11-6 Q-16-5-14 0 Q-13 11-6 12 L14 12 Q12 9 8 8'],
  heart: ['M0 12 Q-17 0-11-9 Q-5-14 0-6 Q5-14 11-9 Q17 0 0 12Z', 'M0 12 Q-17 0-11-9 Q-5-14 0-6 Q5-14 11-9 Q17 0 0 12 M0-6 L-3-2 L3 2 L-1 6 L0 12'],
  lens: ['M-12-3 A9 9 0 1 0 6-3 A9 9 0 1 0-12-3Z', 'M-12-3 A9 9 0 1 0 6-3 A9 9 0 1 0-12-3 M4 3 L13 12 M6 2 L14 10 M-8-5 Q-7-9-3-9'],
  beer: ['M-8-6 L-8 12 L6 12 L6-6Z', 'M-8-6 L-7 12 L5 12 L6-6 M6-2 Q14-2 13 4 Q12 9 6 8 M-9-6 Q-12-12-5-11 Q-1-17 3-12 Q10-13 7-6 Q0-3-9-6 M-4-1 L-3.5 8 M1-1 L1 8'],
  cheese: ['M-14 3 L9-10 Q14-5 14 3 L14 12 L-14 12Z', 'M-14 3 L9-10 Q14-5 14 3 L14 12 L-14 12Z M-14 3 L14 3 M-6 7 A2 2 0 1 0-5.9 7 M5 8 A2.4 2.4 0 1 0 5.1 8 M5-3 A2 1.6 0 1 0 5.1-3'],
  turkey: ['M-14 5 Q-16-13 0-13 Q16-13 14 5Z', 'M-14 5 Q-17-13 0-13 Q17-13 14 5 M-9 3 L-12-7 M-5 0 L-6-12 M5 0 L6-12 M9 3 L12-7 M-7 5 Q-7 13 0 13 Q7 13 7 5 Q6 0 3-1 Q4-7 0-7 Q-4-7-3-1 Q-6 0-7 5 M0-2 L-2 0 L1 1Z M-1.6-4.4 L-1.5-4 M1.6-4.4 L1.7-4 M-3 13 L-3 17 M3 13 L3 17'],
  cat: ['M-9 10 Q-14-2-9-13 L-3-7 L4-7 L9-13 Q14-2 9 10 Q0 15-9 10Z', 'M-9 10 Q-14-2-9-13 L-3-7 L4-7 L9-13 Q14-2 9 10 Q0 15-9 10Z M-4-1 L-4 1 M4-1 L4 1 M-1 4 L1 4 L0 5.5 Q-2 8-4 7 M0 5.5 Q2 8 4 7 M-8 4 L-16 3 M-8 6 L-16 8 M8 4 L16 3 M8 6 L16 8'],
};

// --- the blocks: every question is a block, a box with its answers as dark tags on the edge. Under a tag stand the
// years it proves, or an arrow leaves it for the next box. tools/flowchart-boxes.mjs finds the places and the arrows' ways.
//   start · g0–3 the four Germanys, boxes of their own (a picture for an answer) · s0–3 step 2's questions · q{h}-{i} step 3's questions · tags o the
//   older answer, n the newer one · title, light, d… doodles (near: the block they stay beside)
export const BOX = { q: 15, s: 16.5, j: 12.5, a: 12.5, y: 15 };
export function blocks() {
  const yr = (t) => (t >= LAST - 0.5 ? 'TODAY' : Math.floor(t)), out = {}, whole = (t) => t.replace(/-\|/g, '');
  const doodle = (id, d, near) => { if (d) out[id] = { kind: 'doodle', d, near }; };
  out.start = { kind: 'start', t: 'WHAT DOES GERMANY LOOK LIKE?', tags: Object.fromEntries(HEADS.map((e, g) => [`g${g}`, { to: `g${g}` }])) };
  HEADS.forEach((e, g) => {
    out[`g${g}`] = { kind: 'card', g, t: e.t, years: `${yr(GERMANY[g].segs[0][0])}–${yr(GERMANY[g].segs[0][1])}`, tags: { go: { to: `s${g}` } } };
    out[`s${g}`] = { kind: 's', t: e.q, j: e.j, tags: { o: { t: whole(e.o), to: `q${g * 2}-4` }, n: { t: whole(e.n), to: `q${g * 2 + 1}-4` } } };
    doodle(`ds${g}`, e.d, `s${g}`);
  });
  COPY.forEach((five, h) => {
    const e = ERAS[h >> 1], from = Math.max(e.segs[0][0], e.a[h % 2].segs[0][0]), to = Math.min(e.segs[0][1], e.a[h % 2].segs[0][1]);
    five.forEach((c, i) => {
      out[`q${h}-${i}`] = { kind: 'q', t: c.q, j: c.j, tags: { o: i ? { t: whole(c.o), to: `q${h}-${i - 1}` } : { t: whole(c.o), y: `${yr(from)}–${yr(FIVES[h][0].at)}` }, n: { t: whole(c.n), y: `${yr(FIVES[h][i].at)}–${i === 4 ? yr(to) : yr(FIVES[h][i + 1].at)}` } } };
      doodle(`d${h}-${i}`, c.d, `q${h}-${i}`);
    });
  });
  out.title = { kind: 'title' };
  out.light = { kind: 'light', t: 'DOES IT LIGHT UP?', j: '(tells you nothing, but still)', tags: { o: { t: 'YES', y: 'COSY!' }, n: { t: 'NO', y: 'SHAME.' } } };
  return out;
}

// --- the hand
const rng = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const f1 = (v) => Math.round(v * 10) / 10;
/** A smooth line through points (Catmull-Rom), closed or open. */
function smooth(p, closed = false) {
  const n = p.length, at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return d;
}

export function drawChart(host, { land, statesAt }, sheet = LAYOUT) {
  const { W, H, at, ways: trails } = sheet;
  const rand = rng(1688), j = (a) => (rand() - 0.5) * 2 * a;
  const under = [], fills = [], ink = [], tags = [], text = [], marks = {}, spots = {}; // layers: fills, lines, words; the highlighter's ways and ends by key
  const paint = (d, fill) => under.push(`<path d="${d}" fill="${fill}"/>`);
  const draw = (d, w = 1.7, color = INK, more = '') => ink.push(`<path d="${d}" stroke="${color}" stroke-width="${w}"${more}/>`);
  const say = (x, y, words, { s = 15, c = INK, a = 'middle', lh = 1.06, r = 0, k = '' } = {}) => {
    const lines = words.split('|');
    text.push(`<g${r ? ` transform="rotate(${r} ${f1(x)} ${f1(y)})"` : ''}${k ? ` class="${k}"` : ''}>${lines.map((l, i) => `<text x="${f1(x)}" y="${f1(y + i * s * lh)}" font-size="${s}" fill="${c}" text-anchor="${a}">${l}</text>`).join('')}</g>`);
    return y + lines.length * s * lh; // the next free baseline
  };
  /** A line a hand drew from one point to the next: it wavers a little and never quite follows the ruler. */
  const hand = (pts, w, amp = 0.9) => {
    const out = [];
    pts.forEach((p, i) => { out.push(p); const q = pts[i + 1]; if (!q) return; const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 34)); for (let k = 1; k < n; k++) out.push([p[0] + (q[0] - p[0]) * k / n + j(amp), p[1] + (q[1] - p[1]) * k / n + j(amp)]); });
    draw(smooth(out), w); return out;
  };
  const oval = (x, y, w, h, over = 0.35, sq = 0.72) => { const p = [], n = 14, a0 = -2.2 + j(0.3); for (let i = 0; i <= n; i++) { const a = a0 + (2 * Math.PI + over) * i / n, e = (v) => Math.sign(v) * Math.abs(v) ** sq, g = 1 + i * 0.003; p.push([x + e(Math.cos(a)) * w / 2 * g + j(0.6), y + e(Math.sin(a)) * h / 2 * g + j(0.6)]); } return smooth(p); };
  const doodle = (name, x, y, s = 1, r = j(7)) => {
    const [fill, lines] = DOODLES[name], at = (dx, dy) => `transform="translate(${f1(x + dx)} ${f1(y + dy)}) rotate(${f1(r)}) scale(${s})"`;
    under.push(`<path d="${fill}" fill="${PALE}" ${at(2, 1.6)}/>`); ink.push(`<path d="${lines}" stroke="${INK}" stroke-width="${f1(1.35 / s)}" ${at(0, 0)}/>`);
  };
  // --- pictures from the app's own borders
  const rings = (geo, proj, step) => { // projected outlines, thinned to what a pen would follow
    const all = []; let cur = null;
    d3.geoPath(proj, { moveTo(x, y) { cur = [[x, y]]; all.push(cur); }, lineTo(x, y) { const l = cur.at(-1); if (Math.hypot(x - l[0], y - l[1]) > step) cur.push([x, y]); }, closePath() {}, arc() {}, beginPath() {} })(geo);
    return all.filter((r) => r.length > 3 && Math.abs(d3.polygonArea(r)) > step * 9).map((r) => smooth(r.map(([x, y]) => [x + j(0.35), y + j(0.35)]), true));
  };
  const bigGlobe = (x, y, r) => {
    const proj = d3.geoOrthographic().clipAngle(90).precision(0.5).scale(r).translate([x, y]).rotate([-14, -30, 12]);
    under.push(`<circle cx="${x + 3}" cy="${y + 2.5}" r="${r}" fill="${OCEAN}"/>`);
    const d = rings(land, proj, 2.2).join(''); under.push(`<path d="${d}" fill="${LAND}" transform="translate(1.5 1)"/>`); draw(d, 1.3);
    draw(oval(x, y, 2 * r, 2 * r, 0.12).replace(/^/, ''), 0); // keeps the hand's rhythm the same in every layout
    const ring = []; for (let i = 0; i <= 30; i++) { const a = 0.4 + 6.5 * i / 30; ring.push([x + Math.cos(a) * r + j(0.7), y + Math.sin(a) * r + j(0.7)]); } draw(smooth(ring), 2);
    // its brass half ring, axis and foot
    const arc = []; for (let i = 0; i <= 14; i++) { const a = -1.95 - 3.1 * i / 14; arc.push([x + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10)]); } draw(smooth(arc), 4.5, BRASS);
    const [p, q] = [arc[0], arc.at(-1)]; hand([[p[0], p[1]], [x + (p[0] - x) * 0.9, y + (p[1] - y) * 0.9]], 2); hand([[q[0], q[1]], [x + (q[0] - x) * 0.9, y + (q[1] - y) * 0.9]], 2);
    const b = y + r + 10; hand([[x - 1, b], [x, b + 15]], 3); draw(smooth([[x - r * 0.42, b + 22], [x - r * 0.25, b + 15], [x, b + 13], [x + r * 0.25, b + 15], [x + r * 0.42, b + 22], [x, b + 24]], true), 1.8); paint(smooth([[x - r * 0.42 + 2, b + 24], [x, b + 15], [x + r * 0.42 + 2, b + 24]], true), PALE);
    // "you are looking for this": Germany
    const g = proj([10.5, 51]); draw(oval(g[0], g[1], 18, 18, 0.35, 1), 2.4, BRASS);
    return { foot: b + 24, germany: g };
  };
  /** A stick figure, feet at x, y. arms: two hands as offsets from the shoulders. */
  const person = (x, y, s, arms, legs = [[-9, 0], [9, 0]]) => {
    const hip = [x, y - 27 * s], neck = [x + 1, y - 57 * s];
    draw(oval(x + 2, y - 69 * s, 23 * s, 25 * s, 0.25, 1), 1.9); hand([neck, hip], 1.9, 0.4);
    legs.forEach(([lx, ly]) => hand([hip, [x + lx * s, y + ly * s]], 1.9, 0.4));
    arms.forEach((a) => hand([[x + 1, y - 51 * s], ...a.map(([ax, ay]) => [x + ax * s, y + (ay - 51) * s])], 1.9, 0.4));
  };
  const speech = (x, y, words, tail, s = 14) => { const end = say(x, y, words, { s }); hand([[x + tail[0], end - s * 0.55 + 2], [x + tail[0] * 0.8 + tail[2], end - s * 0.55 + tail[1]]], 1.4, 0.3); };

  // --- the pieces, each in its place
  const words = (x, top, t, o) => say(x, top + o.s * 0.86, t, o) - o.s * 0.86; // t from its top edge; returns the bottom
  const title = ([x, y, w, h]) => {
    const top = y - h / 2;
    const l = x - w / 2; say(l, top + 48, 'HOW OLD IS|MY GLOBE?', { s: 55, a: 'start', lh: 0.94 }); draw(smooth([[l + 2, top + 113], [l + 70, top + 109], [l + 150, top + 114], [l + 248, top + 108]]), 3.5, BRASS);
    say(l + 2, top + 133, 'a flowchart for people with an old globe|and nothing urgent to do', { s: 15.5, c: SOFT, a: 'start', lh: 1.08 });
  };

  // --- the boxes, the cards and the arrows
  {
    /** A box the way a hand draws one: corners a little off and not all as round, sides that bow, and an end that runs past the beginning. Returns [outline, fill]. */
    const frame = (x, y, w, h, r, off) => {
      const X = w / 2, Y = h / 2, c = [[-X, -Y], [X, -Y], [X, Y], [-X, Y]].map(([a, b]) => [x + a + j(off), y + b + j(off)]), R = c.map(() => r * (1 + j(0.3))), p = [];
      for (let i = 0; i < 4; i++) {
        const a = c[i], b = c[(i + 1) % 4], e = c[(i + 2) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = Math.hypot(e[0] - b[0], e[1] - b[1]), v = [(e[0] - b[0]) / m, (e[1] - b[1]) / m];
        const from = Math.min(R[i], l / 2 - 1), to = l - Math.min(R[(i + 1) % 4], l / 2 - 1), bow = j(off * 0.8), wave = j(off * 0.35), n = Math.max(1, Math.round((to - from) / 30));
        for (let k = 0; k <= n; k++) { const t = k / n, d = bow * Math.sin(Math.PI * t) + wave * Math.sin(2 * Math.PI * t); p.push([a[0] + u[0] * (from + (to - from) * t) - u[1] * d, a[1] + u[1] * (from + (to - from) * t) + u[0] * d]); }
        const q = Math.min(R[(i + 1) % 4], l / 2 - 1), o = Math.min(q, m / 2 - 1); for (const t of [0.3, 0.7]) p.push([b[0] - u[0] * q * (1 - t) ** 2 + v[0] * o * t * t, b[1] - u[1] * q * (1 - t) ** 2 + v[1] * o * t * t]);
      }
      const s = Math.floor(rand() * p.length), o = p.map((_, i) => p[(i + s) % p.length]), [a, b] = o, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(9, l * 0.6), m = j(1.5); // it begins anywhere; its last bit lands just beside its first
      return [smooth([...o, [a[0] + j(0.5), a[1] + j(0.5)], [a[0] + (b[0] - a[0]) / l * k - (b[1] - a[1]) / l * m, a[1] + (b[1] - a[1]) / l * k + (b[0] - a[0]) / l * m]]), smooth(p, true)];
    };
    /** An arrow's way as a hand goes it: corners cut wide, straight parts that sag a little. */
    const pen = (p) => {
      const out = [p[0]];
      for (let i = 1; i < p.length - 1; i++) { const [a, b, c] = [p[i - 1], p[i], p[i + 1]], u = Math.hypot(b[0] - a[0], b[1] - a[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), r = 30 + j(6), f = Math.min(r, u * (i === 1 ? 0.85 : 0.5)), g = Math.min(r, v * (i === p.length - 2 ? 0.7 : 0.5)), m = [b[0] + (a[0] - b[0]) * f / u, b[1] + (a[1] - b[1]) * f / u], n = [b[0] + (c[0] - b[0]) * g / v, b[1] + (c[1] - b[1]) * g / v]; for (const t of [0, 0.25, 0.5, 0.75, 1]) out.push([(1 - t) ** 2 * m[0] + 2 * t * (1 - t) * b[0] + t * t * n[0], (1 - t) ** 2 * m[1] + 2 * t * (1 - t) * b[1] + t * t * n[1]]); }
      out.push(p.at(-1));
      const fine = []; out.forEach((a, i) => { fine.push(a); const b = out[i + 1]; if (!b) return; const n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12); for (let k = 1; k < n; k++) fine.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
      const s = [0]; fine.forEach((a, i) => { if (i) s.push(s[i - 1] + Math.hypot(a[0] - fine[i - 1][0], a[1] - fine[i - 1][1])); });
      const l = s.at(-1), bow = Math.min(4.5, l * 0.085) * (rand() < 0.5 ? -1 : 1) * (0.6 + rand() * 0.4), wave = Math.min(1.6, l * 0.012) * (rand() < 0.5 ? -1 : 1);
      return fine.map((a, i) => { const b = fine[Math.min(i + 1, fine.length - 1)], c = fine[Math.max(i - 1, 0)], m = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, t = s[i] / l, d = bow * Math.sin(Math.PI * t) + wave * Math.sin(3 * Math.PI * t); return [a[0] - (b[1] - c[1]) / m * d, a[1] + (b[0] - c[0]) / m * d]; }).filter((m, i, all) => !i || i === all.length - 1 || i % 2 === 0);
    };
    const tip = (p, l, w) => { const [x, y] = p.at(-1), q = p.at(-2), a = Math.atan2(y - q[1], x - q[0]) + j(0.12), t = (da, k) => [x - Math.cos(a + da) * k, y - Math.sin(a + da) * k], [m, n] = [t(0.5 + j(0.1), l + j(1)), t(-0.5 + j(0.1), l + j(1))]; draw(smooth([m, [(m[0] + x) / 2 + j(0.5), (m[1] + y) / 2 + j(0.5)], [x, y]]) + smooth([[x, y], [(n[0] + x) / 2 + j(0.5), (n[1] + y) / 2 + j(0.5)], n]), w); };
    for (const [key, p] of Object.entries(trails)) { const pts = pen(p), w = key.startsWith('start') ? 2.6 : /^g/.test(key) ? 2.1 : 1.7; marks[key] = smooth(pts); draw(marks[key], w); tip(pts, w > 2.5 ? 11 : 8.5, w); }
    for (const [id, b] of Object.entries(blocks())) {
      const { box: [x, y, w, h], tags: T = {}, years: Y = {}, art } = at[id], top = y - h / 2;
      if (b.kind === 'title') { title(at[id].box); continue; }
      if (b.kind === 'doodle') { doodle(b.d, x, y, 0.92); continue; }
      const [line, fill] = frame(x, y, w, h, b.kind === 'card' ? 17 : 15, b.kind === 'card' ? 2.4 : 2);
      paint(`${fill}" transform="translate(3 3)`, PALE);
      fills.push(`<path d="${fill}" fill="#fffdf7"/>`); draw(line, { start: 2.6, card: 2 }[b.kind] ?? 1.8); marks[`${id}.box`] = fill;
      if (b.kind === 'card') { // one of the four Germanys: a picture for an answer
        const proj = d3.geoMercator().center([[14.6, 14.2, 10.6, 10.6][b.g], 51.4]).scale(385).translate([x, y + 2]);
        statesAt(GERMANY[b.g].hl, GERMANY[b.g].y + 0.5).forEach((e, i) => { const d = rings(e, proj, 2.6).join(''); fills.push(`<path d="${d}" fill="${b.g === 2 && i === 1 ? '#cfb67a' : PALE}" transform="translate(2.2 1.8)"/>`); draw(d, 1.6); });
        if (b.g === 2) { say(x - 8, y + 26, 'WEST', { s: 11.5 }); say(x + 15.5, y - 9, 'EAST', { s: 10.5 }); }
        say(x, top + 21, b.t, { s: 15.5 }); say(x, y + h / 2 - 10, b.years, { s: 15.5, c: '#8a6a26' }); continue;
      }
      const up = Object.values(T).some((t) => t[1] < top) ? 3.5 : 0, e = words(x, top + up + (b.kind === 'start' ? 12 : 10), b.t, { s: b.kind === 'start' ? 22 : b.kind === 's' ? BOX.s : BOX.q }); if (b.j) words(x, e, b.j, { s: BOX.j, c: SOFT, lh: 1.02 });
      for (const [k, g] of Object.entries(b.tags)) {
        if (!g.t) continue;
        const [u, v, m, n] = T[k], [, shape] = frame(u, v, m, n, Math.min(10, n / 2), 1.1); tags.push(`<path d="${shape}" fill="${INK}"/>`); marks[`${id}.${k}`] = shape;
        words(u, v - n / 2 + 4.2, g.t, { s: BOX.a, c: '#fffaf0', lh: 1.02 });
        if (g.y) { const [p, q, , z] = Y[k]; words(p, q - z / 2, g.y, { s: BOX.y, c: '#8a6a26' }); spots[`${id}.${k}`] = { x: p, y: q, w: Y[k][2] + 16, t: g.y }; }
      }
      if (b.kind === 'start') { const g = bigGlobe(x, art[1] - 11, 78); person(x - 118, top - 1, 0.95, [[[20, 10], [42, -2]], [[-12, 16], [-8, 30]]]); person(x + 122, top - 1, 0.95, [[[-16, 14], [-6, 2]], [[14, 16], [10, 31]]]); speech(x - 129, g.foot - 148, 'START HERE!', [9, 14, 3], 15); speech(x + 122, g.foot - 158, 'FIND|GERMANY', [0, 14, -2], 15); }
      if (b.kind === 'light') { const c = art[1] + 8; doodle('globe', x, c, 1.5, 0); for (let i = 0; i < 11; i++) { const a = -2.9 + i * 0.52; if (Math.sin(a) < 0.5) hand([[x + Math.cos(a) * 25, c - 4 + Math.sin(a) * 25], [x + Math.cos(a) * 33, c - 4 + Math.sin(a) * 33]], 1.7, 0.2); } }
    }
  }
  const foot = H + 26;
  say(W - 6, foot, 'dateaglobe.app', { s: 14, c: SOFT, a: 'end' });
  say(6, foot, 'with thanks (and apologies) to xkcd 1688', { s: 14, c: SOFT, a: 'start' });

  host.innerHTML = `<svg viewBox="-8 0 ${W + 16} ${H + 34}" role="img" aria-label="Flowchart of this guide: find Germany, answer one question for its period, then up to five more, from the newest change to the oldest, until a few years are left."><g>${under.join('')}</g><g class="fc-mark" fill="none" stroke-linecap="round" stroke-linejoin="round"></g><g>${fills.join('')}</g><g class="fc-mark" fill="none" stroke-linecap="round" stroke-linejoin="round"></g><g fill="none" stroke-linecap="round" stroke-linejoin="round">${ink.join('')}</g><g>${tags.join('')}</g><g>${text.join('')}</g><g class="fc-you"></g></svg>`;
  const [behind, over] = host.querySelectorAll('.fc-mark'), plan = blocks(), // the highlighter: behind the boxes (their edges, the arrows), and over them (the tags)
    you = host.querySelector('.fc-you');
  /** "your globe!" goes under the years or beside them, clear of the blocks and the arrows; left out where it is too full. */
  const label = (p) => {
    const parts = Object.values(at).flatMap((b) => [b.box, b.art, ...Object.values(b.tags ?? {}), ...Object.values(b.years ?? {})].filter(Boolean)), runs = Object.values(trails).flatMap((w) => w.slice(1).map((m, i) => [w[i], m]));
    const free = [[0, 25], [p.w / 2 + 40, 5], [-p.w / 2 - 40, 5], [24, 25], [-24, 25], [p.w / 2 + 32, 18], [-p.w / 2 - 32, 18]].find(([dx, dy]) => {
      const x = p.x + dx, y = p.y + dy - 5; if (x < 38 || x > W - 38 || y > H + 6) return false;
      return parts.every(([u, v, w, h]) => (u === p.x && v === p.y) || Math.abs(u - x) > w / 2 + 38 || Math.abs(v - y) > h / 2 + 8) && runs.every(([m, n]) => Math.max(m[0], n[0]) < x - 40 || Math.min(m[0], n[0]) > x + 40 || Math.max(m[1], n[1]) < y - 9 || Math.min(m[1], n[1]) > y + 9);
    });
    return free ? `<text x="${f1(p.x + free[0])}" y="${f1(p.y + free[1])}" font-size="13.5" fill="${INK}" text-anchor="middle">YOUR GLOBE!</text>` : '';
  };
  // --- the reader's own way through, drawn by a highlighter pen: it runs along the arrows at a hand's pace, the boxes and
  // answers it passes light up, and at the end it strokes the years. Everything is one list of moves [from, to (ms), what]
  const svg = host.querySelector('svg'), pen = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'g')), sparks = svg.insertBefore(document.createElementNS('http://www.w3.org/2000/svg', 'g'), you);
  pen.setAttribute('class', 'fc-pen'); pen.setAttribute('opacity', 0);
  pen.innerHTML = `<g transform="rotate(-52)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"><path d="M0 0 L8-4 L9 4Z" fill="#d6aa46"/><path d="M8-4.5 L15-7.5 L15 7.5 L9 4.5Z" fill="#fffdf7"/><path d="M15-8 Q32-9 49-8 Q52 0 49 8 Q32 7 15 8Z" fill="#e0bd68"/><path d="M42-8 Q44 0 42 8" fill="none"/></g>`;
  let keys = [], last = null, raf = 0;
  const el = (k) => svg.querySelector(`.fc-mark [data-k="${k}"]`), stop = () => { cancelAnimationFrame(raf); raf = 0; pen.setAttribute('opacity', 0); sparks.innerHTML = ''; };
  const WIDTH = 12, isArrow = (k) => k.includes(':');
  const lit = (e, u) => { e.style.opacity = u ? 1 : 0; if (isArrow(e.dataset.k) || e.dataset.k === 'years') e.style.strokeDashoffset = 1 - u; else e.style.strokeWidth = WIDTH * u; };
  const all = (u) => { svg.querySelectorAll('.fc-mark path').forEach((e) => lit(e, u)); you.style.opacity = u; you.style.transform = ''; };
  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2), out = (u) => 1 - (1 - u) ** 3, back = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
  return {
    /** The way to show, not drawn yet (play or finish does that), or null: none. g: the Germany, h: its half, hi: the first change not on the globe yet (5: none), lo: the newest one that is (-1: none) */
    route(r) {
      stop(); keys = []; last = null; behind.innerHTML = over.innerHTML = you.innerHTML = ''; if (!r) return;
      const { g, h, lo, hi } = r;
      // the first question; then every tag the reader chose, the arrow from it and the box it leads to
      const go = (id, k) => { if (plan[id].tags[k].t) keys.push(`${id}.${k}`); const { to } = plan[id].tags[k]; if (to) keys.push(`${id}:${k}`, `${to}.box`); };
      last = lo < 0 ? `q${h}-0.o` : `q${h}-${lo}.n`;
      keys.push('start.box'); go('start', `g${g}`); go(`g${g}`, 'go'); go(`s${g}`, h % 2 ? 'n' : 'o');
      for (let i = 4; i >= Math.max(0, hi); i--) go(`q${h}-${i}`, 'o');
      if (lo >= 0) keys.push(last);
      const lay = (tags) => keys.map((k) => (/\.(?!box)/.test(k) === tags ? `<path d="${marks[k]}" pathLength="1" data-k="${k}"${isArrow(k) ? ' class="run"' : ''}/>` : '')).join('');
      const p = spots[last], x = p.w / 2 - 10;
      behind.innerHTML = lay(false); over.innerHTML = `${lay(true)}<path class="run years" d="M${f1(p.x - x)} ${f1(p.y + 0.6)} L${f1(p.x + x)} ${f1(p.y - 0.6)}" pathLength="1" data-k="years"/>`;
      you.innerHTML = `<text x="${f1(p.x)}" y="${f1(p.y + 5)}" font-size="${BOX.y}" fill="${INK}" stroke="${INK}" stroke-width=".4" text-anchor="middle">${p.t}</text>${label(p)}`;
      you.style.transformOrigin = `${f1(p.x)}px ${f1(p.y)}px`; all(0);
    },
    /** The sheet as a picture file, whatever the animation is doing: with the whole way (on) or none. font: the lettering as a data: address */
    async picture(on, font) {
      const c = svg.cloneNode(true), P = 24, w = W + 16 + 2 * P, h = H + 34 + 2 * P, k = 2;
      c.querySelector('.fc-pen').remove(); c.querySelectorAll('[style]').forEach((e) => e.removeAttribute('style')); if (!on) c.querySelectorAll('.fc-mark, .fc-you').forEach((e) => e.remove());
      c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w * k); c.setAttribute('height', h * k); c.setAttribute('viewBox', `${-8 - P} ${-P} ${w} ${h}`);
      c.insertAdjacentHTML('afterbegin', `<style>@font-face{font-family:'Patrick Hand';src:url(${font}) format('woff2')}text{font-family:'Patrick Hand',cursive}.fc-mark path{stroke:#ecd397;stroke-width:${WIDTH}}.fc-mark .years{stroke:#dfbb6b;stroke-width:21}</style><rect x="${-8 - P}" y="${-P}" width="${w}" height="${h}" fill="#fffaf0"/>`);
      const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`; await img.decode();
      await new Promise((ok) => setTimeout(ok, 120)); // Safari reads the lettering a moment after the picture itself
      const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));
    },
    clear() { stop(); all(0); },
    finish() { stop(); all(1); },
    play(done = () => {}) {
      stop(); all(0); if (!keys.length) return;
      const size = Math.max(1, 1278 / 2 / svg.getBoundingClientRect().width), moves = []; // the pen stays big enough to see on a phone
      let t = 0, at0 = null, tilt = 0; // where the pen is
      const put = (x, y, up = 0) => pen.setAttribute('transform', `translate(${f1(x + up * 7)} ${f1(y - up * 12)}) scale(${f1(size * 10) / 10}) rotate(${f1(tilt)})`);
      const add = (d, f, wait = d) => { moves.push([t, t + d, f]); t += wait; };
      const hop = (to) => { const from = at0; at0 = to; if (!from) { add(260, (u) => { pen.setAttribute('opacity', u); put(to[0], to[1], 3 * (1 - out(u))); }); return; } const far = Math.hypot(to[0] - from[0], to[1] - from[1]); if (far > 3) add(Math.min(300, 130 + far * 0.8), (u) => { const v = ease(u); put(from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v, Math.sin(Math.PI * u)); }); };
      const bloom = (e, wait) => add(340, (u) => lit(e, back(u)), wait);
      add(200, () => {});
      for (const k of keys) {
        const e = el(k);
        if (isArrow(k)) {
          const l = e.getTotalLength(), a = e.getPointAtLength(0), z = e.getPointAtLength(l); hop([a.x, a.y]);
          add(Math.max(260, Math.min(680, 170 + l * 2.4)), (u) => { const v = ease(u), q = e.getPointAtLength(l * v); lit(e, v); tilt = Math.sin(v * l / 14) * 4; put(q.x, q.y); }); at0 = [z.x, z.y];
        } else if (k.endsWith('.box')) bloom(e, k === 'start.box' ? 260 : 150);
        else { const b = e.getBBox(); hop([b.x + b.width / 2, b.y + b.height / 2]); bloom(e, 130); }
      }
      const y = el('years'), p = spots[last], x = p.w / 2 - 10; hop([p.x - x, p.y]); at0 = [p.x + x, p.y];
      add(420, (u) => { const v = ease(u); lit(y, v); put(p.x - x + 2 * x * v, p.y); }, 340);
      // it's found: the years jump up, a few strokes fly off, and the pen leaves
      add(460, (u) => { you.style.opacity = Math.min(1, u * 3); you.style.transform = `scale(${0.7 + 0.3 * back(u)})`; }, 0);
      const rays = Array.from({ length: 12 }, (_, i) => { const a = 2 * Math.PI * (i + 0.5) / 12; return [Math.cos(a), Math.sin(a), i % 2 ? 1 : 0.7]; });
      add(700, (u) => { const v = out(u); sparks.innerHTML = u === 1 ? '' : rays.map(([a, b, k]) => { const m = (d) => `${f1(p.x + a * (p.w / 2 + d))} ${f1(p.y + b * (12 + d))}`; return `<path d="M${m(6 + 20 * v * k)} L${m(6 + 20 * v * k + 12 * (1 - v) + 1)}" stroke="${BRASS}" stroke-width="2.6" stroke-linecap="round" opacity="${f1((1 - u) * 10) / 10}"/>`; }).join(''); }, 0);
      add(480, (u) => { put(at0[0] + 26 * out(u), at0[1] - 26 * out(u)); pen.setAttribute('opacity', 1 - u); });
      const t0 = performance.now(), todo = new Set(moves);
      const frame = (now) => { for (const m of todo) { const u = (now - t0 - m[0]) / Math.max(1, m[1] - m[0]); if (u < 0) continue; m[2](Math.min(1, u)); if (u >= 1) todo.delete(m); } if (todo.size) raf = requestAnimationFrame(frame); else { raf = 0; done(); } };
      raf = requestAnimationFrame(frame);
    },
  };
}

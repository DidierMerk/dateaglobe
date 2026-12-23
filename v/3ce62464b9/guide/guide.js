// The guide's figures (guide/index.html): the opening screen (a copy of the app's landing), the timelines (drawn like the app's
// result rows), the six-question quick test, the clue globes (help's brass-ringed globe with the quiz's labels) and the
// cheat sheet's bars and search. A page of its own: nothing here is shared with the app's code; only the data files are
// the app's. d3 and topojson come from the page's script tags (window), as in the app.
import { FIRST, LAST, GERMANY, GERMANY_CAM, ERAS, FIVES, SAYS, TWOS, GERMANYS } from './guide-data.js';
import { drawChart } from './flowchart.js';
import { WIDE } from './flowchart-layout.js';
import { finds, norm, otherNames } from './clue-search.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = getComputedStyle(document.documentElement), tok = (n) => css.getPropertyValue(n).trim();
const C = { ocean: tok('--ocean'), ocean2: tok('--ocean-2'), land: tok('--land'), border: tok('--border'), brass: tok('--brass'), ink: tok('--ink'), serif: tok('--serif') };
const DPR = () => Math.min(2.5, window.devicePixelRatio || 1);
// a new picture fades in on top of the old one, which stays solid underneath until it is covered
function swapIn(cvs, st, fade, draw, ms) {
  if (!fade || RM) { draw(cvs[st.front]); return; }
  const nb = 1 - st.front, old = cvs[st.front], nw = cvs[nb];
  draw(nw);
  nw.style.transition = 'none'; nw.style.opacity = 0; nw.classList.add('top'); old.classList.remove('top');
  void nw.offsetWidth; nw.style.transition = ''; nw.style.opacity = 1;
  clearTimeout(st.t); st.t = setTimeout(() => { old.style.transition = 'none'; old.style.opacity = 0; void old.offsetWidth; old.style.transition = ''; }, ms + 60);
  st.front = nb;
}

// ------------------------------------------------------------------ the data: CShapes borders by date, Natural Earth land
let topo = null, G = [], land50 = null, land110 = null;
const alive = (g, y) => g.properties.a <= y && y < g.properties.b;
const meshes = new Map(), feats = new Map();
function meshAt(y) {
  if (!meshes.has(y)) meshes.set(y, topojson.mesh(topo, { type: 'GeometryCollection', geometries: G.filter((g) => alive(g, y)) }, (a, b) => a !== b));
  return meshes.get(y);
}
// the same borders as CShapes arc numbers, for the opening globe (its points are turned once: sphereSet)
const arcSets = new Map();
function arcsAt(y) {
  if (!arcSets.has(y)) arcSets.set(y, Int32Array.from(topojson.meshArcs(topo, { type: 'GeometryCollection', geometries: G.filter((g) => alive(g, y)) }, (a, b) => a !== b).arcs.flat(), (i) => (i < 0 ? ~i : i)));
  return arcSets.get(y);
}
// states drawn as one shape (the app's "merge": Germany with Austria in the war, the post-war zones), and the borders
// without the lines inside that shape
const merged = new Map();
function mergedAt(codes, y) {
  const k = `${codes} ${y}`;
  if (!merged.has(k)) {
    const geoms = G.filter((g) => alive(g, y)), inM = (g) => codes.includes(g.properties.g);
    merged.set(k, { shape: topojson.merge(topo, geoms.filter(inM)), mesh: topojson.mesh(topo, { type: 'GeometryCollection', geometries: geoms }, (a, b) => a !== b && !(inM(a) && inM(b))) });
  }
  return merged.get(k);
}
function statesAt(codes, y) {
  return G.filter((g) => codes.includes(g.properties.g) && alive(g, y)).map((g) => { if (!feats.has(g)) feats.set(g, topojson.feature(topo, g)); return feats.get(g); });
}

// ------------------------------------------------------------------ a globe in its brass ring (help.js smallGlobe + the quiz's labels)
function drawGlobe(canvas, d, { rot, zoom = 1, year, hl = [], merge = null, ghost = null, labels = [], fine = true }) {
  const px = DPR();
  const n = Math.round(d * px); // both sides: a blank canvas is 300 × 150, so a 300 px globe at 1× would keep its height
  if (canvas.width !== n || canvas.height !== n) { canvas.width = canvas.height = n; }
  canvas.style.width = canvas.style.height = d + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(px, 0, 0, px, 0, 0); ctx.clearRect(0, 0, d, d);
  const r = d / 2 - 1.5, c = d / 2;
  const proj = d3.geoOrthographic().clipAngle(90).precision(0.3).scale(r * zoom).translate([c, c]).rotate([-rot[0], -rot[1], 0]);
  const path = d3.geoPath(proj, ctx);
  ctx.save(); ctx.beginPath(); ctx.arc(c, c, r, 0, 2 * Math.PI); ctx.clip();
  const g = ctx.createRadialGradient(c - r * 0.35, c - r * 0.4, r * 0.1, c, c, r * zoom);
  g.addColorStop(0, C.ocean2); g.addColorStop(1, C.ocean);
  ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); path(d3.geoGraticule10()); ctx.strokeStyle = 'rgba(244,236,220,0.10)'; ctx.lineWidth = 0.5; ctx.stroke();
  ctx.beginPath(); path(fine && land50 ? land50 : land110); ctx.fillStyle = C.land; ctx.fill();
  const mg = merge && topo ? mergedAt(merge, year + 0.5) : null;
  const shapes = mg ? [mg.shape] : hl.length ? statesAt(hl, year + 0.5) : [];
  if (shapes.length) { ctx.beginPath(); shapes.forEach((f) => path(f)); ctx.fillStyle = 'rgba(176,138,62,.55)'; ctx.fill(); }
  if (topo) { ctx.beginPath(); path(mg ? mg.mesh : meshAt(year + 0.5)); ctx.strokeStyle = C.border; ctx.lineWidth = 0.6; ctx.stroke(); }
  if (shapes.length) { ctx.beginPath(); shapes.forEach((f) => path(f)); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.stroke(); }
  if (ghost && topo) { ctx.beginPath(); path(mergedAt(ghost[0], ghost[1] + 0.5).shape); ctx.strokeStyle = C.ink; ctx.globalAlpha = 0.6; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
  // names, as the quiz prints them: serif capitals, spaced, on a paper halo
  for (const l of labels) {
    if (d3.geoDistance(l.at, rot) > 1.35) continue;
    const p = proj(l.at); if (!p) continue;
    const s = l.s ?? Math.max(9, d / 24);
    if (l.dot) { // a city: its dot, the name above it
      ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(2.4, d / 70), 0, 2 * Math.PI); ctx.fillStyle = C.ink; ctx.fill(); ctx.strokeStyle = C.land; ctx.lineWidth = 1.2; ctx.stroke();
      if (!l.t) continue; p[1] -= s * 1.25;
    }
    ctx.font = `600 ${s}px ${C.serif}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${(s * (l.ls ?? 0.12)).toFixed(1)}px`;
    const lines = l.t.split('\n');
    lines.forEach((t, i) => {
      const y = p[1] + (i - (lines.length - 1) / 2) * s * 1.15;
      ctx.lineWidth = l.h ?? 3.5; ctx.strokeStyle = 'rgba(233,220,192,.92)'; ctx.lineJoin = 'round'; ctx.strokeText(t, p[0], y);
      ctx.fillStyle = C.ink; ctx.fillText(t, p[0], y);
    });
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(c, c, r, 0, 2 * Math.PI); ctx.strokeStyle = C.brass; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.8; ctx.stroke(); ctx.globalAlpha = 1;
}

const redraws = [];
// the figures depend on the width only: a height-only resize (a phone's toolbar sliding away as the page scrolls) redraws nothing
let rt = 0, redrawW = innerWidth;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth === redrawW) return; redrawW = innerWidth; redraws.forEach((f) => f()); }, 120); });

const lensSize = (el) => el.getBoundingClientRect().width || 264;
const jobs = []; // what is drawn once it first comes near

// ------------------------------------------------------------------ the period cards: the method's steps 1 and 2
// Two rows of four cards that scroll sideways (the browser's own swipe and snap; the arrows, dots and ← → keys move by
// one card). Step 1: Germany's four periods, "This is my globe" keeps one; step 2 then slides to that period's question,
// answered by tapping one of two small globes.
{
  const yrs = ([a, b]) => (b >= LAST - 0.5 ? `${Math.floor(a)} – today` : `${Math.floor(a)} – ${Math.floor(b)}`);
  const cut = (x, y) => [Math.max(x[0], y[0]), Math.min(x[1], y[1])];
  const sized = (labels, d, k = 1) => labels.map((l) => ({ ...l, s: (l.s ? l.s * d / 264 : Math.max(9.5, d / 22)) * k }));
  const glide = RM ? 'auto' : 'smooth';
  // names on a small globe (step 2's two worlds side by side, about 100–220 px): they shrink with the globe, with a thinner
  // halo and tighter spacing, so they label the land without covering it
  const small = (labels, d) => labels.map((l) => { const s = Math.max(6.5, Math.min(10, d / 18)); return { ...l, at: l.sat ?? l.at, s, h: s * 0.34, ls: 0.08 }; });

  // one row: where it rests, and the arrows and dots that move it. A row's stops are the places it can rest: a card's
  // start, or the row's end where the last cards share the view (so a row showing two and a half cards has three dots,
  // a row showing one card has four, and a row that shows them all has none: it does not scroll, .still)
  // perCard (the ?v=2 test): a dot for each card and ONE lit dot: with onPick, the chosen card (the arrows and dots choose,
  // like radio buttons); without, the card you are at (the arrows and dots step a card). Else a dot for each resting place
  function row(root, perCard = false, onPick = null) {
    const track = root.querySelector('.pc-track'), cards = [...track.children], dots = root.querySelector('.pc-dots');
    const [prev, next] = root.querySelectorAll('.pc-arrow');
    let stops = [], dotEls = [], at = -1, mine = null;
    const max = () => track.scrollWidth - track.clientWidth;
    const left = (i) => { // where card i rests: its own snap (guide.css: phones centre the cards between others)
      const c = cards[i], x = c.offsetLeft - cards[0].offsetLeft, al = getComputedStyle(c).scrollSnapAlign;
      const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      const at = al.includes('center') ? x + pad + c.offsetWidth / 2 - track.clientWidth / 2 : al.includes('end') ? max() : x;
      return Math.max(0, Math.min(max(), Math.round(at)));
    };
    const near = (x) => stops.reduce((b, s, k) => (Math.abs(s - x) < Math.abs(stops[b] - x) ? k : b), 0);
    const mark = () => {
      const x = track.scrollLeft, m = max();
      root.classList.toggle('at-start', x <= 4); root.classList.toggle('at-end', x >= m - 4);
      const i = x >= m - 4 ? stops.length - 1 : near(x);
      if (perCard) { at = i; lit(); return; }
      if (i === at) return; at = i;
      if (!perCard) dotEls.forEach((d, k) => d.classList.toggle('now', k === i));
      prev.disabled = i <= 0; next.disabled = i >= stops.length - 1;
    };
    // perCard: the first card wholly in view (the last once the row is at its end), and the one lit dot
    const first = () => {
      if (track.scrollLeft >= max() - 4) return cards.length - 1;
      const r = track.getBoundingClientRect(), pad = parseFloat(getComputedStyle(track).paddingLeft) || 0, a = r.left + pad - 2;
      const k = cards.findIndex((c) => c.getBoundingClientRect().left >= a); return k < 0 ? 0 : k;
    };
    const cur = () => (onPick ? mine : first());
    const lit = () => {
      const c = cur(), last = cards.length - 1;
      dotEls.forEach((d, k) => { d.classList.toggle('now', k === c); d.setAttribute('aria-current', k === c ? 'true' : 'false'); });
      prev.disabled = c != null && c <= 0; next.disabled = c != null && c >= last;
    };
    const step = (d) => { // perCard arrows and keys: the next card (chosen, with onPick)
      const c = cur(), k = Math.max(0, Math.min(cards.length - 1, c == null ? first() : c + d));
      if (onPick) onPick(k); else go(k);
    };
    const showMine = () => (perCard ? lit() : dotEls.forEach((d, k) => d.classList.toggle('mine', mine != null && k === near(left(mine)))));
    const edge = () => root.style.setProperty('--fw', `${Math.max(0, Math.min(64, Math.round(root.getBoundingClientRect().left)))}px`); // room for the fades (guide.css)
    const build = () => { // the stops for this width, and a dot for each
      edge();
      const m = max(); stops = m > 4 ? [...new Set(cards.map((c, i) => Math.round(left(i))))] : [0];
      root.classList.toggle('still', stops.length < 2);
      const n = stops.length < 2 ? 0 : perCard ? cards.length : stops.length;
      dots.innerHTML = Array.from({ length: n }, (_, k) => `<button type="button" aria-label="${perCard ? cards[k].querySelector('.pc-name').textContent : `${k + 1} of ${n}`}"></button>`).join('');
      dotEls = [...dots.children]; dotEls.forEach((d, k) => (d.onclick = () => (!perCard ? to(k) : onPick ? onPick(k) : go(k))));
      at = -1; mark(); showMine();
    };
    const to = (k, how) => { k = Math.max(0, Math.min(stops.length - 1, k)); how ??= Math.abs(k - at) > 1 ? 'auto' : glide; track.scrollTo({ left: stops[k], behavior: how }); };
    const go = (i, how = glide) => { i = Math.max(0, Math.min(cards.length - 1, i)); track.scrollTo({ left: left(i), behavior: how }); }; // card i into view
    let raf = 0;
    track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; mark(); }); }, { passive: true });
    const move = (d) => (perCard ? step(d) : to(at + d));
    prev.onclick = () => move(-1); next.onclick = () => move(1);
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { move(-1); e.preventDefault(); } else if (e.key === 'ArrowRight') { move(1); e.preventDefault(); }
    });
    // a mouse pulls the row as a finger does (fingers and trackpads scroll it natively). Snapping is off while it pulls;
    // on letting go the row glides to the place it was heading for (a flick one further), then snapping is back
    let drag = null, dragged = false, snapBack = 0;
    const snapOn = () => { clearTimeout(snapBack); track.classList.remove('is-dragging'); };
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || root.classList.contains('still') || e.target.closest('button, a')) return;
      e.preventDefault(); // no text selection while pulling
      drag = { id: e.pointerId, x0: e.clientX, left: track.scrollLeft, moved: false, lx: e.clientX, t: performance.now(), v: 0 };
    });
    track.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.moved) { if (Math.abs(dx) < 5) return; drag.moved = true; snapOn(); track.classList.add("is-dragging"); try { track.setPointerCapture(e.pointerId); } catch {} }
      const now = performance.now(); drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.t); drag.lx = e.clientX; drag.t = now;
      track.scrollLeft = drag.left - dx;
    });
    const drop = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null; if (!d.moved) return;
      dragged = true; setTimeout(() => { dragged = false; }, 0);
      const k = near(Math.max(0, Math.min(max(), track.scrollLeft - d.v * 220)));
      track.scrollTo({ left: stops[k], behavior: glide });
      snapBack = setTimeout(snapOn, RM ? 0 : 520);
    };
    track.addEventListener('pointerup', drop); track.addEventListener('pointercancel', drop);
    track.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true); // a pull is not a tap
    build(); redraws.push(() => { const x = stops[at] ?? 0, k = cards.findIndex((c, i) => left(i) >= x - 4); build(); go(Math.max(0, k), 'auto'); });
    return { cards, go, mine: (i) => { mine = i; showMine(); } };
  }

  // step 1 -------------------------------------------------------------------------------------------
  // Germany's four cards: a tap (or Enter) on a card chooses it, a brass edge and a "Your globe" tag; there is always one
  // chosen, the first to begin with. The arrows and dots choose too, like radio buttons; a swipe only browses
  const r1 = row(document.getElementById('pc1'), true, (k) => { choose(k); r1.go(k); }), picked = document.getElementById('pc1-picked');
  let mine = null;
  let touched = false; // the first card starts chosen, but that is not the reader's answer: step 2's words wait for a real one
  const choose = (i, hand = true) => {
    if (hand && !touched) { touched = true; if (i === mine) intro2(); }
    if (i === mine) return;
    mine = i;
    r1.cards.forEach((c, k) => { c.classList.toggle('is-mine', k === mine); c.setAttribute('aria-pressed', k === mine); });
    r1.mine(mine);
    picked.innerHTML = `Your globe: <b>${yrs(GERMANY[mine].segs[0])}</b>`;
    q2(mine); // step 2 asks this period's question
  };
  r1.cards.forEach((card, i) => {
    card.insertAdjacentHTML('afterbegin', '<span class="pc-tag" aria-hidden="true"><svg viewBox="-6 -6 12 12"><path d="M-4 0.3 L-1.3 3 L4 -3.2"/></svg>Your globe</span>');
    card.tabIndex = 0; card.setAttribute('role', 'button'); card.setAttribute('aria-pressed', 'false');
    card.setAttribute('aria-label', `${card.querySelector('.pc-name').textContent}, ${card.querySelector('.pc-yrs').textContent}`);
    card.addEventListener('click', () => { choose(i); r1.go(i); }); // a card half in view slides in
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i); } });
  });
  const paint1 = () => r1.cards.forEach((card, i) => {
    const g = GERMANY[i], el = card.querySelector('.pc-globe'), d = el.getBoundingClientRect().width;
    if (g.film && !RM) { film.paint(false); return; }
    if (d) drawGlobe(el.querySelector('canvas'), d, { ...GERMANY_CAM, year: g.y, hl: g.hl, labels: sized(g.labels, d, 1.2) });
  });
  // the war era's film: the card's three pictures fade into each other, the sentence that tells of each inked in step and
  // its first year on a tag at the globe's foot. It plays only while the card is in view, and holds while a mouse rests
  // on the card. With reduced motion (or without a script) the card is still: the first picture and the whole text
  const film = (() => {
    const i = GERMANY.findIndex((g) => g.film), scenes = GERMANY[i].film, card = r1.cards[i], host = card.querySelector('.pc-globe'), lines = card.querySelectorAll('.pc-s');
    if (RM) return null;
    host.append(document.createElement('canvas'));
    host.insertAdjacentHTML('beforeend', `<span class="pc-when" aria-hidden="true">${scenes.map((s) => `<b>${s.when}</b>`).join('')}</span>`);
    const cvs = host.querySelectorAll('canvas'), whens = host.querySelectorAll('.pc-when b'), st = { front: 0 };
    cvs[1].style.opacity = 0; card.classList.add('has-film');
    let at = 0, timer = 0, seen = false, held = false;
    const paint = (fade = true) => {
      const s = scenes[at], d = host.getBoundingClientRect().width; if (!d) return;
      swapIn(cvs, st, fade, (cv) => drawGlobe(cv, d, { ...GERMANY_CAM, year: s.y, hl: s.hl, merge: s.merge, ghost: s.ghost, labels: sized(s.labels, d, 1.2) }), 900);
      [lines, whens].forEach((l) => l.forEach((e, k) => e.classList.toggle('on', k === at)));
    };
    const next = () => { clearTimeout(timer); if (!seen) return; timer = setTimeout(() => { if (!held && !document.hidden) { at = (at + 1) % scenes.length; paint(); } next(); }, at === scenes.length - 1 ? 4600 : 3400); };
    card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') held = true; }); card.addEventListener('pointerleave', () => { held = false; });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) next(); else clearTimeout(timer); }, { threshold: 0.6 }).observe(host);
    return { paint };
  })();

  // step 2 -------------------------------------------------------------------------------------------
  // One question card, the quick test's plate: your period's question, where to look, and two answers named for what the
  // globe shows; the globe shows what an answer looks like (the first to begin with, the other on hover or focus, then
  // yours) with its "Before / After" line. Your window shows under the card
  const $ = (id) => document.getElementById(id);
  const card2 = $('q2'), look2 = $('q2-look'), lens2 = $('q2-lens'), cvs2 = lens2.querySelectorAll('canvas'), st2 = { front: 0 }, out2 = $('q2-picked');
  const btns = [$('q2-yes'), $('q2-no')]; // the two answers, in each period's own order (ERAS[].opts)
  const worlds = [...card2.querySelectorAll('.q2-world')]; // phones and upright iPads: both worlds side by side, above their answers
  const paintDuo = () => { // (only where they show: a hidden figure measures 0)
    if (!ready) return;
    const e = ERAS[era];
    worlds.forEach((w, j) => { const a = e.a[e.opts[j].a], el = w.querySelector('.q2-mini'), d = el.getBoundingClientRect().width; if (d) drawGlobe(w.querySelector('canvas'), d, { ...e.cam, year: a.y, hl: a.hl, labels: small(a.labels, d) }); });
  };
  worlds.forEach((w, j) => w.addEventListener('click', () => answer(j))); // a tap on a world answers
  // phones (guide.css, same query): the worlds are the answers, so they are the buttons keys and readers reach; elsewhere
  // (upright iPads) the answer buttons under them are, and a world is only a picture you can tap
  const phone2 = matchMedia('(max-width: 699px), (orientation: landscape) and (max-height: 500px) and (max-width: 960px)');
  const roles2 = () => worlds.forEach((w) => { w.tabIndex = phone2.matches ? 0 : -1; w.toggleAttribute('aria-hidden', !phone2.matches); });
  roles2(); phone2.addEventListener('change', roles2);
  let era = 0, ans = null, shown = -1, ready = false; // ans: the button chosen (0 | 1)
  const pick = () => (ans == null ? null : ERAS[era].opts[ans].a); // the answer (a) chosen
  function picture(k, fade = true) { // the globe for answer k, and its line ("Before 1905")
    const e = ERAS[era], a = e.a[k];
    $('q2-cap').textContent = a.when;
    if (!ready || (k === shown && fade)) return; shown = k;
    const d = lensSize(lens2);
    swapIn(cvs2, st2, fade, (cv) => drawGlobe(cv, d, { ...e.cam, year: a.y, hl: a.hl, labels: sized(a.labels, d, 1.1) }), 450);
  }
  const rest = () => picture(pick() ?? ERAS[era].opts[0].a); // what the globe shows when no button is pointed at
  function words2() {
    const e = ERAS[era], k = pick();
    fitKick();
    $('q2-title').textContent = e.ask;
    look2.querySelector('.q2-where').textContent = e.where; look2.querySelector('.q2-why').textContent = e.why;
    btns.forEach((b, j) => {
      const o = e.opts[j];
      b.innerHTML = `<span class="q2-lab">${o.label}</span>${o.sub ? `<span class="q2-sub">${o.sub}</span>` : ''}`;
      b.classList.toggle('is-on', ans === j); b.classList.toggle('is-off', ans != null && ans !== j); b.setAttribute('aria-pressed', ans === j);
      const w = worlds[j]; w.querySelector('.q2-wl').textContent = o.label; w.querySelector('.q2-when').textContent = e.a[o.a].when; w.classList.toggle('is-on', ans === j); w.classList.toggle('is-off', ans != null && ans !== j); w.setAttribute('aria-pressed', ans === j); w.setAttribute('aria-label', `${o.label}, ${e.a[o.a].when.toLowerCase()}`);
    });
    step3(); end2(k); out2.innerHTML = k == null ? '' : `Your globe: <b>${yrs(cut(e.segs[0], e.a[k].segs[0]))}</b>`;
  }
  // the kicker on one line: "Step 2 · German Empire (1886 – 1920)" where it fits, else without "Step 2" (the section's
  // heading just above says it), else the name alone
  const kick2 = $('q2-k');
  function fitKick() {
    const e = ERAS[era];
    kick2.textContent = 'X'; const one = kick2.offsetHeight + 2;
    for (const t of [`Step 2 · ${e.kick}`, e.kick, e.name]) { kick2.textContent = t; if (kick2.offsetHeight <= one) break; }
  }
  // the text round the card follows the answers: the intro names the reader's Germany and its years, the closing lines the
  // years left after this question
  const span2 = ([a, b]) => (b >= LAST - 0.5 ? `in ${Math.floor(a)} or later` : `between ${Math.floor(a)} and ${Math.floor(b)}`);
  function intro2() {
    const e = ERAS[era], w = span2(e.segs[0]);
    $('q2-you').textContent = touched ? `On your globe, Germany ${e.you}, which means it was made ${w}.` : `If your globe ${e.if}, for example, it was made ${w}.`;
  }
  const end0 = $('q2-end').textContent;
  const cool2 = end0.slice(end0.indexOf('I think')); // the paragraph's last sentence, the same with and without an answer
  function end2(k) {
    const e = ERAS[era]; if (k == null) { $('q2-end').textContent = end0; return; }
    const now = new Date().getFullYear(), [a, b] = cut(e.segs[0], e.a[k].segs[0]).map((y) => Math.min(Math.floor(y), now));
    $('q2-end').textContent = `After answering only two questions, we have already managed to reduce the possible time period to just ${b - a} years! ${cool2}`;
  }

  function q2(i) { // a new period: its question, from the start
    const go = () => { era = i; intro2(); ans = null; shown = -1; words2(); rest(); paintDuo(); card2.classList.remove('out'); };
    if (RM || !ready) go(); else { card2.classList.add('out'); setTimeout(go, 200); }
  }
  function answer(j) { ans = ans === j ? null : j; words2(); rest(); }
  btns.forEach((b, j) => {
    b.onclick = () => answer(j);
    // pointing at an answer shows its picture; leaving shows yours (or the first)
    const k = () => ERAS[era].opts[j].a;
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') picture(k()); });
    b.addEventListener('focus', () => picture(k()));
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') rest(); });
    b.addEventListener('blur', rest);
  });

  // step 3 -------------------------------------------------------------------------------------------
  // Your period's five changes on a line, by name and year, and one question at a time under it: the world before and the
  // world after, and you tap the one that looks like your globe. The newest comes first: "before" takes you one change
  // back and the brass stretch of the line, the years still possible, closes behind you; the first "after" is the newest
  // change your globe knows, and that dates it
  const card3 = $('q3'), body3 = card3.querySelector('.q3-body'), line3 = $('q3-line'), look3 = $('q3-look'), out3 = $('q3-picked'), skip3 = $('q3-skip'), again3 = $('q3-again');
  const worlds3 = [...card3.querySelectorAll('.q3-world')];
  let half = -1, sure = null, five = FIVES[0], ans3 = [], passed = new Set(), cur = 4, done3 = false, ready3 = false, next3 = 0;
  const span3 = () => cut(ERAS[half >> 1].segs[0], ERAS[half >> 1].a[half % 2].segs[0]); // the years steps 1 and 2 leave
  const edges = () => { const lo = ans3.lastIndexOf(1), hi = ans3.indexOf(0); return [lo, hi < 0 ? five.length : hi]; }; // the changes either side of the globe
  const left3 = () => { const [lo, hi] = edges(), [a, b] = span3(); return [lo < 0 ? a : five[lo].at, hi === five.length ? b : five[hi].at]; };
  const back = () => { const [lo, hi] = edges(); for (let i = hi - 1; i > lo; i--) if (!passed.has(i)) return i; return -1; }; // the newest question still open
  function build3() { // the line: a year at each end, the five between them
    const [a, b] = span3(), end = (y) => `<span class="q3-end">${y}</span>`;
    line3.innerHTML = `<span class="q3-rail" aria-hidden="true"><i></i></span>${end(Math.floor(a))}${five.map((f) => `<button class="q3-stop" type="button"><span class="q3-yr">${Math.floor(f.at)}</span><i class="q3-dot"><svg viewBox="-6 -6 12 12"><path d="M-3.4 0.3 L-1.1 2.6 L3.4 -2.7"/></svg></i><b>${NAMES3[f.s] ?? f.s}</b></button>`).join('')}${end(b >= LAST - 0.5 ? 'Today' : Math.floor(b))}`;
    line3.querySelectorAll('.q3-stop').forEach((s, i) => s.addEventListener('click', () => { if (done3 || i !== cur) open3(i); }));
  }
  const NAMES3 = { 'The Gulf': 'Gulf of Mexico' }; // on the line there is no picture to say which gulf
  function line3on() { // what the answers settled: the stretch left, the newest change known, the ones not on the globe yet
    const [lo, hi] = edges();
    const bar = line3.querySelector('.q3-rail i'), at = (i) => (i < 0 ? 'var(--x0)' : i >= five.length ? 'calc(100% - var(--x0))' : `calc(var(--end) + (100% - 2 * var(--end)) * ${(i + 0.5) / 5})`);
    bar.style.left = at(lo); bar.style.right = `calc(100% - ${at(hi)})`;
    line3.querySelectorAll('.q3-stop').forEach((s, i) => {
      const on = !done3 && i === cur;
      s.classList.toggle('is-now', on); s.classList.toggle('is-known', i === lo); s.classList.toggle('is-past', i < lo); s.classList.toggle('is-off', i >= hi); s.classList.toggle('is-edge', done3 && i === hi);
      if (on) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
      s.setAttribute('aria-label', `${s.querySelector('b').textContent}, ${Math.floor(five[i].at)}${i <= lo ? ', already on your globe' : i >= hi ? ', not on your globe yet' : ''}`);
    });
    line3.classList.toggle('is-found', done3);
    const e = line3.querySelectorAll('.q3-end'); e[0].classList.toggle('is-off', lo >= 0); e[1].classList.toggle('is-off', hi < five.length);
    out3.innerHTML = done3 || !ans3.some((v) => v != null) ? '' : `Your globe: <b>${yrs(left3())}</b>`;
  }
  // the scene's two worlds, as [label, line under it, picture]: while asking, before and after; at the end the last change
  // the globe knows and the first it doesn't, which may be step 1's Germany or step 2's question
  function scene3() {
    if (!done3) return five[cur].a.map((a) => ({ label: a.label, cam: five[cur].cam, ...a }));
    const [lo, hi] = edges(), e = ERAS[half >> 1], g = GERMANY[half >> 1], second = half % 2, [a, b] = span3();
    // a caption that stands without its question: "Panama", not "Its own country"
    const step2 = (k) => { const o = e.opts.find((x) => x.a === k); return { ...e.a[k], cam: e.cam, label: { 'One country': e.cam === ERAS[0].cam ? 'Sweden and Norway' : 'One Sudan', 'Separate countries': e.cam === ERAS[0].cam ? 'Norway on its own' : 'Two Sudans' }[o.label] ?? o.label }; };
    const proof = (f, k) => { const l = f.a[k].label; return { ...f.a[k], cam: f.cam, y0: f.at, label: { 'Its own country': f.s, 'On its own': f.s, 'Not yet': `No ${f.s}`, 'One country': `One ${f.s}`, Empire: 'Empire of Brazil', Republic: 'Republic of Brazil', China: 'Chinese Taiwan', Japan: 'Japanese Taiwan', Spanish: 'Spanish Cuba', 'No longer Spanish': 'Cuba after Spain', 'Three countries': 'Baltic countries', Soviet: 'Soviet Baltics', 'Further east': 'Poland, further east', 'Further west': 'Poland, further west', 'Part of Colombia': 'Panama in Colombia', 'Part of India': 'Burma in India', 'Part of Indonesia': 'Timor in Indonesia', 'Joined with Serbia': 'Serbia-Montenegro', 'Two countries': 'Czechs and Slovaks', 'One French block': 'French West Africa', 'Separate countries': 'New West Africa' }[l] ?? l }; };
    const start = g.film ? { ...g.film[0], name: g.name } : g;
    const old = lo >= 0 ? proof(five[lo], 1) : second ? { ...step2(1), y0: a } : half ? { ...start, cam: GERMANY_CAM, label: g.name, y0: a } : null;
    const until = g.film ? { ...g.film.at(-1), name: 'One Germany' } : g;
    const nw = hi < 5 ? proof(five[hi], 0) : !second ? { ...step2(0), y0: b } : half < 7 ? { ...until, cam: GERMANY_CAM, label: until.name, y0: b } : null;
    // nothing before the guide's first year, or after today: an empty ring keeps the place
    return [old ? { ...old, when: `Since ${Math.floor(old.y0)}` } : { ring: FIRST, label: 'The start', when: 'Of this guide' }, nw ? { ...nw, when: `Until ${Math.floor(nw.y0)}` } : { ring: 'Today', label: 'Nothing newer', when: 'For now' }];
  }
  const big3 = (labels, d) => labels.map((l) => { const s = Math.max(6.5, Math.min(13, d / 20)); return { ...l, at: (d < 200 && l.sat) || l.at, s, h: s * 0.32, ls: 0.09 }; });
  const paint3 = () => { if (ready3) scene3().forEach((w, j) => { const el = worlds3[j].querySelector('.q3-mini'), d = el.offsetWidth; if (!w.ring && d) drawGlobe(el.querySelector('canvas'), d, { ...w.cam, year: w.y, hl: w.hl, merge: w.merge, labels: big3(w.labels, d) }); }); };
  const COUNT = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  function end3(lo, hi) { // the result in words, in the order it was found: what your globe still shows, what it already does, and the years that leaves
    const g = half >> 1, second = half % 2, [a, b] = span3(), y0 = Math.floor(lo < 0 ? a : five[lo].at), y1 = hi > 4 ? Math.floor(b) : Math.floor(five[hi].at);
    const still = hi < 5 ? SAYS[half][hi][0] : second ? GERMANYS[g][1] : TWOS[g][0], already = lo >= 0 ? SAYS[half][lo][1] : second ? TWOS[g][1] : GERMANYS[g][0];
    const n = Math.max(1, (still ? y1 : new Date().getFullYear()) - y0), span = n === 1 ? 'about a year' : `${COUNT[n - 1] ?? n} years`;
    const how = still && already ? `${still}, so your globe is from before ${y1}. ${already}, so it is from after ${y0}.` : still ? `${still}, so your globe is from before ${y1}. This guide starts in ${y0}, so it may even be a little older.` : `${already}, so your globe is from ${y0} or later.`;
    return `${how}<span class="q3-yay">${n <= 8 ? `Congratulations, we have narrowed it down to ${span}!` : `That leaves ${span}. Any change you skipped can still narrow it down: tap it on the timeline.`}</span>`;
  }
  const made3 = $('q3-made'), made0 = made3.textContent, routeP = $('q3-route'), route0 = routeP.textContent;
  function words3() {
    // the closing text under the card: the reader's own years and route once steps 2 and 3 are answered (all skipped is not an answer)
    const [m0, m1] = left3(), dated = done3 && sure && ans3.some((v) => v != null);
    made3.innerHTML = !dated ? made0 : `Using only a handful of questions we have been able to deduce that your globe was probably made ${m1 >= LAST - 0.5 ? `in <b>${Math.floor(m0)}</b> or later` : `between <b>${Math.floor(m0)}</b> and <b>${Math.floor(m1)}</b>`}.`;
    routeP.textContent = complete3() ? 'The questions you have answered to date your globe have been highlighted, so you can see exactly how you got to your answer!' : route0;
    card3.classList.toggle('is-done', done3); skip3.hidden = done3; again3.hidden = !done3;
    const pair = scene3(), [a, b] = left3();
    if (done3) {
      $('q3-k').textContent = 'Your globe is from'; $('q3-title').textContent = yrs([a, b]); look3.innerHTML = end3(...edges());
    } else {
      const f = five[cur];
      $('q3-k').textContent = 'Tap the one on your globe'; $('q3-title').textContent = f.ask; look3.textContent = f.look;
    }
    worlds3.forEach((w, j) => {
      const p = pair[j], on = !done3 && ans3[cur] === j; const g = w.querySelector('.q3-mini');
      g.classList.toggle('is-ring', !!p.ring); if (p.ring) g.dataset.ring = p.ring;
      w.disabled = done3; w.querySelector('.q3-wl').textContent = p.label; w.querySelector('.q3-when').textContent = done3 ? p.when : `${j ? 'After' : 'Before'} ${Math.floor(five[cur].at)}`;
      w.classList.toggle('is-on', on); w.classList.toggle('is-off', !done3 && ans3[cur] != null && !on);
      if (done3) { w.removeAttribute('aria-pressed'); w.removeAttribute('aria-label'); } else { w.setAttribute('aria-pressed', on); w.setAttribute('aria-label', `${p.label}, ${j ? 'after' : 'before'} ${Math.floor(five[cur].at)}`); }
    });
  }
  function level3() { // the five questions differ by a line or two: the card takes the tallest, so the page under it holds still
    const t = $('q3-title'); body3.style.minHeight = ''; if (!body3.offsetHeight) return;
    const keep = [t.textContent, look3.innerHTML]; let m = 0; const tall = () => { m = Math.max(m, body3.offsetHeight); };
    card3.classList.remove('is-done'); five.forEach((f) => { t.textContent = f.ask; look3.textContent = f.look; tall(); });
    // side by side the result's text fits in the same height; stacked, the card grows for it rather than keep a hole open
    if (getComputedStyle(body3).gridTemplateColumns.includes(' ')) { card3.classList.add('is-done'); t.textContent = '0000 – 0000'; for (let i = -1; i < 5; i++) { look3.innerHTML = end3(i, i + 1); tall(); } }
    card3.classList.toggle('is-done', done3); [t.textContent, look3.innerHTML] = keep; body3.style.minHeight = m + 'px';
  }
  const show3 = () => { words3(); line3on(); paint3(); route3(); };
  function move3(go) { // one question fades into the next; the line stays
    clearTimeout(next3); if (RM || !ready3) { go(); show3(); return; }
    card3.classList.add('out'); next3 = setTimeout(() => { go(); show3(); card3.classList.remove('out'); }, 200);
  }
  function open3(i) { // question i, or (-1) the result
    const held = worlds3.includes(document.activeElement) || document.activeElement === skip3;
    move3(() => { done3 = i < 0; if (!done3) cur = i; if (done3 && held) $('q3-title').focus({ preventScroll: true }); });
  }
  worlds3.forEach((w, j) => w.addEventListener('click', () => {
    if (done3 || card3.classList.contains('out')) return;
    clearTimeout(next3); passed.delete(cur); ans3[cur] = j;
    // the newest answer wins: an earlier one that cannot be true with it goes
    ans3 = ans3.map((v, i) => ((j === 1 && i < cur && v === 0) || (j === 0 && i > cur && v === 1) ? null : v));
    if (j === 1) for (let i = cur + 1; i < five.length; i++) if (ans3[i] == null) passed.add(i); // jumped past: not asked again
    words3(); line3on();
    next3 = setTimeout(() => open3(back()), 850); // time to see the line close
  }));
  skip3.addEventListener('click', () => { if (card3.classList.contains('out')) return; passed.add(cur); ans3[cur] = null; open3(back()); });
  function reset3() { ans3 = five.map(() => null); passed = new Set(); done3 = false; cur = 4; }
  again3.addEventListener('click', () => { move3(reset3); $('q3-title').focus({ preventScroll: true }); });
  $('q3-intro').addEventListener('click', (e) => { // "step 2": its question card in the middle of the screen (one too tall for that starts under the header)
    if (!e.target.closest('a[href="#q2"]')) return;
    e.preventDefault(); const r = card2.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top - Math.max(88, (innerHeight - r.height) / 2), behavior: RM ? 'auto' : 'smooth' });
    $('q2-title').focus({ preventScroll: true }); // the keyboard goes along
  });
  function step3() { // steps 1 and 2 changed: that period's five, from the start
    const k = pick(), h = era * 2 + (k ?? 0); if (h === half && sure === (k != null)) return;
    sure = k != null; const same = h === half; half = h; five = FIVES[h]; const w = yrs(span3()).replace(/ /g, '&nbsp;');
    $('q3-intro').innerHTML = `${sure ? `From the answers to the first two questions, we can deduce that your globe is from ${w}.` : `These are the five questions for ${w}, as an example. Answer the question in <a href="#q2">step 2</a> to get the specific questions for your globe.`} Below you can go through the five questions that will conclusively narrow down your globe, starting with the most recent change.`;
    if (same) return;
    clearTimeout(next3); card3.classList.remove('out'); reset3(); build3(); show3(); level3();
  }
  // the flowchart after step 3. Once every question is answered the reader's own way through it can be highlighted: it is
  // drawn when the whole sheet has been in view for a moment, and again when the switch above it is turned on
  const chartEl = $('flowchart'), tgl = $('fc-tgl'), shareEl = $('fc-share');
  const charts = []; // laptops and phones on their side show the wide sheet, other screens the square one (guide.css); each is drawn when it first comes near
  let way = null, wayKey = '', lightOn = true, played = false, whole3 = false, wait3 = 0;
  const complete3 = () => { const [lo, hi] = edges(); return done3 && sure && hi - lo === 1; }; // no question left open between the two changes either side of the globe
  const play3 = () => { played = true; charts.forEach(({ el, c }) => { if (RM || !el.offsetWidth) c.finish(); else c.play(soon3); }); if (RM) soon3(); };
  const watch3 = () => { clearTimeout(wait3); if (way && lightOn && !played && whole3 && charts.some(({ el }) => el.offsetWidth)) wait3 = setTimeout(play3, RM ? 0 : 450); else if (whole3 && !(way && lightOn)) soon3(); };
  function route3() {
    const [lo, hi] = edges(), key = complete3() ? `${half}:${lo}` : ''; if (key === wayKey) return;
    wayKey = key; way = key ? { g: era, h: half, lo, hi } : null; lightOn = true; played = false;
    tgl.hidden = !way; tgl.setAttribute('aria-checked', 'true'); charts.forEach(({ c }) => c.route(way)); watch3();
  }
  [[$('flowchart-square')], [$('flowchart-wide'), WIDE]].forEach(([el, sheet]) => jobs.push({ el, run: () => {
    const c = drawChart(el, { land: land110, statesAt }, sheet); charts.push({ el, c }); c.route(way); if (way && lightOn && played) c.finish(); watch3();
  } }));
  new IntersectionObserver((es) => { const e = es.at(-1); whole3 = e.intersectionRatio >= 0.97 || (e.isIntersecting && e.intersectionRect.height >= e.rootBounds.height * 0.9); watch3(); }, { rootMargin: '-50px 0px 0px', threshold: [...Array(20).keys()].map((i) => i / 20).concat(0.97, 1) }) // whole, or on a phone on its side, where it is taller than the window: filling it
   .observe(chartEl); // (-50px: the header's strip)
  tgl.addEventListener('click', () => {
    lightOn = !lightOn; tgl.setAttribute('aria-checked', lightOn); clearTimeout(wait3);
    if (lightOn) play3(); else { charts.forEach(({ c }) => c.clear()); soon3(); }
  });
  // Share: the sheet as a picture and nothing else, with the reader's way if the switch is on. A browser only opens its share
  // sheet right after the tap, so the picture is made beforehand, once the sheet is in view and the pen is still
  let font3 = null, pic3 = null, picSoon = 0, said3 = 0; // pic3: { key, job, file }
  function picture3() {
    const v = charts.find(({ el }) => el.offsetWidth); if (!v) return null;
    const on = !!way && lightOn, key = `${v.el.id} ${on ? wayKey : ''}`; if (pic3?.key === key) return pic3;
    const p = pic3 = { key, file: null };
    font3 ??= fetch(new URL('patrick-hand.woff2', import.meta.url)).then((r) => { if (!r.ok) throw new Error('no lettering'); return r.blob(); }).then((b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); }));
    p.job = font3.then((f) => v.c.picture(on, f)).then((b) => (p.file = new File([b], 'how-old-is-my-globe.png', { type: 'image/png' })));
    p.job.catch(() => { font3 = null; if (pic3 === p) pic3 = null; }); // the next tap tries again
    return p;
  }
  function soon3() { clearTimeout(picSoon); picSoon = setTimeout(picture3, 300); }
  const say3 = (t) => { const w = shareEl.querySelector('span'); w.textContent = t; clearTimeout(said3); said3 = setTimeout(() => { w.textContent = 'Share'; }, 2000); };
  shareEl.addEventListener('pointerdown', picture3);
  shareEl.addEventListener('click', async () => {
    try {
      const p = picture3(); if (!p) return; const file = p.file ?? await p.job;
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
      // no share sheet for pictures (some laptop browsers): on the clipboard, else as a download
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': file })]); say3('Image copied'); } catch {
        const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); say3('Image saved');
      }
    } catch (e) { if (e?.name === 'NotAllowedError') say3('Tap again'); else if (e?.name !== 'AbortError' && e?.name !== 'InvalidStateError') say3('Didn’t work'); }
  });
  redraws.push(() => { level3(); paint3(); });
  jobs.push({ el: card3, run: () => { ready3 = true; paint3(); } });

  choose(0, false); // the first card starts chosen
  redraws.push(() => { fitKick(); if (ready) { paint1(); shown = -1; rest(); paintDuo(); } });
  // steps 1 and 2 are drawn together, when either first comes near (a page opened at step 3 can reach step 2 without passing step 1)
  const first12 = () => { if (ready) return; ready = true; paint1(); shown = -1; rest(); paintDuo(); };
  jobs.push({ el: document.getElementById('pc1'), run: first12 }, { el: card2, run: first12 });
}

// ------------------------------------------------------------------ the method overview: a small globe on step 1's row
// Two Germanies (the globe of the story), drawn like the period cards' globes but small and without names
{
  const el = document.querySelector('#method .m-globe');
  if (el) {
    let ready = false;
    const paint = () => { const d = el.getBoundingClientRect().width; if (d) drawGlobe(el.querySelector('canvas'), d, { rot: GERMANY_CAM.rot, zoom: 3.9, year: GERMANY[2].y, hl: GERMANY[2].hl }); };
    redraws.push(() => { if (ready) paint(); });
    jobs.push({ el, run: () => { ready = true; paint(); } });
  }
}

// ------------------------------------------------------------------ the cheat sheet: a search through its list
{
  const $ = (id) => document.getElementById(id), find = $('cs-find'), none = $('cs-none'), count = $('cs-count'), table = $('cs-t'), list = $('cs-list'), clear = $('cs-clear');
  const decades = [...table.tBodies].map((el) => ({ el, rows: [...el.querySelectorAll('[data-src]')].map((tr) => ({
    tr, text: norm(`${[...tr.cells].map((c) => c.textContent).join(' ')} ${tr.dataset.k ?? ''}`), others: [],
  })) }));
  function filter() {
    const q = norm(find.value); let n = 0;
    decades.forEach(({ el, rows }) => {
      let any = false;
      rows.forEach(({ tr, text, others }) => { const show = finds(q, text, others); tr.hidden = !show; if (show) { n++; any = true; } });
      el.hidden = !any;
    });
    table.hidden = !n; none.hidden = n > 0; count.textContent = q && n ? `${n} ${n === 1 ? 'clue' : 'clues'}` : ''; list.scrollTop = 0; clear.hidden = !find.value;
  }
  // the names in other languages come when a search starts; without them the search still knows the English ones
  let asked = false;
  const languages = () => {
    if (asked) return; asked = true;
    import('./clue-names.js').then(({ default: names }) => { decades.forEach(({ rows }) => rows.forEach((r) => { r.others = otherNames(r.text, names); })); if (find.value) filter(); }).catch(() => { asked = false; });
  };
  find.addEventListener('focus', languages); find.addEventListener('input', languages);
  find.addEventListener('input', filter);
  find.addEventListener('keydown', (e) => { if (e.key === 'Enter') find.blur(); else if (e.key === 'Escape') { find.value = ''; filter(); } }); // a phone's Search key puts the keyboard away
  clear.addEventListener('click', () => { find.value = ''; filter(); find.focus(); });
  if (find.value) { languages(); filter(); } // the browser kept a search from last time
}

// ------------------------------------------------------------------ the questions: <details> that open and close smoothly
// Only the answer's box moves, between nothing and its exact height, while its text fades; the question above it stands
// still. Without this they simply open. A tap halfway turns it round from where it is
if (!RM) document.querySelectorAll('.faq details').forEach((d) => {
  const box = d.querySelector('.faq-a'), text = box.firstElementChild; let runs = [], open = d.open;
  d.querySelector('summary').addEventListener('click', (e) => {
    e.preventDefault();
    const h0 = d.open ? box.getBoundingClientRect().height : 0, o0 = runs.length ? +getComputedStyle(text).opacity : +open;
    runs.forEach((r) => r.cancel()); open = !open; d.open = true; d.classList.toggle('is-closing', !open);
    const full = text.getBoundingClientRect().height, h1 = open ? full : 0;
    const time = { duration: Math.min(420, 260 + full * 0.6), easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }; // it stays at its end until the browser's own state takes over: no flash
    box.style.overflow = 'hidden';
    const mine = runs = [box.animate({ height: [`${h0}px`, `${h1}px`] }, time), text.animate({ opacity: [o0, +open] }, time)];
    mine[0].onfinish = () => { d.open = open; d.classList.remove('is-closing'); box.style.overflow = ''; mine.forEach((r) => r.cancel()); runs = []; };
  });
});

// ------------------------------------------------------------------ the opening screen: the app's landing
// A copy of the app's landing (setup.js showLanding, globe.js's hero stage, viewport.js's layouts): the year rolls
// through random years and a large globe with today's borders
// rises from the bottom edge and turns slowly. Drawn only while it is on screen.
const root = document.documentElement;
function layoutClasses() {
  const w = innerWidth, h = innerHeight, short = h <= 500 && w >= h, stacked = !short && (w <= 860 || w / h <= 0.8);
  root.classList.toggle('vp-wide', !short && !stacked);
  root.classList.toggle('vp-stacked', stacked);
  root.classList.toggle('vp-short', short);
  root.classList.toggle('vp-page', stacked && h > 960 && w >= 600);
  root.classList.toggle('vp-touch', matchMedia('(hover: none)').matches);
}
const land = document.getElementById('land'), stage = document.getElementById('land-stage'), lc = document.getElementById('land-globe');
const heroEl = stage.querySelector('.hero'), odoEl = document.getElementById('odo'), moreEl = document.getElementById('more');
const whenEl = document.getElementById('land-when'), nextEl = document.getElementById('land-next'), nextParts = [...nextEl.children];
const brandEl = heroEl.querySelector('.hero-brand'), barEl = document.getElementById('land-bar');
const words = [...heroEl.children].filter((el) => el !== odoEl && el !== brandEl); // what steps aside when the scene starts: all but the year and the brand
// The scene plays wherever motion is welcome; with reduced motion (or without a script) the landing is followed by the
// app's few lines and doors in the page's flow
const SCENE = !RM;
if (SCENE) root.classList.add('has-scene'); // (guide.css: no pull-to-refresh over the scenes or the blog's top)
// The blog's header (where the second scene arrives) and the page it heads: the landing and the second screen fold
// away above it once it has arrived. The brand and the glass leave the landing for the page itself (fixed, they stay
// put while the page slides under them)
const mainEl = document.querySelector('main'), postEl = document.getElementById('post'), postTitle = postEl.querySelector('.post-title');
const postWords = [...postTitle.querySelectorAll('.w > span')], postParts = [...postEl.children].filter((el) => el !== postTitle);
if (SCENE) { land.classList.add('scene'); stage.append(nextEl); document.body.append(barEl, document.querySelector('.glass')); postEl.tabIndex = -1; }
const lctx = lc.getContext('2d');
const lproj = d3.geoOrthographic().clipAngle(90).precision(0.4), lpath = d3.geoPath(lproj, lctx), graticule = d3.geoGraticule10();
let lw = 0, lh = 0, lrot = [-10, -25, 0], introStart = 0, world = null; // world: { land, borders } once loaded
function landSize() {
  const dpr = window.devicePixelRatio || 1, b = lc.getBoundingClientRect();
  lw = b.width; lh = b.height;
  const W = Math.round(lw * dpr), H = Math.round(lh * dpr);
  if (lc.width !== W || lc.height !== H) { lc.width = W; lc.height = H; } // a canvas resized to its own size is still wiped and reallocated
  lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
// the hero text's bottom edge, on the canvas
const heroClear = () => heroEl.getBoundingClientRect().bottom - stage.getBoundingClientRect().top;
let heroClearAt = 0; // heroClear() as measured on layout, for the frames (a read in a frame flushes style)
const heroShort = () => lh <= 500 && lw >= lh;
const heroUpright = () => !heroShort() && (lw <= 860 || lw / lh <= 0.8);
const heroHorizon = () => lh * (lw >= 600 && lh > 960 ? 0.52 : 0.58);
const heroGap = () => lh * 0.045;
function heroFrame(risen = false) {
  const rise = risen ? 1 : d3.easeCubicOut(Math.min(1, (performance.now() - introStart) / 2200));
  const short = heroShort(), upright = heroUpright();
  let r, cx = lw / 2, top;
  if (short) {
    r = lh * 0.8; cx = lw - Math.max(r * 0.55, lw * 0.2); top = lh * 0.38;
  } else if (upright) {
    r = Math.min(lw * 1.05, lh * 0.62);
    top = Math.max(heroClearAt + heroGap(), heroHorizon());
  } else {
    r = Math.min(lw * 0.44, lh * 0.8);
    top = Math.max(lh + r * 0.42 - r, heroClearAt + 18);
  }
  return { cx, cy: top + r + (1 - rise) * r * 0.7, r };
}

// ------------------------------------------------------------------ the scene: "Read the guide" plays it
// p runs 0 → 1 on a clock (PLAY ms) when the landing's "Read the guide" is pressed (or a scroll key is), never by hand:
// 0–.15 the words step aside; 0–.6 the globe comes up whole and the year moves over it (laptops, phones on their side:
// to the top of the words beside it), easing out; from .02 the year runs on by
// itself, eight a second as in the app's help, and the borders with it; .4–.6 "The world in"; .45–1 "Date a Globe",
// its lines, its doors and the way on. At 1 the second screen is whole and the page lets go: the stage is the page's
// first screen and the article scrolls up under it as on any page.
const clamp = (v) => Math.max(0, Math.min(1, v)), seg = (p, a, b) => clamp((p - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const ease = d3.easeCubicInOut;
const NOW = new Date().getFullYear();
const RUN_TO = NOW - 1, YPS = 8; // the years the globe runs through (FIRST … last year), and how fast: the help's
let T = null;                    // the scene's own places (sceneLayout)
// the scene's clock: { from, to, t0 } while it plays; P is where it stands at rest (0 the landing, 1 the second screen)
const PLAY = 2600, PLAY_BACK = 1800; // ms: landing → second screen, and back (a step back retraces known ground)
const PLAY2 = 1900, PLAY2_BACK = 1500; // ms: second screen → the blog, and back
// P: 0 the landing, 1 the second screen, 2 the blog (the first scene is P 0–1, the second P 1–2)
let P = 0, playing = null;
function sceneP(now) {
  if (!playing) return P;
  const k = Math.min(1, (now - playing.t0) / playing.ms), p = playing.from + (playing.to - playing.from) * d3.easeSinInOut(k);
  if (k >= 1) settle(playing.to);
  return p;
}
/** The year's digits as they stand (the odometer box is as wide as the words; the digits are its middle) */
function digitsBox() {
  const d = odoEl.querySelectorAll('.digit'), a = d[0].getBoundingClientRect(), b = d[d.length - 1].getBoundingClientRect();
  return { left: a.left, top: a.top, width: b.right - a.left, height: a.height };
}
/**
 * Where the second screen puts things: the globe, the year (as a shift from where it stands), "The world in" over it,
 * and the words with their doors. Upright screens: one column in the middle (year, globe, words). Laptops: the globe
 * on the left, the year and the words on the right. A phone on its side: the words on the left, the globe on the right.
 */
/** An element's box on the stage, by offsets (a transform or an entry animation does not move it) */
function onStage(el) {
  let x = 0, y = 0, n = el;
  while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}
/**
 * Where the second screen puts things: the globe, the year (as a shift from where it stands), "The world in" over it,
 * the words with their doors, and the brand in the app's top bar (top left; nothing else goes under it). Phones: one
 * column in the middle (year, globe, words). Laptops and iPads: the globe on the left, the year and the words on the
 * right. A phone on its side: the words on the left, the globe on the right.
 */
function sceneLayout() {
  if (!SCENE) return;
  odoEl.style.transform = brandEl.style.transform = barEl.style.transform = stage.style.transform = mainEl.style.transform = ''; // (measured as at rest)
  const s = stage.getBoundingClientRect(), o = digitsBox(), ox = o.left - s.left, oy = o.top - s.top, oh = o.height;
  const whenH = whenEl.offsetHeight + 12;
  const hb = onStage(brandEl), bb = onStage(barEl), barB = bb.y + bb.h + Math.max(10, bb.y); // the bar's foot
  T = { brand: { hb, bb } };
  T.H = stage.offsetHeight; // how far the second scene slides the page
  const fit = (cls, width) => {
    nextEl.classList.toggle('is-left', cls !== 'mid'); nextEl.classList.remove('is-tight', 'doors-stack'); nextEl.style.width = `${width}px`;
    // phones: the doors side by side unless a word would not fit
    fitDoors();
    return nextEl.offsetHeight;
  };
  // (measured at their own widths: the "New" tag hangs off the corner on purpose and does not count)
  function fitDoors() {
    nextEl.classList.remove('doors-stack');
    const doors = nextEl.querySelector('.next-doors'), ds = [...doors.children];
    ds.forEach((d) => { d.style.flex = 'none'; });
    const need = ds.reduce((n, d) => n + d.offsetWidth, 0) + parseFloat(getComputedStyle(doors).columnGap || 0) * (ds.length - 1);
    ds.forEach((d) => { d.style.flex = ''; });
    if (need > doors.clientWidth + 0.5) nextEl.classList.add('doors-stack');
  }
  const page = root.classList.contains('vp-page');
  if (heroUpright() && !page) {
    const W = Math.min(560, lw - 48), gapA = Math.max(12, lh * 0.02), gapB = Math.max(18, lh * 0.03);
    let nh = fit('mid', W), wh = whenH;
    whenEl.classList.remove('is-off');
    const room = () => (lh - barB - 12 - wh - oh - gapA - gapB - nh) / 2 - 12;
    // a small phone: the words a size down (and the doors stay side by side), so the globe keeps a fair size; the
    // smallest drop the "The world in" line over the year
    if (room() < 80) { nextEl.classList.add('is-tight'); fitDoors(); nh = nextEl.offsetHeight; }
    if (room() < 44) { whenEl.classList.add('is-off'); wh = 0; }
    let r = Math.min(lw * 0.36, lh * 0.24);
    r = Math.max(30, Math.min(r, room()));
    const total = wh + oh + gapA + 2 * (r + 12) + gapB + nh, top0 = Math.max(barB, barB + (lh - barB - total) / 2 - 6);
    const yTop = top0 + wh, cy = yTop + oh + gapA + 12 + r;
    Object.assign(T, { cx: lw / 2, cy, r, dx: lw / 2 - (ox + o.width / 2), dy: yTop - oy, when: { x: lw / 2, y: top0, mid: true }, next: { x: (lw - W) / 2, y: cy + r + 12 + gapB } });
    return;
  }
  whenEl.classList.remove('is-off');
  if (heroShort()) {
    // a phone on its side: the words on the left under the brand; the year over the globe on the right
    const colX = ox, colW = Math.min(430, lw * 0.54), gap = Math.max(24, lw * 0.04);
    let nh = fit('left', colW);
    if (nh > lh - barB - 10) { nextEl.classList.add('is-tight'); fitDoors(); nh = nextEl.offsetHeight; }
    const colTop = Math.max(barB - 4, barB + (lh - barB - nh) / 2 - 8);
    const x0 = colX + colW + gap, A = lw - 16 - x0, yb = whenH + oh + 6;
    const r = Math.max(50, Math.min(A / 2 - 12, (lh - 28 - yb) / 2 - 12));
    const top = Math.max(8, (lh - yb - 2 * (r + 12)) / 2), cx = x0 + A / 2;
    Object.assign(T, { cx, cy: top + yb + 12 + r, r, dx: cx - (ox + o.width / 2), dy: top + whenH - oy, when: { x: cx, y: top, mid: true }, next: { x: colX, y: colTop } });
    return;
  }
  const gap = page ? Math.max(36, lw * 0.05) : Math.max(48, lw * 0.06);
  const colW = page ? Math.min(400, lw * 0.4) : Math.min(440, lw * 0.36);
  const nh = fit('left', colW), gapY = Math.max(18, lh * 0.03);
  const colH = whenH + oh + gapY + nh, colTop = Math.max(barB, barB + (lh - barB - colH) / 2 - barB / 2);
  const r = page ? Math.min(lh * 0.3, (lw - colW - gap - 64) / 2 - 12) : Math.min(lh * 0.36, lw * 0.22);
  const groupW = 2 * (r + 12) + gap + colW, x0 = (lw - groupW) / 2, cx = x0 + r + 12, colX = x0 + 2 * (r + 12) + gap;
  Object.assign(T, { cx, cy: lh / 2, r, dx: colX - ox, dy: colTop + whenH - oy, when: { x: colX, y: colTop, mid: false }, next: { x: colX, y: colTop + whenH + oh + gapY } });
}
function frameAt(p) {
  const H = heroFrame();
  if (!T || p <= 0) return H;
  const k = d3.easeCubicOut(seg(p, 0, 0.6));
  return { cx: mix(H.cx, T.cx, k), cy: mix(H.cy, T.cy, k), r: mix(H.r, T.r, k) };
}
// ------------------------------------------------------------------ the second scene: the second screen → the blog
// "Or read the guide" (or a swipe, a scroll, ↓ on the second screen) plays P 1 → 2 on its own clock: the second screen's
// words and doors dim and drift up (q 0–.5) as the whole page glides up one screen (q .06–1), the second screen
// drawing back a little as it goes and the glass over the top while it passes under the brand; the blog's header comes up with the page, its title rising word
// by word (q .44+), then its date line, its line and the byline. At rest the landing and the second screen fold away
// above (.land.is-gone), so the blog is the top of an ordinary page; going back unfolds them, held where they were.
// ------------------------------------------------------------------ the opening globe's own drawing (it redraws every frame)
// d3's projection stream is the frame's whole cost, so the landing globe goes round it: every point becomes a unit
// vector once (steps longer than 1° cut along the great circle, so straight screen steps follow the curve to well under
// a pixel), and a frame only turns them. Pieces wholly behind are skipped; lines break at the horizon; land rings walk
// the rim while they are behind the globe, which fills what d3's clipping fills. A piece round the view's far pole
// (or one sweeping too fast behind it to follow) is handed to d3 as before.
const RAD = Math.PI / 180;
function sphereSet(lines, polys = null) {
  const xyz = [], parts = [];
  const vec = ([l, p]) => { l *= RAD; p *= RAD; const c = Math.cos(p); return [c * Math.cos(l), c * Math.sin(l), Math.sin(p)]; };
  const run = (pts) => {
    const s = xyz.length / 3; let u = null;
    for (const q of pts) {
      const v = vec(q);
      if (u) {
        const a = Math.acos(Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2])), n = Math.ceil(a / RAD);
        for (let i = 1, sa = Math.sin(a); i < n; i++) { const A = Math.sin((1 - i / n) * a) / sa, B = Math.sin(i / n * a) / sa; xyz.push(A * u[0] + B * v[0], A * u[1] + B * v[1], A * u[2] + B * v[2]); }
      }
      xyz.push(v[0], v[1], v[2]); u = v;
    }
    return [s, xyz.length / 3];
  };
  const cap = (spans) => { // a cap round the points: their mean direction and the widest angle from it
    let x = 0, y = 0, z = 0;
    for (const [s, e] of spans) for (let i = 3 * s; i < 3 * e; i += 3) { x += xyz[i]; y += xyz[i + 1]; z += xyz[i + 2]; }
    const n = Math.hypot(x, y, z) || 1, c = [x / n, y / n, z / n]; let m = 1;
    for (const [s, e] of spans) for (let i = 3 * s; i < 3 * e; i += 3) m = Math.min(m, c[0] * xyz[i] + c[1] * xyz[i + 1] + c[2] * xyz[i + 2]);
    return { c, r: Math.acos(Math.max(-1, m)) + 1e-3 };
  };
  if (lines) for (const l of lines) { const sp = run(l); parts.push({ rings: [sp], ...cap([sp]) }); }
  if (polys) for (const poly of polys) { const rings = poly.map(run); parts.push({ rings, ...cap(rings), feat: { type: 'Polygon', coordinates: poly } }); }
  return { P: Float64Array.from(xyz), S: new Float64Array(xyz.length), parts };
}
const lines = (g) => (g.type === 'LineString' ? [g.coordinates] : g.coordinates); // MultiLineString / LineString
const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);   // MultiPolygon / Polygon
/** The frame's view: lproj's rotation ([λ, φ, 0]), centre and radius */
const viewOf = (rot, cx, cy, r) => ({ cl: Math.cos(rot[0] * RAD), sl: Math.sin(rot[0] * RAD), cp: Math.cos(rot[1] * RAD), sp: Math.sin(rot[1] * RAD), cx, cy, r });
// turns a part's points: S holds per point [depth toward the viewer, screen x, screen y] (unit sphere, before cx/cy/r)
function turnPart(set, part, v) {
  const { P, S } = set, { cl, sl, cp, sp } = v, c = part.c, x1 = c[0] * cl - c[1] * sl, d = x1 * cp - c[2] * sp, sr = Math.sin(part.r);
  if (d < -sr) return -1; // wholly behind
  for (const [s, e] of part.rings) for (let i = 3 * s; i < 3 * e; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2], a = x * cl - y * sl;
    S[i] = a * cp - z * sp; S[i + 1] = x * sl + y * cl; S[i + 2] = z * cp + a * sp;
  }
  return d > sr ? 1 : d < -Math.cos(part.r) ? 2 : 0; // 1 wholly in front, 2 round the far pole, 0 across the horizon
}
/** Strokes: adds the set's lines (or only the parts listed in `only`) to ctx's path, cut at the horizon */
function sphereLines(ctx, set, v, only = null) {
  const { S } = set, { cx, cy, r } = v, n = only ? only.length : set.parts.length;
  for (let k = 0; k < n; k++) {
    const part = set.parts[only ? only[k] : k];
    if (turnPart(set, part, v) < 0) continue;
    const [s, e] = part.rings[0];
    for (let i = s; i < e; i++) {
      const o = 3 * i, vis = S[o] > 0;
      if (i > s && vis !== S[o - 3] > 0) { // crossing the horizon: the rim point between
        const t = S[o - 3] / (S[o - 3] - S[o]), y = S[o - 2] + t * (S[o + 1] - S[o - 2]), z = S[o - 1] + t * (S[o + 2] - S[o - 1]), h = Math.hypot(y, z);
        if (vis) ctx.moveTo(cx + r * y / h, cy - r * z / h); else ctx.lineTo(cx + r * y / h, cy - r * z / h);
      }
      if (vis) { if (i === s) ctx.moveTo(cx + r * S[o + 1], cy - r * S[o + 2]); else ctx.lineTo(cx + r * S[o + 1], cy - r * S[o + 2]); }
    }
  }
}
/** Fills: adds the set's polygons to ctx's path; `d3path(polygon)` draws the ones it cannot */
function sphereFill(ctx, set, v, d3path) {
  const { S } = set, { cx, cy, r } = v;
  for (const part of set.parts) {
    const k = turnPart(set, part, v);
    if (k < 0) continue;
    if (k === 1) {
      for (const [s, e] of part.rings) { ctx.moveTo(cx + r * S[3 * s + 1], cy - r * S[3 * s + 2]); for (let i = 3 * s + 3; i < 3 * e; i += 3) ctx.lineTo(cx + r * S[i + 1], cy - r * S[i + 2]); ctx.closePath(); }
    } else if (k === 2 || !rimRings(ctx, S, part.rings, cx, cy, r)) d3path(part.feat);
  }
}
// a ring across the horizon: what is in front as it is, what is behind as the arc of the rim it sweeps round
const cmd = [], wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
function rimRings(ctx, S, rings, cx, cy, r) {
  cmd.length = 0;
  for (const [s, e] of rings) {
    const n = e - s - 1; // closed: the last point is the first
    let k = -1; for (let i = 0; i < n; i++) if (S[3 * (s + i)] > 0) { k = i; break; }
    if (k < 0) continue; // wholly behind and not round the far pole: adds nothing
    let behind = false, a0 = 0, last = 0, swept = 0;
    for (let j = 0; j <= n; j++) {
      const o = 3 * (s + (k + j) % n), vis = S[o] > 0;
      if (j > 0 && vis === behind) {
        const q = 3 * (s + (k + j - 1) % n), t = S[q] / (S[q] - S[o]), a = Math.atan2(-(S[q + 2] + t * (S[o + 2] - S[q + 2])), S[q + 1] + t * (S[o + 1] - S[q + 1]));
        if (!vis) { behind = true; a0 = last = a; swept = 0; cmd.push(1, cx + r * Math.cos(a), cy + r * Math.sin(a)); }
        else { const d = wrap(a - last); if (Math.abs(d) > 1) return false; cmd.push(2, a0, a0 + swept + d); behind = false; }
      } else if (behind) { const a = Math.atan2(-S[o + 2], S[o + 1]), d = wrap(a - last); if (Math.abs(d) > 1) return false; swept += d; last = a; }
      if (vis) cmd.push(j ? 1 : 0, cx + r * S[o + 1], cy - r * S[o + 2]);
    }
    cmd.push(3, 0, 0);
  }
  for (let i = 0; i < cmd.length; i += 3) {
    const c = cmd[i], a = cmd[i + 1], b = cmd[i + 2];
    if (c === 0) ctx.moveTo(a, b); else if (c === 1) ctx.lineTo(a, b); else if (c === 2) ctx.arc(cx, cy, r, a, b, b < a); else ctx.closePath();
  }
  return true;
}
let topoSet = null; // every CShapes arc, turned once (made with the first running year)
function landDraw(p = 0, year = null) {
  lctx.clearRect(0, 0, lw, lh);
  if (!world) return;
  const { cx, cy, r } = frameAt(p), v = viewOf(lrot, cx, cy, r);
  lproj.scale(r).translate([cx, cy]).rotate(lrot); // for the pieces handed back to d3
  const g = lctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
  g.addColorStop(0, C.ocean2); g.addColorStop(1, C.ocean);
  lctx.beginPath(); lctx.arc(cx, cy, r, 0, 2 * Math.PI); lctx.fillStyle = g; lctx.fill();
  lctx.beginPath(); sphereLines(lctx, world.grat, v); lctx.strokeStyle = 'rgba(244,236,220,0.10)'; lctx.lineWidth = 0.6; lctx.stroke();
  lctx.beginPath(); sphereFill(lctx, world.landSet, v, lpath); lctx.fillStyle = C.land; lctx.fill();
  // today's borders hand over to the borders of the running year
  const then = topo && year != null ? seg(p, 0, 0.08) : 0;
  if (then < 1) { lctx.globalAlpha = 1 - then; lctx.beginPath(); sphereLines(lctx, world.bordersSet, v); lctx.strokeStyle = C.border; lctx.lineWidth = 0.5; lctx.stroke(); }
  if (then > 0) { topoSet ??= sphereSet(topo.arcs); lctx.globalAlpha = then; lctx.beginPath(); sphereLines(lctx, topoSet, v, arcsAt(year + 0.5)); lctx.strokeStyle = C.border; lctx.lineWidth = 0.6; lctx.stroke(); }
  lctx.globalAlpha = 1;
  // the brass meridian ring, 12 px out
  lctx.beginPath(); lctx.arc(cx, cy, r + 12, 0, 2 * Math.PI);
  lctx.strokeStyle = C.brass; lctx.lineWidth = 1.5; lctx.globalAlpha = 0.6; lctx.stroke(); lctx.globalAlpha = 1;
}

const show = (el, a, rise = 0, x = '') => {
  el.style.opacity = a; el.style.visibility = a > 0.001 ? 'visible' : 'hidden'; // (hidden in the CSS until the scene shows them)
  el.style.transform = `${x}${rise ? `translateY(${((1 - a) * rise).toFixed(1)}px)` : ''}`;
};
/** The page around the globe at p: the words lift away, the year moves to its place, the second screen's words come. */
let domP = -1; // the p sceneDom last wrote (reset on layout)
function sceneDom(P2) {
  if (P2 === domP) return; domP = P2;
  const p = Math.min(1, P2), q = clamp(P2 - 1);
  const out = seg(p, 0, 0.15), lift = d3.easeQuadOut(seg(p, 0, 0.25)) * -36;
  for (const el of words) {
    el.style.opacity = p > 0 ? 1 - out : '';
    el.style.transform = p > 0 ? `translateY(${lift}px)` : '';
    el.style.visibility = out >= 1 ? 'hidden' : '';
  }
  if (!T) return;
  // the brand: the landing's line (spaced capitals, centred) travels to the top bar's place and size and crosses over
  // into the app's brand there; both ride the same path, as wide as each other, their ◍ on the same spot
  const { hb, bb } = T.brand, m = ease(seg(p, 0, 0.5));
  const x = mix(hb.x, bb.x, m), cy = mix(hb.y + hb.h / 2, bb.y + bb.h / 2, m), w = mix(hb.w, bb.w, m);
  const sh = w / hb.w, sb = w / bb.w;
  brandEl.style.transform = p > 0 ? `translate(${(x - hb.x).toFixed(1)}px, ${(cy - sh * hb.h / 2 - hb.y).toFixed(1)}px) scale(${sh.toFixed(4)})` : '';
  brandEl.style.opacity = p > 0 ? 1 - seg(m, 0.2, 0.6) : '';
  brandEl.style.visibility = p > 0 && m >= 0.6 ? 'hidden' : '';
  show(barEl, seg(m, 0.35, 0.8), 0, `translate(${(x - bb.x).toFixed(1)}px, ${(cy - sb * bb.h / 2 - bb.y).toFixed(1)}px) scale(${sb.toFixed(4)}) `);
  barEl.style.pointerEvents = m >= 0.8 ? '' : 'none';
  const k = d3.easeCubicOut(seg(p, 0, 0.6));
  odoEl.style.transform = p > 0 ? `translate(${T.dx * k}px, ${T.dy * k}px)` : '';
  whenEl.style.left = `${T.when.x}px`; whenEl.style.top = `${T.when.y}px`;
  nextEl.style.left = `${T.next.x}px`; nextEl.style.top = `${T.next.y}px`;
  // the second screen's words: in with the first scene; in the second they dim to half and drift up a little as the page
  // carries them away (so the screen is never empty on the way)
  const up = 0.5 * d3.easeQuadOut(seg(q, 0, 0.5)), away = `translateY(${(-28 * up).toFixed(1)}px)`;
  show(whenEl, seg(p, 0.4, 0.6) * (1 - up), q > 0 ? 0 : 8, `${T.when.mid ? 'translateX(-50%) ' : ''}${q > 0 ? away : ''}`);
  nextParts.forEach((el, i) => (q > 0 ? show(el, 1 - up, 0, away) : show(el, ease(seg(p, 0.45 + i * 0.06, 0.75 + i * 0.06)), 16)));
  // the page glides up to the blog; the second screen draws back a little as it goes (it shrinks towards its foot, where
  // the blog joins it) and fades a touch at the last; the glass is over the top while the page passes under the brand
  const gone = land.classList.contains('is-gone'), E = d3.easeCubicInOut(seg(q, 0.06, 1));
  mainEl.style.transform = !gone && q > 0 ? `translateY(${(-T.H * E).toFixed(1)}px)` : '';
  stage.style.transform = !gone && q > 0 ? `scale(${(1 - 0.07 * E).toFixed(4)})` : '';
  stage.style.opacity = q > 0 ? 1 - 0.5 * seg(q, 0.4, 0.9) : '';
  if (q > 0 && !gone) setGlass(seg(q, 0.04, 0.22) * (1 - seg(q, 0.86, 1)));
  // the blog's header: its title word by word, rising out of its line; then its date line, its line and the byline
  postTitle.style.visibility = q > 0.44 ? 'visible' : 'hidden';
  postWords.forEach((w, i) => { const a = d3.easeCubicOut(seg(q, 0.44 + i * 0.05, 0.84 + i * 0.03)); w.style.transform = a < 1 ? `translateY(${((1 - a) * 130).toFixed(1)}%)` : ''; });
  postParts.forEach((el, i) => show(el, ease(seg(q, 0.56 + i * 0.08, 0.9 + i * 0.03)), 14));
}

// A screen too small for the words and a piece of globe (a phone with this page's longer words) grows to show both
function landHeight() {
  stage.style.minHeight = '';
  if (SCENE || heroShort()) return;
  const need = heroClear() + innerHeight * 0.3;
  if (need > stage.offsetHeight) stage.style.minHeight = `${Math.ceil(need)}px`;
}
/**
 * Upright screens (phones, iPads): the tag sits midway between the year and the globe's ring, as far down as that room
 * allows without pushing the globe (the app's placeDoors). Laptops and phones on their side: under the year.
 */
function placeMore() {
  moreEl.style.marginTop = '';
  if (!heroUpright()) return;
  const room = heroHorizon() - 12, gap = heroGap(), at = heroEl.offsetTop;
  const top = at + moreEl.offsetTop, bottom = top + moreEl.offsetHeight, above = top - (at + odoEl.offsetTop + odoEl.offsetHeight);
  const m = Math.max(0, Math.min((room - bottom - above) / 2, room + 12 - gap - bottom));
  if (m >= 1) moreEl.style.marginTop = `${Math.round(m)}px`;
}
// The year: the first year the borders know, rolling to 1937 as the globe rises, then a random year every 2.6 s. In the
// scene it runs on from the year it shows, its wheels turning like a meter's (the app's help: each wheel turns during
// the last unit of the wheels to its right), and the borders with it; back at the top it settles on a whole year.
// Each wheel holds 0–9 and a second 0, so 9 → 0 turns on instead of running back.
const strips = (() => {
  odoEl.innerHTML = String(FIRST).split('').map((d) => `<span class="digit"><span class="strip" style="transform: translateY(-${(Number(d) * 100 / 11).toFixed(4)}%)">${'01234567890'.split('').map((n) => `<span>${n}</span>`).join('')}</span></span>`).join('');
  return [...odoEl.querySelectorAll('.strip')];
})();
let shown = FIRST; // the year the wheels show (or head for)
function roll(year) { shown = year; String(year).split('').forEach((d, i) => { strips[i].style.transform = `translateY(-${(Number(d) * 100 / 11).toFixed(4)}%)`; }); }
function meter(v) {
  const n = strips.length;
  strips.forEach((s, i) => {
    const place = 10 ** (n - 1 - i), whole = Math.floor(v / place) % 10, below = v % place;
    const turn = place === 1 ? v % 1 : Math.max(0, below - (place - 1));
    s.style.transform = `translateY(-${((whole + turn) * 100 / 11).toFixed(4)}%)`;
  });
}
let run = null; // the scene's running year: { t0, y0 }
const SPAN = RUN_TO - FIRST + 1;
const runYear = (now) => FIRST + ((((run.y0 - FIRST) + (now - run.t0) / 1000 * YPS) % SPAN) + SPAN) % SPAN;
setTimeout(() => { if (!run) roll(1937); }, 500);
setInterval(() => { if (!document.hidden && !run) roll(FIRST + Math.floor(Math.random() * (RUN_TO - FIRST + 1))); }, 2600);
// the years' borders, made ahead one by one while the browser is idle, so the running year never waits for one
function warm(y = FIRST) {
  if (y > RUN_TO) return;
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 30));
  idle(() => { arcsAt(y + 0.5); warm(y + 1); });
}
// ------------------------------------------------------------------ the header: the brand stays while reading
// From the second screen on, the top-bar brand (fixed at the top left: the scene's brand lands there and leaves from
// there) stays over the article. It has no bar: under it lies the glass (guide.css), a strip as wide as the screen in
// which text that comes up blurs away into the paper. The glass comes with the scroll itself, as the first thing on the
// page (the second screen's year, words or globe, else the article) comes up to it: it starts as that reaches the
// strip's soft foot and is whole by the time it reaches the bar's own foot, so it never lags and goes as it came. At
// rest on the second screen, and while the scene plays, there is no glass. With reduced motion there is no scene: the
// brand itself fades in as the landing's brand line goes up under it. Without a script: no header, no glass.
const glassEl = document.querySelector('.glass');
let tabA = Infinity, tabB = Infinity, barA = Infinity, barZ = Infinity, tabNow = -1;
const smooth = (a, b, v) => { if (v <= a) return 0; if (v >= b) return 1; const t = (v - a) / (b - a); return t * t * (3 - 2 * t); };
/** Where the glass comes and goes, in scroll px (measured at rest: on layout, and when the scene arrives) */
function headLayout() {
  tabA = tabB = Infinity;
  if (SCENE && (P !== 2 || playing)) return headFrame();
  const sy = scrollY, st = stage.getBoundingClientRect().top + sy, by = barEl.offsetTop;
  let top = Infinity; // the highest thing on the page below the bar, in page px
  // what an element shows, not its box (a centred line in a full-width row)
  const rg = document.createRange();
  const take = (el) => { rg.selectNodeContents(el); const r = rg.getBoundingClientRect(); if (r.width > 0 && r.height > 0) top = Math.min(top, r.top + sy); };
  // in the scene the blog is the top of the page; without it the landing comes first, in the flow
  if (!SCENE) {
    [...words, ...nextParts].forEach(take);
    const b = brandEl.getBoundingClientRect(); // the landing's brand line: the brand comes as it goes up
    barA = Math.max(0.5, b.bottom + sy - (by + barEl.offsetHeight) - 8); barZ = barA + 28;
    const ring = heroFrame(true);
    top = Math.min(top, st + ring.cy - ring.r - 12); // the globe's brass ring, at its top
  }
  [postTitle, ...postParts].forEach(take);
  if (top === Infinity) return headFrame();
  const cs = getComputedStyle(glassEl), gh = glassEl.offsetHeight, foot = gh - (parseFloat(cs.getPropertyValue('--fall')) || 28);
  tabB = Math.max(14, top - foot); tabA = Math.max(0.5, Math.min(tabB - 14, top - gh - 8));
  headFrame();
}
function headFrame() {
  const y = scrollY;
  if (!SCENE) {
    const a = smooth(barA, barZ, y);
    barEl.style.opacity = a; barEl.style.visibility = a > 0.001 ? 'visible' : 'hidden'; barEl.style.pointerEvents = a > 0.5 ? '' : 'none';
  }
  if (SCENE && playing && (playing.from > 1 || playing.to > 1)) return; // the second scene sets it itself
  setGlass(SCENE && (P !== 2 || playing) ? 0 : smooth(tabA, tabB, y));
}
function setGlass(v) {
  const t = Math.round(v * 1000) / 1000;
  if (t !== tabNow) { tabNow = t; glassEl.style.setProperty('--tab', t); glassEl.style.visibility = t > 0 ? 'visible' : 'hidden'; }
}
addEventListener('scroll', headFrame, { passive: true }); // straight in the scroll event: a frame's work is one property

let layoutKey = '', layoutRaf = 0;
// what the layout depends on: the width, the stage's height, the vp-* classes, and where the words stand (vh margins, a max-height query)
const layoutNow = () => `${innerWidth} ${SCENE ? stage.offsetHeight : innerHeight} ${root.className} ${heroEl.offsetTop} ${heroEl.offsetHeight} ${odoEl.offsetTop}`;
function landLayout() { layoutClasses(); landSize(); placeMore(); landHeight(); landSize(); heroClearAt = heroClear(); sceneLayout(); domP = -1; tick(); headLayout(); layoutKey = layoutNow(); }
// One clock for the opening screen while it is in view: the slow turn (the app turns it a twentieth of a degree a
// frame), the running year, and the scene as it plays
let tickT = 0; // when the clock last ran (a long gap while a scene plays: the page was busy)
function tick() {
  const now = tickT = performance.now(), p = sceneP(now);
  lrot = [lrot[0] + 0.05, lrot[1], 0];
  if (p > 0.02 && !run) { run = { t0: now, y0: shown }; odoEl.classList.add('run'); }
  else if (p <= 0.02 && run) { const y = Math.floor(runYear(now)); run = null; odoEl.classList.remove('run'); roll(y); }
  let year = null;
  if (run) { const v = runYear(now); year = Math.floor(v); meter(v); }
  landDraw(p, year ?? (p > 0 ? shown : null)); sceneDom(p);
}
const clock = d3.timer(tick); clock.stop();
new IntersectionObserver(([e]) => { if (e.isIntersecting && !land.classList.contains('is-gone')) clock.restart(tick); else if (!playing) clock.stop(); }).observe(stage);
landLayout(); document.fonts?.ready.then(landLayout);
// a resize lays the screen out again, once a frame at most; one that changes nothing the screen uses (a phone's toolbar
// sliding away as the page scrolls: the stage is 100svh, so neither it nor the canvas changes) is let go
addEventListener('resize', () => {
  if (layoutRaf) return;
  layoutRaf = requestAnimationFrame(() => {
    layoutRaf = 0;
    layoutClasses();
    if (layoutNow() !== layoutKey) landLayout();
  });
});
// ------------------------------------------------------------------ the scene's lock: the landing stays put
// The landing is one screen and does not scroll: "Read the guide" (or a scroll key: ↓, Page Down, Space, End) plays the
// scene on its clock, and from the second screen on the page is an ordinary page (the stage is its first screen, the
// article below it). The lock is html.locked (overflow hidden: no wheel, keyboard or scrollbar scroll; scrollbar-gutter
// keeps the width, so letting go shifts nothing) and, while it is on, a cancelled one-finger touchmove and wheel: iPhones
// before iOS 26.4 can still swipe a hidden root (WebKit 240859, 317941), and it stops the bounce and pull-to-refresh.
// A pinch, a pan of a zoomed-in page and a ctrl-wheel zoom are let through. Nothing else is locked: Tab, find-in-page, a
// screen reader, a link or the browser restoring a scroll may still move the page, and the first such scroll ends the
// landing at once (the second screen, no animation), so no one is left on a page that will not scroll.
const locked = () => root.classList.contains('locked');
const NOPASS = { passive: false, capture: true };
// A hand that tries to scroll the landing is answered, not ignored (a page that does nothing reads as broken): the
// arrow (on phones, the tag) dips twice, saying "here". SWIPE_PLAYS: a clear push down plays the scene itself instead
// (a downward wheel of 40 px within 200 ms, or a finger moved 48 px up the screen); off: only the control plays it.
const SWIPE_PLAYS = true; // the owner's choice (2026-12-02), after trying both
let nudged = 0, wheelSum = 0, wheelT = 0, wheelDone = false, touchY = null, touchDone = false, queued = null;
function nudge() {
  const now = performance.now();
  if (playing || now - nudged < 1400) return;
  nudged = now;
  moreEl.classList.remove('is-nudged'); void moreEl.offsetWidth; moreEl.classList.add('is-nudged');
  setTimeout(() => moreEl.classList.remove('is-nudged'), 600); // then back to its slow dip
}
// A push on a locked screen: down plays on (landing → second screen → the blog), up plays back. A push while a scene plays
// is never lost: the same way, it is remembered and the next scene follows the moment this one arrives (one step ahead at
// most); the other way, the scene turns round where it stands. So the three screens can be gone through as fast as the
// hand likes, each scene at its own pace.
// Returns whether it did something (so a gesture that was turned away is not spent). `cool`: the wheel's, which waits
// COOLDOWN after an arrival; a finger or a key never waits.
const push = (dir = 1, cool = false) => {
  if (DEBUG) debugLog(dir > 0 ? '⇣' : '⇡');
  if (!SWIPE_PLAYS) { if (dir > 0) nudge(); return false; }
  if (playing) {
    const fwd = playing.to > playing.from;
    if ((dir > 0) === fwd) queued = Math.max(0, Math.min(2, playing.to + dir));
    else { queued = null; const p = sceneP(performance.now()); play(dir > 0 ? Math.ceil(p) : Math.floor(p)); }
    return true;
  }
  const to = P + dir;
  if (to < 0 || to > 2 || (cool && performance.now() - settledT < COOLDOWN)) return false;
  play(to);
  return true;
};
const stopTouch = (e) => {
  if (!(e.cancelable && e.touches.length === 1 && (window.visualViewport?.scale ?? 1) < 1.01)) return;
  e.preventDefault();
  const y = e.touches[0].clientY;
  touchT = performance.now();
  if (touchY == null) touchY = y;
  if (touchDone) return; // one push per finger: a long swipe is one step, not one per 48 px (only a new touch queues the next)
  if (touchY - y >= (SWIPE_PLAYS ? 48 : 24)) touchDone = push(1);
  else if (y - touchY >= PULL_TOUCH && (P > 0 || playing)) touchDone = push(-1);
};
// The wheel: one push per gesture. A trackpad's coasting runs on for a second or more after the fingers leave, without a
// gap, so a gesture is new after a pause (WHEEL_GAP) or when a push rises well above the lowest the coasting had come
// down to (a coasting tail only fades; a new swipe starts soft and builds up). Followed while a scene plays too, so the
// tail of the swipe that started it is never read as a new one when it arrives.
// A wheel gesture is one swipe with all its coasting. A new one begins only after a real pause in the events (timed
// by when the hand made them; a gap the page made itself, a busy moment in a scene, is no pause) or with a turn the
// other way. Not from the deltas rising again: a real Mac trackpad's deltas jump up and down within one swipe (1 2 1 3
// 5 1 5 … 29 11 42 41 3 119 …), so any rise test splits one swipe into two and ran the page on through a screen. So a
// second trackpad swipe made while the first still coasts waits until the coasting ends. Each wheel event is counted
// once, whichever listener asks first (wheelNew: this event began a gesture).
let wheelSign = 0, wheelNew = false, wheelEv = null, wheelD = 0;
function wheelGesture(e) {
  if (e === wheelEv) return wheelD;
  // timed by when the hand made the event (not when the page got to it), and a gap the page itself made (a busy moment
  // in a scene: the events wait and arrive together) is no pause
  const now = e.timeStamp || performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1), a = Math.abs(d), sign = Math.sign(d);
  const stalled = playing && performance.now() - tickT > 50;
  const why = now - wheelT > WHEEL_GAP && !stalled ? 'g' : sign && wheelSign && sign !== wheelSign && a >= 4 ? 's' : '';
  const fresh = !!why;
  if (fresh) { wheelSum = 0; wheelDone = false; }
  if (sign) wheelSign = sign;
  wheelNew = fresh; wheelT = now; wheelEv = e; wheelD = d;
  if (DEBUG) debugLog(`${fresh ? '▶' + why : ''}${stalled ? '~' : ''}${Math.round(d)}`);
  return d;
}
// ?debug: a small line at the bottom left with the last wheel deltas (▶ a new gesture, ⇣/⇡ a push that played or
// queued) and the stop, to see what a real trackpad or phone sends. Development only; nothing shows without ?debug.
const DEBUG = new URLSearchParams(location.search).has('debug');
let debugEl = null, debugRows = [];
function debugLog(t) {
  if (!DEBUG) return;
  debugEl ??= Object.assign(document.body.appendChild(document.createElement('pre')), { style: 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99;margin:0;padding:6px 8px;font:11px/1.35 ui-monospace,monospace;white-space:pre-wrap;background:#fffaf0;border:1px solid #e2d4b6;color:#1f2a37;max-height:30vh;overflow:hidden' });
  debugRows.push(t); if (debugRows.length > 160) debugRows.splice(20, 1); // (the start of a gesture is kept: it is where things are decided)
  debugEl.textContent = `P ${P}${playing ? ` → ${playing.to}` : ''}${queued != null ? ` (queued ${queued})` : ''}  ·  ` + debugRows.join(' ');
}
const stopWheel = (e) => {
  if (!e.cancelable || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // sideways: the browser's own back swipe
  e.preventDefault();
  const d = wheelGesture(e);
  if (wheelDone) return;
  wheelSum += d;
  if (wheelSum >= (SWIPE_PLAYS ? 40 : 8)) wheelDone = push(1, true);
  else if (wheelSum <= -PULL_WHEEL && (P > 0 || playing)) wheelDone = push(-1, true);
};
// Arriving at the blog lets the page go, but the wheel gesture that got there may still be coasting: its tail is held
// (not scrolled) until a new gesture begins, so the blog arrives at its top and stays there
let tailOn = false;
const holdTail = (e) => {
  if (e.ctrlKey) return;
  wheelGesture(e);
  if (wheelDone && !locked()) { if (e.cancelable) e.preventDefault(); return; }
  removeEventListener('wheel', holdTail, NOPASS); tailOn = false;
};
// where the finger landed (not its first move, which a browser holds back until it has gone ~10–15 px); and whether a
// finger is down or was just lifted (the way out ignores scrolls a hand made)
let touching = false, touchT = -1e9;
addEventListener('touchstart', (e) => { touchY = e.touches.length === 1 ? e.touches[0].clientY : null; touchDone = false; touching = true; touchT = performance.now(); }, { passive: true });
for (const t of ['touchend', 'touchcancel']) addEventListener(t, (e) => { touching = e.touches.length > 0; touchT = performance.now(); }, { passive: true });
// Back up: the second screen, at the top, plays the scene back.
// From the second screen at the very top of the page, an upward gesture plays the scene in reverse and the landing locks
// again. It should be easy: any pull that starts at the top counts. The one thing that must not do it is over-scrolling
// out of the article: a gesture that BEGAN below the top never counts, however far it runs on past it (a finger that
// started in the article; a trackpad's coasting, whose wheel events run on without a gap; a wheel spun up the page).
// A gesture is new when its first event comes after a pause (WHEEL_GAP) or pushes clearly harder than the coasting before
// it, and a wheel gesture also waits out the moment the page itself arrives at the top (MOVED_MS). Trying again never
// makes it harder: the bounce at the top is not counted as movement. After any play, COOLDOWN. All in px / ms.
const PULL_TOUCH = 50;   // a finger pulled this far down the screen (forward is 48 up)
const PULL_WHEEL = 40;   // upward wheel within one gesture (one mouse notch: 100–120; a light trackpad swipe)
const WHEEL_GAP = 180;   // wheel events closer than this are one gesture (unless one pushes clearly harder)
const MOVED_MS = 250;    // a wheel gesture right as the page arrives at the top (it moved in the article this recently) waits
const COOLDOWN = 120;    // after a scene comes to rest, a moment before a new gesture can play the next (taps on the arrow always can)
const BACK_KEYS = new Set(['ArrowUp', 'PageUp', 'Home']); // and Shift+Space
let settledT = -1e9, movedT = -1e9, keyT = -1e9, backWheel = null, pull = null, pullOn = false;
const atTop = () => scrollY <= 1;
/** May a gesture that begins now play the scene back? (the second screen, at rest, at the top) */
const armed = (now, cool = false) => SCENE && !locked() && !playing && P === 2 && atTop() && (!cool || now - settledT >= COOLDOWN);
let backByKey = false; // the last way back was a key: focus then goes to the landing's arrow (else nowhere: no ring)
function back(byKey = false) {
  backByKey = byKey;
  touchDone = wheelDone = true; // the rest of this pull or swipe is spent: it plays one scene back, not two
  if (scrollY) scrollTo(0, 0); // a fraction of a pixel: the lock would read it as a way out
  play(1); // the title page → the second screen
}
// the finger: listened to without passive only while the page is at the top (so a pull can be held, not bounced or
// refreshed, once it is ours); everywhere else the page scrolls with no listener in its way
function pullListen(on) {
  if (on === pullOn) return;
  pullOn = on;
  (on ? addEventListener : removeEventListener)('touchmove', pullMove, NOPASS);
}
function backScrolled() {
  if (scrollY > 1) movedT = performance.now(); // the page moving in the article (the bounce at the top does not count)
  pullListen(SCENE && !locked() && P === 2 && atTop());
}
addEventListener('touchstart', (e) => {
  pull = e.touches.length === 1 && armed(performance.now()) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, done: false } : null;
}, { passive: true });
function pullMove(e) {
  if (!pull || pull.done || locked() || e.touches.length !== 1 || (window.visualViewport?.scale ?? 1) >= 1.01) { pull = null; return; }
  const dy = e.touches[0].clientY - pull.y, dx = e.touches[0].clientX - pull.x;
  if (dy < 0 || !atTop()) { pull = null; return; } // up the screen: an ordinary scroll into the article
  if (e.cancelable) e.preventDefault(); // down the screen at the top: ours (no bounce, no pull-to-refresh)
  if (dy >= PULL_TOUCH && dy > Math.abs(dx)) { pull.done = true; back(); }
}
addEventListener('wheel', (e) => {
  const now = performance.now(), d = wheelGesture(e); // the same gestures as the locked screens'
  if (wheelNew || !backWheel) backWheel = { ok: armed(now, true) && now - movedT >= MOVED_MS, sum: 0 }; // did it begin at a top the page has come to?
  if (!backWheel.ok || locked()) return;
  if (d > 0 || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !atTop()) { backWheel.ok = false; return; }
  backWheel.sum -= d;
  if (backWheel.sum >= PULL_WHEEL) { backWheel.ok = false; back(); }
}, { passive: true });
/** ↑, Page Up, Home, Shift+Space at the top (pressed, not held): back to the landing. True when it was ours */
function backKey(e) {
  const k = BACK_KEYS.has(e.key) || (e.key === ' ' && e.shiftKey);
  if (!k || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return false;
  const now = performance.now(), go = !e.repeat && armed(now) && now - movedT >= MOVED_MS && now - keyT >= 250;
  keyT = now; // pressed again and again (Home from the article, then on): each press waits a moment after the last
  if (!go) return false;
  e.preventDefault(); back(true);
  return true;
}
function lock(on) {
  root.classList.toggle('locked', on);
  pullListen(!on && P === 2 && atTop());
  for (const [type, f] of [['touchmove', stopTouch], ['wheel', stopWheel]]) (on ? addEventListener : removeEventListener)(type, f, NOPASS);
}
/** Plays the scene to `to` (1 the second screen; 0 back to the landing, from the top of the page only) */
function play(to) {
  const now = performance.now(), from = sceneP(now);
  if (!SCENE || from === to || (to < from && scrollY > 1)) return; // back only from the top of the page
  lock(true);
  const base = to > from ? (to > 1 ? PLAY2 : PLAY) : (from > 1 ? PLAY2_BACK : PLAY_BACK);
  if (from > 1 || to > 1) mainEl.style.willChange = 'transform'; // the page slides as one layer
  if (from > 1 && land.classList.contains('is-gone')) { // back from the blog: unfold the landing above, the page held where it is
    root.style.overflowAnchor = 'none';
    land.classList.remove('is-gone'); domP = -1; sceneDom(from);
  }
  playing = { from, to, t0: now, ms: base * Math.max(0.3, Math.abs(to - from)) };
  clock.restart(tick);
}
/** At the blog, the landing and the second screen fold away above it (the page is then the blog, from its top). After a
 *  scene the page stands where the slide left it; arriving any other way (a link to a part, the page coming back
 *  scrolled, a Tab into the article) keeps what was on screen in its place */
function fold() {
  const pick = !playingWas && (document.getElementById(decodeURIComponent(location.hash.slice(1))) ||
    (document.activeElement !== document.body && document.activeElement) || document.elementFromPoint(innerWidth / 2, innerHeight / 2));
  const at = pick ? pick.getBoundingClientRect().top : 0;
  root.style.overflowAnchor = 'none'; // our own correction, not the browser's
  land.classList.add('is-gone'); mainEl.style.transform = stage.style.transform = mainEl.style.willChange = '';
  if (pick) scrollBy(0, pick.getBoundingClientRect().top - at);
  requestAnimationFrame(() => { root.style.overflowAnchor = ''; });
}
let playingWas = false;
/** #post (the app's landing link, straight to the blog) has done its work once the page is there: the address goes back
 *  to the guide's own. A reload keeps the place without it (guide-blog-y, below). Links to other parts keep theirs. */
function cleanAddress() { if (location.hash === '#post') history.replaceState(history.state, '', location.pathname + location.search); }
/** The scene comes to rest at `to`: the landing and the second screen stay locked; at the blog the page lets go.
 *  Focus moves to where the scene arrived, unless it is somewhere else */
function settle(to, focus = true) {
  playingWas = !!playing; playing = null; P = to; settledT = performance.now();
  const next = focus ? queued : null; queued = null; // (not on a way out: that arrives at the blog at once)
  if (next != null && next !== to) { P = to; play(next); return; } // a push made while it played: on at once
  if (to === 2) { fold(); clock.stop(); } else { mainEl.style.willChange = ''; root.style.overflowAnchor = ''; } // (folded away: nothing to draw)
  // the brand is the header's link once it stays (on the landing its own brand line is)
  barEl.tabIndex = to >= 1 ? 0 : -1; barEl.toggleAttribute('aria-hidden', to < 1);
  headLayout();
  const at = document.activeElement, idle = !at || at === document.body;
  if (to === 0) { if (at === nextEl || nextEl.contains(at)) { if (backByKey) moreEl.focus({ preventScroll: true }); else at.blur(); } return; }
  if (to === 1) {
    lock(true);
    if (focus && (idle || at === moreEl || postEl.contains(at))) nextEl.focus({ preventScroll: true });
    return;
  }
  lock(false);
  if (playingWas && wheelDone && performance.now() - wheelT < WHEEL_GAP && !tailOn) { tailOn = true; addEventListener('wheel', holdTail, NOPASS); }
  if (focus && (idle || at === nextEl || nextEl.contains(at))) postEl.focus({ preventScroll: true });
}
if (SCENE) {
  nextEl.tabIndex = -1;
  // arriving at a part of the article (a link to #cheat-sheet) or back down the page: the blog, no landing
  // the browser's own scroll restoration would land a screen off (it restores against the unfolded landing), so the
  // page keeps where the blog was itself, for a reload or a return through history (not for a new visit)
  try { history.scrollRestoration = 'manual'; } catch {}
  const how = performance.getEntriesByType?.('navigation')[0]?.type;
  let back2 = null;
  try { const v = sessionStorage.getItem('guide-blog-y'); if (v && (how === 'reload' || how === 'back_forward')) back2 = Number(v); } catch {}
  addEventListener('pagehide', () => { try { sessionStorage.setItem('guide-blog-y', P === 2 && !playing ? String(Math.round(scrollY) + 1) : ''); } catch {} });
  if (location.hash || scrollY > 0 || back2) { settle(2, false); if (back2 && !location.hash) scrollTo(0, back2 - 1); } else lock(true);
  cleanAddress();
  // The way out (a scroll of a locked screen: Tab, find-in-page, a screen reader) is for scrolls no hand made. An iPhone
  // can still move a locked page a few pixels under a swipe (WebKit: a hidden root is not quite still), so a scroll
  // while a finger is down, just after one, after a wheel, or while a scene plays is not a way out: the page is put back
  // at its top once it is still instead.
  let backToTop = 0;
  addEventListener('scroll', () => {
    if (!locked() || scrollY <= 0) { backScrolled(); return; }
    if ((window.visualViewport?.scale ?? 1) >= 1.01) return; // a pan of a zoomed-in page
    const now = performance.now();
    if (touching || now - touchT < 1000 || now - wheelT < 800 || playing) {
      clearTimeout(backToTop);
      backToTop = setTimeout(() => { if (locked() && scrollY > 0) scrollTo(0, 0); }, 180);
      return;
    }
    settle(2, false);
  }, { passive: true });
  const KEYS = new Set(['ArrowDown', 'PageDown', ' ', 'End']);
  // on a locked screen ↓ plays on and ↑ plays back (the blog's own way back is backKey, at the top)
  addEventListener('keydown', (e) => {
    if (backKey(e)) return;
    if (!locked() || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const up = BACK_KEYS.has(e.key) || (e.key === ' ' && e.shiftKey), down = !up && KEYS.has(e.key);
    if (!up && !down) return;
    e.preventDefault();
    if (e.repeat) return;
    if (up) backByKey = true;
    push(down ? 1 : -1); // as a swipe: remembered while a scene plays
  });
}
if (!SCENE) addEventListener('load', () => requestAnimationFrame(cleanAddress)); // an ordinary page: the browser scrolls there itself first
// "Read the guide" (the landing): the scene plays to the second screen. "Or read the guide" (the second screen): the
// second scene, to the blog. Both are links to #post, so without a script they still go there
moreEl.addEventListener('click', (e) => {
  e.preventDefault();
  if (SCENE) play(1); else postEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
});
document.getElementById('next-read').addEventListener('click', (e) => {
  e.preventDefault();
  if (SCENE) play(2); // the second scene, to the blog
  else postEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); // an ordinary link down an ordinary page
});

// ------------------------------------------------------------------ load, then draw what is on screen (and the rest as it comes)
// The same files the app loads (app.js), at the same addresses, so a browser that has been to one has them for the
// other: the historical borders, and today's countries (whose land layer is the coarse coastline). The finer coastline
// (50m) is the guide's own, for the zoomed clue globes.
const here = (p) => new URL(p, import.meta.url);
const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); });
Promise.all([get(here('../node_modules/world-atlas/countries-110m.json')), get(here('../app/data/borders.topo.json')), get(here('../node_modules/world-atlas/land-50m.json'))]).then(([c110, t, l50]) => {
  land110 = topojson.feature(c110, c110.objects.land);
  topo = t; G = t.objects.states.geometries;
  land50 = topojson.feature(l50, l50.objects.land);
  world = { land: land110, borders: topojson.mesh(c110, c110.objects.countries, (a, b) => a !== b) };
  Object.assign(world, { grat: sphereSet(lines(graticule)), landSet: sphereSet(null, land110.features.flatMap((f) => polys(f.geometry))), bordersSet: sphereSet(lines(world.borders)) });
  introStart = performance.now(); tick(); if (SCENE) { (window.requestIdleCallback ?? setTimeout)(() => { topoSet ??= sphereSet(topo.arcs); }); warm(); }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const j = jobs.find((x) => x.el === e.target); if (j && !j.done) { j.done = true; j.run(); } io.unobserve(e.target); } }), { rootMargin: '600px 0px' });
  jobs.forEach((j) => io.observe(j.el));
}).catch((e) => { console.error(e); });


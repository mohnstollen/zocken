// Spielregeln, von Server und Browser gemeinsam genutzt: Gelände, Platzieren, Preise, Zufriedenheit, Einnahmen.
export const N = 40; // Kantenlänge des ganzen Geländes; sichtbar ist je nach Rang nur die Mitte
export const G = { GRASS: 0, PATH: 1, ROAD: 2, WALK: 3, WATER: 4 }; // Weg + 4 = Brücke über Wasser
export const WAY = { path: 1, road: 2, walk: 3, water: 4 };
export const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // Süd, Ost, Nord, West

export const isWay = g => g > 0 && g !== G.WATER;
export const isRoad = g => g === G.ROAD || g === G.ROAD + 4;
export const isWater = g => g >= G.WATER; // auch unter Brücken
export const at = (x, y) => y * N + x;
export const levels = t => t.levels ?? 3;
export const area = (cfg, rank) => { const s = cfg.ranks[rank - 1].size, lo = (N - s) / 2; return { lo, hi: lo + s, size: s }; };
export const inArea = (cfg, rank, x, y) => { const a = area(cfg, rank); return x >= a.lo && y >= a.lo && x < a.hi && y < a.hi; };
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** Belegte Felder eines Gebäudes; Drehung r = 0–3 Vierteldrehungen */
export const span = (t, r) => r % 2 ? [t.d, t.w] : [t.w, t.d];
export function cells(t, x, y, r) { const [w, d] = span(t, r), out = []; for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) out.push([x + i, y + j]); return out; }
export function border(t, x, y, r) { // direkt angrenzende Felder, ohne Ecken
  const [w, d] = span(t, r), out = [];
  for (let i = 0; i < w; i++) out.push([x + i, y - 1], [x + i, y + d]);
  for (let j = 0; j < d; j++) out.push([x - 1, y + j], [x + w, y + j]);
  return out.filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N);
}
export function occupancy(cfg, b) { const o = new Int32Array(N * N); for (const id in b) { const e = b[id]; for (const [x, y] of cells(cfg.buildings[e.t], e.x, e.y, e.r)) o[at(x, y)] = +id; } return o; }

// ---------- Preise ----------
const off = (v, p) => Math.max(0, Math.round(v * (1 - Math.min(80, p) / 100)));
const isGreen = t => t.cat === 'parks' || t.cat === 'deko';
export function price(cfg, type, fx = {}, role) {
  const t = cfg.buildings[type], R = cfg.balance.roles[role] || {}, green = isGreen(t);
  if (fx.freeTrees && t.nature && t.cat === 'deko') return { coins: 0, gems: 0 };
  return { coins: off(t.cost, green ? (fx.green || 0) + (R.green || 0) : (fx.build || 0) + (R.build || 0)), gems: t.gems || 0 };
}
export function upgradePrice(cfg, b, fx = {}, role) {
  const t = cfg.buildings[b.t]; if (b.lv >= levels(t)) return null;
  return { coins: off(t.cost * cfg.balance.upgradeCost[b.lv - 1], (fx.upgrade || 0) + (cfg.balance.roles[role]?.upgrade || 0)), gems: 0 };
}
export function wayPrice(cfg, kind, water, role) { const w = cfg.balance.ways[kind]; return off(w.cost * (water && kind !== 'water' ? cfg.balance.bridgeFactor : 1), cfg.balance.roles[role]?.ways || 0); }

// ---------- Platzieren ----------
/** null, wenn es passt, sonst der Grund. skip = Gebäude, das gerade versetzt wird */
export function whyNot(cfg, city, occ, type, x, y, r, skip = 0) {
  const t = cfg.buildings[type]; if (!t || t.cat === 'start' || t.cat === 'natur') return 'Das lässt sich nicht bauen.';
  if (t.rank > city.rank) return `Ab Rang ${cfg.ranks[t.rank - 1].name}.`;
  if (t.max && !skip) { let n = 0; for (const id in city.b) if (city.b[id].t === type) n++; if (n >= t.max) return `${t.name} gibt es schon.`; }
  for (const [a, b] of cells(t, x, y, r)) {
    if (!inArea(cfg, city.rank, a, b)) return 'Das liegt außerhalb der Stadt.';
    if (isWater(city.g[at(a, b)])) return 'Hier ist Wasser.';
    if (city.g[at(a, b)]) return 'Hier liegt ein Weg.';
    const o = occ[at(a, b)]; if (o && o !== skip && !cfg.buildings[city.b[o].t].nature) return 'Hier steht schon etwas.';
    if (o && o !== skip && city.b[o].t === type) return 'Hier steht schon so etwas.';
  }
  if (t.water && border(t, x, y, r).filter(([a, b]) => inArea(cfg, city.rank, a, b) && isWater(city.g[at(a, b)])).length < t.water) return t.water > 1 ? `Muss mit ${t.water} Feldern am Wasser liegen.` : 'Muss am Wasser liegen.';
  return null;
}
export function whyNotWay(cfg, city, occ, kind, x, y) {
  const w = cfg.balance.ways[kind]; if (!w) return 'Unbekannter Weg.'; if (w.rank > city.rank) return `Ab Rang ${cfg.ranks[w.rank - 1].name}.`;
  if (!inArea(cfg, city.rank, x, y)) return 'Das liegt außerhalb der Stadt.';
  const o = occ[at(x, y)], g = city.g[at(x, y)]; if (o && !cfg.buildings[city.b[o].t].nature) return 'Hier steht schon etwas.';
  if (kind === 'water' ? isWater(g) : g % 4 === WAY[kind]) return 'Hier liegt das schon.';
  return null;
}
export const wayCode = (g, kind) => kind === 'water' ? G.WATER : WAY[kind] + (isWater(g) ? 4 : 0);
export function hasWay(cfg, city, b) { const t = cfg.buildings[b.t]; return !t.way || border(t, b.x, b.y, b.r).some(([x, y]) => t.way === 2 ? isRoad(city.g[at(x, y)]) : isWay(city.g[at(x, y)])); }

// ---------- Auswertung ----------
const gap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1); // Abstand zweier Strecken auf einer Achse
/** Rechnet aus Gebäuden und Wegen alles Abgeleitete aus. Reine Funktion, wird nach jeder Änderung neu aufgerufen. */
export function derive(cfg, city, fx = {}) {
  const B = cfg.balance, src = [], loud = [], homes = {}, work = [], needs = Object.keys(B.needs).filter(k => B.needs[k].rank <= city.rank);
  const out = { homes, noWay: [], cap: 0, taxBase: 0, trade: 0, jobs: 0, count: 0, by: {}, needs: {}, sat: 0.6, target: 0, perk: 0, src };
  const wsum = needs.reduce((s, k) => s + B.needs[k].weight, 0);
  for (const id in city.b) {
    const b = city.b[id], t = cfg.buildings[b.t], [w, d] = span(t, b.r), lf = B.levelFactor[b.lv - 1], way = hasWay(cfg, city, b);
    out.by[b.t] = (out.by[b.t] || 0) + 1; if (!t.nature && t.cat !== 'deko') out.count++;
    if (!way) { out.noWay.push(+id); if (t.cap) homes[id] = { cap: 0, sat: 0, f: {}, noise: 0, way }; continue; }
    const box = [b.x, b.x + w - 1, b.y, b.y + d - 1];
    if (t.gives) src.push({ id: +id, box, gives: t.gives, k: 1 + (b.lv - 1) * 0.25, r: t.radius + b.lv - 1 + (t.cat === 'parks' ? fx.greenRadius || 0 : 0) });
    if (t.noise) loud.push({ box, n: t.noise, r: t.nradius });
    if (t.tax) out.perk += t.tax * lf;
    if (t.cap) homes[id] = { cap: Math.round(t.cap * lf), coins: t.coins * lf, box, sat: 0, f: {}, noise: 0, way };
    else if (t.coins || t.jobs) { const j = Math.round((t.jobs || 0) * lf); out.jobs += j; work.push({ id: +id, coins: (t.coins || 0) * lf, jobs: j }); }
  }
  const near = (a, s) => { const dx = gap(a[0], a[1], s.box[0], s.box[1]), dy = gap(a[2], a[3], s.box[2], s.box[3]); return dx * dx + dy * dy <= (s.r + 0.3) ** 2; };
  const tot = {}; let satSum = 0;
  for (const id in homes) {
    const h = homes[id]; if (!h.way) continue;
    for (const s of src) if (near(h.box, s)) for (const k in s.gives) h.f[k] = (h.f[k] || 0) + s.gives[k] * s.k;
    for (const s of loud) if (near(h.box, s)) h.noise += s.n;
    h.noise = Math.min(0.3, h.noise); let f = 0;
    for (const k of needs) { h.f[k] = Math.min(1, h.f[k] || 0); f += h.f[k] * B.needs[k].weight; tot[k] = (tot[k] || 0) + h.f[k] * h.cap; }
    h.sat = Math.max(0, Math.min(1, 0.35 + 0.65 * f / wsum - h.noise + (fx.sat || 0) / 100));
    h.want = h.cap * Math.min(1, 0.55 + 0.6 * h.sat); // ab 75 % Zufriedenheit zieht jede Wohnung voll
    out.cap += h.cap; out.target += h.want; satSum += h.sat * h.cap; out.taxBase += h.coins * (0.75 + 0.5 * h.sat);
  }
  out.target = Math.floor(out.target); if (out.cap) out.sat = satSum / out.cap;
  for (const k of needs) out.needs[k] = out.cap ? (tot[k] || 0) / out.cap : 0;
  out.work = work; out.trade = work.reduce((s, w) => s + w.coins, 0);
  return out;
}
/** Münzen pro Minute aus Auswertung, Einwohnerzahl und Boni */
export function income(cfg, D, pop, fx = {}) {
  const workers = Math.floor(pop * cfg.balance.workerShare), staff = D.jobs ? Math.min(1, workers / D.jobs) : 1;
  const tax = D.cap ? D.taxBase * Math.min(1, pop / D.cap) * (1 + ((fx.tax || 0) + D.perk) / 100) : 0;
  const trade = D.trade * (0.25 + 0.75 * staff) * (1 + (fx.trade || 0) / 100);
  return { tax, trade, total: tax + trade, workers, staff };
}
/** Fortschritt zum nächsten Rang: die drei Anteile 0–1, oder null in der Hauptstadt */
export function rankProgress(cfg, city, D) {
  const n = cfg.ranks[city.rank]; if (!n) return null;
  const p = { pop: Math.min(1, city.pop / n.pop), sat: Math.min(1, D.sat * 100 / n.sat), buildings: Math.min(1, D.count / n.buildings) };
  return { ...p, next: n, done: p.pop >= 1 && p.sat >= 1 && p.buildings >= 1, all: (p.pop + p.sat + p.buildings) / 3 };
}

// ---------- Neues Gelände ----------
export function generate(cfg, seed) {
  const R = rng(seed), g = new Array(N * N).fill(0), b = {}, C = N / 2; let id = 1;
  const grid = Array.from({ length: 121 }, R), noise = (x, y) => { const u = x / 4, v = y / 4, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, n = (a, c) => grid[c * 11 + a]; return (n(i, j) * (1 - s) + n(i + 1, j) * s) * (1 - t) + (n(i, j + 1) * (1 - s) + n(i + 1, j + 1) * s) * t; };
  // Zwei Seen: einer taucht ab Dorf auf, der große ab Stadt
  const a = R() * Math.PI * 2, lake = (ang, dist, rad) => { const cx = C + Math.cos(ang) * dist, cy = C + Math.sin(ang) * dist, p = R() * 6; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, w = Math.atan2(dy, dx); if (Math.hypot(dx, dy) < rad * (1 + 0.18 * Math.sin(w * 3 + p) + 0.1 * Math.sin(w * 5 - p))) g[at(x, y)] = G.WATER; } };
  lake(a, 9.5, 2.5); lake(a + 2 + R() * 2, 14.5, 3.8);
  const put = (t, x, y, r = 0) => { b[id++] = { t, x, y, r, lv: 1 }; };
  const c = Math.floor(C);
  for (let i = -3; i <= 2; i++) { g[at(c + i, c)] = G.PATH; if (i > -2) g[at(c, c + i)] = G.PATH; }
  put('zelt', c - 1, c - 1); put('lagerfeuer', c + 1, c - 1); put('fels', c - 2, c + 2); put('gras', c + 2, c + 2); put('gras', c - 3, c - 2); put('blumen', c - 2, c - 1); put('baum', c - 1, c - 2, 2);
  const taken = new Set(Object.values(b).map(e => at(e.x, e.y)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (g[at(x, y)] || taken.has(at(x, y))) continue;
    const d = Math.max(Math.abs(x + 0.5 - C), Math.abs(y + 0.5 - C)); if (d < 3) continue;
    const n = noise(x, y), p = n > 0.62 ? 0.62 : n > 0.5 ? 0.22 : 0.07; if (R() > p) continue;
    const k = R(); put(d < 6 && k < 0.45 ? 'gras' : k < 0.4 ? 'tanne' : k < 0.75 ? 'baum' : k < 0.88 ? 'busch' : k < 0.95 ? 'gras' : 'fels', x, y, Math.floor(R() * 4));
  }
  return { g, b, nextId: id };
}

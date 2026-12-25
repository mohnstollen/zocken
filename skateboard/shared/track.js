// Strecke: aus Geraden und Bögen gebaut (Server), abgetastet alle 2 m, von Server und Browser gleich benutzt.
// Konvention: Fahrtrichtung = (sin h, cos h) in (x, z). Links ist positiv (Querversatz d, Krümmung k, Winkel).
export const DS = 2, START = 30, RUNOUT = 90, SHOULDER = 2;
export const THEMES = ['wein', 'insel', 'herbst', 'canyon', 'stadt', 'alpen'];
// halbe Breite und Länge der Dinge auf der Straße (m)
export const ITEMS = { rampe: { hw: 1.4, len: 3 }, pfeil: { hw: 1.2, len: 3 }, kies: { hw: 1.5, len: 5 }, loch: { hw: 0.6, len: 1.1 }, huetchen: { hw: 0.28, len: 0.5 } };

export const rng = seed => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

function smooth(a, r) { // gleitendes Mittel, erhält die Winkelsumme
  const out = new Float64Array(a.length); let sum = 0;
  for (let i = -r; i < a.length; i++) { sum += (a[i + r] || 0) - (a[i - r - 1] || 0); if (i >= 0) out[i] = sum / (2 * r + 1); }
  return out;
}

export function buildTrack(def) {
  const curv = [], straight = n => { for (let i = 0; i < n; i++) curv.push(0); };
  let hd = 0; straight(START + 15);
  for (const [len, R, to] of def.segs) { straight(len); const ang = (to - hd) * Math.PI / 180, n = Math.max(1, Math.round(Math.abs(ang) * R)); for (let i = 0; i < n; i++) curv.push(ang / n); hd = to; }
  straight(25); const finish = curv.length; straight(RUNOUT);
  const k = smooth(smooth(curv, 4), 4), rnd = rng(def.seed), p1 = rnd() * 6, p2 = rnd() * 6, total = curv.length;
  const T = { id: def.id, name: def.name, theme: def.theme, half: def.half, finish, x: [], y: [], z: [], h: [], k: [], items: [] };
  let x = 0, y = 0, z = 0, h = 0;
  for (let i = 0; i < total; i++) {
    if (i % DS === 0) { T.x.push(+x.toFixed(3)); T.y.push(+y.toFixed(3)); T.z.push(+z.toFixed(3)); T.h.push(+h.toFixed(5)); T.k.push(+k[i].toFixed(6)); }
    const hm = h + k[i] / 2; x += Math.sin(hm); z += Math.cos(hm); h += k[i];
    const g = def.grade * (1 + 0.28 * Math.sin(i / 67 + p1) + 0.14 * Math.sin(i / 29 + p2)), end = clamp((i - finish) / 40, 0, 1); y -= g * (1 - end) + 0.005 * end;
  }
  const low = T.y[T.y.length - 1]; T.y = T.y.map(v => +(v - low).toFixed(3));
  placeItems(T, k, rnd); return T;
}

function placeItems(T, k, rnd) {
  const w = T.half, max = (a, b) => { let m = 0; for (let i = Math.max(0, a); i < b && i < k.length; i++) m = Math.max(m, Math.abs(k[i])); return m; };
  const add = (t, s, d) => T.items.push({ t, s: Math.round(s), d: +d.toFixed(2) }); let lastRamp = -200, s = START + 45, last = '';
  while (s < T.finish - 45) {
    const flat = max(s - 10, s + 20) < 0.006, side = rnd() < 0.5 ? -1 : 1, r = rnd();
    if (flat && max(s - 8, s + 32) < 0.012 && s - lastRamp > 130) { add('rampe', s, side * (w - 2.4) * rnd()); lastRamp = s; last = 'rampe'; s += 45; continue; }
    if (flat && r < 0.34 && last !== 'huetchen') { const c = side * (w * 0.42); for (let i = -1; i <= 1; i++) add('huetchen', s + i * 2.5, c + i * 0.9); last = 'huetchen'; } // höchstens eine Hälfte zu
    else if (flat && r < 0.62) { add('pfeil', s, side * (w - 2) * rnd()); last = 'pfeil'; }
    else if (flat) { add('loch', s, side * (w - 1.8) * rnd()); last = 'loch'; }
    else if (r < 0.4) { const inner = Math.sign(k[s]) || side; add('kies', s, inner * (r < 0.2 ? w - 1.4 : 1.4 - w)); last = 'kies'; }
    else if (r < 0.6) { add('pfeil', s, (Math.sign(k[s]) || side) * (w - 2)); last = 'pfeil'; }
    s += 26 + Math.floor(rnd() * 24);
  }
}

// Zufallsstrecke: Richtung bleibt immer grob bergab, dadurch kreuzt sie sich nie selbst
export function randomDef(seed) {
  const rnd = rng(seed + 977), segs = [], tight = rnd(); let side = rnd() < 0.5 ? -1 : 1, len = 0, hd = 0;
  while (len < 1350) {
    const hairpin = rnd() < 0.15 + tight * 0.5, to = side * Math.round(hairpin ? 68 + rnd() * 16 : 20 + rnd() * 45), R = Math.round(hairpin ? 15 + rnd() * 6 : 18 + rnd() * 34);
    const s = Math.round((hairpin ? 30 + rnd() * 45 : 12 + rnd() * 50) + (segs.length % 4 === 2 ? 45 : 0)); segs.push([s, R, to]); len += s + Math.abs(to - hd) * Math.PI / 180 * R; hd = to; if (rnd() < 0.88) side = -side;
  }
  segs.push([30, 30, 0]);
  return { id: 'zufall-' + seed, name: 'Zufallsstrecke ' + seed, text: 'Jede Nummer eine andere Strecke', theme: THEMES[Math.floor(rnd() * THEMES.length)], grade: 0.08 + rnd() * 0.02, half: 4.5 + rnd(), seed, segs };
}

export class Track {
  constructor(d) {
    Object.assign(this, d); this.n = d.x.length; this.length = (this.n - 1) * DS; this.lim = this.half + SHOULDER - 0.35;
    this.items = [...d.items].sort((a, b) => a.s - b.s);
  }
  lerp(a, s) { const f = clamp(s / DS, 0, this.n - 1.001), i = f | 0; return a[i] + (a[i + 1] - a[i]) * (f - i); }
  curv(s) { return this.lerp(this.k, s); }
  grade(s) { const i = clamp(s / DS | 0, 1, this.n - 3); return (this.y[i - 1] - this.y[i + 2]) / (3 * DS); }
  // Weltposition zu Streckenmeter s und Querversatz d
  pos(s, d = 0, o = {}) { const h = this.lerp(this.h, s); o.h = h; o.x = this.lerp(this.x, s) + Math.cos(h) * d; o.z = this.lerp(this.z, s) - Math.sin(h) * d; o.y = this.lerp(this.y, s); return o; }
  grid(i) { const cols = 3; return { s: START - 3 - Math.floor(i / cols) * 2.6, d: (i % cols - 1) * (this.half * 0.6) }; }
}

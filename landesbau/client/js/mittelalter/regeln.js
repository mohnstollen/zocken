// Spielregeln fürs Mittelalter: Land, Wirtschaft, Bauen, Zeit. Ohne Grafik und ohne Browser,
// damit Tests (und später ein Server für mehrere Leute) dieselben Regeln benutzen können.
import { feld } from '../karte.js';
import { ERZ, GEBIETE, NAMEN, START } from './inhalt.js';
import { AUFTRAEGE } from './auftraege.js';
import { EREIGNISSE } from './ereignisse.js';

export const GUETER = ['nahrung', 'holz', 'stein', 'silber'];
export const STUFEN = ['Dorf', 'Stadt', 'Stadt mit Mauer', 'Große Stadt'];
/** Baukosten je Werkzeug; Wege rechnen je Feld */
export const ART = {
  dorf: { name: 'Dorf', kosten: { nahrung: 30, holz: 25, silber: 8 }, kurz: 'Menschen und Äcker', tipp: 'Tippe auf ein helles Feld. Viele Äcker ringsum sind gut.' },
  roden: { name: 'Roden', kosten: { nahrung: 8 }, gibt: { holz: 15 }, kurz: 'Wald wird Acker, bringt Holz', tipp: 'Tippe auf ein Waldfeld am Waldrand.' },
  forst: { name: 'Holzfäller', kosten: { holz: 10, silber: 15 }, kurz: 'jedes Jahr Holz', tipp: 'Tippe auf ein Feld mit viel Wald ringsum.' },
  weg: { name: 'Weg', kosten: { holz: 2, silber: 1 }, kurz: 'verbindet zwei Orte', tipp: 'Tippe auf den ersten Ort.' },
  erz: { name: 'Erzsucher', kosten: { silber: 15 }, kurz: 'findet Silber und Zinn', tipp: 'Schicke den Sucher ins Bergland. Er meldet auch Spuren.' },
  mine: { name: 'Bergwerk', kosten: { holz: 40, stein: 10, silber: 30 }, kurz: 'nur auf einem Fund', tipp: 'Tippe auf einen Erzfund.' },
  stein: { name: 'Steinbruch', kosten: { holz: 25, silber: 20 }, kurz: 'jedes Jahr Stein', tipp: 'Stein gibt es im Hügelland und Gebirge.' },
  burg: { name: 'Burg', kosten: { holz: 30, stein: 50, silber: 45 }, kurz: 'schützt Orte und Wege', tipp: 'Tippe auf ein Feld. Der Kreis zeigt den Schutz.' },
  kloster: { name: 'Kloster', kosten: { holz: 40, stein: 45, silber: 50 }, kurz: 'bessere Ernte, rodet Wald', tipp: 'Klöster brauchen Abstand voneinander.' },
  muehle: { name: 'Mühle', kosten: { holz: 25, stein: 10, silber: 15 }, kurz: 'mehr Nahrung am Fluss', tipp: 'Tippe auf ein Feld am Fluss in der Nähe von Äckern.' },
};
export const AUSBAU = [null,
  { kosten: { holz: 50, stein: 30, silber: 40 }, ew: 300, name: 'Stadtrecht verleihen' },
  { kosten: { holz: 40, stein: 100, silber: 60 }, ew: 1400, name: 'Stadtmauer bauen' },
  { kosten: { holz: 80, stein: 160, silber: 150 }, ew: 3500, name: 'Zur großen Stadt ausbauen' }];
export const GEBIET_PREIS = [null, { silber: 160, ew: 15000 }, { silber: 320, ew: 34000 }, { silber: 480, ew: 44000 }, { silber: 640, ew: 56000 }];
export const ERNTE = 4.6, HAENDLER = [0, 2, 3, 4];
/** Beim Händler: 20 Stück kosten so viel Silber */
export const KAUF = { nahrung: 12, holz: 18, stein: 28 };
const WEITE = { burg: 7, mauer: 5, muehle: 2.6, kloster: 3.6 }, PLATZ = [0, 2000, 5000, 12000], WEG_MAX = 17;
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));

const dreh = (a, b, c, d, e, f) => (c - a) * (f - b) - (e - a) * (d - b);
/** Kreuzt die Strecke p-q das Flussstück s? */
const quert = (s, px, py, qx, qy) => dreh(s[0], s[1], s[2], s[3], px, py) * dreh(s[0], s[1], s[2], s[3], qx, qy) <= 0 && dreh(px, py, qx, qy, s[0], s[1]) * dreh(px, py, qx, qy, s[2], s[3]) < 0;

/** Unveränderliche Eigenschaften der Landschaft, je Feld von 2,5 km */
export class Land {
  constructor(karte, epoche) {
    const k = this.k = karte, W = this.W = k.W, H = this.H = k.H, n = W * H; this.drin = new Uint8Array(n); this.hoch = new Float32Array(n); this.wald0 = new Uint8Array(n); this.fluss = new Uint8Array(n); this.gut = new Float32Array(n); this.steinig = new Uint8Array(n); this.gebiet = new Int8Array(n).fill(-1);
    const seed = []; GEBIETE.forEach((g, i) => { for (const o of g.orte) { const p = Array.isArray(o) ? feld(...o) : (q => [q.x, q.y])(k.orte.find(p => p.id === o)); seed.push([...p, i]); } });
    for (const f of k.d.fluss) for (let i = 0; i + 3 < f.l.length; i += 2) { const [a, b, c, d] = f.l.slice(i, i + 4), m = Math.ceil(Math.hypot(c - a, d - b) / 0.15); for (let q = 0; q <= m; q++) { const t = Math.floor(b + (d - b) * q / m) * W + Math.floor(a + (c - a) * q / m); if (t >= 0 && t < n) this.fluss[t] = Math.max(this.fluss[t], f.b); } }
    const [lx, ly] = feld(13.27, 51.2), [sx, sy] = feld(14.12, 50.93), [rx, ry] = feld(12.77, 51.03);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const f = y * W + x, cx = x + 0.5, cy = y + 0.5; if (!k.innen(cx, cy)) continue; this.drin[f] = 1; const m = this.hoch[f] = k.meter(cx, cy); let w = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (k.decke.m[(y * 2 + b) * k.gw + x * 2 + a] === 'w') w++; this.wald0[f] = w >= 2 ? 1 : 0;
      let d = 1e9; for (const [a, b, g] of seed) { const e = Math.hypot(a - cx, b - cy); if (e < d) { d = e; this.gebiet[f] = g; } }
      this.gut[f] = klemme(1.2 - (m - 130) / 720 + (Math.hypot(cx - lx, (cy - ly) * 1.2) < 5 ? 0.25 : 0) - (this.wald0[f] && m < 180 ? 0.3 : 0), 0.3, 1.3); this.steinig[f] = m >= 270 || Math.hypot(cx - sx, cy - sy) < 5 || Math.hypot(cx - rx, cy - ry) < 1.6 ? 1 : 0;
    }
    // Große Flüsse je Feld, damit die Wegsuche Brücken vermeidet, wo es geht
    this.strom = new Map(); for (const f of k.d.fluss) if (f.b >= 3) for (let i = 0; i + 3 < f.l.length; i += 2) { const s = [f.l[i], f.l[i + 1], f.l[i + 2], f.l[i + 3], f.b]; for (let y = Math.floor(Math.min(s[1], s[3]) - 0.6); y <= Math.max(s[1], s[3]) + 0.6; y++) for (let x = Math.floor(Math.min(s[0], s[2]) - 0.6); x <= Math.max(s[0], s[2]) + 0.6; x++) { const t = y * W + x; if (!this.strom.has(t)) this.strom.set(t, []); this.strom.get(t).push(s); } }
    this.erz = ERZ.map(e => { const [x, y] = feld(e.lon, e.lat); return { ...e, f: Math.floor(y) * W + Math.floor(x) }; });
    this.alt = this.altwege(epoche); this.stadtnamen = k.orte.filter(o => !o.ep.includes('m') && !o.punkt && o.erst && o.id !== 'freital');
  }
  mitte(f) { return [f % this.W + 0.5, Math.floor(f / this.W) + 0.5]; }
  /** Felder im Quadrat mit Abstand r */
  um(f, r) { const o = [], x = f % this.W, y = Math.floor(f / this.W); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if ((a || b) && x + a >= 0 && x + a < this.W && y + b >= 0 && y + b < this.H) { const t = (y + b) * this.W + x + a; if (this.drin[t]) o.push(t); } return o; }
  weit(a, b) { return Math.hypot(a % this.W - b % this.W, Math.floor(a / this.W) - Math.floor(b / this.W)); }
  boden(f) { const g = this.gut[f]; return g >= 1.1 ? 'sehr gut' : g >= 0.85 ? 'gut' : g >= 0.6 ? 'mittel' : 'karg'; }
  /** Die überlieferten Handelsstraßen, zerlegt in Stücke zwischen je zwei Orten */
  altwege(epoche) {
    const o = [], { k } = this, linien = k.d.wege.m; epoche.wege.forEach(([n, ...st], w) => {
      const l = linien[w].l, m = l.length / 2, nah = (x, y, ab) => { let b = ab, d = 1e9; for (let i = ab; i < m; i++) { const e = Math.hypot(l[i * 2] - x, l[i * 2 + 1] - y); if (e < d) { d = e; b = i; } } return b; }; let v = 0;
      const p = st.map((s, i) => { if (typeof s !== 'string') return { i: i ? m - 1 : 0 }; const q = k.orte.find(o => o.id === s); return { id: s, i: v = i ? nah(q.x, q.y, v) : 0, q }; });
      for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], z = l.slice(a.i * 2, b.i * 2 + 2); if (a.q) z.unshift(a.q.x, a.q.y); if (b.q) z.push(b.q.x, b.q.y); o.push({ n, a: a.id, b: b.id, l: z }); }
    }); return o;
  }
  /** Bequemster Weg über das Gelände (wie in werkzeug/karte.py): Steigungen zählen mehrfach */
  pfad(x0, y0, x1, y1) {
    const { k } = this, S = k.S, w = k.gw + 1, h = k.d.hoehe, a = Math.round(y0 * S) * w + Math.round(x0 * S), b = Math.round(y1 * S) * w + Math.round(x1 * S), best = new Map([[a, 0]]), von = new Map(), q = [[0, a]], fest = i => { const x = i % w, y = Math.floor(i / w); for (const [c, d] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const m = x + c, n = y + d; if (m >= 0 && n >= 0 && m < k.gw && n < k.gh && k.maske[n * k.gw + m]) return true; } return false; }, zx = b % w, zy = Math.floor(b / w);
    const N = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]], rein = e => { let i = q.length; q.push(e); while (i) { const p = (i - 1) >> 1; if (q[p][0] <= e[0]) break; q[i] = q[p]; i = p; } q[i] = e; }, raus = () => { const t = q[0], e = q.pop(); if (q.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= q.length) break; if (c + 1 < q.length && q[c + 1][0] < q[c][0]) c++; if (q[c][0] >= e[0]) break; q[i] = q[c]; i = c; } q[i] = e; } return t; };
    while (q.length) { const [, i] = raus(); if (i === b) break; const x = i % w, y = Math.floor(i / w), c = best.get(i); for (const [dx, dy] of N) { const X = x + dx, Y = y + dy, j = Y * w + X; if (X < 0 || Y < 0 || X > k.gw || Y > k.gh || j !== b && !fest(j)) continue; const d = Math.hypot(dx, dy), m = c + d * (1 + (Math.abs(h[j] - h[i]) / d / 22) ** 1.5) + (this.strom.get(Math.floor((y + Y) / 2 / S) * k.W + Math.floor((x + X) / 2 / S))?.some(s => quert(s, x / S, y / S, X / S, Y / S)) ? 9 : 0); if (m < (best.get(j) ?? 1e9)) { best.set(j, m); von.set(j, i); rein([m + Math.hypot(X - zx, Y - zy), j]); } } }
    if (!von.has(b)) return null; let l = [], i = b; while (i !== a) { l.push([i % w / S, Math.floor(i / w) / S]); i = von.get(i); } l.push([x0, y0]); l.reverse(); l[l.length - 1] = [x1, y1];
    for (let r = 0; r < 2; r++) { const o = [l[0]]; for (let i = 0; i + 1 < l.length; i++) { const [p, q] = [l[i], l[i + 1]]; o.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); } o.push(l[l.length - 1]); l = o; }
    return l.filter((p, i) => i % 2 === 0 || i === l.length - 1).flat().map(v => Math.round(v * 100) / 100);
  }
  /** Große Flüsse, die ein Weg überquert (gerade Zahl von Schnitten heißt: gleiches Ufer): Liste der Breiten */
  bruecken(l) { const o = []; for (const f of this.k.d.fluss) if (f.b >= 3) { let n = 0; for (let i = 0; i + 3 < f.l.length; i += 2) for (let j = 0; j + 3 < l.length; j += 2) if (quert([f.l[i], f.l[i + 1], f.l[i + 2], f.l[i + 3]], l[j], l[j + 1], l[j + 2], l[j + 3])) n++; if (n % 2) o.push(f.b); } return o; }
}
export const laenge = l => { let s = 0; for (let i = 0; i + 3 < l.length; i += 2) s += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); return s; };

// ---------- Spielstand ----------
export function neu(land, seed = Math.floor(Math.random() * 1e9)) {
  const st = { v: 1, id: Math.random().toString(36).slice(2, 10), seed, monat: 0, gut: { nahrung: 110, holz: 70, stein: 15, silber: 80 }, gebiete: [0], frei: ['dorf', 'roden'], orte: [], bauten: [], wege: [], gerodet: [], auftrag: 0, funde: [], sucher: [], chronik: [], offen: null, naechst: 20, nr: 1, extra: { mine: 0 }, stat: { roden: 0, dorf: 0, weg: 0, erz: 0 }, gesehen: [], sieg: 0 };
  for (const [id, stufe, ew] of START.orte) { const o = land.k.orte.find(o => o.id === id); st.orte.push({ i: st.nr++, k: id, name: o.namen?.m || o.name, f: Math.floor(o.y) * land.W + Math.floor(o.x), x: +o.x.toFixed(2), y: +o.y.toFixed(2), st: stufe, ew }); }
  for (const [name, lon, lat, ew] of START.doerfer) { const [x, y] = feld(lon, lat); st.orte.push({ i: st.nr++, name, f: Math.floor(y) * land.W + Math.floor(x), x: +x.toFixed(2), y: +y.toFixed(2), st: 0, ew }); }
  for (const id of START.kloester) { const o = land.k.orte.find(o => o.id === id); st.bauten.push({ i: st.nr++, k: id, art: 'kloster', name: o.namen?.m || o.name, f: Math.floor(o.y) * land.W + Math.floor(o.x), x: +o.x.toFixed(2), y: +o.y.toFixed(2) }); }
  const nr = id => id ? st.orte.find(o => o.k === id)?.i : 0; for (const w of land.alt) st.wege.push({ i: st.nr++, n: w.n, a: nr(w.a) ?? 0, b: nr(w.b) ?? 0, l: w.l.map(v => +v.toFixed(2)) });
  notiz(st, 'Du übernimmst die Mark Meißen.'); return st;
}
const zufall = st => { st.seed = (st.seed * 1103515245 + 12345) % 2147483648; return st.seed / 2147483648; };
export const notiz = (st, t) => { st.chronik.push([st.monat, t]); if (st.chronik.length > 120) st.chronik.splice(1, 1); };
export const datum = m => `${['Winter', 'Frühling', 'Sommer', 'Herbst'][Math.floor((m % 12 + 1) / 3) % 4]} ${1200 + Math.floor(m / 12)}`;
export const reicht = (st, k) => Object.entries(k).every(([g, n]) => st.gut[g] >= n);
const zahle = (st, k, s = -1) => { for (const [g, n] of Object.entries(k)) st.gut[g] = Math.max(0, st.gut[g] + s * n); };

/** Alles, was sich aus dem Spielstand ergibt: Äcker, Schutz, Handel, Erträge je Jahr */
export function rechne(st, land) {
  const mein = f => st.gebiete.includes(land.gebiet[f]), gerodet = new Set(st.gerodet), wald = f => land.wald0[f] === 1 && !gerodet.has(f), orte = st.orte.filter(o => mein(o.f)), bauten = st.bauten.filter(b => mein(b.f)), voll = new Map(), acker = new Map(), je = new Map();
  for (const o of st.orte) voll.set(o.f, o); for (const b of st.bauten) voll.set(b.f, b);
  for (const o of orte) for (const f of land.um(o.f, 1)) { if (wald(f) || voll.has(f) || !mein(f)) continue; const v = acker.get(f); if (!v || land.weit(o.f, f) < land.weit(v.f, f) - 0.01) acker.set(f, o); }
  const kl = bauten.filter(b => b.art === 'kloster'), mu = bauten.filter(b => b.art === 'muehle'), nah = (l, f, r) => l.some(b => land.weit(b.f, f) <= r), wehr = [...bauten.filter(b => b.art === 'burg').map(b => [b.f, WEITE.burg]), ...orte.filter(o => o.st >= 2 || /burg|dom/.test(bau(land, o))).map(o => [o.f, WEITE.mauer])], sicher = f => wehr.some(([w, r]) => land.weit(w, f) <= r);
  const wege = st.wege.filter(w => [w.a, w.b].every(i => !i || orte.some(o => o.i === i)) && (w.a || w.b)), P = { nahrung: [0, 0], holz: 0, stein: 0, steuer: 0, handel: 0, mine: 0, fern: 0, burg: 0 }, finde = new Map(st.orte.map(o => [o.i, o]));
  for (const o of orte) je.set(o.i, { acker: 0, ernte: 0, wege: 0, handel: 0, sicher: sicher(o.f), muehle: nah(mu, o.f, WEITE.muehle), kloster: nah(kl, o.f, WEITE.kloster), platz: 0 });
  for (const [f, o] of acker) { const j = je.get(o.i); j.acker++; j.ernte += land.gut[f] * ERNTE; }
  const handel = new Map(), nutzt = new Map(), L = []; for (const w of wege) { const a = finde.get(w.a), b = finde.get(w.b), lang = laenge(w.l); for (const o of [a, b]) if (o) je.get(o.i).wege++; if (!a || !b) { handel.set(w.i, 6); P.fern += 6; continue; } if (!a.st || !b.st) { handel.set(w.i, 0); continue; } const s = sicher(a.f) && sicher(b.f), v = (2 + 0.11 * Math.sqrt(Math.min(a.ew, b.ew)) * Math.min(lang, 14) / 7) * (s ? 1 : 0.6); L.push([v, w, a, b]); }
  // Jede Stadt kann nur begrenzt viele Handelswege nutzen: die besten zählen
  for (const [v, w, a, b] of L.sort((p, q) => q[0] - p[0])) { const na = nutzt.get(a) || 0, nb = nutzt.get(b) || 0; if (na >= HAENDLER[a.st] || nb >= HAENDLER[b.st]) { handel.set(w.i, 0); continue; } nutzt.set(a, na + 1); nutzt.set(b, nb + 1); handel.set(w.i, v); P.handel += v; for (const o of [a, b]) { const j = je.get(o.i); j.handel += v / 2; j.nutzt = (j.nutzt || 0) + 1; } }
  let ew = 0; for (const o of orte) { const j = je.get(o.i); j.ernte *= (j.muehle ? 1.25 : 1) * (j.kloster ? 1.15 : 1) * Math.min(1, o.ew / Math.max(1, 45 * j.acker)); j.isst = o.ew / 40; P.nahrung[0] += j.ernte; P.nahrung[1] -= j.isst; P.steuer += o.ew * (o.st ? 0.005 : 0.0025); j.platz = o.st ? PLATZ[o.st] : 160 + 55 * j.acker; ew += o.ew; if (bau(land, o).includes('silber')) P.mine += 28; }
  const ertrag = new Map(); for (const b of bauten) { let v = 0; if (b.art === 'forst') P.holz += v = 2 * land.um(b.f, 1).filter(wald).length; else if (b.art === 'stein') P.stein += v = 14; else if (b.art === 'mine') P.mine += v = land.erz.find(e => e.id === b.erz).ertrag + 4 * st.extra.mine; else if (b.art === 'burg') P.burg -= v = 3; ertrag.set(b.i, v); }
  const posten = { nahrung: [['Ernte', P.nahrung[0]], ['Essen', P.nahrung[1]]], holz: [['Holzfäller', P.holz]], stein: [['Steinbrüche', P.stein]], silber: [['Steuern', P.steuer], ['Handel auf den Wegen', P.handel], ['Fernhandel', P.fern], ['Bergwerke', P.mine], ['Burgen erhalten', P.burg]] }, jahr = {}; for (const g of GUETER) { posten[g] = posten[g].filter(p => Math.round(p[1])); jahr[g] = posten[g].reduce((s, p) => s + p[1], 0); }
  return { mein, wald, orte, bauten, voll, acker, je, wege, handel, sicher, ertrag, posten, jahr, ew: Math.round(ew), staedte: orte.filter(o => o.st).length };
}
/** Überlieferte Bauwerke eines Ortes, z. B. 'dom mauer' */
export const bau = (land, o) => o.k ? (land.kb ||= new Map(land.k.orte.map(q => [q.id, q.bau?.m || '']))).get(o.k) : '';

// ---------- Bauen ----------
export function kosten(st, art) { const k = { ...ART[art].kosten }; if (art === 'dorf') k.silber += 2 * st.stat.dorf; return k; }
/** Darf hier gebaut werden? null = ja, sonst der Grund */
export function warumNicht(st, land, d, art, f) {
  if (!land.drin[f]) return 'Das liegt außerhalb.'; if (!d.mein(f)) return 'Dieses Gebiet gehört noch nicht dazu.'; if (d.voll.has(f)) return 'Hier steht schon etwas.'; const um = land.um(f, 1);
  if (art === 'roden') return !d.wald(f) ? 'Hier ist kein Wald.' : um.some(t => !d.wald(t)) ? null : 'Rode vom Waldrand aus.';
  if (art === 'dorf') { if (d.wald(f)) return 'Hier steht Wald. Rode ihn zuerst.'; if (st.orte.some(o => Math.max(Math.abs(o.f % land.W - f % land.W), Math.abs(Math.floor(o.f / land.W) - Math.floor(f / land.W))) < 2)) return 'Zu nah am nächsten Ort.'; return aecker(land, d, f).length < 2 ? 'Zu wenig freies Ackerland ringsum.' : null; }
  if (art === 'forst') return um.filter(d.wald).length < 3 ? 'Zu wenig Wald ringsum.' : null; if (art === 'stein') return land.steinig[f] ? null : 'Hier liegt kein guter Stein.';
  if (art === 'muehle') return !land.fluss[f] ? 'Eine Mühle braucht einen Fluss.' : d.orte.some(o => land.weit(o.f, f) <= WEITE.muehle && !d.je.get(o.i).muehle) ? null : 'Kein Ort in der Nähe, der eine Mühle braucht.';
  if (art === 'kloster') return st.bauten.some(b => b.art === 'kloster' && land.weit(b.f, f) < 6) ? 'Zu nah am nächsten Kloster.' : null; if (art === 'erz') return land.hoch[f] < 220 ? 'Suche weiter oben im Bergland.' : st.sucher.length ? 'Der Sucher ist noch unterwegs.' : null;
  if (art === 'mine') return st.funde.some(id => land.erz.find(e => e.id === id).f === f) ? null : 'Hier wurde kein Erz gefunden.'; return null;
}
export const aecker = (land, d, f) => land.um(f, 1).filter(t => !d.wald(t) && !d.voll.has(t) && d.mein(t) && (!d.acker.has(t) || land.weit(d.acker.get(t).f, t) > land.weit(f, t)));
/** Kurze Vorschau, was ein Bau hier bringt */
export function vorschau(st, land, d, art, f) {
  if (art === 'dorf') { const a = aecker(land, d, f), e = a.reduce((s, t) => s + land.gut[t] * ERNTE, 0); return `Boden: ${land.boden(f)}. ${a.length} Äcker geben später bis zu ${Math.round(e)} Nahrung im Jahr.`; } if (art === 'roden') return `Boden: ${land.boden(f)}. Bringt sofort 15 Holz.`;
  if (art === 'forst') return `${2 * land.um(f, 1).filter(d.wald).length} Holz im Jahr.`; if (art === 'stein') return '14 Stein im Jahr.'; if (art === 'mine') return `${land.erz.find(e => e.f === f)?.ertrag} Silber im Jahr.`;
  if (art === 'burg') { const n = d.orte.filter(o => !d.je.get(o.i).sicher && land.weit(o.f, f) <= WEITE.burg).length; return `Schützt ${n} ${n === 1 ? 'Ort' : 'Orte'} neu. Kostet 3 Silber im Jahr.`; } if (art === 'muehle') return `${d.orte.filter(o => land.weit(o.f, f) <= WEITE.muehle).map(o => o.name).join(', ')}: ein Viertel mehr Ernte.`;
  if (art === 'kloster') { const n = d.orte.filter(o => land.weit(o.f, f) <= WEITE.kloster).length; return `Bessere Ernte für ${n} ${n === 1 ? 'Ort' : 'Orte'}. Die Mönche roden jedes Jahr ein Feld.`; } if (art === 'erz') return 'Dauert zwei Monate.'; return '';
}
export const reichweite = art => WEITE[art] || 0;
/** Plan für einen Weg zwischen zwei Orten: Linie, Kosten, Brücken oder ein Grund, warum es nicht geht */
export function wegplan(st, land, d, a, b) {
  if (a.i === b.i) return { grund: 'Wähle einen zweiten Ort.' }; if (st.wege.some(w => w.a === a.i && w.b === b.i || w.a === b.i && w.b === a.i)) return { grund: 'Diese Orte sind schon verbunden.' }; if (Math.hypot(a.x - b.x, a.y - b.y) > WEG_MAX - 2) return { grund: 'Das ist zu weit. Baue über einen Ort dazwischen.' };
  const l = land.pfad(a.x, a.y, b.x, b.y); if (!l) return { grund: 'Hier findet sich kein Weg.' }; const L = laenge(l), br = land.bruecken(l), stein = br.reduce((s, x) => s + (x >= 5 ? 14 : 6), 0); if (L > WEG_MAX) return { grund: 'Das ist zu weit. Baue über einen Ort dazwischen.' };
  return { l, laenge: L, bruecken: br.length, kosten: { holz: Math.ceil(L * 2), ...(stein ? { stein } : {}), silber: Math.ceil(L) } };
}
export function ausbau(st, land, d, o) { const a = AUSBAU[o.st + 1]; if (!a) return null; const j = d.je.get(o.i); return { ...a, grund: o.ew < a.ew ? `Dafür müssen hier ${a.ew.toLocaleString('de-DE')} Menschen leben.` : !j.wege ? 'Der Ort braucht zuerst einen Weg.' : null }; }

/** Name für ein neues Dorf: ein echter späterer Ort in der Nähe oder ein typischer Dorfname */
export function dorfname(st, land, f) {
  const [x, y] = land.mitte(f), da = new Set(st.orte.map(o => o.name)); let b = null, bd = 1.7; for (const o of land.stadtnamen) { const e = Math.hypot(o.x - x, o.y - y); if (e < bd && !da.has(o.name)) { bd = e; b = o; } } if (b) return { name: b.name, echt: b.erst[0], id: b.id };
  const [A, B] = land.wald0[f] ? NAMEN.wald : NAMEN.offen; for (let i = 0; i < 200; i++) { const n = A[Math.floor(zufall(st) * A.length)] + B[Math.floor(zufall(st) * B.length)]; if (!da.has(n)) return { name: n }; } return { name: 'Neudorf ' + st.nr };
}

/** Eine Handlung ausführen. Gibt { fehler } oder { ok, … } zurück. */
export function handle(st, land, h) {
  const d = rechne(st, land), nein = fehler => ({ fehler }), ort = i => d.orte.find(o => o.i === i);
  if (h.t === 'bau') {
    const { art, f } = h; if (!ART[art] || art === 'weg' || !st.frei.includes(art)) return nein('Das geht noch nicht.'); const g = warumNicht(st, land, d, art, f); if (g) return nein(g); const k = kosten(st, art); if (!reicht(st, k)) return nein('Dafür fehlt noch etwas.'); zahle(st, k); const [x, y] = land.mitte(f);
    if (art === 'roden') { st.gerodet.push(f); zahle(st, ART.roden.gibt, 1); st.stat.roden++; return { ok: true }; } if (art === 'erz') { st.sucher.push({ f, bis: st.monat + 2 }); st.stat.erz++; return { ok: true }; }
    if (art === 'dorf') { const n = dorfname(st, land, f), o = { i: st.nr++, name: n.name, f, x, y, st: 0, ew: 90, neu: st.monat, ...(n.echt ? { echt: n.echt } : {}) }; st.orte.push(o); st.stat.dorf++; notiz(st, `${o.name} wird gegründet.`); return { ok: true, ort: o }; }
    const b = { i: st.nr++, art, f, x, y, neu: st.monat }; if (art === 'mine') { b.erz = land.erz.find(e => e.f === f).id; st.funde = st.funde.filter(i => i !== b.erz); b.name = land.erz.find(e => e.id === b.erz).name; notiz(st, `Das Bergwerk ${b.name} nimmt die Arbeit auf.`); } st.bauten.push(b); if (art === 'burg' || art === 'kloster') notiz(st, `Eine neue ${art === 'burg' ? 'Burg' : 'Klosteranlage'} entsteht.`); return { ok: true, bau: b };
  }
  if (h.t === 'weg') { const a = ort(h.a), b = ort(h.b); if (!a || !b || !st.frei.includes('weg')) return nein('Das geht noch nicht.'); const p = wegplan(st, land, d, a, b); if (p.grund) return nein(p.grund); if (!reicht(st, p.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, p.kosten); st.wege.push({ i: st.nr++, a: a.i, b: b.i, l: p.l, br: p.bruecken }); st.stat.weg++; notiz(st, `Ein Weg verbindet ${a.name} und ${b.name}.`); return { ok: true }; }
  if (h.t === 'ausbau') { const o = ort(h.i); if (!o) return nein('Das geht hier nicht.'); const a = ausbau(st, land, d, o); if (!a) return nein('Mehr geht nicht.'); if (a.grund) return nein(a.grund); if (!reicht(st, a.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, a.kosten); o.st++; notiz(st, o.st === 1 ? `${o.name} wird Stadt.` : o.st === 2 ? `${o.name} bekommt eine Mauer.` : `${o.name} ist jetzt eine große Stadt.`); return { ok: true, ort: o }; }
  if (h.t === 'gebiet') { const p = gebietpreis(st), g = h.g; if (!GEBIETE[g] || st.gebiete.includes(g) || !p || !st.frei.includes('gebiet')) return nein('Das geht noch nicht.'); if (d.ew < p.ew) return nein(`Dafür müssen ${p.ew.toLocaleString('de-DE')} Menschen in deinem Land leben.`); if (st.gut.silber < p.silber) return nein('Dafür fehlt noch Silber.'); st.gut.silber -= p.silber; st.gebiete.push(g); notiz(st, `${GEBIETE[g].name} gehört nun dazu.`); return { ok: true }; }
  if (h.t === 'abriss') { const i = st.bauten.findIndex(b => b.i === h.i && !b.k && b.art !== 'mine'), w = st.wege.findIndex(w => w.i === h.i && !w.n); if (i >= 0) { zahle(st, Object.fromEntries(Object.entries(ART[st.bauten[i].art].kosten).map(([g, n]) => [g, Math.floor(n / 2)])), 1); st.bauten.splice(i, 1); return { ok: true }; } if (w >= 0) { st.wege.splice(w, 1); return { ok: true }; } return nein('Das bleibt stehen.'); }
  if (h.t === 'kauf') { const p = KAUF[h.g]; if (!p || !st.frei.includes('kauf')) return nein('Das geht noch nicht.'); if (st.gut.silber < p) return nein('Dafür fehlt noch Silber.'); if (st.gut[h.g] + 20 > speicher(d)) return nein('Der Speicher ist voll.'); st.gut.silber -= p; st.gut[h.g] += 20; return { ok: true }; }
  if (h.t === 'wahl') { const e = EREIGNISSE.find(e => e.id === st.offen?.id); if (!e) return nein('Vorbei.'); const w = e.wahl(st.offen)[h.w]; if (!w) return nein('Vorbei.'); if (w.kosten && !reicht(st, w.kosten)) return nein('Dafür fehlt noch etwas.'); if (w.kosten) zahle(st, w.kosten); if (w.gibt) zahle(st, w.gibt, 1); w.tu?.(st, d, st.offen); const o = st.offen; st.offen = null; st.naechst = st.monat + 15 + Math.floor(zufall(st) * 12); notiz(st, `${e.titel(o)}: ${w.t}`); return { ok: true, folge: w.folge }; }
  return nein('Unbekannt.');
}
export const gebietpreis = st => GEBIET_PREIS[st.gebiete.length] || null;

/** So viel passt in die Speicher; was darüber hinausgeht, kaufen Händler auf (15 für 1 Silber) */
export const speicher = d => 300 + 40 * d.staedte;
/** Ein Monat vergeht. Gibt Meldungen zurück: { art, text, f } */
export function monat(st, land) {
  if (st.offen) return []; let d = rechne(st, land); const M = [], sag = (art, text, mehr) => M.push({ art, text, ...mehr }); st.monat++; for (const g of GUETER) st.gut[g] = Math.max(0, st.gut[g] + d.jahr[g] / 12); const S = speicher(d); for (const g of ['nahrung', 'holz', 'stein']) if (st.gut[g] > S) { st.gut.silber += (st.gut[g] - S) / 15; st.gut[g] = S; } const hunger = st.gut.nahrung <= 0 && d.jahr.nahrung < 0; if (hunger && !st.hunger) sag('schlecht', 'Die Vorräte sind leer. Gründe Dörfer oder baue Mühlen.'); st.hunger = hunger;
  for (const o of d.orte) { const j = d.je.get(o.i); if (hunger) { o.ew = Math.max(60, o.ew * (o.st ? 0.994 : 0.998)); continue; } if (o.ew >= j.platz) { o.ew = Math.max(j.platz, o.ew * 0.997); continue; } o.ew = Math.min(j.platz, o.ew + (o.ew * (o.st ? 0.05 : 0.15) * (1 - o.ew / j.platz) + 12) / 12 * (j.sicher ? 1 : 0.6) * (o.st && !j.wege ? 0.4 : 1)); }
  for (const s of st.sucher.filter(s => s.bis <= st.monat)) sag(...suche(st, land, s.f)); st.sucher = st.sucher.filter(s => s.bis > st.monat);
  if (st.monat % 12 === 3) for (const b of d.bauten) if (b.art === 'kloster') { const z = land.um(b.f, 2).filter(f => d.mein(f) && d.wald(f) && !d.voll.has(f) && land.um(f, 1).some(t => !d.wald(t) || t === b.f)); if (z.length) { const f = z.sort((p, q) => land.weit(p, b.f) - land.weit(q, b.f) || land.gut[q] - land.gut[p])[0]; st.gerodet.push(f); st.gut.holz += 8; } }
  d = rechne(st, land); const a = AUFTRAEGE[st.auftrag]; if (a) { const [h, n] = a.stand(st, d, land); if (h >= n) { zahle(st, a.lohn || {}, 1); for (const f of a.frei || []) if (!st.frei.includes(f)) st.frei.push(f); st.auftrag++; notiz(st, `Geschafft: ${a.titel}`); sag('auftrag', a.titel, { a: st.auftrag - 1 }); if (st.auftrag === AUFTRAEGE.length) { st.sieg = st.monat; sag('sieg', ''); } } }
  if (st.monat >= st.naechst && !st.offen) { const L = EREIGNISSE.filter(e => st.monat >= (e.ab || 0) && !(st.gesehen.slice(-5).includes(e.id))).map(e => [e, e.wann(st, d, land, () => zufall(st))]).filter(([e, w]) => w && e.wahl(w).some(x => !x.kosten || reicht(st, x.kosten))); if (L.length) { const [e, w] = L[Math.floor(zufall(st) * L.length)]; st.offen = { id: e.id, ...w }; st.gesehen.push(e.id); sag('ereignis', ''); } else st.naechst = st.monat + 6; }
  return M;
}
const RICHT = ['Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden', 'Nordosten'];
function suche(st, land, f) {
  let b = null, bd = 1e9; for (const e of land.erz) { if (st.funde.includes(e.id) || st.bauten.some(x => x.erz === e.id)) continue; const w = land.weit(e.f, f); if (w < bd) { bd = w; b = e; } }
  if (b && bd <= 2.3 && st.gebiete.includes(land.gebiet[b.f])) { st.funde.push(b.id); notiz(st, `${b.was} gefunden: ${b.name}.`); return ['fund', b.text, { f: b.f, titel: `${b.was} bei ${b.name}!` }]; }
  if (b && bd <= 11) { const w = Math.round(Math.atan2(Math.floor(b.f / land.W) - Math.floor(f / land.W), b.f % land.W - f % land.W) / Math.PI * 4 + 8) % 8, fremd = !st.gebiete.includes(land.gebiet[b.f]); return ['info', `Glitzernde Steine im Bach! Die Spur führt ${bd < 5 ? 'ein kurzes Stück' : 'weiter'} nach ${RICHT[w]}${fremd ? ', aus deinem Gebiet hinaus' : ''}.`, { f }]; }
  return ['info', 'Der Sucher hat hier kein Erz gefunden.', { f }];
}

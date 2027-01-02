// Gemeinsamer Kern der spielbaren Epochen: Land in Feldern, Wegsuche, Aufträge und Ereignisse.
// Ohne Grafik und ohne Browser, damit Tests (und später ein Server für mehrere Leute) dieselben Regeln benutzen können.
import { feld, imRing, imSee } from '../karte.js';
import { LAND } from '../land.js';

export const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
const dreh = (a, b, c, d, e, f) => (c - a) * (f - b) - (e - a) * (d - b);
/** Kreuzt die Strecke p-q das Flussstück s? */
const quert = (s, px, py, qx, qy) => dreh(s[0], s[1], s[2], s[3], px, py) * dreh(s[0], s[1], s[2], s[3], qx, qy) <= 0 && dreh(px, py, qx, qy, s[0], s[1]) * dreh(px, py, qx, qy, s[2], s[3]) < 0;

/** Unveränderliche Eigenschaften der Landschaft, je Feld (meist 2,5 km, in Berlin 500 m). wald: Epoche, deren Wald gilt */
export class Grund {
  constructor(karte, gebiete, wald) {
    const k = this.k = karte, W = this.W = k.W, H = this.H = k.H, n = W * H; this.drin = new Uint8Array(n); this.hoch = new Float32Array(n); this.wald0 = new Uint8Array(n); this.fluss = new Uint8Array(n); this.gebiet = new Int8Array(n).fill(-1);
    const seed = []; gebiete.forEach((g, i) => { for (const o of g.orte) { const p = Array.isArray(o) ? feld(...o) : (q => [q.x, q.y])(k.orte.find(p => p.id === o)); seed.push([...p, i]); } });
    for (const f of k.d.fluss) for (let i = 0; i + 3 < f.l.length; i += 2) { const [a, b, c, d] = f.l.slice(i, i + 4), m = Math.ceil(Math.hypot(c - a, d - b) / 0.15); for (let q = 0; q <= m; q++) { const t = Math.floor(b + (d - b) * q / m) * W + Math.floor(a + (c - a) * q / m); if (t >= 0 && t < n) this.fluss[t] = Math.max(this.fluss[t], f.b); } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const f = y * W + x, cx = x + 0.5, cy = y + 0.5; if (!k.innen(cx, cy)) continue; this.drin[f] = 1; this.hoch[f] = k.meter(cx, cy); let w = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (k.decke[wald][(y * 2 + b) * k.gw + x * 2 + a] === 'w') w++; this.wald0[f] = w >= 2 ? 1 : 0;
      let d = 1e9; for (const [a, b, g] of seed) { const e = Math.hypot(a - cx, b - cy); if (e < d) { d = e; this.gebiet[f] = g; } }
    }
    // In Ländern mit vielen alten Seen: see je Feld (1: ein Stück See, 2: die Mitte ist Wasser), tief je Gitterpunkt für die Wegsuche. Seen aus Tagebauen gehören nicht dazu.
    this.see = new Uint8Array(n); this.seen = LAND.seen ? k.d.see.filter(s => s.j <= (wald === 'f' || wald === 'm' ? 1300 : LAND.seen)) : []; this.tief = this.seen.length ? new Uint8Array((k.gw + 1) * (k.gh + 1)) : null;
    for (const s of this.seen) { let a = 1e9, b = 1e9, c = 0, d = 0; for (let i = 0; i < s.t.length; i += 2) { a = Math.min(a, s.t[i]); c = Math.max(c, s.t[i]); b = Math.min(b, s.t[i + 1]); d = Math.max(d, s.t[i + 1]); }
      for (let y = Math.floor(b); y < d; y++) for (let x = Math.floor(a); x < c; x++) { let z = 0; for (let q = 0; q < 25; q++) if (imSee(s, x + 0.1 + q % 5 * 0.2, y + 0.1 + Math.floor(q / 5) * 0.2)) z++; const f = y * W + x; if (z && this.drin[f]) this.see[f] = Math.max(this.see[f], z >= 11 || imSee(s, x + 0.5, y + 0.5) ? 2 : 1); }
      for (let y = Math.floor(b * k.S); y <= d * k.S; y++) for (let x = Math.floor(a * k.S); x <= c * k.S; x++) if (imSee(s, x / k.S, y / k.S)) this.tief[y * (k.gw + 1) + x] = 1; }
    // Land am Meer: Küstenfelder zählen wie ein Seeufer, meer merkt sich den Unterschied
    const M = k.meer; this.meer = M?.feld || null; if (M) { this.tief ||= new Uint8Array(M.tief.length); for (let i = 0; i < M.tief.length; i++) if (M.tief[i]) this.tief[i] = 2; for (let f = 0; f < n; f++) if (this.drin[f]) this.see[f] = Math.max(this.see[f], M.feld[f]); }
    // Große Flüsse je Feld, damit die Wegsuche Brücken vermeidet, wo es geht
    this.strom = new Map(); for (const f of k.d.fluss) if (f.b >= 3) for (let i = 0; i + 3 < f.l.length; i += 2) { const s = [f.l[i], f.l[i + 1], f.l[i + 2], f.l[i + 3], f.b]; for (let y = Math.floor(Math.min(s[1], s[3]) - 0.6); y <= Math.max(s[1], s[3]) + 0.6; y++) for (let x = Math.floor(Math.min(s[0], s[2]) - 0.6); x <= Math.max(s[0], s[2]) + 0.6; x++) { const t = y * W + x; if (!this.strom.has(t)) this.strom.set(t, []); this.strom.get(t).push(s); } }
  }
  /** Ist die Stelle im See? */
  imWasser(x, y) { if (this.k.imMeer(x, y)) return true; const f = Math.floor(y) * this.W + Math.floor(x); return !!this.see[f] && this.seen.some(s => imSee(s, x, y)); }
  /** Warum man mitten im Wasser nicht bauen kann */
  nass0(f) { return this.meer?.[f] === 2 ? 'Hier ist Meer.' : 'Hier ist ein See.'; }
  /** So viele Felder einer Strecke liegen über dem Meer */
  seestrecke(l) { let s = 0; if (this.meer) for (let i = 0; i + 3 < l.length; i += 2) { const [a, b, c, d] = l.slice(i, i + 4), L = Math.hypot(c - a, d - b); if (this.k.imMeer((a + c) / 2, (b + d) / 2)) s += L; } return s; }
  /** Kommen hier Seeschiffe hin? An der Küste, auf der Elbe und dort, wo ein großer Fluss fast auf Meereshöhe fließt */
  schiffbar(f) { return this.meer?.[f] === 1 || this.fluss[f] >= 5 || this.fluss[f] >= 3 && this.hoch[f] < 6; }
  mitte(f) { return [f % this.W + 0.5, Math.floor(f / this.W) + 0.5]; }
  /** Felder im Quadrat mit Abstand r */
  um(f, r) { const o = [], x = f % this.W, y = Math.floor(f / this.W); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if ((a || b) && x + a >= 0 && x + a < this.W && y + b >= 0 && y + b < this.H) { const t = (y + b) * this.W + x + a; if (this.drin[t]) o.push(t); } return o; }
  weit(a, b) { return Math.hypot(a % this.W - b % this.W, Math.floor(a / this.W) - Math.floor(b / this.W)); }
  /** Bequemster Weg über das Gelände (wie in werkzeug/karte.py): Steigungen zählen mehrfach */
  pfad(x0, y0, x1, y1) {
    const { k } = this, S = k.S, w = k.gw + 1, h = k.d.hoehe, a = Math.round(y0 * S) * w + Math.round(x0 * S), b = Math.round(y1 * S) * w + Math.round(x1 * S), best = new Map([[a, 0]]), von = new Map(), q = [[0, a]], fest = i => { const x = i % w, y = Math.floor(i / w); for (const [c, d] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const m = x + c, n = y + d; if (m >= 0 && n >= 0 && m < k.gw && n < k.gh && k.maske[n * k.gw + m]) return true; } return false; }, zx = b % w, zy = Math.floor(b / w);
    const N = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]], rein = e => { let i = q.length; q.push(e); while (i) { const p = (i - 1) >> 1; if (q[p][0] <= e[0]) break; q[i] = q[p]; i = p; } q[i] = e; }, raus = () => { const t = q[0], e = q.pop(); if (q.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= q.length) break; if (c + 1 < q.length && q[c + 1][0] < q[c][0]) c++; if (q[c][0] >= e[0]) break; q[i] = q[c]; i = c; } q[i] = e; } return t; };
    while (q.length) { const [, i] = raus(); if (i === b) break; const x = i % w, y = Math.floor(i / w), c = best.get(i); for (const [dx, dy] of N) { const X = x + dx, Y = y + dy, j = Y * w + X; if (X < 0 || Y < 0 || X > k.gw || Y > k.gh || j !== b && !fest(j)) continue; const d = Math.hypot(dx, dy), m = c + d * (1 + (Math.abs(h[j] - h[i]) / d / 22) ** 1.5) + (this.strom.get(Math.floor((y + Y) / 2 / S) * k.W + Math.floor((x + X) / 2 / S))?.some(s => quert(s, x / S, y / S, X / S, Y / S)) ? 9 : 0) + (this.tief?.[j] ? (this.tief[j] === 2 ? 12 : 5) * d : 0); if (m < (best.get(j) ?? 1e9)) { best.set(j, m); von.set(j, i); rein([m + Math.hypot(X - zx, Y - zy), j]); } } }
    if (!von.has(b)) return null; let l = [], i = b; while (i !== a) { l.push([i % w / S, Math.floor(i / w) / S]); i = von.get(i); } l.push([x0, y0]); l.reverse(); l[l.length - 1] = [x1, y1];
    for (let r = 0; r < 2; r++) { const o = [l[0]]; for (let i = 0; i + 1 < l.length; i++) { const [p, q] = [l[i], l[i + 1]]; o.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); } o.push(l[l.length - 1]); l = o; }
    return l.filter((p, i) => i % 2 === 0 || i === l.length - 1).flat().map(v => Math.round(v * 100) / 100);
  }
  /** Überlieferte oder vermutete Wege der Epoche, zerlegt in Stücke zwischen je zwei Orten. ohne(id): Hier wohnt niemand, der Weg läuft nur vorbei */
  altwege(epoche, ohne = () => false) {
    const o = [], { k } = this, linien = k.d.wege[epoche.id]; epoche.wege.forEach(([n, ...alle], w) => { const st = alle.map(s => typeof s === 'string' && ohne(s) ? 0 : s).filter((s, i) => s || !i || i === alle.length - 1);
      const l = linien[w].l, m = l.length / 2, nah = (x, y, ab) => { let b = ab, d = 1e9; for (let i = ab; i < m; i++) { const e = Math.hypot(l[i * 2] - x, l[i * 2 + 1] - y); if (e < d) { d = e; b = i; } } return b; }; let v = 0;
      const p = st.map((s, i) => { if (typeof s !== 'string') return { i: i ? m - 1 : 0 }; const q = k.orte.find(o => o.id === s); return { id: s, i: v = i ? nah(q.x, q.y, v) : 0, q }; });
      for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], z = l.slice(a.i * 2, b.i * 2 + 2); if (a.q) z.unshift(a.q.x, a.q.y); if (b.q) z.push(b.q.x, b.q.y); o.push({ n, a: a.id, b: b.id, l: z }); }
    }); return o;
  }
  /** Kanäle je Feld: das Jahr, in dem der erste fertig war */
  kanaljahre() { this.kanal = new Uint16Array(this.W * this.H); for (const f of this.k.d.kanal || []) for (let i = 0; i + 3 < f.l.length; i += 2) { const [a, b, c, d] = f.l.slice(i, i + 4), m = Math.ceil(Math.hypot(c - a, d - b) / 0.15); for (let q = 0; q <= m; q++) { const t = Math.floor(b + (d - b) * q / m) * this.W + Math.floor(a + (c - a) * q / m); if (this.drin[t] && (!this.kanal[t] || f.j < this.kanal[t])) this.kanal[t] = f.j; } } }
  /** Die große Nachbarstadt mitten im Land: Auf diesen Feldern baut man nicht. tabu[f] ist 1, westlich der Mauer 2 */
  nachbarland(gebiete) { const { k } = this, paare = l => l && Array.from({ length: l.length / 2 }, (_, i) => [l[i * 2], l[i * 2 + 1]]), west = paare(k.mauer()), ganz = paare(k.d.innen) || west; if (!ganz) return; this.tabu = new Uint8Array(this.W * this.H); for (let f = 0; f < this.tabu.length; f++) { const [x, y] = this.mitte(f); if (this.drin[f] && imRing(ganz, x, y)) this.tabu[f] = west && imRing(west, x, y) ? 2 : 1; } for (const g of gebiete) for (const o of g.orte) if (typeof o === 'string') { const q = k.orte.find(p => p.id === o); this.tabu[this.fest(q.x, q.y)] = 0; } }
  /** Feld eines Orts; liegt er dicht an der Grenze, das nächste im Land */
  fest(x, y) { const f = Math.floor(y) * this.W + Math.floor(x); if (this.drin[f]) return f; const e = g => { const [a, b] = this.mitte(g); return Math.hypot(a - x, b - y); }; return this.um(f, 1).sort((a, b) => e(a) - e(b))[0]; }
  /** Große Flüsse, die ein Weg überquert (gerade Zahl von Schnitten heißt: gleiches Ufer): Liste der Breiten */
  bruecken(l) { const o = []; for (const f of this.k.d.fluss) if (f.b >= 3) { let n = 0; for (let i = 0; i + 3 < f.l.length; i += 2) for (let j = 0; j + 3 < l.length; j += 2) if (quert([f.l[i], f.l[i + 1], f.l[i + 2], f.l[i + 3]], l[j], l[j + 1], l[j + 2], l[j + 3])) n++; if (n % 2) o.push(f.b); } return o.concat(this.sund(l)); }
  /** Meerengen auf einer Strecke: Jede braucht eine Fähre, einen Damm oder eine große Brücke und zählt wie ein Strom */
  sund(l) { const o = []; if (!this.meer) return o; let s = 0; for (let i = 0; i + 3 < l.length; i += 2) { const [a, b, c, d] = l.slice(i, i + 4); if (this.k.imMeer((a + c) / 2, (b + d) / 2)) s += Math.hypot(c - a, d - b); else { if (s > 0.12) o.push(5); s = 0; } } return o; }
  /** Über das offene Meer führt kein Weg, nur über schmale Stellen */
  zuviel(l) { return this.meer && this.seestrecke(l) > 1.9 ? 'Dazwischen liegt zu viel Meer.' : null; }
}
/** Große Nachbarstadt mitten im Land (TEXTE.haupt): Man baut sie nicht selbst, aber Wege führen hin. Sie wächst nach den echten Zahlen. mehr: eigener Name und eigene Zahlen */
export function hauptstadt(land, id, ep, i, jahr, mehr = {}) { const o = land.k.orte.find(o => o.id === id), ew = einwohnerUm(mehr.pop || o.pop, jahr); return { i, k: id, name: mehr.name || o.namen?.[ep] || o.name, f: Math.floor(o.y) * land.W + Math.floor(o.x), x: +o.x.toFixed(2), y: +o.y.toFixed(2), st: 3, ew, ew0: ew, haupt: 1 }; }
/** Land mit Kohlerevieren: kohle ist eine Liste von Kreisen { name, lon, lat, r } aus inhalt.js */
export class Revier extends Grund {
  constructor(karte, gebiete, wald, kohle) {
    super(karte, gebiete, wald); const n = this.W * this.H; this.kohle = new Int8Array(n).fill(-1); this.felder = kohle.map(e => { const [x, y] = feld(e.lon, e.lat); return { ...e, x, y }; });
    for (let f = 0; f < n; f++) if (this.drin[f]) { const [x, y] = this.mitte(f); this.felder.forEach((e, i) => { if (Math.hypot(e.x - x, e.y - y) <= e.r) this.kohle[f] = i; }); }
  }
}
/** Zwischen Wohnhäusern und Industrie bleibt mindestens ein Feld frei. FERN: So weit vor der Stadt darf Industrie höchstens stehen. */
export const ABSTAND = 1.5, FERN = 4.2;
/** Grund, warum Industrie auf diesem Feld zu nah an Wohnhäusern stünde, sonst null. radius: Größe einer Stadt, gebiete: Neubaugebiete */
export function wohntNah(land, orte, radius, f, gebiete = []) {
  const [x, y] = land.mitte(f), o = orte.find(o => Math.hypot(o.x - x, o.y - y) < radius(o) + ABSTAND); if (!o && !gebiete.some(b => land.weit(b.f, f) < 2)) return null;
  return `Zu nah an ${o ? `den Häusern von ${o.name}` : 'einem Neubaugebiet'}. Zwischen Wohnungen und Industrie bleibt ein Feld frei.`;
}
/** Einwohner in einem Jahr: gezählt oder zwischen den beiden nächsten Zählungen geschätzt */
export function einwohnerUm(pop, jahr) { const J = Object.keys(pop).map(Number), a = J.filter(j => j <= jahr).at(-1), b = J.find(j => j >= jahr); if (a === undefined || b === undefined || a === b) return pop[a ?? b]; return Math.round((pop[a] + (pop[b] - pop[a]) * (jahr - a) / (b - a)) / 10) * 10; }
export const laenge = l => { let s = 0; for (let i = 0; i + 3 < l.length; i += 2) s += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); return s; };

// ---------- Spielstand ----------
export const zufall = st => { st.seed = (st.seed * 1103515245 + 12345) % 2147483648; return st.seed / 2147483648; };
export const notiz = (st, t) => { st.chronik.push([st.monat, t]); if (st.chronik.length > 120) st.chronik.splice(1, 1); };
export const reicht = (st, k) => Object.entries(k).every(([g, n]) => st.gut[g] >= n);
export const zahle = (st, k, s = -1) => { for (const [g, n] of Object.entries(k)) st.gut[g] = Math.max(0, st.gut[g] + s * n); };
export const JAHRESZEITEN = ['Winter', 'Frühling', 'Sommer', 'Herbst'];
export const jahreszeit = m => JAHRESZEITEN[Math.floor((m % 12 + 1) / 3) % 4];

// ---------- Aufträge und Ereignisse ----------
/** Ist der aktuelle Auftrag erfüllt? Dann Lohn, neue Werkzeuge und der nächste */
export function pruefeAuftrag(st, d, land, L, sag) {
  const a = L[st.auftrag]; if (!a) return; const [h, n] = a.stand(st, d, land); if (h < n) return;
  zahle(st, a.lohn || {}, 1); for (const f of a.frei || []) if (!st.frei.includes(f)) st.frei.push(f); st.auftrag++; notiz(st, `Geschafft: ${a.titel}`); sag('auftrag', a.titel, { a: st.auftrag - 1 }); if (st.auftrag === L.length) { st.sieg = st.monat; sag('sieg', ''); }
}
/** Von Zeit zu Zeit passiert etwas, aber nur, wenn man sich mindestens eine Antwort leisten kann. Ereignisse mit am: Monat haben ein festes Datum, solche mit einmal: true kommen nie wieder. */
export function pruefeEreignis(st, d, land, L, sag) {
  if (st.offen) return; const fest = L.find(e => st.monat >= e.am && !st.gesehen.includes(e.id) && (e.immer || st.monat < e.am + 24)); if (fest) { st.offen = { id: fest.id }; st.gesehen.push(fest.id); sag('ereignis', ''); return; }
  if (st.monat < st.naechst) return; const da = L.filter(e => e.am === undefined && st.monat >= (e.ab || 0) && !(e.einmal ? st.gesehen : st.gesehen.slice(-5)).includes(e.id)).map(e => [e, e.wann(st, d, land, () => zufall(st))]).filter(([e, w]) => w && e.wahl(w).some(x => !x.kosten || reicht(st, x.kosten)));
  if (da.length) { const [e, w] = da[Math.floor(zufall(st) * da.length)]; st.offen = { id: e.id, ...w }; st.gesehen.push(e.id); sag('ereignis', ''); } else st.naechst = st.monat + 6;
}
/** Antwort auf das offene Ereignis */
export function antworte(st, d, L, n) {
  const e = L.find(e => e.id === st.offen?.id), w = e?.wahl(st.offen)[n]; if (!w) return { fehler: 'Vorbei.' }; if (w.kosten && !reicht(st, w.kosten)) return { fehler: 'Dafür fehlt noch etwas.' }; if (w.kosten) zahle(st, w.kosten); if (w.gibt) zahle(st, w.gibt, 1); w.tu?.(st, d, st.offen);
  const o = st.offen; st.offen = null; st.naechst = st.monat + 15 + Math.floor(zufall(st) * 12); notiz(st, `${e.titel(o)}: ${w.t}`); return { ok: true, folge: w.folge };
}

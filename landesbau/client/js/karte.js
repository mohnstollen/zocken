// Rechnet mit der Landkarte: Höhen, Bewuchs, Orte. Ohne Grafik, damit die Tests sie auch benutzen können.
import { LAND } from './land.js';
/** So viele Kilometer misst ein Feld. Berlin ist klein und hat darum eine feinere Karte. */
export const KM = LAND.km ?? 2.5;
export const HOCH = (LAND.hoch ?? 3.4) / 1000; // Überhöhung: 1000 m Höhe entsprechen 3,4 Feldern, bei 2,5 km je Feld also gut achtfach
const SOCKEL = LAND.sockel ?? 70; // Meereshöhe der Grundplatte: ein wenig unter dem tiefsten Punkt des Landes

const rle = s => { const o = []; for (const [, n, c] of s.matchAll(/(\d*)(\D)/g)) for (let i = +(n || 1); i--;) o.push(c); return o; };
/** Länge/Breite → Feld (UTM-Zone des Landes, wie in werkzeug/karte.py) */
export function feld(lon, lat) {
  const a = 6378137, f = 1 / 298.257222101, k0 = 0.9996, e2 = f * (2 - f), ep = e2 / (1 - e2), p = lat * Math.PI / 180, l = (lon - LAND.netz.meridian) * Math.PI / 180, s = Math.sin(p), c = Math.cos(p), t = Math.tan(p) ** 2, C = ep * c * c, A = l * c, n = a / Math.sqrt(1 - e2 * s * s);
  const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * p - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * p) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * p) - 35 * e2 ** 3 / 3072 * Math.sin(6 * p));
  const E = 500000 + k0 * n * (A + (1 - t + C) * A ** 3 / 6 + (5 - 18 * t + t * t + 72 * C - 58 * ep) * A ** 5 / 120), N = k0 * (M + n * Math.tan(p) * (A * A / 2 + (5 - t + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * t + t * t + 600 * C - 330 * ep) * A ** 6 / 720));
  return [(E - LAND.netz.ost) / (KM * 1000), (LAND.netz.nord - N) / (KM * 1000)];
}

export class Karte {
  constructor(d, orte) {
    this.d = d; this.W = d.w; this.H = d.h; this.S = d.s; this.gw = d.w * d.s; this.gh = d.h * d.s; this.maske = rle(d.maske).map(c => c.charCodeAt(0) - 97); this.decke = Object.fromEntries(Object.entries(d.decke).map(([k, v]) => [k, rle(v)]));
    if (d.meer) { this.art = rle(d.meer.art); this.kueste = d.meer.kueste.map(l => { const r = []; let a = 1e9, b = 1e9, c = 0, e = 0; for (let i = 0; i < l.length; i += 2) { r.push([l[i], l[i + 1]]); a = Math.min(a, l[i]); c = Math.max(c, l[i]); b = Math.min(b, l[i + 1]); e = Math.max(e, l[i + 1]); } return { r, a, b, c, e }; }); }
    this.orte = orte.map(o => { const [x, y] = feld(o.lon, o.lat); return { ...o, x, y }; }); const u = d.umriss; this.umriss = []; for (let i = 0; i < u.length; i += 2) this.umriss.push([u[i], u[i + 1]]);
  }
  /** Höhe über der Grundplatte in Feldmaß, genau auf den Dreiecken des Geländes */
  hoehe(x, y) {
    const S = this.S, w = this.gw + 1, u = Math.max(0, Math.min(this.gw - 1e-6, x * S)), v = Math.max(0, Math.min(this.gh - 1e-6, y * S)), i = u | 0, j = v | 0, a = u - i, b = v - j, h = this.d.hoehe, k = j * w + i, p = h[k], r = h[k + w + 1];
    return ((b >= a ? p + b * (h[k + w] - p) + a * (r - h[k + w]) : p + a * (h[k + 1] - p) + b * (r - h[k + 1])) - SOCKEL) * HOCH;
  }
  meter(x, y) { return this.hoehe(x, y) / HOCH + SOCKEL; }
  /** Bewuchs im halben Feld: w Wald, f offen, h Häuser einer Großstadt, t Tagebau, . außerhalb */
  grund(ep, x, y) {
    const lies = (x, y) => { const i = Math.floor(x * this.S), j = Math.floor(y * this.S); return i < 0 || j < 0 || i >= this.gw || j >= this.gh ? '.' : this.decke[ep][j * this.gw + i]; };
    const g = lies(x + 0.3 * Math.sin(y * 3.1 + x) + 0.16 * Math.sin(y * 7.7), y + 0.3 * Math.sin(x * 2.7 - y) + 0.16 * Math.sin(x * 8.3)); return g === '.' ? lies(x, y) : g; // leicht verbogen, damit Waldränder nicht am Raster kleben
  }
  innen(x, y) { return imRing(this.umriss, x, y); }
  /** Liegt die Stelle im Meer? Jedes halbe Feld ist Land (l), Meer (s) oder beides (x), dort entscheidet die Küstenlinie */
  imMeer(x, y) {
    if (!this.art) return false; const i = Math.floor(x * this.S), j = Math.floor(y * this.S); if (i < 0 || j < 0 || i >= this.gw || j >= this.gh) return false; const a = this.art[j * this.gw + i]; if (a !== 'x') return a === 's';
    let land = false; for (const k of this.kueste) if (x >= k.a && x <= k.c && y >= k.b && y <= k.e && imRing(k.r, x, y)) land = !land; return !land;
  }
  /** Meer je Feld (1: ein Stück Küste, 2: die Mitte ist Wasser) und je Gitterpunkt für die Wegsuche; gilt für alle Epochen */
  get meer() {
    if (this.meer0 !== undefined) return this.meer0; if (!this.art) return this.meer0 = null; const { W, H, S, gw, gh } = this, feld = new Uint8Array(W * H), tief = new Uint8Array((gw + 1) * (gh + 1));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let t = ''; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) t += this.art[(y * S + b) * gw + x * S + a]; if (t === 'llll') continue; let z = 0; if (t === 'ssss') z = 25; else for (let q = 0; q < 25; q++) if (this.imMeer(x + 0.1 + q % 5 * 0.2, y + 0.1 + Math.floor(q / 5) * 0.2)) z++; feld[y * W + x] = z >= 13 || z && this.imMeer(x + 0.5, y + 0.5) ? 2 : z ? 1 : 0; }
    for (let y = 0; y <= gh; y++) for (let x = 0; x <= gw; x++) if (this.imMeer(x / S, y / S)) tief[y * (gw + 1) + x] = 1; return this.meer0 = { feld, tief };
  }
  /** Linie, auf der Schiffe über das Meer fahren, in Kurven statt Ecken */
  get seeweg() {
    if (!LAND.seeweg) return null; let l = LAND.seeweg.map(p => feld(...p)); for (let r = 0; r < 3; r++) { const o = [l[0]]; for (let i = 0; i + 1 < l.length; i++) { const [p, q] = [l[i], l[i + 1]]; for (const t of [0.25, 0.75]) o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } o.push(l[l.length - 1]); l = o; } return l.flat();
  }
  /** Streifen entlang von Linien als Kästchen von einem Viertelfeld: Dort stehen keine namenlosen Häuser */
  streifen(linien, r = 0.15) { const o = new Set(), legen = (x, y) => o.add(Math.floor(y * 4) * 4096 + Math.floor(x * 4)); for (const l of linien) for (let i = 0; i + 3 < l.length; i += 2) { const [a, b, c, d] = [l[i], l[i + 1], l[i + 2], l[i + 3]], n = Math.ceil(Math.hypot(c - a, d - b) / 0.12); for (let q = 0; q <= n; q++) for (const [u, v] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) legen(a + (c - a) * q / n + u, b + (d - b) * q / n + v); } return { da: (x, y) => o.has(Math.floor(y * 4) * 4096 + Math.floor(x * 4)) }; }
  /** Wo in einer dicht bebauten Stadt namenlose Häuser stehen (Bewuchs h): kein Haus auf Fluss, Kanal, Gleis, Autobahn und Mauer. jahr: für die Kanäle */
  frei(ep, jahr) { const { d } = this, b = ep === 'd' || ep === 'g'; return this.streifen([...d.fluss.map(f => f.l), ...(d.kanal || []).filter(k => k.j <= jahr).map(k => k.l), ...(d.bahn[ep === 'g' ? 'g' : 'i'] || []), ...(b ? d.autobahn[ep] : []), ...(ep === 'd' && this.mauer() ? [this.mauer()] : [])]); }
  seen(ep) { return this.d.see.filter(s => s.j <= ep.stand); }
  /** Die Grenze um Westberlin: der westliche Teil der Stadtgrenze und die Linie mitten durch die Stadt (LAND.mauer), als geschlossene Linie */
  mauer() {
    if (this.d.west) return this.d.west; const u = this.d.innen, L = LAND.mauer; if (!u || !L) return null; const P = L.map(p => feld(...p)), n = u.length / 2, nah = ([x, y]) => { let b = 0, d = 1e9; for (let i = 0; i < n; i++) { const e = Math.hypot(u[i * 2] - x, u[i * 2 + 1] - y); if (e < d) { d = e; b = i; } } return b; }, a = nah(P.at(-1)), b = nah(P[0]);
    const bogen = s => { const o = []; for (let i = a; ; i = (i + s + n) % n) { o.push([u[i * 2], u[i * 2 + 1]]); if (i === b) return o; } }, west = [bogen(1), bogen(-1)].map(l => [l.reduce((s, p) => s + p[0], 0) / l.length, l]).sort((p, q) => p[0] - q[0])[0][1]; return [...west, ...P, west[0]].flat();
  }
}

/** Einwohnerzahl, die zur Epoche passt: [Jahr, Zahl] oder null */
export function einwohner(o, ep) {
  if (!o.pop || ep === 'f' || ep === 'm') return null; const j = Object.keys(o.pop).map(Number), z = { i: 1910, d: 1990, g: 2024 }[ep]; let b = null;
  for (const k of j) if (Math.abs(k - z) <= LAND.spanne[ep] && (b === null || Math.abs(k - z) < Math.abs(b - z))) b = k; return b === null ? null : [b, o.pop[b]];
}
/** Größe einer Siedlung: Zahl der Häuschen und Radius in Feldern */
export function groesse(o, ep) {
  if (o.punkt) return { n: 0, r: o.bau?.[ep] ? 0.35 : 0 }; const bau = o.bau?.[ep] || ''; let n;
  if (ep === 'f') n = bau.includes('dorf') ? 9 : bau ? 5 : 0; else if (ep === 'm') n = /mauer|silber/.test(bau) ? 16 : 8; else n = Math.max(5, Math.min(170, Math.round(Math.sqrt(einwohner(o, ep)?.[1] || 4000) * 0.21)));
  return { n, r: Math.sqrt(n) * 0.19 };
}
const bauten = (o, e) => (o.bau?.[e] || '').split(' ').filter(b => b && b !== 'dorf' && b !== 'mauer');
/** Fester Bauplatz je Bauwerk: Was in mehreren Epochen steht, bleibt an seiner Stelle. Gibt [{ b, x, y, dreh, aussen }] und den Platz der Kirche zurück. */
export function plaetze(o, ep) {
  const zeit = ['f', 'm'].includes(ep) ? ['f', 'm'] : ['i', 'd', 'g'], art = b => b === 'ruine' ? 'frauenkirche' : b, alle = [...new Set(zeit.flatMap(e => bauten(o, e)).map(art))], aussen = b => /fabrik|zeche|platte|voelki|silber|bagger|kegel|park|schanze|chemie|zucker|kalihalde|rennstrecke|gradier|seilbahn|saline|bogen|hafen|^eko$|erdoel|brikett|ringofen|huettenwerk|hutfabrik|zement|kalkofen|glashuette|tesla|eberkran|biotuerme|filmstadt|sperrzone|lpg|obst|spargel|teich|gurken|windmuehle|seebruecke|uhrenturm|funkturm|gestuet|^ber$|flughafen|stahlwerk|moorbad|wachturm|fernrohr|tierpark|rennbahn|riesel|flugfeld|klingenberg|siemens|borsig/.test(b), innen = alle.filter(b => !aussen(b)), w = i => 2.4 + i * 1.9 + o.x;
  const ort = b => { const i = alle.indexOf(b), a = w(i), r = aussen(b) ? Math.max(...zeit.filter(e => bauten(o, e).map(art).includes(b)).map(e => groesse(o, e).r)) * 0.86 + 0.32 : innen[0] === b ? 0 : 0.5; const v = LAND.versatz?.[`${o.id}:${b}`]; return v ? [o.x + v[0], o.y + v[1]] : b === 'bagger' ? [o.x - 0.7, o.y - 0.5] : [o.x + Math.cos(a) * r, o.y + Math.sin(a) * r]; };
  const da = innen.map(ort); let kirche = [o.x + 0.3, o.y + 0.15], best = -1; if (da.length) for (let i = 0; i < 12; i++) { const x = o.x + Math.cos(i * 0.5236 + 0.5) * 0.72, y = o.y + Math.sin(i * 0.5236 + 0.5) * 0.72, d = Math.min(...da.map(p => Math.hypot(p[0] - x, p[1] - y))); if (d > best + 0.01) { best = d; kirche = [x, y]; } }
  return { kirche, bau: bauten(o, ep).map(b => { const q = art(b), [x, y] = ort(q); return { b, x, y, aussen: aussen(b), dreh: (w(alle.indexOf(q)) * 3) % 6.28 * (aussen(b) ? 1 : 0.06) }; }) };
}
/** Liegt ein Punkt in einer Fläche? u: Ecken als Paare */
export const imRing = (u, x, y) => { let o = false; for (let i = 0, j = u.length - 1; i < u.length; j = i++) { const [a, b] = u[i], [c, d] = u[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) o = !o; } return o; };
/** Liegt ein Punkt im See? */
export const imSee = (s, x, y) => { if (Math.hypot(s.x - x, s.y - y) > Math.sqrt(s.a) * 5 / KM + 0.5) return false; const t = s.t; for (let i = 0; i < t.length; i += 6) { const q = (a, b, c, d) => (c - a) * (y - b) - (d - b) * (x - a), u = q(t[i], t[i + 1], t[i + 2], t[i + 3]), v = q(t[i + 2], t[i + 3], t[i + 4], t[i + 5]), w = q(t[i + 4], t[i + 5], t[i], t[i + 1]); if (Math.abs(u + v + w) > 1e-7 && (u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0)) return true; } return false; };
export const name = (o, ep) => o.namen?.[ep] || o.name;

// Eigene Strecken: aus den Kontrollpunkten des Editors wird eine vollständige Streckendatei (gleiches Format wie tracks/*.json).
import { wrap, gaussClosed, resampleClosed, smoothClosed, frame, finder, barrier, racingLine, runLength } from './geo.js';

export const BUILD = 1; // erhöhen, wenn sich das Ergebnis ändert – der Server baut dann neu
export const LAND = { wald: 'Wald', felder: 'Felder', stadt: 'Stadt', kueste: 'Küste' };
export const HILLS = { flach: 'Flach', huegel: 'Hügelig', berge: 'Bergig' };
export const RUNOFF = { gras: 'Gras', kies: 'Kies', asphalt: 'Asphalt', mauer: 'Mauer' };
const TREES = { wald: 'nadel', felder: 'laub', stadt: 'laub', kueste: 'palme' }, TRAP = { gras: ['g', [8, 14]], kies: ['k', [9, 22]], asphalt: ['a', [9, 22]], mauer: ['a', [2.2, 3.5]] };
export const LIMIT = { pts: 80, len: [800, 12000], half: [4.5, 8], h: [0, 80], grade: 0.16, xy: 6000 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), num = (v, d) => Number.isFinite(+v) ? +v : d;
const text = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n) : '';
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);

// Eingaben prüfen und auf bekannte Felder begrenzen
export function cleanSpec(s, classes) {
  if (!s || typeof s !== 'object') return null;
  const pts = (Array.isArray(s.pts) ? s.pts : []).slice(0, LIMIT.pts).filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])).map(p => { const q = [Math.round(clamp(p[0], -LIMIT.xy, LIMIT.xy) * 10) / 10, Math.round(clamp(p[1], -LIMIT.xy, LIMIT.xy) * 10) / 10, Math.round(clamp(num(p[2], 0), ...LIMIT.h) * 10) / 10], n = text(p[3], 24); if (n) q.push(n); return q; });
  const cl = (Array.isArray(s.classes) ? s.classes : []).filter((c, i, a) => (!classes || own(classes, c)) && a.indexOf(c) === i);
  return { name: text(s.name, 24), pts, half: Math.round(clamp(num(s.half, 6), ...LIMIT.half) * 4) / 4, land: own(LAND, s.land) ? s.land : 'wald', hills: own(HILLS, s.hills) ? s.hills : 'huegel', runoff: own(RUNOFF, s.runoff) ? s.runoff : 'kies', seed: clamp(Math.round(num(s.seed, 1)), 1, 99999), classes: cl };
}
export const geometryKey = s => JSON.stringify([s.pts, s.half, s.land, s.hills, s.runoff, s.seed]);

// Geschlossene zentripetale Catmull-Rom-Kurve durch die Kontrollpunkte
function curve(P) {
  const n = P.length, out = [];
  for (let k = 0; k < n; k++) {
    const p = [P[wrap(k - 1, n)], P[k], P[(k + 1) % n], P[(k + 2) % n]], t = [0]; for (let i = 1; i < 4; i++) t.push(t[i - 1] + Math.max(1e-3, Math.sqrt(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))));
    const m = Math.max(2, Math.ceil(Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) / 2));
    const mix = (a, b, ta, tb, x) => { const u = (x - ta) / (tb - ta); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
    for (let i = 0; i < m; i++) { const x = t[1] + (t[2] - t[1]) * i / m, a = mix(p[0], p[1], t[0], t[1], x), b = mix(p[1], p[2], t[1], t[2], x), c = mix(p[2], p[3], t[2], t[3], x); out.push(mix(mix(a, b, t[0], t[2], x), mix(b, c, t[1], t[3], x), t[1], t[2], x)); }
  }
  return out;
}
// Mittellinie samt Höhen und Prüfung. ok=false → problems erklärt, was nicht passt (i = Stützpunkt)
export function layout(spec, ds = 4) {
  const bad = [], add = (msg, i = -1) => { if (!bad.some(b => b.msg === msg && (i < 0 || Math.abs(b.i - i) < 25))) bad.push({ msg, i }); }, P = spec.pts;
  if (P.length < 4) return { ok: false, problems: [{ msg: 'Mindestens vier Punkte setzen.', i: -1 }], pts: [], length: 0 };
  if (P.some((p, k) => { const q = P[(k + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) < 5; })) return { ok: false, problems: [{ msg: 'Zwei Punkte liegen fast aufeinander.', i: -1 }], pts: [], length: 0 };
  const dense = resampleClosed(curve(P), 1), sx = smoothClosed(dense.pts.map(p => p[0]), 5), sz = smoothClosed(dense.pts.map(p => p[1]), 5);
  let i0 = 0, bd = 1e9; const N = sx.length; sx.forEach((x, i) => { const d = Math.hypot(x - P[0][0], sz[i] - P[0][1]) + (Math.min(i, N - i) > 60 ? 1e6 : 0); if (d < bd) { bd = d; i0 = i; } });
  let pts = sx.map((x, i) => [x, sz[i]]); pts = [...pts.slice(i0), ...pts.slice(0, i0)];
  const rs = resampleClosed(pts, ds); pts = rs.pts; const n = pts.length, length = rs.L; ds = length / n; const { tan, curv } = frame(pts, ds);
  // Kontrollpunkte auf der fertigen Linie wiederfinden (der Reihe nach)
  const at = [0]; for (let k = 1, from = 0; k < P.length; k++) { let b = from, m = 1e9; const span = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) * 2.2 / ds + 15; for (let i = from; i < Math.min(n, from + span); i++) { const d = Math.hypot(pts[i][0] - P[k][0], pts[i][1] - P[k][1]); if (d < m) { m = d; b = i; } } at.push(from = b); }
  let ys = new Array(n); for (let k = 0; k < P.length; k++) { const a = at[k], b = k + 1 < P.length ? at[k + 1] : n, h0 = P[k][2], h1 = P[(k + 1) % P.length][2]; for (let i = a; i < b; i++) { const u = (i - a) / (b - a); ys[i] = h0 + (h1 - h0) * u * u * (3 - 2 * u); } }
  for (let i = 0; i < n; i++) ys[i] ??= P[0][2]; ys = gaussClosed(ys, 18 / ds);
  // Prüfen
  let minR = 1e9, tight = 0, grade = 0; curv.forEach((c, i) => { const r = 1 / Math.max(1e-6, Math.abs(c)); if (r < minR) { minR = r; tight = i; } if (r < spec.half + 5) add('Kurve zu eng', i); const g = Math.abs(ys[(i + 1) % n] - ys[i]) / ds; grade = Math.max(grade, g); if (g > LIMIT.grade) add('Zu steil', i); });
  if (length < LIMIT.len[0]) add(`Zu kurz: mindestens ${LIMIT.len[0]} m`); if (length > LIMIT.len[1]) add(`Zu lang: höchstens ${LIMIT.len[1] / 1000} km`);
  const need = 2 * spec.half + 7, G = 30, hash = new Map(), key = (x, z) => Math.floor(x / G) * 100003 + Math.floor(z / G); pts.forEach((p, i) => { const k = key(...p); hash.has(k) ? hash.get(k).push(i) : hash.set(k, [i]); });
  for (let i = 0; i < n; i++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of hash.get(key(pts[i][0] + a * G, pts[i][1] + b * G)) || []) { const arc = Math.min(wrap(i - j, n), wrap(j - i, n)) * ds; if (j > i && arc > need * 2.2 && Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < need) add('Streckenteile zu nah oder gekreuzt', i); }
  return { ok: !bad.length, problems: bad, pts, tan, curv, ys, ds, n, length, minR, tight, grade, at };
}
export function lapsFor(length) { const n = clamp(Math.round(22000 / length), 1, 20); return { kurz: Math.max(1, Math.round(n / 2)), normal: n, lang: Math.min(40, n * 2) }; }
export const metaOf = (id, t) => ({ name: t.spec.name, place: `Eigene Strecke von ${t.by}`, classes: t.spec.classes, laps: lapsFor(t.length), trees: TREES[t.spec.land], info: `Eigene Strecke von ${t.by}`, custom: true, owner: t.owner, by: t.by, rev: t.rev });

export function buildTrack(spec, id) {
  const lay = layout(spec); if (!lay.ok) throw new Error(lay.problems[0].msg);
  const { pts, tan, curv, ds, n, length } = lay, half = spec.half, [trap, runoff] = TRAP[spec.runoff], nearest = finder(pts), geo = { pts, tan, curv, ds, half, runoff, trap, nearest };
  const Rr = barrier(1, geo), Lf = barrier(-1, geo), off = racingLine(pts, tan, half - (runoff[0] < 3 ? 1.9 : 1.4));
  let seed = spec.seed * 7919; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const h2 = (x, z) => { let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(spec.seed, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, z, s) => { x /= s; z /= s; const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
  const sea = spec.land === 'kueste', base = sea ? 5 : 200, ys = lay.ys.map(y => y + base);

  // Landschaft: Bodenklassen 0 Gras 1 Wald 2 Acker 4 Stadt 5 Asphalt 6 Meer 7 Büsche
  const cell = 10, mg = 700; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const coast = z1 + 45, coastAt = x => coast + 60 * noise(x, 0, 220); x0 = Math.floor(x0 - mg); z0 = Math.floor(z0 - mg); const W = Math.ceil((x1 + mg - x0) / cell), H = Math.ceil((z1 + mg - z0) / cell), ras = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell, a = noise(x, z, 170), b = noise(x + 5000, z, 60), f = a * 0.7 + b * 0.3; let c = 0;
    if (spec.land === 'wald') c = f > 0.36 ? 1 : f > 0.31 ? 7 : 0;
    else if (spec.land === 'felder') { const q = h2(Math.floor((x + 40 * noise(z, 0, 90)) / 130), Math.floor((z + 40 * noise(x, 9, 90)) / 110)); c = f > 0.66 ? 1 : q < 0.42 ? 2 : q > 0.93 ? 7 : 0; }
    else if (spec.land === 'stadt') c = Math.abs(((x % 90) + 90) % 90 - 45) < 5 || Math.abs(((z % 120) + 120) % 120 - 60) < 5 ? 5 : f > 0.68 ? 0 : 4;
    else c = z > coastAt(x) ? 6 : f > 0.6 ? 7 : f < 0.3 ? 1 : 0;
    ras[j * W + i] = c;
  }
  // Gelände: nah an der Strecke deren Höhe, weiter weg Hügel
  const dc = 40, dw = Math.ceil(W * cell / dc) + 1, dh = Math.ceil(H * cell / dc) + 1, dem = [], amp = { flach: 3, huegel: 32, berge: 110 }[spec.hills], st = Math.max(1, Math.round(50 / ds)), S = []; for (let i = 0; i < n; i += st) S.push([pts[i][0], pts[i][1], ys[i]]);
  for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) {
    const x = x0 + i * dc, z = z0 + j * dc; let w = 0, y = 0, m = 1e12; for (const [a, b, c] of S) { const d = (a - x) ** 2 + (b - z) ** 2 + 100, k = 1 / (d * d); w += k; y += k * c; if (d < m) m = d; }
    const u = clamp((Math.sqrt(m) - 40) / 320, 0, 1); let h = y / w + amp * (noise(x, z, 430) * 0.75 + noise(x, z, 170) * 0.25 - 0.28) * u * u * (3 - 2 * u); if (sea) h = 1.8 + (Math.max(h, 1.8) - 1.8) * clamp((coastAt(x) - z) / 120, 0, 1);
    dem.push(Math.round(h * 10));
  }
  // Häuser
  const bld = [], spots = [], want = { wald: 14, felder: 60, stadt: 420, kueste: 90 }[spec.land], town = spec.land === 'stadt', q10 = v => Math.round(v * 10);
  for (let t = 0; t < want * 14 && bld.length < want; t++) {
    const i = Math.floor(rnd() * n), side = rnd() < 0.5 ? 1 : -1, w = town ? 16 + rnd() * 22 : 9 + rnd() * 7, d = town ? 12 + rnd() * 10 : 8 + rnd() * 4, r = Math.hypot(w, d) / 2, bar = (side > 0 ? Rr : Lf).b[i], o = side * (bar + r + 7 + rnd() ** 1.6 * (town ? 170 : 260)), x = pts[i][0] - tan[i][1] * o, z = pts[i][1] + tan[i][0] * o;
    if (!town && spec.land !== 'wald' && noise(x, z, 240) < 0.5) continue; // Dörfer statt Streusiedlung
    const near = nearest(x, z, r + 40); if (near[0] >= 0 && near[1] < Math.max(Rr.b[near[0]], Lf.b[near[0]]) + r + 4 || Math.min(i, n - i) * ds < 190 && Math.abs(o) < bar + r + 22) continue;
    if (spots.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2] + r + 3) || sea && z > coastAt(x) - 25) continue; const ci = Math.floor((x - x0) / cell), cj = Math.floor((z - z0) / cell); if ([5, 6].includes(ras[cj * W + ci])) continue;
    spots.push([x, z, r]); const a = Math.atan2(tan[i][1], tan[i][0]), c = Math.cos(a), s = Math.sin(a), h = town ? 9 + rnd() * rnd() * 34 : 5 + rnd() * 3; bld.push([q10(h), town && rnd() < 0.12 ? 3 : 0, 0, ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([p, q]) => [q10(x + p * w / 2 * c - q * d / 2 * s), q10(z + p * w / 2 * s + q * d / 2 * c)])]);
    if (!town) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) { const k = (cj + b) * W + ci + e; if (ras[k] === 1) ras[k] = 0; }
  }
  const corners = spec.pts.map((p, k) => p[3] && [Math.round(lay.at[k] * ds), p[3]]).filter(Boolean), q = (a, k) => Array.from(a, v => Math.round(v * k));
  return { id, build: BUILD, length: Math.round(length * 100) / 100, n, half, lat: 50, x: q(pts.map(p => p[0]), 100), z: q(pts.map(p => p[1]), 100), y: q(ys, 100), bl: q(Lf.b, 10), br: q(Rr.b, 10), sl: Lf.s, sr: Rr.s, line: q(off, 100), corners, tunnels: [], land: { x0, z0, cell, w: W, h: H, rle: runLength(ras) }, dem: { x0, z0, cell: dc, w: dw, h: dh, y: dem }, buildings: bld, sea, style: spec.runoff === 'mauer' ? 'mauer' : town ? 'stadt' : '', source: 'Eigene Strecke' };
}

// Vorlagen für den Editor
export const TEMPLATES = {
  oval: { name: 'Oval', pts: [[0, 0], [250, 0], [480, 60], [560, 200], [480, 340], [250, 400], [-250, 400], [-480, 340], [-560, 200], [-480, 60], [-250, 0]] },
  kurvig: { name: 'Kurvig', pts: [[0, 0], [260, 0], [430, 40], [470, 170], [350, 240], [200, 210], [120, 300], [220, 420], [420, 440], [470, 580], [320, 680], [60, 640], [-40, 480], [-160, 380], [-330, 420], [-470, 300], [-420, 130], [-260, 20]] },
  dreieck: { name: 'Dreieck', pts: [[0, 0], [420, 10], [760, 40], [840, 130], [770, 230], [480, 420], [250, 600], [100, 780], [-40, 790], [-110, 660], [-230, 330], [-330, 110], [-260, 10]] },
};
export function randomPoints(rnd = Math.random) { // Zufallskurs, der die Prüfung besteht
  for (let t = 0; t < 300; t++) {
    const n = 11 + Math.floor(rnd() * 7), R = 340 + rnd() * 330, sq = 0.65 + rnd() * 0.35, pts = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + (i > 1 && i < n - 1 ? (rnd() - 0.5) * 0.5 : 0)) / n * 6.2832, r = R * (i === 0 || i === 1 || i === n - 1 ? 1 : 0.5 + rnd() * 0.6); pts.push([Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r * sq), Math.round(rnd() * 14)]); }
    if (layout({ pts, half: 6 }).ok) return pts;
  }
  return TEMPLATES.kurvig.pts.map(p => [...p, 0]);
}

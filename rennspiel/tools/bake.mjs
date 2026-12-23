// Backt OSM- und Höhendaten zu kompakten Streckendateien in ../tracks.
// Aufruf: node bake.mjs <cache-ordner> [strecke]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { TRACKS, AREAS } from './areas.mjs';

const cache = process.argv[2], only = process.argv[3];
const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'tracks');
fs.mkdirSync(outDir, { recursive: true });

// ---------- Hilfen ----------
function decodePNG(buf) { // nur 8-Bit RGB(A), nicht interlaced
  let p = 8, w, h, ct; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; }
    if (type === 'IDAT') idat.push(d);
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), bpp = ct === 6 ? 4 : 3, st = w * bpp, o = Buffer.alloc(st * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (st + 1)];
    for (let i = 0; i < st; i++) {
      const v = raw[y * (st + 1) + 1 + i], a = i >= bpp ? o[y * st + i - bpp] : 0, b = y ? o[(y - 1) * st + i] : 0, c = y && i >= bpp ? o[(y - 1) * st + i - bpp] : 0;
      let q = 0;
      if (f === 1) q = a; else if (f === 2) q = b; else if (f === 3) q = (a + b) >> 1;
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); q = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      o[y * st + i] = v + q;
    }
  }
  return { w, h, bpp, o };
}
const demTiles = new Map();
function demAt(lat, lon) {
  const z = 14, N = 2 ** z * 256, r = lat * Math.PI / 180;
  const fx = (lon + 180) / 360 * N - 0.5, fy = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * N - 0.5;
  const px = (x, y) => {
    const k = `${x >> 8}_${y >> 8}`;
    if (!demTiles.has(k)) { const f = path.join(cache, `dem_${z}_${k}.png`); demTiles.set(k, fs.existsSync(f) ? decodePNG(fs.readFileSync(f)) : null); }
    const t = demTiles.get(k); if (!t) return null;
    const i = ((y & 255) * t.w + (x & 255)) * t.bpp;
    return t.o[i] * 256 + t.o[i + 1] + t.o[i + 2] / 256 - 32768;
  };
  const x = Math.floor(fx), y = Math.floor(fy), u = fx - x, v = fy - y;
  const a = px(x, y), b = px(x + 1, y), c = px(x, y + 1), d = px(x + 1, y + 1);
  if (a == null || b == null || c == null || d == null) return a ?? b ?? c ?? d ?? 0;
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}
function loadArea(area) {
  const el = new Map();
  for (const f of fs.readdirSync(cache)) if (f.startsWith(area + '_') && f.endsWith('.json') || f.startsWith(`full-${area}-`))
    for (const e of JSON.parse(fs.readFileSync(path.join(cache, f))).elements) el.set(e.type[0] + e.id, e);
  return el;
}
const wrap = (i, n) => ((i % n) + n) % n;
function gaussClosed(arr, sigma) { // sigma in Samples
  const R = Math.ceil(sigma * 3), k = []; let s = 0;
  for (let i = -R; i <= R; i++) { const v = Math.exp(-i * i / (2 * sigma * sigma)); k.push(v); s += v; }
  const n = arr.length;
  return arr.map((_, i) => { let t = 0; for (let j = -R; j <= R; j++) t += arr[wrap(i + j, n)] * k[j + R]; return t / s; });
}
function resampleClosed(pts, step) {
  const n = pts.length, cum = [0];
  for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(pts[i % n][0] - pts[i - 1][0], pts[i % n][1] - pts[i - 1][1]));
  const L = cum[n], N = Math.round(L / step), out = []; let j = 0;
  for (let i = 0; i < N; i++) {
    const t = i * L / N; while (cum[j + 1] < t) j++;
    const u = (t - cum[j]) / (cum[j + 1] - cum[j] || 1), a = pts[j], b = pts[(j + 1) % n];
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
  }
  return { pts: out, L };
}

// ---------- Rundkurs aus dem Wegenetz ----------
function findLap(cfg, el, proj) {
  let ways;
  if (cfg.relation) ways = el.get('r' + cfg.relation).members.filter(m => m.type === 'way' && !/pit/.test(m.role)).map(m => el.get('w' + m.ref)).filter(Boolean);
  else ways = [...el.values()].filter(e => e.type === 'way' && e.tags?.highway === 'raceway' && !(cfg.exclude.test(e.tags.name || '')));
  const adj = new Map(), nodeXY = id => { const n = el.get('n' + id); return n && proj(n.lat, n.lon); };
  const add = (a, b, w) => { const A = nodeXY(a), B = nodeXY(b); if (!A || !B) return; if (!adj.has(a)) adj.set(a, []); adj.get(a).push({ b, w, d: Math.hypot(A[0] - B[0], A[1] - B[1]) }); };
  for (const w of ways) {
    const one = cfg.allRaceways || w.tags?.oneway === 'yes' && w.tags.highway === 'raceway'; // Rennen fahren teils gegen die zivile Einbahnrichtung
    for (let i = 1; i < w.nodes.length; i++) { add(w.nodes[i - 1], w.nodes[i], w); if (!one) add(w.nodes[i], w.nodes[i - 1], w); }
  }
  for (const [a, b] of cfg.links || []) { const A = nodeXY(a), B = nodeXY(b); console.log('  Lücke', Math.hypot(A[0] - B[0], A[1] - B[1]).toFixed(0), 'm'); add(a, b, { tags: {}, nodes: [a, b] }); }
  const S = proj(...cfg.start);
  let best = null, bd = 1e9;
  for (const [a, es] of adj) for (const e of es) {
    if (e.w.nodes.indexOf(a) > e.w.nodes.indexOf(e.b) && e.w.nodes[0] !== e.w.nodes.at(-1)) continue;
    const A = nodeXY(a), B = nodeXY(e.b), t = Math.max(0, Math.min(1, ((S[0] - A[0]) * (B[0] - A[0]) + (S[1] - A[1]) * (B[1] - A[1])) / (e.d * e.d || 1)));
    const d = Math.hypot(A[0] + (B[0] - A[0]) * t - S[0], A[1] + (B[1] - A[1]) * t - S[1]);
    if (d < bd) { bd = d; best = { a, e }; }
  }
  // Rückrichtung des Startstücks sperren, damit wirklich eine ganze Runde herauskommt
  adj.set(best.e.b, (adj.get(best.e.b) || []).filter(e => e.b !== best.a));
  const dijkstra = (from, goal) => {
    const D = new Map([[from, 0]]), prev = new Map(), open = new Set([from]);
    while (open.size) {
      let u = null, ud = 1e18; for (const k of open) if (D.get(k) < ud) { ud = D.get(k); u = k; }
      open.delete(u);
      if (goal(u, prev.get(u))) { const p = []; let c = u; while (prev.has(c)) { const q = prev.get(c); p.push(q); c = q.a; } return { end: u, edges: p.reverse() }; }
      for (const e of adj.get(u) || []) { const nd = ud + e.d; if (nd < (D.get(e.b) ?? 1e18)) { D.set(e.b, nd); prev.set(e.b, { a: u, b: e.b, w: e.w }); open.add(e.b); } }
    }
    throw new Error('Kein Rundkurs gefunden');
  };
  let edges = [{ a: best.a, b: best.e.b, w: best.e.w }], cur = best.e.b;
  for (const v of cfg.via || []) { const r = dijkstra(cur, (u, p) => p && p.w.tags?.name === v); edges.push(...r.edges); cur = r.end; }
  edges.push(...dijkstra(cur, u => u === best.a).edges);
  return { edges, nodeXY, S };
}

// ---------- Landnutzung ----------
const LC = { grass: 0, forest: 1, farm: 2, water: 3, urban: 4, asphalt: 5, sea: 6, scrub: 7, sand: 8 };
function landClass(t) {
  if (!t) return null;
  if (t.natural === 'water' || t.waterway === 'riverbank' || t.landuse === 'basin' || t.landuse === 'reservoir') return LC.water;
  if (t.landuse === 'forest' || t.natural === 'wood') return LC.forest;
  if (t.natural === 'scrub' || t.natural === 'heath' || t.landuse === 'orchard' || t.landuse === 'vineyard') return LC.scrub;
  if (t.landuse === 'farmland') return LC.farm;
  if (/^(residential|commercial|industrial|retail)$/.test(t.landuse || '')) return LC.urban;
  if (t.amenity === 'parking' || t.area === 'yes' && t.highway && t.highway !== 'raceway' || t.man_made === 'pier') return LC.asphalt;
  if (t.natural === 'sand' || t.natural === 'beach') return LC.sand;
  if (/^(grass|meadow|recreation_ground|village_green|cemetery|allotments)$/.test(t.landuse || '') || /^(park|pitch|garden|golf_course)$/.test(t.leisure || '') || t.natural === 'grassland') return LC.grass;
  return null;
}
const LCorder = [LC.urban, LC.farm, LC.grass, LC.scrub, LC.sand, LC.forest, LC.asphalt, LC.water];

function bake(id, cfg) {
  console.log('==', id);
  let el = loadArea(cfg.area);
  // Unvollständige Flächenrelationen nachladen
  let miss = 0;
  for (const e of [...el.values()]) if (e.type === 'relation' && e.tags?.type === 'multipolygon' && landClass(e.tags) != null && e.members.some(m => m.type === 'way' && !el.has('w' + m.ref))) {
    const f = path.join(cache, `full-${cfg.area}-${e.id}.json`);
    if (!fs.existsSync(f)) { try { execFileSync('curl', ['-sSf', '--compressed', '-m', '30', '-A', 'racing-game-track-baker/1.0', '-o', f, `https://api.openstreetmap.org/api/0.6/relation/${e.id}/full.json`]); miss++; } catch { fs.rmSync(f, { force: true }); console.log('  Relation', e.id, 'nicht ladbar'); } }
  }
  if (miss) { el = loadArea(cfg.area); console.log('  nachgeladen:', miss); }

  const [bs, bw, bn, be] = AREAS[cfg.area].bbox, lat0 = (bs + bn) / 2, lon0 = (bw + be) / 2;
  const kx = 111320 * Math.cos(lat0 * Math.PI / 180), kz = 111200;
  const proj = (la, lo) => [(lo - lon0) * kx, -(la - lat0) * kz], unproj = (x, z) => [lat0 - z / kz, lon0 + x / kx];
  const { edges, nodeXY, S } = findLap(cfg, el, proj);

  // Glätten: dichter Linienzug, Gauß mit Schrumpf-Korrektur
  let dense = resampleClosed(edges.map(e => nodeXY(e.a)), 1);
  const rawL = dense.L;
  const sm = a => { const q = gaussClosed(a, cfg.smooth), r = gaussClosed(a.map((v, i) => v - q[i]), cfg.smooth); return q.map((v, i) => v + r[i]); };
  const sx = sm(dense.pts.map(p => p[0])), sz = sm(dense.pts.map(p => p[1]));
  // am Startpunkt beginnen
  let i0 = 0, bd = 1e9; sx.forEach((x, i) => { const d = Math.hypot(x - S[0], sz[i] - S[1]); if (d < bd) { bd = d; i0 = i; } });
  let pts = sx.map((x, i) => [x, sz[i]]); pts = [...pts.slice(i0), ...pts.slice(0, i0)];
  const rs = resampleClosed(pts, cfg.ds); pts = rs.pts;
  const n = pts.length, L = rs.L, ds = L / n;
  const tan = pts.map((_, i) => { const a = pts[wrap(i - 1, n)], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const curv = gaussClosed(pts.map((_, i) => { const a = tan[wrap(i - 1, n)], b = tan[(i + 1) % n]; return Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / (2 * ds); }), 1.2);
  console.log(`  Länge ${L.toFixed(0)} m (roh ${rawL.toFixed(0)}, real ${cfg.real}), ${n} Punkte, kleinster Radius ${(1 / Math.max(...curv.map(Math.abs))).toFixed(1)} m, Startabstand ${bd.toFixed(1)}`);

  // Höhen
  let ys;
  if (cfg.heights) {
    const H = cfg.heights, k = L / cfg.real;
    ys = pts.map((_, i) => { const s = i * ds / k; let j = 0; while (j < H.length - 2 && H[j + 1][0] < s) j++; const u = Math.max(0, Math.min(1, (s - H[j][0]) / (H[j + 1][0] - H[j][0]))); return H[j][1] + (H[j + 1][1] - H[j][1]) * u; });
    ys = gaussClosed(ys, 25 / ds);
  } else ys = gaussClosed(pts.map(p => demAt(...unproj(...p))), (cfg.ySmooth || 28) / ds);
  let maxG = 0; ys.forEach((y, i) => maxG = Math.max(maxG, Math.abs(ys[(i + 1) % n] - y) / ds));
  console.log(`  Höhe ${Math.min(...ys).toFixed(0)}–${Math.max(...ys).toFixed(0)} m, max. Steigung ${(maxG * 100).toFixed(1)} %`);

  // räumlicher Index
  const G = 25, hash = new Map();
  pts.forEach((p, i) => { const k = Math.floor(p[0] / G) + ',' + Math.floor(p[1] / G); if (!hash.has(k)) hash.set(k, []); hash.get(k).push(i); });
  const nearest = (x, z, R) => {
    const c = Math.ceil(R / G), gx = Math.floor(x / G), gz = Math.floor(z / G); let b = -1, m = R * R;
    for (let a = gx - c; a <= gx + c; a++) for (let q = gz - c; q <= gz + c; q++) for (const i of hash.get(a + ',' + q) || []) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - z) ** 2; if (d < m) { m = d; b = i; } }
    return [b, Math.sqrt(m)];
  };

  // Barrieren: so weit nach außen, wie der eigene Punkt noch der nächste ist
  const [r0, r1] = cfg.runoff;
  const outside = side => gaussClosed(curv.map(c => Math.max(0, Math.min(1, (-c * side - 0.002) / 0.006))), 25 / ds); // side: +1 rechts
  const mk = side => {
    const o = outside(side);
    let b = pts.map((p, i) => {
      const want = cfg.half + r0 + (r1 - r0) * Math.min(1, o[i] * 1.6), nx = -tan[i][1] * side, nz = tan[i][0] * side; let d = cfg.half + 0.5;
      while (d < want) { const t = d + 0.5, [, m] = nearest(p[0] + nx * t, p[1] + nz * t, t + 1); if (m < t - 0.35) break; d = t; }
      return Math.min(d, want) - (d < want ? 0.6 : 0);
    });
    const R = Math.ceil(8 / ds); b = b.map((_, i) => { let m = 1e9; for (let j = -R; j <= R; j++) m = Math.min(m, b[wrap(i + j, n)]); return m; });
    return { b: gaussClosed(b, 6 / ds).map((v, i) => Math.max(cfg.half + 0.4, Math.min(v, b[i] + 0.8))), s: o.map(v => v > 0.3 ? cfg.trap : (cfg.trap === 'a' ? 'a' : 'g')).join('') };
  };
  const Rr = mk(1), Lf = mk(-1);

  // Tunnel
  const tun = new Array(n).fill(0);
  for (const e of edges) if (e.w.tags?.tunnel === 'yes') {
    const A = nodeXY(e.a), B = nodeXY(e.b), m = Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1]) / 2);
    for (let j = 0; j <= m; j++) { const [i] = nearest(A[0] + (B[0] - A[0]) * j / m, A[1] + (B[1] - A[1]) * j / m, 20); if (i >= 0) tun[i] = 1; }
  }
  const tunnels = []; for (let i = 0; i < n; i++) if (tun[i] && !tun[wrap(i - 1, n)]) { let j = i; while (tun[(j + 1) % n] && j - i < n) j++; if ((j - i) * ds > 40) tunnels.push([i, j]); }

  // Ideallinie nach K1999 (R. Coulom): Krümmung zwischen Nachbarn angleichen, grob nach fein
  const lim = cfg.half - (r0 < 3 ? 1.9 : 1.4), off = new Float64Array(n), LP = Array.from({ length: n }, (_, i) => [...pts[i]]);
  const setOff = (i, v) => { off[i] = Math.max(-lim, Math.min(lim, v)); LP[i][0] = pts[i][0] - tan[i][1] * off[i]; LP[i][1] = pts[i][1] + tan[i][0] * off[i]; };
  const K = (a, x, z, b) => { const x1 = b[0] - x, z1 = b[1] - z, x2 = a[0] - x, z2 = a[1] - z, x3 = b[0] - a[0], z3 = b[1] - a[1], q = Math.sqrt((x1 * x1 + z1 * z1) * (x2 * x2 + z2 * z2) * (x3 * x3 + z3 * z3)); return q ? 2 * (x1 * z2 - x2 * z1) / q : 0; };
  const adjust = (p, i, q, target) => {
    const A = LP[p], B = LP[q], dx = B[0] - A[0], dz = B[1] - A[1], nx = -tan[i][1], nz = tan[i][0];
    const den = dx * nz - dz * nx; if (Math.abs(den) < 1e-9) return;
    const o0 = (dz * (pts[i][0] - A[0]) - dx * (pts[i][1] - A[1])) / den, h = 1e-3;
    const dk = K(A, pts[i][0] + nx * (o0 + h), pts[i][1] + nz * (o0 + h), B);
    if (Math.abs(dk) > 1e-12) setOff(i, o0 + h / dk * target);
  };
  const dist = (a, b) => Math.hypot(LP[a][0] - LP[b][0], LP[a][1] - LP[b][1]), w_ = i => wrap(i, n);
  for (const st of [64, 32, 16, 8, 4, 2, 1]) {
    const idx = []; for (let i = 0; i + st <= n; i += st) idx.push(i); const m = idx.length, at = j => idx[wrap(j, m)];
    for (let it = 0; it < 140 * Math.sqrt(st); it++) for (let j = 0; j < m; j++) {
      const pp = at(j - 2), p = at(j - 1), i = at(j), q = at(j + 1), qq = at(j + 2);
      const k0 = K(LP[pp], ...LP[p], LP[i]), k1 = K(LP[i], ...LP[q], LP[qq]), l0 = dist(p, i), l1 = dist(i, q);
      adjust(p, i, q, (l1 * k0 + l0 * k1) / (l0 + l1));
    }
    if (st > 1) for (let j = 0; j < m; j++) {
      const p = at(j - 1), i = at(j), q = at(j + 1), qq = at(j + 2), k0 = K(LP[p], ...LP[i], LP[q]), k1 = K(LP[i], ...LP[q], LP[qq]), len = wrap(q - i, n);
      for (let t = 1; t < len; t++) adjust(i, w_(i + t), q, k0 + (k1 - k0) * t / len);
    }
  }

  // Kurvennamen
  const corners = [];
  const snap = s => { let b = 0, m = -1; for (let i = Math.floor((s - 60) / ds); i < (s + 60) / ds; i++) { const c = Math.abs(curv[wrap(i, n)]); if (c > m) { m = c; b = wrap(i, n); } } return b; };
  if (!cfg.noNames) {
    const seen = new Map();
    for (const e of edges) { const nm = e.w.tags?.name; if (!nm || cfg.drop?.test(nm) || /Sprintstrecke|Nordschleife$|^Circuit|Anbindung/.test(nm)) continue; const A = nodeXY(e.a), [i] = nearest(A[0], A[1], 30); if (!seen.has(nm)) seen.set(nm, []); seen.get(nm).push(i); }
    for (const [nm, l] of seen) corners.push([Math.round(l[Math.floor(l.length / 2)] * ds), nm]);
  }
  for (const [s, nm] of cfg.extraCorners || []) corners.push([Math.round(snap(s * L / cfg.real) * ds), nm]);
  corners.sort((a, b) => a[0] - b[0]);

  // Landnutzungsraster
  const cell = cfg.area === 'monaco' ? 5 : 10, mg = cfg.area === 'monaco' ? 500 : 800;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  x0 = Math.floor(x0 - mg); z0 = Math.floor(z0 - mg);
  const W = Math.ceil((x1 + mg - x0) / cell), H = Math.ceil((z1 + mg - z0) / cell), ras = new Uint8Array(W * H).fill(cfg.area === 'monaco' ? LC.urban : LC.grass);
  const wayPts = w => w.nodes.map(nodeXY).filter(Boolean);
  const layers = LCorder.map(() => []);
  for (const e of el.values()) {
    const c = landClass(e.tags); if (c == null || e.tags.building) continue;
    if (e.type === 'way' && e.nodes[0] === e.nodes.at(-1)) layers[LCorder.indexOf(c)].push([wayPts(e)]);
    else if (e.type === 'relation' && e.tags.type === 'multipolygon') { const ws = e.members.filter(m => m.type === 'way').map(m => el.get('w' + m.ref)); if (ws.every(Boolean)) layers[LCorder.indexOf(c)].push(ws.map(wayPts)); }
  }
  const fill = (rings, c) => {
    let a = 1e9, b = -1e9; for (const r of rings) for (const p of r) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    for (let j = Math.max(0, Math.floor((a - z0) / cell)); j <= Math.min(H - 1, (b - z0) / cell); j++) {
      const z = z0 + (j + 0.5) * cell, xs = [];
      for (const r of rings) for (let i = 1; i < r.length; i++) { const p = r[i - 1], q = r[i]; if ((p[1] <= z) !== (q[1] <= z)) xs.push(p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1])); }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil((xs[k] - x0) / cell - 0.5)); i <= Math.min(W - 1, Math.floor((xs[k + 1] - x0) / cell - 0.5)); i++) ras[j * W + i] = c;
    }
  };
  layers.forEach((l, i) => l.forEach(r => fill(r, LCorder[i])));
  for (const e of el.values()) if (e.type === 'way' && /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|motorway_link)$/.test(e.tags?.highway || '') && !e.tags.tunnel) {
    const w = wayPts(e); for (let i = 1; i < w.length; i++) { const d = Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]), m = Math.ceil(d / (cell / 2)); for (let j = 0; j <= m; j++) { const X = Math.floor((w[i - 1][0] + (w[i][0] - w[i - 1][0]) * j / m - x0) / cell), Z = Math.floor((w[i - 1][1] + (w[i][1] - w[i - 1][1]) * j / m - z0) / cell); if (X >= 0 && Z >= 0 && X < W && Z < H) ras[Z * W + X] = LC.asphalt; } }
  }
  // Meer: rechts der Küstenlinie
  const coast = [...el.values()].filter(e => e.type === 'way' && e.tags?.natural === 'coastline').map(wayPts);
  if (coast.length) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell; let m = 1e18, sd = 0;
    for (const w of coast) for (let k = 1; k < w.length; k++) {
      const [ax, az] = w[k - 1], bx = w[k][0] - ax, bz = w[k][1] - az, l2 = bx * bx + bz * bz || 1, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / l2)), dx = x - ax - bx * t, dz = z - az - bz * t, d = dx * dx + dz * dz;
      const cr = (bx * dz - bz * dx) / Math.sqrt(l2);
      if (d < m - 1e-6 || d < m + 1e-6 && Math.abs(cr) > Math.abs(sd)) { m = d; sd = cr; }
    }
    if (sd > 0) ras[j * W + i] = LC.sea;
  }
  let rle = ''; for (let i = 0; i < ras.length;) { let j = i; while (j < ras.length && ras[j] === ras[i]) j++; rle += String.fromCharCode(97 + ras[i]) + (j - i > 1 ? j - i : ''); i = j; }

  // Höhengitter
  const dc = 40, dw = Math.ceil(W * cell / dc) + 1, dh = Math.ceil(H * cell / dc) + 1, dem = [];
  for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) dem.push(Math.round(demAt(...unproj(x0 + i * dc, z0 + j * dc)) * 10));

  // Gebäude
  const bld = []; let dropped = 0;
  const maxD = cfg.area === 'monaco' ? 420 : 380;
  const addB = (ring, t) => {
    if (ring.length < 4) return; const r = ring.slice(0, -1);
    const [ci, cd] = nearest(r[0][0], r[0][1], maxD); if (ci < 0) return;
    if (/^(roof|carport|bridge)$/.test(t.building) && t.building !== 'grandstand' && cd < 30) return;
    let el8 = 0;
    for (let i = 0; i < r.length; i++) { const q = r[(i + 1) % r.length], m = Math.max(1, Math.ceil(Math.hypot(q[0] - r[i][0], q[1] - r[i][1]) / 4));
      for (let j = 0; j < m; j++) { const x = r[i][0] + (q[0] - r[i][0]) * j / m, z = r[i][1] + (q[1] - r[i][1]) * j / m, [k, d] = nearest(x, z, 60); if (k < 0) continue; const side = (x - pts[k][0]) * -tan[k][1] + (z - pts[k][1]) * tan[k][0] > 0 ? Rr.b[k] : Lf.b[k]; if (d < side + 1.2) { if (tun[k]) el8 = Math.max(el8, k + 1); else { dropped++; return; } } } }
    // vereinfachen
    const s = r.filter((p, i) => { const a = r[wrap(i - 1, r.length)], b = r[(i + 1) % r.length]; return Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) > 0.6; });
    if (s.length < 3) return; let ar = 0; s.forEach((p, i) => { const q = s[(i + 1) % s.length]; ar += p[0] * q[1] - q[0] * p[1]; }); if (Math.abs(ar) / 2 < 18) return;
    const stand = t.building === 'grandstand' || t.leisure === 'bleachers';
    const h = parseFloat(t.height) || (parseFloat(t['building:levels']) || 0) * 3.1 || (stand ? 8 : /garage|shed|hut/.test(t.building) ? 3 : cfg.area === 'monaco' ? 15 : 6.5);
    bld.push([Math.round(Math.min(h, 170) * 10), stand ? 1 : /church|chapel/.test(t.building) ? 2 : /industrial|warehouse|retail|commercial|hangar/.test(t.building) ? 3 : 0, el8, ...s.flatMap(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)])]);
  };
  for (const e of el.values()) {
    const t = e.tags; if (!t || !(t.building || t.leisure === 'bleachers') || t.building === 'no') continue;
    if (e.type === 'way' && e.nodes[0] === e.nodes.at(-1)) addB(wayPts(e), { building: '', ...t });
    else if (e.type === 'relation') for (const m of e.members) if (m.role === 'outer') { const w = el.get('w' + m.ref); if (w && w.nodes[0] === w.nodes.at(-1)) addB(wayPts(w), { building: '', ...t }); }
  }
  const hist = [...ras].reduce((a, c) => (a[c] = (a[c] || 0) + 1, a), {});
  console.log(`  Raster ${W}×${H}`, JSON.stringify(hist), `Gebäude ${bld.length} (${dropped} an der Strecke entfernt), Tunnel ${JSON.stringify(tunnels)}`);
  console.log('  Barrieren R', Math.min(...Rr.b).toFixed(1), Math.max(...Rr.b).toFixed(1), 'L', Math.min(...Lf.b).toFixed(1), Math.max(...Lf.b).toFixed(1), '| Kurven', corners.map(c => c.join(' ')).join(', ').slice(0, 400));

  const q = (a, k) => a.map(v => Math.round(v * k));
  const data = {
    id, length: Math.round(L * 100) / 100, n, half: cfg.half, lat: lat0,
    x: q(pts.map(p => p[0]), 100), z: q(pts.map(p => p[1]), 100), y: q(ys, 100),
    bl: q(Lf.b, 10), br: q(Rr.b, 10), sl: Lf.s, sr: Rr.s, line: q([...off], 100), corners, tunnels,
    land: { x0, z0, cell, w: W, h: H, rle }, dem: { x0, z0, cell: dc, w: dw, h: dh, y: dem }, buildings: bld, sea: coast.length > 0,
    source: '© OpenStreetMap-Mitwirkende (ODbL); Höhen: Mapzen/AWS Terrain Tiles',
  };
  const s = JSON.stringify(data); fs.writeFileSync(path.join(outDir, id + '.json'), s);
  console.log(`  ${(s.length / 1e6).toFixed(2)} MB, gzip ${(zlib.gzipSync(s).length / 1e6).toFixed(2)} MB`);
}
for (const [id, cfg] of Object.entries(TRACKS)) if (!only || only === id) bake(id, cfg);

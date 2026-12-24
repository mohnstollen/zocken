// Rechenkerne für Strecken: Glätten, Barrieren, Ideallinie. Genutzt vom Bake-Werkzeug, vom Server und vom Editor.
export const wrap = (i, n) => ((i % n) + n) % n;
export function gaussClosed(arr, sigma) { // sigma in Samples
  const R = Math.ceil(sigma * 3), k = []; let s = 0;
  for (let i = -R; i <= R; i++) { const v = Math.exp(-i * i / (2 * sigma * sigma)); k.push(v); s += v; }
  const n = arr.length;
  return arr.map((_, i) => { let t = 0; for (let j = -R; j <= R; j++) t += arr[wrap(i + j, n)] * k[j + R]; return t / s; });
}
export function resampleClosed(pts, step) {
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
// Gauß mit Schrumpf-Korrektur
export const smoothClosed = (a, sigma) => { const q = gaussClosed(a, sigma), r = gaussClosed(a.map((v, i) => v - q[i]), sigma); return q.map((v, i) => v + r[i]); };
export function frame(pts, ds) { // Tangenten und Krümmung
  const n = pts.length;
  const tan = pts.map((_, i) => { const a = pts[wrap(i - 1, n)], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const curv = gaussClosed(pts.map((_, i) => { const a = tan[wrap(i - 1, n)], b = tan[(i + 1) % n]; return Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / (2 * ds); }), 1.2);
  return { tan, curv };
}
export function finder(pts) { // nächster Streckenpunkt über ein Gitter: (x, z, R) → [Index | −1, Abstand]
  const G = 25, hash = new Map();
  pts.forEach((p, i) => { const k = Math.floor(p[0] / G) + ',' + Math.floor(p[1] / G); if (!hash.has(k)) hash.set(k, []); hash.get(k).push(i); });
  return (x, z, R) => {
    const c = Math.ceil(R / G), gx = Math.floor(x / G), gz = Math.floor(z / G); let b = -1, m = R * R;
    for (let a = gx - c; a <= gx + c; a++) for (let q = gz - c; q <= gz + c; q++) for (const i of hash.get(a + ',' + q) || []) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - z) ** 2; if (d < m) { m = d; b = i; } }
    return [b, Math.sqrt(m)];
  };
}
// Barrieren: so weit nach außen, wie der eigene Punkt noch der nächste ist. side: +1 rechts, −1 links
export function barrier(side, { pts, tan, curv, ds, half, runoff: [r0, r1], trap, nearest }) {
  const n = pts.length, o = gaussClosed(curv.map(c => Math.max(0, Math.min(1, (-c * side - 0.002) / 0.006))), 25 / ds);
  let b = pts.map((p, i) => {
    const want = half + r0 + (r1 - r0) * Math.min(1, o[i] * 1.6), nx = -tan[i][1] * side, nz = tan[i][0] * side; let d = half + 0.5;
    while (d < want) { const t = d + 0.5, [, m] = nearest(p[0] + nx * t, p[1] + nz * t, t + 1); if (m < t - 0.35) break; d = t; }
    return Math.min(d, want) - (d < want ? 0.6 : 0);
  });
  const R = Math.ceil(8 / ds); b = b.map((_, i) => { let m = 1e9; for (let j = -R; j <= R; j++) m = Math.min(m, b[wrap(i + j, n)]); return m; });
  return { b: gaussClosed(b, 6 / ds).map((v, i) => Math.max(half + 0.4, Math.min(v, b[i] + 0.8))), s: o.map(v => v > 0.3 ? trap : (trap === 'a' ? 'a' : 'g')).join('') };
}
// Ideallinie nach K1999 (R. Coulom): Krümmung zwischen Nachbarn angleichen, grob nach fein
export function racingLine(pts, tan, lim) {
  const n = pts.length, off = new Float64Array(n), LP = Array.from({ length: n }, (_, i) => [...pts[i]]);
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
    const idx = []; for (let i = 0; i + st <= n; i += st) idx.push(i); const m = idx.length, at = j => idx[wrap(j, m)]; if (m < 5) continue;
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
  return off;
}
export function runLength(ras) { let r = ''; for (let i = 0; i < ras.length;) { let j = i; while (j < ras.length && ras[j] === ras[i]) j++; r += String.fromCharCode(97 + ras[i]) + (j - i > 1 ? j - i : ''); i = j; } return r; }

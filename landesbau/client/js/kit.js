// Baukasten für Low-Poly-Modelle: Quader, Dächer, Kugeln … werden zu einer Geometrie mit Farben je Ecke zusammengefügt.
import * as THREE from 'three';

export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const lin = new Map(), col = c => { if (Array.isArray(c)) return c; let v = lin.get(c); if (!v) { const k = new THREE.Color(c); lin.set(c, v = [k.r, k.g, k.b]); } return v; };
export const mix = (a, b, t) => { const p = col(a), q = col(b); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; };
const ICO = (() => { const g = new THREE.IcosahedronGeometry(1, 1).getAttribute('position'), o = []; for (let i = 0; i < g.count; i++) o.push([g.getX(i), g.getY(i), g.getZ(i)]); return o; })();

export class Kit {
  constructor(seed = 1) { this.p = []; this.n = []; this.c = []; this.w = []; this.R = rng(seed); this.t = null; }
  /** Zeichnet fn verschoben, um die Hochachse gedreht und skaliert */
  at(x, y, z, rot, s, fn) {
    const o = this.t, r = { x, y, z, c: Math.cos(rot), s: Math.sin(rot), k: s, up: o }; this.t = r; fn(this); this.t = o; return this;
  }
  tf(v) { let [x, y, z] = v; for (let t = this.t; t; t = t.up) { const a = x * t.k, b = z * t.k; y = y * t.k + t.y; x = a * t.c + b * t.s + t.x; z = -a * t.s + b * t.c + t.z; } return [x, y, z]; }
  tri(a, b, c, k, glow = 0) {
    a = this.tf(a); b = this.tf(b); c = this.tf(c); const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const l = Math.hypot(nx, ny, nz); if (l < 1e-12) return; nx /= l; ny /= l; nz /= l; k = col(k);
    for (const q of [a, b, c]) { this.p.push(q[0], q[1], q[2]); this.n.push(nx, ny, nz); const f = glow ? 1 : 0.82 + 0.18 * Math.min(1, Math.max(0, q[1]) / 0.3); this.c.push(k[0] * f, k[1] * f, k[2] * f); this.w.push(glow); }
  }
  quad(a, b, c, d, k, glow) { this.tri(a, b, c, k, glow); this.tri(a, c, d, k, glow); }
  /** Quader: Mitte x/z, Unterkante y */
  box(x, y, z, w, h, d, c, top = c, glow) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h;
    this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], c, glow); this.quad([b, y, f], [b, y, e], [b, t, e], [b, t, f], c, glow);
    this.quad([b, y, e], [a, y, e], [a, t, e], [b, t, e], c, glow); this.quad([a, y, e], [a, y, f], [a, t, f], [a, t, e], c, glow); this.quad([a, t, f], [b, t, f], [b, t, e], [a, t, e], top, glow); return this;
  }
  /** Flache Platte nur von oben */
  flat(x, y, z, w, d, c, glow) { const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2; this.quad([a, y, f], [b, y, f], [b, y, e], [a, y, e], c, glow); return this; }
  disc(x, y, z, r, c, seg = 14, rz = r) { for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832, b = (i + 1) / seg * 6.2832; this.tri([x, y, z], [x + Math.sin(a) * r, y, z + Math.cos(a) * rz], [x + Math.sin(b) * r, y, z + Math.cos(b) * rz], c); } return this; }
  /** Pyramidenstumpf; mit w2 = d2 = 0 eine Spitze */
  hip(x, y, z, w, h, d, c, w2 = 0, d2 = 0, top = c) {
    const A = [[-1, 1], [1, 1], [1, -1], [-1, -1]], lo = A.map(([i, j]) => [x + i * w / 2, y, z + j * d / 2]), hi = A.map(([i, j]) => [x + i * w2 / 2, y + h, z + j * d2 / 2]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(lo[i], lo[j], hi[j], hi[i], c); } if (w2 && d2) this.quad(...hi, top); return this;
  }
  /** Satteldach mit Überstand; First längs x (axis 0) oder z (axis 1), Giebel in Wandfarbe */
  roof(x, y, z, w, h, d, c, wall, axis = 0, ov = 0.05) {
    if (axis) return this.at(x, y, z, Math.PI / 2, 1, () => this.roof(0, 0, 0, d, h, w, c, wall, 0, ov));
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h, k = 0.035, s = h / (d / 2), edge = mix(c, '#000', 0.22);
    this.tri([b, y, f], [b, y, e], [b, t, z], wall); this.tri([a, y, e], [a, y, f], [a, t, z], wall);
    const A = a - ov, Bx = b + ov, F = f + ov, E = e - ov, yo = y - ov * s;
    this.quad([A, yo + k, F], [Bx, yo + k, F], [Bx, t + k, z], [A, t + k, z], c); this.quad([Bx, yo + k, E], [A, yo + k, E], [A, t + k, z], [Bx, t + k, z], c);
    this.quad([A, yo, F], [Bx, yo, F], [Bx, yo + k, F], [A, yo + k, F], edge); this.quad([Bx, yo, E], [A, yo, E], [A, yo + k, E], [Bx, yo + k, E], edge);
    this.quad([Bx, yo, F], [A, yo, F], [A, t, z], [Bx, t, z], edge); this.quad([A, yo, E], [Bx, yo, E], [Bx, t, z], [A, t, z], edge);
    for (const [X, q] of [[Bx, 1], [A, -1]]) for (const [Z, r] of [[F, 1], [E, -1]]) { const l = [[X, yo, Z], [X, yo + k, Z], [X, t + k, z], [X, t, z]]; q * r > 0 ? this.quad(l[0], l[3], l[2], l[1], edge) : this.quad(...l, edge); }
    return this;
  }
  cyl(x, y, z, r, h, seg, c, r2 = r, top = c) {
    for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832, b = (i + 1) / seg * 6.2832, A = [Math.sin(a), Math.cos(a)], C = [Math.sin(b), Math.cos(b)], lo = [x + A[0] * r, y, z + A[1] * r], l2 = [x + C[0] * r, y, z + C[1] * r], hi = [x + A[0] * r2, y + h, z + A[1] * r2], h2 = [x + C[0] * r2, y + h, z + C[1] * r2]; this.quad(lo, l2, h2, hi, c); if (r2 > 0) this.tri([x, y + h, z], hi, h2, top); }
    return this;
  }
  /** Facettierte Kugel, unten dunkler als oben */
  ball(x, y, z, r, c, sy = 1, jit = 0) {
    const j = jit ? new Map() : null, f = v => { let k = 1; if (j) { const id = v.map(n => n.toFixed(2)).join(); k = j.get(id) ?? j.set(id, 1 + (this.R() - 0.5) * jit).get(id); } return [x + v[0] * r * k, y + v[1] * r * sy * k, z + v[2] * r * k]; }, lo = mix(c, '#0b3a2a', 0.3), hi = mix(c, '#f6f29a', 0.16);
    for (let i = 0; i < ICO.length; i += 3) { const h = (ICO[i][1] + ICO[i + 1][1] + ICO[i + 2][1]) / 3; this.tri(f(ICO[i]), f(ICO[i + 1]), f(ICO[i + 2]), h < 0 ? mix(c, lo, -h) : mix(c, hi, h)); } return this;
  }
  /** Rechteck an einer Hauswand: dir 0 = vorn (+z), 1 = rechts (+x), 2 = hinten, 3 = links; u = Position längs der Wand */
  pane(dir, x, z, w, d, u, y, pw, ph, c, e = 0.006, glow) { const q = dir % 2 ? d : w, o = (dir % 2 ? w : d) / 2 + e; return this.at(x, 0, z, dir * Math.PI / 2, 1, () => { const a = u - pw / 2, b = u + pw / 2; this.quad([a, y, o], [b, y, o], [b, y + ph, o], [a, y + ph, o], c, glow); }); }
  win(dir, x, z, w, d, u, y, pw, ph, c = '#86bcd8', frame = '#fbf6ea') { if (frame) this.pane(dir, x, z, w, d, u, y - 0.012, pw + 0.024, ph + 0.024, frame, 0.005); return this.pane(dir, x, z, w, d, u, y, pw, ph, c, 0.009, this.R() < 0.7 ? 0.9 : 0.04); }
  /** Fensterraster an allen vier Seiten */
  wins(x, z, w, d, y, rows, rh, nw, nd, pw, ph, c, frame, dirs = [0, 1, 2, 3]) {
    for (const k of dirs) { const n = k % 2 ? nd : nw, L = k % 2 ? d : w; for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) this.win(k, x, z, w, d, ((i + 0.5) / n - 0.5) * L * 0.94, y + r * rh, pw, ph, c, frame); } return this;
  }
  door(dir, x, z, w, d, u, c = '#7a4a28', pw = 0.09, ph = 0.16, y = 0.02) { this.pane(dir, x, z, w, d, u, y, pw + 0.03, ph + 0.015, '#fbf6ea', 0.005); return this.pane(dir, x, z, w, d, u, y, pw, ph, c, 0.01); }
  /** Gestreifte Markise an der Vorderseite */
  awning(x, y, z, w, d, a, b, n = 6) { const s = w / n; for (let i = 0; i < n; i++) { const l = x - w / 2 + i * s, c = i % 2 ? b : a; this.quad([l, y, z + d], [l + s, y, z + d], [l + s, y + d * 0.55, z], [l, y + d * 0.55, z], c); this.quad([l, y - 0.03, z + d], [l + s, y - 0.03, z + d], [l + s, y, z + d], [l, y, z + d], mix(c, '#000', 0.12)); } return this; }
  geometry() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(this.w, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
}

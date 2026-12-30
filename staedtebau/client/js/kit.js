// Baukasten für Low-Poly-Modelle: Quader, Dächer, Kugeln … werden zu einer Geometrie mit Farben je Ecke zusammengefügt.
import * as THREE from 'three';
import { rng } from '../../shared/rules.js';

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
  win(dir, x, z, w, d, u, y, pw, ph, c = '#86bcd8', frame = '#fbf6ea') { this.pane(dir, x, z, w, d, u, y - 0.012, pw + 0.024, ph + 0.024, frame, 0.005); return this.pane(dir, x, z, w, d, u, y, pw, ph, c, 0.009, this.R() < 0.7 ? 0.9 : 0.04); }
  /** Fensterraster an allen vier Seiten */
  wins(x, z, w, d, y, rows, rh, nw, nd, pw, ph, c, frame, dirs = [0, 1, 2, 3]) {
    for (const k of dirs) { const n = k % 2 ? nd : nw, L = k % 2 ? d : w; for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) this.win(k, x, z, w, d, ((i + 0.5) / n - 0.5) * L * 0.94, y + r * rh, pw, ph, c, frame); } return this;
  }
  door(dir, x, z, w, d, u, c = '#7a4a28', pw = 0.09, ph = 0.16, y = 0.02) { this.pane(dir, x, z, w, d, u, y, pw + 0.03, ph + 0.015, '#fbf6ea', 0.005); return this.pane(dir, x, z, w, d, u, y, pw, ph, c, 0.01); }
  /** Gestreifte Markise an der Vorderseite */
  awning(x, y, z, w, d, a, b, n = 6) { const s = w / n; for (let i = 0; i < n; i++) { const l = x - w / 2 + i * s, c = i % 2 ? b : a; this.quad([l, y, z + d], [l + s, y, z + d], [l + s, y + d * 0.55, z], [l, y + d * 0.55, z], c); this.quad([l, y - 0.03, z + d], [l + s, y - 0.03, z + d], [l + s, y, z + d], [l, y, z + d], mix(c, '#000', 0.12)); } return this; }
  lot(w, d, c = '#d8c8a2', h = 0.014, inset = 0.06) { return this.box(0, 0, 0, w - inset, h, d - inset, c); }

  // ---------- Kleinzeug ----------
  tree(x, z, s = 1, c) {
    const g = c || ['#5da33a', '#6bb041', '#4f9636', '#78b84a'][Math.floor(this.R() * 4)]; return this.at(x, 0, z, this.R() * 6, s, () => {
      this.cyl(0, 0, 0, 0.035, 0.2, 5, '#7d5230', 0.028); this.ball(0, 0.36, 0, 0.18, g, 0.95, 0.14); this.ball(0.1, 0.28, 0.06, 0.115, mix(g, '#2f6d2c', 0.25), 0.9, 0.14); this.ball(-0.09, 0.3, -0.05, 0.12, mix(g, '#8fce55', 0.2), 0.9, 0.14); this.ball(0.01, 0.48, -0.02, 0.12, mix(g, '#9bd45c', 0.22), 0.9, 0.14);
    });
  }
  pine(x, z, s = 1) {
    const g = ['#2f7d45', '#2a7140', '#388a4c'][Math.floor(this.R() * 3)]; return this.at(x, 0, z, this.R() * 6, s, () => { this.cyl(0, 0, 0, 0.035, 0.14, 5, '#6f4a2c'); for (let i = 0; i < 4; i++) this.cyl(0, 0.1 + i * 0.17, 0, 0.23 - i * 0.047, 0.27 - i * 0.015, 8, mix(g, '#7cc06a', i * 0.09), 0.012 * (3 - i)); });
  }
  bush(x, z, s = 1, c) { const g = c || ['#5fa33b', '#4d9038', '#74b347'][Math.floor(this.R() * 3)]; return this.at(x, 0, z, this.R() * 6, s, () => { this.ball(0, 0.06, 0, 0.1, g, 0.85, 0.15); this.ball(0.09, 0.04, 0.03, 0.07, mix(g, '#2d6a2a', 0.2), 0.85, 0.15); }); }
  rock(x, z, s = 1) { return this.at(x, 0, z, this.R() * 6, s, () => { this.ball(0, 0.03, 0, 0.12, '#9c9a94', 0.75, 0.35); this.ball(0.12, 0.01, 0.05, 0.07, '#8a8882', 0.75, 0.35); }); }
  flower(x, z, c, h = 0.06) { this.box(x, 0, z, 0.008, h, 0.008, '#4b8d35'); return this.box(x, h, z, 0.032, 0.022, 0.032, c, mix(c, '#fff', 0.25)); }
  tuft(x, z, c = '#b9a24e', n = 5, h = 0.13) { for (let i = 0; i < n; i++) { const a = this.R() * 6.28, r = 0.03 + this.R() * 0.03, q = h * (0.7 + this.R() * 0.5), X = x + Math.cos(a) * 0.015, Z = z + Math.sin(a) * 0.015, tip = [X + Math.cos(a) * r, q, Z + Math.sin(a) * r], k = mix(c, '#fff3b0', this.R() * 0.3); this.tri([X - 0.012, 0, Z], [X + 0.012, 0, Z], tip, k); this.tri([X + 0.012, 0, Z], [X - 0.012, 0, Z], tip, k); } return this; }
  bench(x, z, rot = 0, c = '#a8662f') { return this.at(x, 0, z, rot, 1, () => { for (const i of [-0.08, 0.08]) this.box(i, 0, 0, 0.018, 0.06, 0.06, '#4d4a48'); this.box(0, 0.06, 0.005, 0.22, 0.014, 0.07, c); this.box(0, 0.085, -0.035, 0.22, 0.05, 0.012, c); }); }
  lamp(x, z, h = 0.34) { this.cyl(x, 0, z, 0.012, h, 5, '#3e4a50'); this.box(x, h, z, 0.045, 0.045, 0.045, '#ffe9a8', '#3e4a50', 1); return this.hip(x, h + 0.045, z, 0.06, 0.025, 0.06, '#3e4a50'); }
  fence(x1, z1, x2, z2, c = '#b98a55') { const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(L / 0.1)); return this.at(x1, 0, z1, Math.atan2(-(z2 - z1), x2 - x1), 1, () => { for (let i = 0; i <= n; i++) this.box(i * L / n, 0, 0, 0.016, 0.075, 0.016, c); this.box(L / 2, 0.045, 0, L, 0.012, 0.01, c); }); }
  hedge(x, z, w, d, h = 0.08) { return this.box(x, 0, z, w, h, d, '#4e9238', '#64aa45'); }
  table(x, z) { this.box(x, 0, z, 0.03, 0.06, 0.03, '#7a5330'); this.box(x, 0.06, z, 0.14, 0.012, 0.09, '#b97c45'); this.box(x, 0.035, z + 0.075, 0.14, 0.01, 0.03, '#a86c38'); return this.box(x, 0.035, z - 0.075, 0.14, 0.01, 0.03, '#a86c38'); }
  parasol(x, z, a = '#e0633a', b = '#f5e6cf', h = 0.24, r = 0.13) { this.cyl(x, 0, z, 0.008, h, 4, '#8b6b4a'); for (let i = 0; i < 8; i++) { const p = i / 8 * 6.283, q = (i + 1) / 8 * 6.283; this.tri([x, h + 0.05, z], [x + Math.sin(p) * r, h - 0.01, z + Math.cos(p) * r], [x + Math.sin(q) * r, h - 0.01, z + Math.cos(q) * r], i % 2 ? a : b); } return this; }
  flag(x, z, h, c, y = 0) { this.cyl(x, y, z, 0.01, h, 5, '#d8d8d4'); const p = [[x, y + h - 0.1, z], [x + 0.15, y + h - 0.085, z + 0.03], [x + 0.15, y + h, z + 0.03], [x, y + h, z]]; this.quad(...p, c); return this.quad(...p.reverse(), c); }
  crate(x, z, c, y = 0) { this.box(x, y, z, 0.08, 0.05, 0.07, '#a97742', c); for (let i = 0; i < 4; i++) this.box(x - 0.022 + (i % 2) * 0.044, y + 0.05, z - 0.018 + (i >> 1) * 0.036, 0.03, 0.02, 0.026, c); return this; }
  car(x, z, rot, c, y = 0) { return this.at(x, y, z, rot, 1, () => { this.box(0, 0.025, 0, 0.11, 0.045, 0.22, c); this.box(0, 0.07, -0.01, 0.095, 0.04, 0.12, '#6fa3c0', c); for (const i of [-0.05, 0.05]) for (const j of [-0.065, 0.065]) this.box(i, 0.005, j, 0.022, 0.04, 0.045, '#2b2d30'); this.box(0, 0.04, 0.111, 0.09, 0.016, 0.004, '#fff3c0', '#fff3c0', 0.8); }); }
  /** Springbrunnen mit Becken, Schale und Fontäne */
  fountain(x, z, s = 1) {
    return this.at(x, 0, z, 0, s, () => { this.cyl(0, 0, 0, 0.27, 0.075, 12, '#c4bcad', 0.27, '#d8d0c0'); this.disc(0, 0.078, 0, 0.225, '#5fb9dc', 12); this.cyl(0, 0.07, 0, 0.05, 0.13, 8, '#c4bcad', 0.035); this.cyl(0, 0.2, 0, 0.05, 0.03, 10, '#d0c8b8', 0.12, '#7fd0ea'); this.cyl(0, 0.23, 0, 0.03, 0.2, 6, '#d6f1fa', 0.012); this.ball(0, 0.45, 0, 0.035, '#f2fbff');
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, X = Math.sin(a), Z = Math.cos(a); this.box(X * 0.055, 0.36, Z * 0.055, 0.02, 0.07, 0.02, '#e6f7fd'); this.box(X * 0.1, 0.27, Z * 0.1, 0.018, 0.07, 0.018, '#c9ecf8'); this.box(X * 0.16, 0.12, Z * 0.16, 0.016, 0.09, 0.016, '#d8f2fb'); } });
  }
  stairs(x, z, w, n, h, d, c = '#e4dccb') { for (let i = 0; i < n; i++) this.box(x, 0, z - i * d / 2, w - i * 0.02, h / n * (i + 1), d * (n - i) / 1 * 0.5 + 0.02, c); return this; }
  geometry() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(this.w, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
}

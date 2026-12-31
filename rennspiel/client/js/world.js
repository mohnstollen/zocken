// Baut aus den Streckendaten die 3D-Welt: Gelände, Fahrbahn, Barrieren, Wald, Häuser, Tribünen, Himmel.
import * as THREE from 'three';
import { drawSponsor } from './sponsors.js';
import { activeSponsors } from '/shared/sponsors.js';
import { landMaterial, vergeMaterial, asphalt, plantMaterial, plants } from './nature.js';

export const QUALITY = {
  // trees: m² Wald je Baum · treeR/farR: Bäume bis zu diesem Abstand zur Strecke (dahinter dünner) · lod: ab hier einfache Bäume · tufts: Grasbüschel je Meter und Seite · px: höchste Pixeldichte
  niedrig: { trees: 170, treeR: 130, farR: 240, lod: 45, tufts: 0, rich: false, sub: 4, view: 1100, shadow: 0, px: 1.25, clouds: true, mirror: false },
  mittel:  { trees: 75, treeR: 200, farR: 400, lod: 90, tufts: 2.5, rich: true, sub: 8, view: 1800, shadow: 1024, px: 1.75, clouds: true, mirror: true },
  hoch:    { trees: 48, treeR: 280, farR: 600, lod: 150, tufts: 6, rich: true, sub: 8, view: 2800, shadow: 2048, px: 2, clouds: true, mirror: true },
};
const MOOD = {
  tag:   { sun: '#fff1d6', sunI: 3.0, dir: [0.55, 0.72, 0.35], sky: '#cfe3f7', ground: '#6f7d55', hemi: 1.5, top: '#2f6fc4', hor: '#c3d9ec', fog: '#b9cfe0' },
  abend: { sun: '#ffa564', sunI: 3.1, dir: [-0.8, 0.27, 0.35], sky: '#b9aecb', ground: '#8a7460', hemi: 1.9, top: '#2f4277', hor: '#ffb884', fog: '#d3a68f' },
  nacht: { sun: '#8fa8e6', sunI: 0.55, dir: [0.4, 0.75, -0.4], sky: '#33446e', ground: '#2c3434', hemi: 1.7, top: '#03060f', hor: '#141d33', fog: '#0d1424' },
};
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const smooth = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const C3 = h => new THREE.Color(h);

export class Geo { // schlanker Geometrie-Sammler
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  v(x, y, z, u = 0, v = 0, c = null, nx = 0, ny = 1, nz = 0) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); if (c) this.c.push(c.r, c.g, c.b); return this.p.length / 3 - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  face(pts, uv, c) { // ebenes Viereck mit eigener Normale
    const [a, b, , d] = pts, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const k = pts.map((p, j) => this.v(p[0], p[1], p[2], uv ? uv[j][0] : 0, uv ? uv[j][1] : 0, c, nx, ny, nz)); this.quad(...k);
  }
  box(x, y, z, sx, sy, sz, c, rot = 0) {
    const co = Math.cos(rot), si = Math.sin(rot), P = (a, b, d) => [x + a * sx / 2 * co - d * sz / 2 * si, y + b * sy / 2, z + a * sx / 2 * si + d * sz / 2 * co], U = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (const f of [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]]) this.face(f.map(q => P(...q)), U, c);
  }
  build(normals = false) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    if (this.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); if (normals) g.computeVertexNormals(); return g;
  }
}
export function canvasTex(w, h, draw, opt = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = opt.aniso ?? 8; if (opt.repeat !== false) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const noiseFill = (g, w, h, base, amp, n, R, sz = 2) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = R() < 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${R() * amp})`; g.fillRect(R() * w, R() * h, 1 + R() * sz, 1 + R() * sz); } };

export class World {
  constructor(track, meta, opt) {
    this.tr = track; this.meta = meta; this.q = QUALITY[opt.quality]; this.wet = opt.wet; this.time = opt.time; this.ads = activeSponsors(opt.sponsors); this.zones = opt.zones || []; this.style = track.data.style || (track.id === 'monaco' ? 'stadt' : track.id === 'norisring' ? 'mauer' : ''); this.group = new THREE.Group(); this.R = rng(track.n * 7 + 13);
    this.mood = { ...MOOD[opt.time] }; if (opt.wet) { const m = this.mood; m.sunI *= 0.3; m.hemi *= 1.15; const g = opt.time === 'nacht' ? '#0c111b' : opt.time === 'abend' ? '#7d7580' : '#98a4ad'; m.fog = g; m.hor = g; m.top = opt.time === 'nacht' ? '#05070c' : '#66727d'; }
    this.view = this.q.view * (opt.wet ? 0.55 : 1) * (opt.time === 'nacht' ? 0.7 : 1); if (opt.wet) this.view = Math.max(this.view, 700);
    this.chunks = []; this.night = opt.time === 'nacht';
  }
  // Schrittweise, damit der Ladebalken lebt
  async build(progress) {
    const steps = [['Gelände', () => { this.prepLand(); this.terrain(); }], ['Asphalt', () => { this.road(); this.barriers(); }], ['Gebäude', () => { this.buildings(); this.stands(); }], ['Bäume', () => this.trees()], ['Himmel', () => { this.sky(); this.extras(); this.brakeSigns(); }]];
    for (let k = 0; k < steps.length; k++) { progress?.(steps[k][0], k / steps.length); await new Promise(r => setTimeout(r, 0)); steps[k][1](); }
    progress?.('Motoren warmlaufen lassen', 1); return this;
  }
  add(mesh, cast = false, recv = true, far = 1) { mesh.castShadow = cast; mesh.receiveShadow = recv; mesh.matrixAutoUpdate = false; mesh.updateMatrix(); this.group.add(mesh); if (mesh.isInstancedMesh) mesh.computeBoundingSphere(); else mesh.geometry.computeBoundingSphere(); this.chunks.push({ mesh, c: (mesh.boundingSphere || mesh.geometry.boundingSphere).center, r: (mesh.boundingSphere || mesh.geometry.boundingSphere).radius, far }); return mesh; }
  update(cam) { const p = cam.position; for (const k of this.chunks) k.mesh.visible = (!k.sign || this.signs !== false) && this.shown(k, k.c.distanceTo(p) - k.r); this.dome.position.copy(p); }

  shown(k, d) { return d < (k.max || this.view * k.far) && !(k.min != null && d < k.min); }

  // ---------- Landschaftsdaten ----------
  prepLand() {
    const L = this.L = this.tr.data.land, t = this.tr, ras = this.ras = new Uint8Array(L.w * L.h); let i = 0;
    for (const m of L.rle.matchAll(/([a-i])(\d*)/g)) { const r = +m[2] || 1; ras.fill(m[1].charCodeAt(0) - 97, i, i + r); i += r; }
    const dem = this.tr.data.dem; this.D = { ...dem, y: dem.y.map(v => v / 10) };
    // Abstandsraster zur Strecke
    const g = this.dg = { c: 12, x0: L.x0, z0: L.z0 }; g.w = Math.ceil(L.w * L.cell / g.c) + 1; g.h = Math.ceil(L.h * L.cell / g.c) + 1; g.d = new Float32Array(g.w * g.h).fill(1e9); g.i = new Int32Array(g.w * g.h).fill(-1);
    const RR = Math.max(330, this.q.farR + 40), m = Math.ceil(RR / g.c), st = Math.max(1, Math.round(9 / t.ds));
    for (let k = 0; k < t.n; k += st) { const gx = Math.round((t.x[k] - g.x0) / g.c), gz = Math.round((t.z[k] - g.z0) / g.c); for (let b = Math.max(0, gz - m); b <= Math.min(g.h - 1, gz + m); b++) for (let a = Math.max(0, gx - m); a <= Math.min(g.w - 1, gx + m); a++) { const d = (g.x0 + a * g.c - t.x[k]) ** 2 + (g.z0 + b * g.c - t.z[k]) ** 2, j = b * g.w + a; if (d < g.d[j]) { g.d[j] = d; g.i[j] = k; } } }
    this.seaY = 0;
  }
  land(x, z) { const L = this.L, i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell); return i < 0 || j < 0 || i >= L.w || j >= L.h ? 0 : this.ras[j * L.w + i]; }
  dem(x, z) { const D = this.D, fx = Math.min(D.w - 1.001, Math.max(0, (x - D.x0) / D.cell)), fz = Math.min(D.h - 1.001, Math.max(0, (z - D.z0) / D.cell)), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, y = D.y, k = j * D.w + i; return (y[k] * (1 - u) + y[k + 1] * u) * (1 - v) + (y[k + D.w] * (1 - u) + y[k + D.w + 1] * u) * v; }
  near(x, z) { // {d, i, b, side} zum nächsten Streckenpunkt oder null
    const g = this.dg, a = Math.round((x - g.x0) / g.c), b = Math.round((z - g.z0) / g.c); if (a < 0 || b < 0 || a >= g.w || b >= g.h) return null; const k = g.i[b * g.w + a]; if (k < 0) return null;
    const p = this.tr.project(x, z, k, this._p ||= {}), d = Math.hypot(x - this.tr.x[p.i], z - this.tr.z[p.i]); return { d: Math.max(Math.abs(p.lat), d - this.tr.ds), i: p.i, y: p.y, b: p.lat > 0 ? p.br : p.bl, lat: p.lat };
  }
  height(x, z, canopy = false) {
    let h = this.dem(x, z); const c = this.land(x, z), n = this.near(x, z), sea = this.tr.data.sea, bl = sea ? 16 : 45;
    if (c === 6) h = -3; else if (sea) h = Math.max(h * 0.85, 1.6);
    if (canopy && c === 1 && (!n || n.d > this.q.farR - 30)) h += 8 + 3 * Math.sin(x * 0.07) * Math.cos(z * 0.09);
    if (n && n.d < n.b + bl + 4) { const w = smooth((n.d - n.b - 1.5) / bl); if (n.d < n.b + 1.6) return n.y - 0.5; if (c === 6 && n.d > n.b + 5) return -3; h = (n.y - 0.35) * (1 - w) + h * w; }
    return h;
  }

  // ---------- Gelände ----------
  terrain() {
    const L = this.L, pal = ['#6f7f4c', '#3a4f2c', '#a3965f', '#3d6f8f', '#8d8a80', '#6d6e70', '#2b6c8f', '#64723f', '#cdb98a'], mat = this.landMat = landMaterial(L, this.ras, pal, !!this.tr.data.sea);
    const S = 48, W = Math.ceil(L.w * L.cell / S), H = Math.ceil(L.h * L.cell / S), sub = this.q.sub, fine = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let m = 1e9; for (let b = 0; b <= 4; b++) for (let a = 0; a <= 4; a++) { const n = this.near(L.x0 + (i + a / 4) * S, L.z0 + (j + b / 4) * S); if (n) m = Math.min(m, n.d - n.b); } fine[j * W + i] = m < 60 ? 1 : 0; }
    const hc = new Map(), cor = (i, j) => { const k = j * (W + 1) + i; let v = hc.get(k); if (v == null) hc.set(k, v = this.height(L.x0 + i * S, L.z0 + j * S, true)); return v; };
    const tw = L.w * L.cell, th = L.h * L.cell, CH = 8, tiles = [], sum = new Map(), key = (x, z) => Math.round((z - L.z0) * 4) * 1e6 + Math.round((x - L.x0) * 4);
    for (let cj = 0; cj < H; cj += CH) for (let ci = 0; ci < W; ci += CH) {
      const g = new Geo();
      for (let j = cj; j < Math.min(H, cj + CH); j++) for (let i = ci; i < Math.min(W, ci + CH); i++) {
        const f = fine[j * W + i], n = f ? sub : 1, x0 = L.x0 + i * S, z0 = L.z0 + j * S, y = [cor(i, j), cor(i + 1, j), cor(i, j + 1), cor(i + 1, j + 1)], base = g.p.length / 3;
        const co = (a, b) => i + a >= 0 && j + b >= 0 && i + a < W && j + b < H ? fine[(j + b) * W + i + a] : 0, L0 = co(-1, 0), R0 = co(1, 0), T0 = co(0, -1), B0 = co(0, 1);
        for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) {
          const u = a / n, v = b / n, X = x0 + u * S, Z = z0 + v * S, lin = (y[0] * (1 - u) + y[1] * u) * (1 - v) + (y[2] * (1 - u) + y[3] * u) * v;
          const edge = a === 0 && !L0 || a === n && !R0 || b === 0 && !T0 || b === n && !B0; // Kante zu groben Nachbarn: linear, sonst Risse
          const Y = n === 1 || edge || (a % n === 0 && b % n === 0) ? lin : this.height(X, Z, true); g.v(X, Y, Z, (X - L.x0) / tw, (Z - L.z0) / th);
        }
        for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const k = base + b * (n + 1) + a; g.quad(k, k + n + 1, k + n + 2, k + 1); }
      }
      if (!g.i.length) continue;
      const b = g.build(true), N = b.attributes.normal, P = b.attributes.position; tiles.push(b); for (let i = 0; i < N.count; i++) { const k = key(P.getX(i), P.getZ(i)); let v = sum.get(k); if (!v) sum.set(k, v = [0, 0, 0]); v[0] += N.getX(i); v[1] += N.getY(i); v[2] += N.getZ(i); }
    }
    for (const b of tiles) { const N = b.attributes.normal, P = b.attributes.position; for (let i = 0; i < N.count; i++) { const v = sum.get(key(P.getX(i), P.getZ(i))), l = Math.hypot(...v) || 1; N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } this.add(new THREE.Mesh(b, mat), false, true, 1.6); } // sonst sieht man die Kacheln
    // Umland bis zum Horizont
    const o = new Geo(), far = 5200, x1 = L.x0 + W * S, z1 = L.z0 + H * S, ring = (ax, az, bx, bz) => { const N = 24; for (let q = 0; q < N; q++) { const P = t => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t, cx = (L.x0 + x1) / 2, cz = (L.z0 + z1) / 2, k = 1 + far / Math.hypot(x - cx, z - cz); const h = this.land(x + (cx - x) * 0.004, z + (cz - z) * 0.004) === 6 ? -3 : this.height(x, z, true); return [[x, h, z], [cx + (x - cx) * k, h > -2 ? h + 60 : -3, cz + (z - cz) * k]]; }; const [a, b] = P(q / N), [c, d] = P((q + 1) / N); const k = [a, c, d, b].map(p => o.v(p[0], p[1], p[2], (p[0] - L.x0) / tw, (p[2] - L.z0) / th)); o.quad(...k); } };
    ring(L.x0, L.z0, L.x0, z1); ring(L.x0, z1, x1, z1); ring(x1, z1, x1, L.z0); ring(x1, L.z0, L.x0, L.z0);
    this.add(new THREE.Mesh(o.build(), mat), false, false, 99);
    if (this.tr.data.sea) { const m = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: this.night ? '#0a1a2c' : '#1d6f96', roughness: 0.42, metalness: 0.2 })); m.position.set(this.tr.x[0], 0, this.tr.z[0]); this.add(m, false, true, 99); }
  }

  // ---------- Strecke ----------
  road() {
    const t = this.tr, n = t.n, h = t.half, R = this.R, id = t.id;
    const asp = canvasTex(1024, 1024, (g, w, H) => {
      noiseFill(g, w, H, this.wet ? '#4b4e54' : id === 'nordschleife' ? '#716f6b' : '#67676a', 0.10, 60000, R, 1.2); g.globalAlpha = 0.035; for (let i = 0; i < 26; i++) { g.fillStyle = R() < 0.5 ? '#000' : '#fff'; g.fillRect(R() * w, 0, 8 + R() * 60, H); } g.globalAlpha = 1;
      g.fillStyle = '#e9e9e4'; const m = w * 0.018, lw = w * 0.013; g.fillRect(m, 0, lw, H); g.fillRect(w - m - lw, 0, lw, H);
    }, { aniso: 16 });
    const rm = asphalt(new THREE.MeshStandardMaterial({ map: asp, vertexColors: true, roughness: this.wet ? 0.32 : 0.92, metalness: this.wet ? 0.12 : 0, envMapIntensity: this.wet ? 0.9 : 0.35 }));
    const vm = vergeMaterial(), kerb = canvasTex(64, 64, (g, w, H) => { g.fillStyle = '#f3f1ec'; g.fillRect(0, 0, w, H); g.fillStyle = '#cf1f1f'; g.fillRect(0, 0, w, H / 2); }), km = new THREE.MeshLambertMaterial({ map: kerb });
    const grass = C3('#74864f'), dark = C3('#6f7f4c'), gravel = C3('#cbb48a'), tar = C3('#85868a'), city = C3('#8b8d90'), cols = 8, per = Math.round(260 / t.ds);
    const kerbs = this.kerbs = [new Uint8Array(n), new Uint8Array(n)]; // links, rechts
    for (let i = 0; i < n; i++) { const c = t.curv[i], a = Math.abs(c); if (a > 1 / 260) kerbs[c > 0 ? 1 : 0][i] = 1; if (a > 1 / 110) kerbs[c > 0 ? 0 : 1][i] = 1; }
    for (const k of kerbs) for (let i = 0; i < n; i++) if (!k[i] && k[(i + 1) % n] && k[(i + n - 1) % n]) k[i] = 1;
    const surf = (ch, out) => ch === 'k' ? gravel : ch === 'a' ? (t.bl[0] - h < 6 ? city : tar) : out ? dark : grass;
    for (let s = 0; s < n; s += per) {
      const g = new Geo(), v = new Geo(), k = new Geo(), m = Math.min(per, n - s);
      for (let q = 0; q <= m; q++) {
        const i = (s + q) % n, nx = -t.tz[i], nz = t.tx[i], S = (s + q) * t.ds, y = t.y[i], P = (o, dy) => [t.x[i] + nx * o, y + dy, t.z[i] + nz * o];
        for (let c = 0; c <= cols; c++) { const o = -h + 2 * h * c / cols, d = Math.abs(o - t.line[i]), f = (0.96 - 0.22 * Math.exp(-d * d / 2.4)) * (1 + 0.03 * Math.sin(S * 0.05 + c)); g.v(...P(o, 0), c / cols, S / 13, new THREE.Color(f, f, f)); }
        for (const sd of [-1, 1]) {
          const b = sd > 0 ? t.br[i] : t.bl[i], ch = (sd > 0 ? t.sr : t.sl)[i], hasK = h + 1.1 < b, e = hasK ? 1.1 : 0.3, W = [h - 0.05, h + e, h + Math.min(b - h, e + 2.2), b - 0.8, b + 0.5, b + 1.4], Y = [-0.02, -0.02, -0.03, -0.03, 0, -1.4];
          W.forEach((o, z) => { const cc = z < 2 && !(ch === 'g') ? tar : z === 1 || z === 2 ? (ch === 'g' ? grass : ch === 'k' && z === 2 ? gravel : surf(ch)) : surf(ch, z > 3); v.v(...P(sd * Math.max(o, h - 0.05), Y[z]), 0, 0, z === 0 && ch !== 'a' ? grass : cc); });
          const on = kerbs[sd > 0 ? 1 : 0][i], kw = Math.min(1.0, b - h - 0.3), kh = on ? 0.05 : -0.08; [[h - 0.12, on ? 0.012 : -0.1], [h + kw * 0.75, kh], [h + kw, on ? -0.02 : -0.1]].forEach(([o, dy], z) => k.v(...P(sd * o, dy), z / 2, S / 3.2));
        }
        if (q) {
          const a = (q - 1) * (cols + 1), b = q * (cols + 1); for (let c = 0; c < cols; c++) g.quad(a + c, a + c + 1, b + c + 1, b + c);
          const A = (q - 1) * 12, B = q * 12; for (const sd of [0, 1]) for (let c = 0; c < 5; c++) { const a0 = A + sd * 6 + c, b0 = B + sd * 6 + c; sd ? v.quad(a0, a0 + 1, b0 + 1, b0) : v.quad(a0, b0, b0 + 1, a0 + 1); }
          const E = (q - 1) * 6, F = q * 6; for (const sd of [0, 1]) if (kerbs[sd][i] || kerbs[sd][(i + n - 1) % n]) for (let c = 0; c < 2; c++) { const a0 = E + sd * 3 + c, b0 = F + sd * 3 + c; sd ? k.quad(a0, a0 + 1, b0 + 1, b0) : k.quad(a0, b0, b0 + 1, a0 + 1); }
        }
      }
      for (const [G, M] of [[g, rm], [v, vm], [k, km]]) if (G.i.length) this.add(new THREE.Mesh(G.build(true), M));
    }
    // Start/Ziel-Linie und Startplätze
    const d = new Geo(), chk = canvasTex(256, 32, (g, w, H) => { for (let a = 0; a < 16; a++) for (let b = 0; b < 2; b++) { g.fillStyle = (a + b) % 2 ? '#111' : '#fff'; g.fillRect(a * 16, b * 16, 16, 16); } }), E = {};
    const at = (s, o, dy) => { t.at(s, o, E); return [E.x, E.y + dy, E.z]; };
    d.face([at(-0.6, -h, 0.02), at(-0.6, h, 0.02), at(0.6, h, 0.02), at(0.6, -h, 0.02)], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    const dm = new THREE.MeshLambertMaterial({ map: chk, polygonOffset: true, polygonOffsetFactor: -2 }); this.add(new THREE.Mesh(d.build(), dm), false, true);
    const w = new Geo(); for (let q = 0; q < 20; q++) { const s0 = -6 - q * 8 + 2.9, l = (q % 2 ? 1 : -1) * Math.min(2.6, h - 2.4); for (const [a, b, c, e] of [[l - 1.15, l + 1.15, 0, 0.14], [l - 1.15, l - 1.03, -1.6, 0.14], [l + 1.03, l + 1.15, -1.6, 0.14]]) w.face([at(s0 + c, a, 0.018), at(s0 + c, b, 0.018), at(s0 + e, b, 0.018), at(s0 + e, a, 0.018)]); }
    this.add(new THREE.Mesh(w.build(), new THREE.MeshBasicMaterial({ color: this.night ? '#777' : '#eee', polygonOffset: true, polygonOffsetFactor: -2 })), false, false);
    // Fan-Malereien auf der Nordschleife
    if (id === 'nordschleife') {
      const T = ['ZOCKEN!', 'GRÜNE HÖLLE', 'MOIN', 'GAS!', 'OPA RALF ♥', 'RECHTS IST GAS', 'PI 4 POWER', 'KARUSSELL →', 'BRÜNNCHEN', 'LINKS HALTEN', 'WURST?', 'EIFEL'], a = canvasTex(1024, 1024, (g) => { g.textAlign = 'center'; g.textBaseline = 'middle'; T.forEach((s, i) => { g.save(); g.translate(256 + (i % 2) * 512, 85 + (i >> 1) * 170); g.rotate((R() - 0.5) * 0.1); g.font = '900 82px "Barlow Condensed",sans-serif'; g.fillStyle = ['#fff', '#ffe14d', '#ff7b7b', '#9fe0ff'][i % 4]; g.fillText(s, 0, 0, 480); g.restore(); }); }, { repeat: false }), f = new Geo();
      for (let q = 0; q < 70; q++) { const s = 900 + R() * (t.length - 3500), k = Math.floor(R() * 12), u = (k % 2) / 2, v = 1 - (k >> 1) / 6, o = (R() - 0.5) * 2, L = 3.4; f.face([at(s + 5, o + L, 0.022), at(s + 5, o - L, 0.022), at(s, o - L, 0.022), at(s, o + L, 0.022)].reverse(), [[u + 0.5, v - 1 / 6], [u, v - 1 / 6], [u, v], [u + 0.5, v]]); }
      this.add(new THREE.Mesh(f.build(), new THREE.MeshLambertMaterial({ map: a, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })), false, true);
    }
  }
  barriers() {
    const t = this.tr, n = t.n, R = this.R, wall = this.style === 'mauer', cityT = this.style === 'stadt' || wall, ADS = this.ads, rows = Math.ceil(ADS.length / 2), per = Math.round(260 / t.ds);
    const steel = canvasTex(64, 128, (g, w, H) => { g.clearRect(0, 0, w, H); for (const y of [6, 48, 90]) { const G = g.createLinearGradient(0, y, 0, y + 32); G.addColorStop(0, '#e8ecef'); G.addColorStop(0.35, '#9aa1a7'); G.addColorStop(0.5, '#70777d'); G.addColorStop(0.65, '#aab1b6'); G.addColorStop(1, '#7d8489'); g.fillStyle = G; g.fillRect(0, y, w, 32); } g.fillStyle = '#5b6166'; g.fillRect(28, 0, 7, H); });
    const conc = canvasTex(256, 64, (g, w, H) => { noiseFill(g, w, H, '#b9b8b2', 0.1, 1500, R); g.fillStyle = '#8e8d88'; g.fillRect(0, 0, 3, H); g.fillStyle = '#d22'; g.fillRect(0, 0, w / 2, 9); g.fillStyle = '#fff'; g.fillRect(w / 2, 0, w / 2, 9); });
    const fence = canvasTex(64, 64, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = 'rgba(120,128,135,.85)'; g.lineWidth = 1.6; for (let i = 0; i <= 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); } g.fillStyle = '#5d646a'; g.fillRect(0, 0, 4, 64); });
    const ads = canvasTex(1024, 128 * rows, g => ADS.forEach((s, i) => drawSponsor(g, s, (i % 2) * 512, (i >> 1) * 128, 512, 128)), { repeat: false });
    const bm = new THREE.MeshLambertMaterial({ map: wall ? conc : steel, side: THREE.DoubleSide, alphaTest: 0.5 }), fm = new THREE.MeshLambertMaterial({ map: fence, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide }), am = new THREE.MeshLambertMaterial({ map: ads, side: THREE.DoubleSide });
    this.adMat = am; const H = wall ? 1.05 : 1.0;
    const adAt = new Int8Array(n * 2).fill(-1), run = Math.round(9 / t.ds) || 1; // Werbebanden, bevorzugt außen in Kurven und an Start/Ziel
    for (const sd of [0, 1]) for (let i = 0; i + run < n; i += run) { const c = t.curv[i] * (sd ? 1 : -1), st = Math.min(i, n - i) * t.ds < 350; if (st ? R() < 0.7 : c < -0.004 ? R() < 0.75 : R() < (t.id === 'nordschleife' ? 0.02 : 0.06)) { const a = Math.floor(R() * ADS.length); for (let j = 0; j < run; j++) adAt[(i + j) * 2 + sd] = a; } }
    for (let s = 0; s < n; s += per) {
      const g = new Geo(), f = new Geo(), a = new Geo(), m = Math.min(per, n - s);
      for (const sd of [0, 1]) for (let q = 0; q < m; q++) {
        const i = (s + q) % n, j = (i + 1) % n, b = sd ? t.br : t.bl, k = sd ? 1 : -1, P = (z, o, y) => [t.x[z] - t.tz[z] * k * (b[z] + o), t.y[z] + y, t.z[z] + t.tx[z] * k * (b[z] + o)], S0 = (s + q) * t.ds / 2, S1 = S0 + t.ds / 2, w = wall ? 0.25 : 1;
        const uv = [[S0 * w, 0], [S1 * w, 0], [S1 * w, 1], [S0 * w, 1]];
        g.face([P(i, 0.08, -0.05), P(j, 0.08, -0.05), P(j, 0.08, H), P(i, 0.08, H)], uv);
        if (cityT || Math.min(i, n - i) * t.ds < 260) f.face([P(i, 0.35, H - 0.1), P(j, 0.35, H - 0.1), P(j, 0.35, 3.4), P(i, 0.35, 3.4)], [[S0, 0], [S1, 0], [S1, 1.4], [S0, 1.4]]);
        const ad = adAt[i * 2 + sd]; if (ad >= 0) { const u0 = (ad % 2) / 2, v1 = 1 - (ad >> 1) / rows, z = i % run, ua = u0 + (sd ? run - z : z) / run / 2, ub = u0 + (sd ? run - z - 1 : z + 1) / run / 2; a.face([P(i, 0, 0.1), P(j, 0, 0.1), P(j, 0, 1.12), P(i, 0, 1.12)], [[ua, v1 - 1 / rows], [ub, v1 - 1 / rows], [ub, v1], [ua, v1]]); }
      }
      this.add(new THREE.Mesh(g.build(), bm), false, true, 0.6); if (f.i.length) this.add(new THREE.Mesh(f.build(), fm), false, false, 0.45); if (a.i.length) this.add(new THREE.Mesh(a.build(), am), false, true, 0.7);
    }
  }

  // ---------- Häuser und Tribünen ----------
  crowd() {
    return this._crowd ||= canvasTex(1024, 512, (g, w, H) => {
      const R = this.R; g.fillStyle = '#6d7279'; g.fillRect(0, 0, w, H);
      for (let y = 0; y < H; y += 64) { // Sitzreihen
        const G = g.createLinearGradient(0, y, 0, y + 64); G.addColorStop(0, '#50555c'); G.addColorStop(0.75, '#7d838a'); G.addColorStop(1, '#a4a9ae'); g.fillStyle = G; g.fillRect(0, y, w, 64);
        for (let x = 0; x < w; x += 32) {
          g.fillStyle = '#4a617c'; g.beginPath(); g.roundRect(x + 4, y + 28, 24, 26, 5); g.fill(); if (R() > 0.84) continue;
          const X = x + 16 + (R() - 0.5) * 6, Y = y + 20 + (R() - 0.5) * 7, h = R() * 360, l = 28 + R() * 42, skin = ['#e8b98f', '#c98d62', '#7a4b2d', '#f0c9a4'][Math.floor(R() * 4)];
          const B = g.createLinearGradient(X - 12, 0, X + 12, 0); B.addColorStop(0, `hsl(${h},${12 + R() * 48}%,${l}%)`); B.addColorStop(1, `hsl(${h},45%,${l * 0.6}%)`); g.fillStyle = B; g.beginPath(); g.roundRect(X - 11, Y + 7, 22, 34, [9, 9, 3, 3]); g.fill();
          if (R() < 0.18) { g.strokeStyle = skin; g.lineWidth = 5; g.beginPath(); g.moveTo(X - 9, Y + 12); g.lineTo(X - 13, Y - 10); g.moveTo(X + 9, Y + 12); g.lineTo(X + 13, Y - 10); g.stroke(); }
          g.fillStyle = skin; g.beginPath(); g.ellipse(X, Y, 6.5, 8, 0, 0, 7); g.fill(); g.fillStyle = R() < 0.35 ? `hsl(${R() * 360},60%,45%)` : ['#2a1c12', '#5b3a1e', '#c9a25a', '#8c8c8c'][Math.floor(R() * 4)]; g.beginPath(); g.ellipse(X, Y - 3, 7, 6.5, 0, Math.PI, 7 - 0.7); g.fill();
        }
      }
    });
  }
  buildings() {
    const R = this.R, city = this.style === 'stadt', win = canvasTex(512, 512, (g, w) => {
      noiseFill(g, w, w, '#f6f4f0', 0.05, 9000, R, 2); for (let y = 0; y < 4; y++) { const G = g.createLinearGradient(0, y * 128, 0, y * 128 + 128); G.addColorStop(0, 'rgba(60,50,40,.14)'); G.addColorStop(0.12, 'rgba(60,50,40,0)'); g.fillStyle = G; g.fillRect(0, y * 128, w, 128); }
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        const X = x * 128 + 34, Y = y * 128 + 28, W = 58, H = 72; g.fillStyle = 'rgba(40,34,28,.28)'; g.fillRect(X - 5, Y - 4, W + 14, H + 12); g.fillStyle = '#fbfaf7'; g.fillRect(X - 5, Y - 5, W + 10, H + 10);
        const G = g.createLinearGradient(X, Y, X + W, Y + H); G.addColorStop(0, '#a9c0d1'); G.addColorStop(0.35, '#5f7587'); G.addColorStop(0.6, '#33424f'); G.addColorStop(1, '#4d6272'); g.fillStyle = G; g.fillRect(X, Y, W, H);
        if (R() < 0.4) { g.fillStyle = 'rgba(240,236,226,.75)'; g.fillRect(X, Y, W, 10 + R() * 34); } g.fillStyle = '#f4f2ec'; g.fillRect(X + W / 2 - 2, Y, 4, H); g.fillRect(X, Y + H * 0.36, W, 3); g.fillStyle = '#d5cfc3'; g.fillRect(X - 9, Y + H + 5, W + 18, 6); g.fillStyle = 'rgba(40,34,28,.25)'; g.fillRect(X - 9, Y + H + 11, W + 18, 4);
        if (city) { const c = ['#5d7a68', '#6c7f8f', '#8a6a4f'][(x + y) % 3]; for (const q of [X - 25, X + W + 7]) { g.fillStyle = c; g.fillRect(q, Y - 4, 18, H + 8); g.fillStyle = 'rgba(0,0,0,.22)'; for (let l = 0; l < H; l += 7) g.fillRect(q + 2, Y + l, 14, 2); } g.strokeStyle = '#4a4a4a'; g.lineWidth = 2; g.strokeRect(X - 14, Y + H - 14, W + 28, 24); for (let l = 0; l < W + 28; l += 8) { g.beginPath(); g.moveTo(X - 14 + l, Y + H - 14); g.lineTo(X - 14 + l, Y + H + 10); g.stroke(); } }
      }
    });
    const lit = canvasTex(256, 256, (g, w) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (R() < 0.55) { g.fillStyle = R() < 0.7 ? '#ffd28a' : '#cfe2ff'; g.fillRect(x * 64 + 17, y * 64 + 14, 29, 36); g.fillStyle = '#000'; g.fillRect(x * 64 + 30, y * 64 + 14, 3, 36); } });
    const tile = canvasTex(256, 256, (g, w) => { noiseFill(g, w, w, '#dedede', 0.10, 5000, R, 3); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = x * 16 + (y % 2) * 8, G = g.createLinearGradient(0, y * 16, 0, y * 16 + 16), v = R() * 0.14; G.addColorStop(0, `rgba(0,0,0,${0.06 + v})`); G.addColorStop(0.8, `rgba(255,255,255,${0.12 - v * 0.5})`); G.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = G; g.fillRect(X, y * 16, 15, 16); if (X > 240) g.fillRect(X - 256, y * 16, 15, 16); } });
    const wm = new THREE.MeshLambertMaterial({ map: win, vertexColors: true, ...(this.night || this.time === 'abend' ? { emissive: '#ffffff', emissiveMap: lit, emissiveIntensity: this.night ? 0.9 : 0.35 } : {}) }), rm = new THREE.MeshLambertMaterial({ map: tile, vertexColors: true }), fm = new THREE.MeshLambertMaterial({ vertexColors: true }), cm = new THREE.MeshLambertMaterial({ map: this.crowd() });
    const wallC = (city ? ['#efe2c8', '#f3d9b5', '#e9c9a4', '#f6eee0', '#e2b999', '#ddd6cb', '#f2c9a8'] : ['#e9e4da', '#d9d2c4', '#f2efe8', '#cfc6b5', '#c9ccd0', '#e4d6bd']).map(C3), ind = ['#aab2b8', '#c3c8cc', '#8b98a5', '#d5d2ca'].map(C3), roofC = (city ? ['#b9694a', '#c57a55', '#a9a49a', '#8f8d88'] : ['#8a3f2f', '#6e4a3f', '#54585e', '#9b4b36']).map(C3);
    const G = new Map(), cell = (x, z) => { const k = Math.floor(x / 350) + ',' + Math.floor(z / 350); if (!G.has(k)) G.set(k, [new Geo(), new Geo(), new Geo(), new Geo()]); return G.get(k); }; this.bbox = [];
    for (const b of this.tr.data.buildings) {
      const H = b[0] / 10, type = b[1], el = b[2], P = []; for (let i = 3; i < b.length; i += 2) P.push([b[i] / 10, b[i + 1] / 10]);
      let ar = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; ar += p[0] * q[1] - q[0] * p[1]; }); if (ar < 0) P.reverse(); ar = Math.abs(ar) / 2;
      let lo = 1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of P) { lo = Math.min(lo, this.height(p[0], p[1])); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
      this.bbox.push([x0, x1, z0, z1]); const base = el ? this.tr.y[el - 1] + 6.6 : lo - 1.5, top = (el ? base : lo) + H, [w, r, c, fl] = cell(P[0][0], P[0][1]), wc = (type === 3 ? ind : wallC)[Math.floor(R() * (type === 3 ? 4 : wallC.length))], rc = roofC[Math.floor(R() * 4)], out = type === 1 ? c : w; let per = 0;
      P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u0 = per / (type === 1 ? 14 : 13), u1 = (per + l) / (type === 1 ? 14 : 13), v = (top - base) / (type === 1 ? 7 : 12.4); per += l; out.face([[q[0], base, q[1]], [p[0], base, p[1]], [p[0], top, p[1]], [q[0], top, q[1]]], [[u1, 0], [u0, 0], [u0, v], [u1, v]], type === 1 ? null : wc); });
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      if (!type && !city && P.length <= 6 && ar < 420 || type === 2) { const rh = Math.min(5, Math.sqrt(ar) * 0.3) * (type === 2 ? 2 : 1); let mx = 0, mz = 0; for (const p of P) { mx += p[0] / P.length; mz += p[1] / P.length; } P.forEach((p, i) => { const q = P[(i + 1) % P.length], k = r.p.length / 3, e = 1.06; const wl = Math.hypot(q[0] - p[0], q[1] - p[1]) / 4, hl = Math.hypot(rh, Math.sqrt(ar) / 2) / 4; r.face([[mx + (q[0] - mx) * e, top, mz + (q[1] - mz) * e], [mx + (p[0] - mx) * e, top, mz + (p[1] - mz) * e], [mx + (p[0] - mx) * 0.12, top + rh, mz + (p[1] - mz) * 0.12], [mx + (q[0] - mx) * 0.12, top + rh, mz + (q[1] - mz) * 0.12]], [[wl, 0], [0, 0], [wl * 0.44, hl], [wl * 0.56, hl]], rc); }); }
      else { const v = P.map(p => new THREE.Vector2(p[0], p[1])), f = THREE.ShapeUtils.triangulateShape(v, []), k = fl.p.length / 3, fc = type === 1 ? C3('#d7dade') : city || type === 3 ? C3(['#b7b2a8', '#a59f95', '#c5bfb2'][Math.floor(R() * 3)]) : rc; for (const p of P) fl.v(p[0], top, p[1], 0, 0, fc); for (const [a, b2, d] of f) { const A = P[a], B = P[b2], D = P[d]; (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) > 0 ? fl.tri(k + a, k + d, k + b2) : fl.tri(k + a, k + b2, k + d); } }
    }
    for (const [, [w, r, c, fl]] of G) { if (fl.i.length) this.add(new THREE.Mesh(fl.build(), fm), true, true, 1); if (w.i.length) this.add(new THREE.Mesh(w.build(), wm), true, true, 1); if (r.i.length) this.add(new THREE.Mesh(r.build(), rm), true, true, 1); if (c.i.length) this.add(new THREE.Mesh(c.build(), cm), true, true, 1); }
  }
  free(x, z, r) { for (const b of this.bbox) if (x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r) return false; return true; }
  stands() {
    const t = this.tr, g = new Geo(), f = new Geo(), roof = C3('#e9ecef'), post = C3('#7b8288'), E = {}, sp = [];
    const want = []; for (let s = -260; s < 330; s += 52) want.push([s, 1], [s, -1]);
    let last = -1e9; for (let i = 0; i < t.n; i++) if (Math.abs(t.curv[i]) > 0.012 && i * t.ds - last > (t.id === 'nordschleife' ? 1500 : 330)) { last = i * t.ds; for (const o of [-40, 5]) want.push([last + o, t.curv[i] > 0 ? -1 : 1]); }
    this.standPos = [];
    for (const [s, sd] of want) {
      t.at(s, 0, E); const L = 23, b = (sd > 0 ? t.br : t.bl)[E.i] + 4.5; let ok = Math.abs(E.curv) < 0.02; const nx = -E.tz * sd, nz = E.tx * sd, X = (a, o) => [E.x + E.tx * a + nx * o, E.z + E.tz * a + nz * o];
      for (const a of [-L, 0, L]) for (const o of [b, b + 6, b + 13]) { const [x, z] = X(a, o), n = this.near(x, z); if (!n || n.d < n.b + 3 || !this.free(x, z, 1.5) || this.land(x, z) === 6 || sp.some(q => Math.hypot(q[0] - x, q[1] - z) < 30)) ok = false; }
      if (!ok) continue; sp.push([E.x + nx * (b + 6), E.z + nz * (b + 6)]); this.standPos.push([s, sd]);
      const y = E.y + 1.2, P = (a, o, h) => { const [x, z] = X(a, o); return [x, y + h, z]; }, fl = (a, uv, G, c) => { G.face(sd > 0 ? a : [...a].reverse(), uv && (sd > 0 ? uv : [...uv].reverse()), c); };
      fl([P(-L, b, 0), P(L, b, 0), P(L, b + 11, 6.5), P(-L, b + 11, 6.5)].reverse(), [[0, 0], [2.6, 0], [2.6, 1.6], [0, 1.6]].reverse(), g); fl([P(-L, b, -3), P(L, b, -3), P(L, b, 0), P(-L, b, 0)].reverse(), null, f, post);
      f.face([P(-L, b + 11, -3), P(L, b + 11, -3), P(L, b + 11, 10.2), P(-L, b + 11, 10.2)], null, post); f.face([P(L, b + 11, -3), P(-L, b + 11, -3), P(-L, b + 11, 10.2), P(L, b + 11, 10.2)], null, post);
      for (const v of [0, 1]) { const q = [P(-L, b + 1, 9.4), P(L, b + 1, 9.4), P(L, b + 11.4, 10.4), P(-L, b + 11.4, 10.4)]; f.face(v ? q : q.reverse(), null, roof); }
      for (const a of [-L, L]) for (const v of [0, 1]) { const q = [P(a, b, -3), P(a, b + 11, -3), P(a, b + 11, 6.5), P(a, b, 0)]; f.face(v ? q : q.reverse(), null, post); }
    }
    if (g.i.length) { this.add(new THREE.Mesh(g.build(), new THREE.MeshLambertMaterial({ map: this.crowd() })), false, true); this.add(new THREE.Mesh(f.build(), new THREE.MeshLambertMaterial({ vertexColors: true })), true, true); }
  }

  // ---------- Bäume ----------
  trees() {
    const R = this.R, L = this.L, q = this.q, kind = this.meta.trees, geos = plants(q.rich), mat = plantMaterial();
    const G = new Map(), CS = 200, put = (k, x, z, s) => { const c = k + Math.floor(x / CS) + ',' + Math.floor(z / CS); if (!G.has(c)) G.set(c, { k, l: [] }); G.get(c).l.push([x, this.height(x, z), z, s]); };
    const area = L.cell * L.cell, dens = { 1: 1 / q.trees, 7: 1 / (q.trees * 3), 4: 1 / 900, 0: 1 / 1500, 2: 1 / 9000 };
    for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
      const c = this.ras[j * L.w + i], d = dens[c]; if (!d) continue; const x = L.x0 + (i + 0.5) * L.cell, z = L.z0 + (j + 0.5) * L.cell, n = this.near(x, z); if (!n || n.d > q.farR) continue; const out = n.d > q.treeR; if (out && c !== 1 && c !== 0 && c !== 4) continue;
      let e = area * d * (c === 1 ? (n.d < 70 ? 1.35 : n.d < 140 ? 0.85 : out ? 0.4 : 0.5) : out ? 0.6 : 1);
      for (; e > 0; e--) { if (e < 1 && R() > e) break; const X = x + (R() - 0.5) * L.cell, Z = z + (R() - 0.5) * L.cell, m = this.near(X, Z); if (!m || m.d < m.b + 3.2 || c !== 1 && !this.free(X, Z, 2)) continue; if (this.standPos.length && Math.abs(m.lat) < m.b + 19 && this.standPos.some(([s, sd]) => { let ds = Math.abs(((m.i * this.tr.ds - s) % this.tr.length + this.tr.length * 1.5) % this.tr.length - this.tr.length / 2); return ds < 30 && sd * m.lat > 0; })) continue;
        const k = c === 7 ? 'bush' : kind === 'palme' ? (R() < 0.6 && c !== 1 ? 'palm' : 'leaf') : kind === 'nadel' ? (R() < 0.68 ? 'fir' : 'leaf') : R() < 0.82 ? 'leaf' : 'fir'; put(k, X, Z, (c === 1 ? 1.05 : 0.75) * (0.75 + R() * 0.65)); }
    }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), view = this.view * 0.62; let cnt = 0;
    const plant = (k, l, paint, near, min, shadow) => { // nahe und ferne Form teilen sich Lage und Farbe
      const m = new THREE.InstancedMesh(geos[k][0], mat, l.length); l.forEach(([x, y, z, sx, sy], i) => { Q.setFromAxisAngle(U, R() * 6.283); M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(sx, sy, sx)); m.setMatrixAt(i, M); m.setColorAt(i, paint(col)); });
      this.add(m, shadow, true); const c = this.chunks.at(-1); c.max = near; if (!geos[k][1] || min == null) { c.max = near ?? view; return; }
      const f = new THREE.InstancedMesh(geos[k][1], mat, l.length); f.instanceMatrix = m.instanceMatrix; f.instanceColor = m.instanceColor; this.add(f, false, false); Object.assign(this.chunks.at(-1), { min, max: view });
    };
    const paint = { fir: c => c.setHSL(0.26 + R() * 0.08, 0.28 + R() * 0.1, 0.30 + R() * 0.12), leaf: c => c.setHSL(0.215 + R() * 0.085, 0.34 + R() * 0.14, 0.32 + R() * 0.14), palm: c => c.setHSL(0.24, 0.4, 0.42), bush: c => c.setHSL(0.20 + R() * 0.1, 0.36, 0.30 + R() * 0.12) };
    for (const { k, l } of G.values()) { cnt += l.length; plant(k, l.map(([x, y, z, s]) => [x, y - 0.3, z, s, s * (0.85 + R() * 0.4)]), paint[k], k === 'bush' || k === 'palm' ? view * 0.6 : q.lod, k === 'bush' || k === 'palm' ? null : q.lod, !!q.shadow); }
    this.treeCount = cnt; if (q.tufts) this.tufts(plant);
  }
  // Grasbüschel am Streckenrand
  tufts(plant) {
    const t = this.tr, R = this.R, G = new Map(), n = Math.round(t.length * this.q.tufts), E = {};
    for (let i = 0; i < n; i++) for (const sd of [-1, 1]) {
      const s = (i + R()) / n * t.length; t.at(s, 0, E); const k = E.i, b = sd > 0 ? t.br[k] : t.bl[k], ch = (sd > 0 ? t.sr : t.sl)[k], r = R(), o = r < 0.35 ? b + (R() - 0.6) * 1.2 : r < 0.6 && b - t.half > 5 ? t.half + 2.5 + R() * (b - t.half - 3) : b + 1 + R() * R() * 22; if (o < b + 0.4 && ch !== 'g') continue;
      const x = E.x - E.tz * o * sd, z = E.z + E.tx * o * sd, m = this.near(x, z); if (!m || m.d < t.half + 2) continue; const inside = m.d < m.b, c = this.land(x, z); if (!inside && (c > 2 && c !== 7 && !(c === 4 && R() < 0.4) || !this.free(x, z, 0.5))) continue;
      const h = inside ? 0.12 + R() * 0.12 : 0.3 + R() * 0.45, key = Math.floor(s / 60) + (sd > 0 ? 'r' : 'l'); if (!G.has(key)) G.set(key, []); G.get(key).push([x, (inside ? m.y - 0.05 : Math.min(this.height(x, z), o < b + 1.5 ? m.y - 0.1 : 1e9)) - 0.04, z, inside ? 0.35 : 0.5 + R() * 0.35, h]);
    }
    for (const l of G.values()) plant('tuft', l, c => c.setHSL(0.205 + R() * 0.045, 0.34 + R() * 0.1, 0.19 + R() * 0.08), 90, null, false);
  }

  // ---------- Himmel, Licht, Extras ----------
  sky() {
    const m = this.mood, dir = this.sunDir = new THREE.Vector3(...m.dir).normalize();
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C3(m.top) }, hor: { value: C3(m.hor) }, sun: { value: C3(m.sun) }, dir: { value: dir }, ni: { value: this.night ? 1 : 0 }, cl: { value: this.wet ? 1 : 0.42 } },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,dir;uniform float ni,cl;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.55));float s=max(dot(v,dir),0.);
        ${this.q.clouds ? `vec2 p=v.xz/(y+.13)*1.6;float f=n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*8.7)*.08;float k=smoothstep(1.-cl-.12,1.-cl+.28,f)*smoothstep(.0,.16,y);c=mix(c,mix(hor*.75,vec3(1.)*(1.-ni*.93)*mix(vec3(1.),sun,.35),.35+.65*f),k*mix(.85,.4,ni));` : ''}
        if(ni>.5){vec2 q=floor(v.xz/(y+.3)*170.);c+=step(.9965,h(q))*y*.9;}
        c+=sun*(pow(s,900.)*4.*(1.-cl*.6)+pow(s,10.)*.16);gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(this.view * 1.7 + 2500, 32, 16), mat); this.dome.frustumCulled = false; this.dome.renderOrder = -1; this.group.add(this.dome);
    this.hemi = new THREE.HemisphereLight(m.sky, m.ground, m.hemi); this.sun = new THREE.DirectionalLight(m.sun, m.sunI); this.group.add(this.hemi, this.sun, this.sun.target);
    if (this.q.shadow) { const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(this.q.shadow, this.q.shadow); const c = s.shadow.camera; c.left = c.bottom = -65; c.right = c.top = 65; c.near = 10; c.far = 420; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.05; }
    this.fog = new THREE.Fog(m.fog, this.view * 0.12, this.view * 1.02);
  }
  focus(x, y, z) { const s = this.sun, g = 130 / 1024; x = Math.round(x / g) * g; z = Math.round(z / g) * g; s.target.position.set(x, y, z); s.position.set(x, y, z).addScaledVector(this.sunDir, 200); }
  extras() {
    const t = this.tr, E = {}, g = new Geo(), dk = C3('#23272c'), R = this.R; t.at(0, 0, E);
    // Startbrücke mit Ampel
    const B = Math.min(t.br[0], 16) + 1.2, A = Math.min(t.bl[0], 16) + 1.2, sig = canvasTex(1024, 128, c => { c.fillStyle = '#15171b'; c.fillRect(0, 0, 1024, 128); for (let i = 0; i < 16; i++) for (const y of [0, 1]) for (const x0 of [0, 864]) { c.fillStyle = (i + y) % 2 ? '#fff' : '#15171b'; c.fillRect(x0 + (i % 5) * 32, (Math.floor(i / 5) * 2 + y) * 22, 32, 22); } c.fillStyle = '#ffd400'; c.font = 'italic 800 104px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(this.meta.name.toUpperCase(), 512, 68, 660); }, { repeat: false });
    const P = (a, o, y) => [E.x + E.tx * a - E.tz * o, E.y + y, E.z + E.tz * a + E.tx * o], bg = new Geo(); for (const o of [-A, B]) { const p = P(0, o, 3.2); g.box(p[0], p[1], p[2], 0.7, 8, 0.7, dk, E.h); }
    for (const f of [1, -1]) { const q = [P(-0.4 * f, -A * f, 6), P(-0.4 * f, B * f, 6), P(-0.4 * f, B * f, 7.7), P(-0.4 * f, -A * f, 7.7)]; if (f < 0) { q[0] = P(0.4, B, 6); q[1] = P(0.4, -A, 6); q[2] = P(0.4, -A, 7.7); q[3] = P(0.4, B, 7.7); } bg.face(q, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
    this.add(new THREE.Mesh(bg.build(), new THREE.MeshBasicMaterial({ map: sig, side: THREE.DoubleSide, color: this.night ? '#aaa' : '#eee' })), true, false);
    this.lamps = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 8), new THREE.MeshBasicMaterial({ color: '#240303' })), p = P(-0.7, -2.4 + i * 1.2, 5.5); m.position.set(...p); g.box(p[0] + E.tx * 0.25, p[1], p[2] + E.tz * 0.25, 0.3, 0.95, 0.95, dk, E.h); this.group.add(m); this.lamps.push(m); }
    // Tunnel
    const w = new Geo(), l = new Geo(), wc = C3(this.night ? '#8b8574' : '#a49c88'), rc = C3('#5b5850');
    for (const [a, b] of t.tunnels) for (let k = a; k < b; k++) { const i = k % t.n, j = (k + 1) % t.n, Q = (z, o, y) => [t.x[z] - t.tz[z] * o, t.y[z] + y, t.z[z] + t.tx[z] * o], HH = 5.6; for (const s of [-1, 1]) { const bi = s > 0 ? t.br[i] + 0.7 : -t.bl[i] - 0.7, bj = s > 0 ? t.br[j] + 0.7 : -t.bl[j] - 0.7, q = [Q(i, bi, -0.5), Q(j, bj, -0.5), Q(j, bj, HH), Q(i, bi, HH)]; w.face(q, null, wc); w.face([...q].reverse(), null, wc); if (k % 3 === 0) l.face((s > 0 ? x => x : x => x.reverse())([Q(i, bi - s * 1.2, HH - 0.15), Q(j, bj - s * 1.2, HH - 0.15), Q(j, bj - s * 1.8, HH - 0.15), Q(i, bi - s * 1.8, HH - 0.15)])); } const c = [Q(i, -t.bl[i] - 0.7, HH), Q(j, -t.bl[j] - 0.7, HH), Q(j, t.br[j] + 0.7, HH), Q(i, t.br[i] + 0.7, HH)]; w.face(c, null, rc); w.face([...c].reverse().map(p => [p[0], p[1] + 0.8, p[2]]), null, rc); }
    if (w.i.length) { this.add(new THREE.Mesh(w.build(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#4a3b20', emissiveIntensity: 0.8 })), true, true); this.add(new THREE.Mesh(l.build(), new THREE.MeshBasicMaterial({ color: '#ffe9b8', side: THREE.DoubleSide })), false, false); }
    // Yachten im Hafen
    if (t.data.sea) { const y = new Geo(), hull = C3('#fbfbf8'), cab = C3('#dfe6ea'), gl = C3('#27323c'), used = []; for (let k = 0; k < 9000 && used.length < 90; k++) { const x = this.L.x0 + R() * this.L.w * this.L.cell, z = this.L.z0 + R() * this.L.h * this.L.cell, n = this.near(x, z); if (this.land(x, z) !== 6 || !n || n.d < n.b + 16 || n.d > 260 || used.some(u => Math.hypot(u[0] - x, u[1] - z) < 26) || [[-14, 0], [14, 0], [0, 14], [0, -14]].some(o => this.land(x + o[0], z + o[1]) !== 6)) continue; used.push([x, z]); const L = 12 + R() * 16, W = L * 0.24, a = R() < 0.7 ? 0.5 : R() * 3; y.box(x, 1.1, z, L * 0.8, 2.6, W, hull, a); y.box(x + Math.cos(a) * L * 0.45, 1.5, z + Math.sin(a) * L * 0.45, L * 0.25, 1.8, W * 0.55, hull, a); y.box(x - Math.cos(a) * L * 0.08, 3.1, z - Math.sin(a) * L * 0.08, L * 0.45, 1.5, W * 0.8, gl, a); y.box(x - Math.cos(a) * L * 0.08, 4.1, z - Math.sin(a) * L * 0.08, L * 0.42, 0.5, W * 0.84, cab, a); y.box(x - Math.cos(a) * L * 0.1, 5, z - Math.sin(a) * L * 0.1, L * 0.18, 1.3, W * 0.6, cab, a); } this.add(new THREE.Mesh(y.build(), new THREE.MeshLambertMaterial({ vertexColors: true })), true, true); }
    // Riesenrad an der Eifelstrecke, Fahnen an Start/Ziel
    const fl = ['#e6194b', '#ffd400', '#1b62c5', '#1d7a46', '#ffffff'].map(C3); for (let k = 0; k < 14; k++) for (const s of [-1, 1]) { const S = -160 + k * 26; t.at(S, s * ((s > 0 ? t.br : t.bl)[t.at(S, 0, {}).i] + 2), E); const n = this.near(E.x, E.z); if (!n || n.d < n.b + 1 || !this.free(E.x, E.z, 0.5)) continue; g.box(E.x, E.y + 4, E.z, 0.12, 9, 0.12, C3('#c9ced2')); const q = [[E.x, E.y + 6.6, E.z], [E.x + E.tx * 2.4, E.y + 6.4, E.z + E.tz * 2.4], [E.x + E.tx * 2.4, E.y + 8, E.z + E.tz * 2.4], [E.x, E.y + 8.3, E.z]], c = fl[(k + (s > 0 ? 2 : 0)) % 5]; g.face(q, null, c); g.face(q.reverse(), null, c); }
    this.add(new THREE.Mesh(g.build(), new THREE.MeshLambertMaterial({ vertexColors: true })), true, true);
  }
  // Bremsschilder: Entfernung bis zum Einlenken (außen) und der Bremspunkt für dieses Auto (innen)
  brakeSigns() {
    const t = this.tr, E = {}, T = ['50', '100', '150', '200', '300', 'BREMSEN'], g = new Geo(), p = new Geo(), grey = C3('#4a4f55'), post = C3('#2a2d31');
    const tex = canvasTex(768, 512, c => T.forEach((s, i) => { const x = (i % 3) * 256, y = (i / 3 | 0) * 256, b = i === 5; c.fillStyle = b ? '#d8232a' : '#fff'; c.fillRect(x, y, 256, 256); c.strokeStyle = b ? '#fff' : '#111'; c.lineWidth = 14; c.strokeRect(x + 12, y + 12, 232, 232); c.fillStyle = b ? '#fff' : '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${b ? 112 : 158}px "Barlow Condensed",sans-serif`; b ? (c.fillText('BREM-', x + 128, y + 82, 214), c.fillText('SEN', x + 128, y + 182, 214)) : c.fillText(s, x + 128, y + 136, 216); if (!b) { c.fillStyle = '#d8232a'; c.fillRect(x + 19, y + 19, 218, 22); } }), { repeat: false });
    const put = (s, sd, k, w) => { t.at(s, 0, E); const i = E.i; if (t.tunnels.some(([a, z]) => i >= a - 2 && i <= z + 2)) return; const b = sd > 0 ? t.br[i] : t.bl[i], o = sd * Math.min(b - 0.1, t.half + 3.4), X = (q, y, d = 0) => [E.x - E.tz * (o + q) + E.tx * d, E.y + y, E.z + E.tx * (o + q) + E.tz * d], u = (k % 3) / 3, v = 1 - (k / 3 | 0) / 2, y0 = 1.25, y1 = y0 + w; g.face([X(-w / 2, y0), X(w / 2, y0), X(w / 2, y1), X(-w / 2, y1)], [[u, v - 0.5], [u + 1 / 3, v - 0.5], [u + 1 / 3, v], [u, v]]); p.face([X(w / 2, y0, 0.04), X(-w / 2, y0, 0.04), X(-w / 2, y1, 0.04), X(w / 2, y1, 0.04)], null, grey); const f = X(0, y0 / 2, 0.08); p.box(f[0], f[1], f[2], 0.08, y0 + 0.3, 0.08, post, E.h); };
    this.zones.forEach((z, i) => { const L = t.length, prev = this.zones[(i + this.zones.length - 1) % this.zones.length], room = this.zones.length > 1 ? (z.corner - prev.corner + L) % L : L, len = (z.corner - z.brake + L) % L; [50, 100, 150, 200, 300].forEach((d, k) => { if (d <= Math.max(50, len + 60) && d < room - 25) put(z.corner - d, -z.side, k, 1.15); }); put(z.brake, z.side, 5, 1.35); });
    if (!g.i.length) return; const n0 = this.chunks.length;
    this.add(new THREE.Mesh(g.build(), new THREE.MeshBasicMaterial({ map: tex, color: this.night ? '#b8b8b8' : this.time === 'abend' ? '#d8cfc8' : '#e8e8e8' })), false, false); this.add(new THREE.Mesh(p.build(), new THREE.MeshLambertMaterial({ vertexColors: true })), false, true); for (const k of this.chunks.slice(n0)) k.sign = true;
  }
  lights(n, go) { this.lamps.forEach((l, i) => l.material.color.set(go ? '#1dff4a' : i < n ? '#ff1a0a' : '#240303')); }
  dispose() { this.group.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { for (const k in m) m[k]?.isTexture && m[k].dispose(); m.dispose(); } o.isInstancedMesh && o.dispose(); }); this.sun.shadow?.map?.dispose(); }
}

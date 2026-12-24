// Prozedurale Automodelle. Auto-Koordinaten: +X vorne, +Y oben, +Z rechts.
import * as THREE from 'three';
import { Geo, canvasTex } from './world.js';
import { drawSponsor, sponsor } from './sponsors.js';

const N = 18, C = h => new THREE.Color(h), DARK = C('#15171a'), GREY = C('#3b4046'), SILV = C('#b8bec4');
// Körper aus Querschnitten: [x, halbe Breite, yUnten, yOben, Rundheit (0.3 kantig … 1 rund), zVersatz]
function loft(g, st, L, col = null, caps = true) {
  const rings = st.map(([x, w, y0, y1, p = 0.6, dz = 0]) => { const r = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); r.push(g.v(x, (y0 + y1) / 2 + (y1 - y0) / 2 * Math.sign(s) * Math.abs(s) ** p, dz + w * Math.sign(c) * Math.abs(c) ** p, x / L + 0.5, i / N, col)); } return r; });
  for (let k = 1; k < rings.length; k++) for (let i = 0; i < N; i++) g.quad(rings[k - 1][i], rings[k - 1][i + 1], rings[k][i + 1], rings[k][i]);
  if (caps) for (const [k, f] of [[0, 1], [rings.length - 1, 0]]) { const s = st[k], U = s[0] / L + 0.5, c = g.v(s[0], (s[2] + s[3]) / 2, s[5] || 0, U, 0.12, col), R = rings[k].map(j => g.v(g.p[j * 3], g.p[j * 3 + 1], g.p[j * 3 + 2], U, 0.12, col)); for (let i = 0; i < N; i++) f ? g.tri(c, R[i + 1], R[i]) : g.tri(c, R[i], R[i + 1]); } // Stirnseiten einfarbig
}
function livery(v, c1, c2, num, ads, K) {
  return canvasTex(512 * K, 256 * K, (g, w, h) => {
    g.scale(K, K); w /= K; h /= K;
    g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; const seed = [...v.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 3;
    const Y = t => h - t * h; // t = Umfangsanteil: 0 rechts, .25 oben, .5 links, .75 unten
    if (seed === 0) g.fillRect(0, Y(0.285), w, h * 0.07); else if (seed === 1) { for (const t of [0.16, 0.30]) g.fillRect(0, Y(t + 0.045), w, h * 0.045); } else { for (const s of [0, 1]) { g.beginPath(); const y0 = Y(s ? 0.34 : 0.16), y1 = Y(s ? 0.56 : -0.06); g.moveTo(w * 0.05, y0); g.lineTo(w * 0.30, y0); g.lineTo(w * 0.52, y1); g.lineTo(w * 0.27, y1); g.fill(); } }
    g.fillStyle = '#101214'; g.fillRect(0, Y(0.97), w, h * 0.44); // Schweller/Unterseite
    const n = (x, t, rot, r) => { for (const o of [0, 1]) { g.save(); g.translate(x, Y(t) + (o ? h : 0) * (t < 0.3 ? -1 : 0)); g.scale(1, 0.46); g.rotate(rot); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, r * 0.95, r, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = `italic 800 ${r * 1.5}px "Barlow Condensed",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 0, r * 0.08); g.restore(); } };
    const ad = (id, x, t, rot, W, H) => { const s = sponsor(id); if (!s) return; g.save(); g.translate(x, Y(t)); for (const o of t < 0.1 ? [0, -h] : [0]) { g.save(); g.translate(0, o); g.scale(1, 0.46); g.rotate(rot); drawSponsor(g, s, -W / 2, -H / 2, W, H); g.restore(); } g.restore(); };
    const [sx, sw] = v.body === 'formula' ? [0.55, 74] : v.body === 'cigar' ? [0.58, 84] : [0.6, 108]; ad(ads.seite, w * sx, 0.045, 0, sw, sw / 4); ad(ads.seite, w * sx, 0.455, Math.PI, sw, sw / 4); ad(ads.haube, w * 0.905, 0.25, -Math.PI / 2, v.body === 'formula' || v.body === 'cigar' ? 60 : 116, v.body === 'formula' || v.body === 'cigar' ? 15 : 29);
    n(w * 0.42, 0.045, 0, 30); n(w * 0.42, 0.455, Math.PI, 30); n(w * (sponsor(ads.haube) ? 0.77 : 0.74), 0.25, -Math.PI / 2, 30);
  }, { repeat: true });
}
const wheelGeo = {};
function wheel(r, w, classic) {
  const k = r + '|' + w + classic; if (wheelGeo[k]) return wheelGeo[k];
  const g = new Geo(), S = 18, t = C('#17181a'), wall = C('#232528'), rim = C(classic ? '#c9a24a' : '#8d949b'), hub = C('#2a2d31');
  const ring = (r0, z0, r1, z1, c, f) => { const a = [], b = []; for (let i = 0; i <= S; i++) { const q = i / S * 6.2832; a.push(g.v(Math.cos(q) * r0, Math.sin(q) * r0, z0, 0, 0, c)); b.push(g.v(Math.cos(q) * r1, Math.sin(q) * r1, z1, 0, 0, c)); } for (let i = 0; i < S; i++) f ? g.quad(a[i], b[i], b[i + 1], a[i + 1]) : g.quad(a[i], a[i + 1], b[i + 1], b[i]); };
  ring(r, -w / 2, r, w / 2, t, 0);
  for (const s of [1, -1]) { ring(r, s * w / 2, r * 0.68, s * (w / 2 + 0.005), wall, s < 0); ring(r * 0.68, s * w * 0.48, r * 0.6, s * w * 0.42, rim, s < 0); ring(r * 0.6, s * w * 0.3, 0.001, s * w * 0.3, hub, s < 0); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; g.box(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, s * w * 0.36, r * 0.64, r * 0.13, 0.03, rim); const n = g.p.length / 3 - 24, c = Math.cos(a), q = Math.sin(a), cx = Math.cos(a) * r * 0.32, cy = Math.sin(a) * r * 0.32; for (let j = n; j < n + 24; j++) { const x = g.p[j * 3] - cx, y = g.p[j * 3 + 1] - cy; g.p[j * 3] = cx + x * c - y * q; g.p[j * 3 + 1] = cy + x * q + y * c; } } }
  return wheelGeo[k] = g.build(true);
}
let mats; // gemeinsam genutzte Materialien
const shared = () => mats ||= { trim: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25 }), glass: new THREE.MeshStandardMaterial({ color: '#12181f', roughness: 0.06, metalness: 0.7, envMapIntensity: 1.3 }), wheel: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.15 }), head: new THREE.MeshBasicMaterial({ color: '#fdf6d8' }) };

const SHAPE = {
  gt: { body: [[2.3, .72, .24, .5, .5], [2.16, .92, .14, .62, .45], [1.75, .99, .11, .73, .42], [1.1, 1, .11, .83, .45], [.4, .96, .11, .87, .42], [-.7, .97, .11, .9, .42], [-1.4, 1, .12, .95, .45], [-2, .97, .18, .93, .45], [-2.28, .86, .34, .82, .5]], cab: [[1.02, .6, .78, .84, .5], [.42, .72, .8, 1.14, .5], [-.2, .72, .8, 1.23, .45], [-.9, .66, .8, 1.16, .5], [-1.75, .5, .8, .92, .6]], roof: [[.3, .5, 1.1, 1.17, .5], [-.15, .58, 1.12, 1.255, .45], [-.85, .52, 1.08, 1.185, .5], [-1.3, .44, 1, 1.06, .6]], ax: [1.38, -1.32], r: .345, w: .31, wing: [-2.12, 1.22, 1.86, .36], eye: [-.12, 1.03, -.34] },
  touring: { body: [[2.38, .74, .2, .52, .4], [2.22, .92, .1, .66, .4], [1.7, .98, .08, .76, .38], [1, .97, .08, .84, .38], [-.4, .96, .08, .88, .36], [-1.4, .98, .08, .92, .38], [-2.05, .95, .14, .94, .38], [-2.36, .88, .26, .88, .4]], cab: [[1.02, .62, .78, .85, .45], [.4, .7, .8, 1.2, .42], [-.3, .71, .8, 1.31, .4], [-1, .68, .8, 1.26, .42], [-1.72, .58, .8, .96, .5]], roof: [[.28, .54, 1.15, 1.235, .45], [-.25, .6, 1.18, 1.335, .4], [-.95, .56, 1.15, 1.285, .42], [-1.2, .52, 1.12, 1.2, .5]], ax: [1.42, -1.36], r: .345, w: .31, wing: [-2.2, 1.34, 1.8, .4], eye: [-.25, 1.1, -.33], flares: 1 },
  hatch: { body: [[2.12, .74, .22, .56, .42], [1.98, .9, .13, .7, .4], [1.5, .97, .11, .82, .4], [.9, .97, .11, .9, .4], [-.6, .95, .11, .95, .38], [-1.4, .97, .12, .98, .4], [-1.95, .93, .18, .98, .4], [-2.12, .86, .3, .9, .45]], cab: [[.98, .64, .84, .9, .45], [.42, .71, .86, 1.28, .42], [-.3, .72, .86, 1.41, .4], [-1.2, .7, .86, 1.38, .4], [-1.95, .62, .86, 1.02, .45]], roof: [[.3, .55, 1.24, 1.315, .45], [-.3, .61, 1.28, 1.44, .4], [-1.2, .59, 1.26, 1.41, .4], [-1.62, .54, 1.2, 1.3, .45]], ax: [1.32, -1.28], r: .33, w: .26, wing: [-1.98, 1.5, 1.6, .28], eye: [-.12, 1.2, -.34], flares: 1 },
  trabi: { body: [[1.78, .6, .34, .74, .4], [1.7, .7, .26, .82, .36], [1.2, .74, .22, .88, .34], [.7, .75, .2, .9, .34], [-.8, .75, .2, .9, .32], [-1.3, .74, .22, .88, .32], [-1.7, .7, .28, .85, .34], [-1.78, .62, .36, .78, .4]], cab: [[.76, .6, .84, .89, .4], [.36, .61, .84, 1.28, .36], [-.2, .62, .84, 1.385, .34], [-.85, .6, .84, 1.34, .36], [-1.22, .56, .84, .92, .4]], roof: [[.3, .52, 1.24, 1.325, .4], [-.2, .57, 1.28, 1.42, .34], [-.82, .55, 1.27, 1.385, .36], [-.94, .52, 1.2, 1.3, .4]], ax: [1.0, -1.02], r: .285, w: .17, eye: [-.16, 1.14, -.29], old: 1 },
  trabikombi: { body: [[1.78, .6, .34, .74, .4], [1.7, .7, .26, .82, .36], [1.2, .74, .22, .88, .34], [.7, .75, .2, .9, .34], [-.8, .75, .2, .9, .32], [-1.3, .74, .22, .9, .32], [-1.7, .72, .28, .88, .34], [-1.78, .66, .36, .82, .4]], cab: [[.76, .6, .84, .89, .4], [.36, .61, .84, 1.28, .36], [-.2, .62, .84, 1.385, .34], [-1.45, .61, .84, 1.37, .34], [-1.74, .58, .82, .9, .4]], roof: [[.3, .52, 1.24, 1.325, .4], [-.2, .57, 1.28, 1.42, .34], [-1.42, .56, 1.28, 1.41, .34], [-1.56, .53, 1.18, 1.31, .4]], ax: [1.0, -1.02], r: .285, w: .17, eye: [-.16, 1.14, -.29], old: 1 },
  proto: { body: [[2.52, .8, .1, .3, .5], [2.3, .96, .07, .48, .45], [1.75, 1, .06, .72, .5], [1.2, .98, .06, .66, .5], [.4, .97, .06, .56, .45], [-.6, .97, .06, .62, .45], [-1.5, 1, .06, .78, .5], [-2.1, .98, .1, .72, .5], [-2.5, .9, .2, .6, .5]], cab: [[1.25, .3, .5, .58, .6], [.72, .46, .5, .93, .6], [.15, .5, .5, 1.05, .6], [-.55, .44, .5, 1.02, .6], [-1.6, .22, .5, .84, .7]], roof: [[.2, .3, .96, 1.055, .6], [-.3, .33, .96, 1.075, .6], [-1, .26, .85, .985, .6], [-1.9, .12, .7, .82, .7]], ax: [1.55, -1.5], r: .35, w: .33, wing: [-2.4, 1.02, 1.86, .4], fin: 1, eye: [.1, .86, -.2] },
};

export function makeCar(v, color, color2, number, opt = {}) {
  const S = shared(), group = new THREE.Group(), out = { group, wheels: [], v, own: [] }, ads = opt.ads || {}, paintTex = livery(v, color, color2, number, ads, opt.hi || 1);
  const paint = new THREE.MeshStandardMaterial({ map: paintTex, roughness: 0.28, metalness: 0.35, envMapIntensity: 1.1 }), brakeM = new THREE.MeshBasicMaterial({ color: '#5c0808' });
  const body = new Geo(), pods = new Geo(), trim = new Geo(), glass = new Geo(), roof = new Geo(), head = new Geo(), tail = new Geo(), K1 = C(color), K2 = C(color2);
  const add = (g, m, cast = true) => { if (!g.i.length) return null; const o = new THREE.Mesh(g.build(true), m); o.castShadow = cast; group.add(o); return o; };
  let ax, r, w, rr = null, wr = null, track;
  if (SHAPE[v.body]) {
    const s = SHAPE[v.body], sx = v.len / (s.body[0][0] - s.body.at(-1)[0]), L = v.len, sc = a => a.map(q => [q[0] * sx, ...q.slice(1)]);
    out.hood = { st: sc(s.body), L, x: s.eye[0] + 1.0 }; loft(body, sc(s.body), L); loft(glass, sc(s.cab), L); loft(roof, sc(s.roof), L); ax = s.ax.map(a => a * sx); r = s.r; w = s.w; track = v.wid / 2 - w / 2 + 0.01;
    const f = s.body[0][0] * sx, b = s.body.at(-1)[0] * sx, B = s.body;
    if (s.old) { // Serienauto: Chrom-Stoßstangen, Kühlergrill, runde Lampen
      const disc = (G, x, y, z, R, c, dir) => { const m = G.v(x, y, z, 0, 0, c), q = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * 6.2832; q.push(G.v(x, y + Math.sin(t) * R, z + Math.cos(t) * R, 0, 0, c)); } for (let i = 0; i < 16; i++) dir > 0 ? G.tri(m, q[i + 1], q[i]) : G.tri(m, q[i], q[i + 1]); };
      for (const [x, d] of [[f + 0.03, 1], [b - 0.03, -1]]) { trim.box(x, 0.36, 0, 0.07, 0.09, v.wid * 0.96, SILV); for (const z of [-1, 1]) trim.box(x - d * 0.1, 0.36, z * v.wid * 0.48, 0.24, 0.09, 0.05, SILV); }
      trim.box(f - 0.02, 0.6, 0, 0.06, 0.2, 0.82, C('#d9dde0')); for (let i = 0; i < 4; i++) trim.box(f + 0.012, 0.53 + i * 0.047, 0, 0.02, 0.018, 0.78, DARK);
      for (const z of [-1, 1]) { trim.box(f - 0.07, 0.65, z * 0.555, 0.16, 0.23, 0.23, SILV); disc(trim, f + 0.016, 0.65, z * 0.555, 0.108, DARK, 1); disc(head, f + 0.022, 0.65, z * 0.555, 0.094, null, 1); tail.box(b + 0.005, 0.66, z * 0.59, 0.05, 0.2, 0.09, null); trim.box((s.cab[1][0] + 0.2) * sx, 0.98, z * (v.wid / 2 + 0.02), 0.05, 0.09, 0.14, SILV); trim.box(0, 0.24, z * (v.wid / 2 - 0.02), 1.4, 0.05, 0.05, DARK); }
      trim.box(b - 0.06, 0.24, 0.42, 0.16, 0.05, 0.05, GREY);
    } else {
    trim.box(f - 0.1, 0.1, 0, 0.5, 0.03, v.wid * 0.94, DARK); trim.box(b + 0.25, 0.2, 0, 0.5, 0.1, v.wid * 0.78, DARK); trim.box(f - 0.03, 0.34, 0, 0.08, 0.16, 1.0, DARK); for (const z of [-1, 1]) trim.box(0, 0.12, z * (v.wid / 2 - 0.05), 1.7, 0.07, 0.1, DARK);
    }
    for (const a of ax) for (const z of [-1, 1]) { const q = [], R0 = r * 1.16; for (let i = 0; i <= 12; i++) { const t = -0.2 + i / 12 * (Math.PI + 0.4); q.push(trim.v(a + Math.cos(t) * R0, r + Math.sin(t) * R0, z * (v.wid / 2 + 0.004), 0, 0, DARK)); } const c = trim.v(a, r, z * (v.wid / 2 + 0.004), 0, 0, DARK); for (let i = 0; i < 12; i++) z > 0 ? trim.tri(c, q[i], q[i + 1]) : trim.tri(c, q[i + 1], q[i]); }
    if (s.wing) { const [wx, wy, ws, wc] = s.wing; out.heck = { p: [wx * sx, wy + 0.024, 0], w: ws * 0.8, h: Math.min(wc * 0.92, ws * 0.2) }; trim.box(wx * sx, wy, 0, wc, 0.035, ws, K2); trim.box(wx * sx - wc * 0.4, wy + 0.05, 0, 0.1, 0.07, ws, DARK); for (const z of [-1, 1]) { trim.box(wx * sx, wy, z * ws / 2, wc + 0.08, 0.2, 0.025, K1); trim.box(wx * sx + 0.12, (wy + 0.8) / 2, z * 0.42, 0.1, wy - 0.78, 0.04, DARK); } } else out.heck = { p: [b - 0.02, 0.57, 0], w: 0.84, h: 0.2, up: 1 };
    if (s.fin) { trim.face([[-0.9, 0.9, 0], [-2.35, 0.62, 0], [-2.35, 1.08, 0], [-1.2, 1.08, 0]], null, K1); trim.face([[-1.2, 1.08, 0.01], [-2.35, 1.08, 0.01], [-2.35, 0.62, 0.01], [-0.9, 0.9, 0.01]].reverse().map(p => p), null, K1); trim.face([[-0.9, 0.9, 0.01], [-1.2, 1.08, 0.01], [-2.35, 1.08, 0.01], [-2.35, 0.62, 0.01]], null, K1); }
    const hy = B[1][3] - 0.09; if (!s.old) for (const z of [-1, 1]) { head.box(f - 0.13, hy, z * B[1][1] * 0.78, 0.2, 0.09, 0.34, null); tail.box(b + 0.02, B.at(-1)[3] - 0.1, z * B.at(-1)[1] * 0.66, 0.1, 0.09, 0.44, null); trim.box((s.cab[1][0] + 0.18) * sx, s.cab[0][3] + 0.1, z * (v.wid / 2 - 0.02), 0.09, 0.1, 0.17, K1); trim.box((s.cab[1][0] + 0.18) * sx - .05, s.cab[0][3] + 0.1, z * (v.wid / 2 - 0.02), .012, .08, .145, SILV); }
    out.eye = s.eye; out.closed = true;
  } else if (v.body === 'formula') {
    const L = v.len; ax = [1.72, -1.72]; r = 0.355; w = 0.33; wr = 0.42; track = v.wid / 2 - w / 2;
    const tub = [[2.62, .1, .16, .3, .7], [2.2, .15, .16, .4, .7], [1.6, .22, .16, .55, .65], [.9, .31, .12, .66, .6], [.45, .36, .08, .68, .55], [-.2, .37, .08, .7, .55]]; out.hood = { st: tub, L, x: .62 }; loft(body, tub, L); loft(body, [[-.2, .3, .3, .92, .7], [-.55, .24, .2, 1.0, .75], [-1.2, .2, .15, .8, .75], [-2.2, .1, .15, .5, .8]], L);
    for (const z of [-1, 1]) loft(pods, [[.55, .16, .22, .56, .5, z * .5], [.3, .3, .1, .6, .5, z * .5], [-.6, .28, .08, .52, .55, z * .47], [-1.5, .1, .08, .3, .7, z * .28]], L);
    trim.box(0, 0.07, 0, 3.1, 0.04, 1.45, DARK); trim.box(-0.42, 1.0, 0, 0.12, 0.09, 0.2, DARK); trim.face([[-0.7, .9, .006], [-0.75, 1.02, .006], [-2, .82, .006], [-2, .5, .006]], null, K2); trim.face([[-0.7, .9, -.006], [-2, .5, -.006], [-2, .82, -.006], [-0.75, 1.02, -.006]], null, K2);
    trim.box(2.5, 0.13, 0, 0.42, 0.03, 1.86, K2); trim.box(2.32, 0.2, 0, 0.2, 0.025, 1.8, DARK); trim.box(2.18, 0.27, 0, 0.16, 0.025, 1.78, K1); for (const z of [-1, 1]) trim.box(2.4, 0.2, z * 0.94, 0.62, 0.26, 0.025, K1);
    trim.box(-2.42, 0.88, 0, 0.34, 0.035, 0.98, K2); trim.box(-2.55, 0.97, 0, 0.2, 0.035, 0.98, DARK); trim.box(-2.4, 0.34, 0, 0.25, 0.03, 0.9, DARK); for (const z of [-1, 1]) { trim.box(-2.42, 0.66, z * 0.5, 0.55, 0.68, 0.025, K1); trim.box(.75, .72, z * .62, .07, .065, .15, K1); trim.box(.712, .72, z * .62, .01, .05, .13, SILV); }
    for (const a of ax) for (const z of [-1, 1]) for (const y of [.3, .46]) trim.box(a - .08, y, z * .5, .06, .03, .85, DARK);
    tail.box(-2.62, .34, 0, .06, .16, .1, null); out.heck = { p: [-2.42, .905, 0], w: .92, h: .22 }; out.eye = [-.08, .9, 0];
    // Halo + Helm
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 20, Math.PI), S.trim.clone()); h.material.vertexColors = false; h.material.color = DARK; h.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ'); h.rotation.set(Math.PI / 2, 0, -Math.PI / 2); h.position.set(0.12, 0.98, 0); h.scale.set(1, 1.5, 1); group.add(h); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.035, 0.42, 6), h.material); p.position.set(0.72, 0.82, 0); p.rotation.z = 0.55; group.add(p); out.halo = [h, p];
  } else { // Zigarre
    const L = v.len; ax = [1.22, -1.18]; r = 0.33; w = 0.24; rr = 0.36; wr = 0.36; track = v.wid / 2 - w / 2;
    const tub = [[1.98, .13, .26, .46, 1], [1.8, .24, .18, .55, .95], [1.2, .32, .13, .64, .85], [.4, .37, .11, .72, .8], [-.3, .37, .11, .74, .8], [-1, .3, .14, .66, .85], [-1.7, .2, .22, .55, .95]]; out.hood = { st: tub, L, x: .5 }; loft(body, tub, L);
    trim.box(1.97, .36, 0, .06, .16, .2, DARK); for (const z of [-1, 1]) { for (const a of ax) for (const y of [.27, .42]) trim.box(a, y, z * .5, .045, .035, .85, SILV); trim.box(-1.55, .5, z * .2, 1.15, .1, .1, SILV); trim.box(.62, .8, z * .52, .04, .07, .11, SILV); trim.box(-.98, .72, z * .1, .5, .16, .09, SILV); }
    trim.box(-.62, .92, 0, .04, .42, .3, SILV); tail.box(-1.76, .4, 0, .04, .08, .16, null); out.eye = [-.12, .96, 0];
  }
  if (out.heck && sponsor(ads.heck)) { // Werbung am Heck: auf dem Flügel oder an der Klappe
    const { p: [x, y], w: W, h: H, up } = out.heck, q = new Geo(), Q = up ? [[x, y - H / 2, -W / 2], [x, y - H / 2, W / 2], [x, y + H / 2, W / 2], [x, y + H / 2, -W / 2]] : [[x - H / 2, y, -W / 2], [x - H / 2, y, W / 2], [x + H / 2, y, W / 2], [x + H / 2, y, -W / 2]]; q.face(Q, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    const t = out.heckTex = canvasTex(512, 128, (g, w, h) => drawSponsor(g, sponsor(ads.heck), 0, 0, w, h), { repeat: false }), m = new THREE.Mesh(q.build(), new THREE.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2 })); group.add(m);
  }
  out.body = add(body, paint); add(pods, paint); out.paint = paint; out.trim = add(trim, S.trim); out.cabin = [add(glass, S.glass), add(roof, paint)].filter(Boolean); add(head, S.head, false); add(tail, brakeM, false);
  if (!out.closed) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), new THREE.MeshStandardMaterial({ color: color2, roughness: 0.25 })), vis = new THREE.Mesh(new THREE.SphereGeometry(0.152, 14, 6, -0.9, 1.8, 1.25, 0.5), S.glass); vis.rotation.y = Math.PI / 2 + Math.PI / 2; h.add(vis); h.position.set(out.eye[0] - 0.12, out.eye[1] - 0.02, 0); group.add(h); out.cabin.push(h); }
  for (const [i, a] of ax.entries()) for (const z of [-1, 1]) {
    const R = i ? rr || r : r, W = i ? wr || w : w, h = new THREE.Group(), m = new THREE.Mesh(wheel(R, W, v.body === 'cigar'), S.wheel); m.castShadow = true; h.add(m); h.position.set(a, R, z * (v.wid / 2 - W / 2)); group.add(h); out.wheels.push({ h, m, front: !i, R });
  }
  out.brake = on => brakeM.color.set(on ? '#ff2412' : '#5c0808');
  // weicher Kontaktschatten, falls keine Echtzeitschatten
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(v.len * 1.12, v.wid * 1.25).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: opt.shadow ? 0.5 : 0.85, polygonOffset: true, polygonOffsetFactor: -4 })); bs.position.y = 0.04; bs.renderOrder = 1; group.add(bs);
  out.dispose = () => { paintTex.dispose(); out.heckTex?.dispose(); paint.dispose(); group.traverse(o => { if (o.geometry && !Object.values(wheelGeo).includes(o.geometry)) o.geometry.dispose(); }); };
  return out;
}
let blob; const blobTex = () => blob ||= canvasTex(64, 64, (g, w) => { g.clearRect(0, 0, w, w); const G = g.createRadialGradient(32, 32, 4, 32, 32, 31); G.addColorStop(0, 'rgba(0,0,0,.95)'); G.addColorStop(0.6, 'rgba(0,0,0,.65)'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(0, 0, w, w); }, { repeat: false });

// Cockpit fürs eigene Auto: Armaturen, Lenkrad mit Display, Holme
export function makeCockpit(car, color) {
  const v = car.v, [ex, ey, ez] = car.eye, g = new Geo(), group = new THREE.Group(), lit = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), K = C(color), IN = C('#1d2024'), IN2 = C('#2b2f34');
  const bar = (a, b, t, c) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(t, t, A.distanceTo(B), 8), new THREE.MeshLambertMaterial({ color: c })); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); group.add(m); };
  let wp, tilt, R;
  // Haube: nur der Teil der Karosserie vor dem Fahrer
  const H = car.hood, st = H.st.filter(q => q[0] > H.x), k = H.st.findIndex(q => q[0] <= H.x), A0 = H.st[k - 1], B0 = H.st[k], u = (A0[0] - H.x) / (A0[0] - B0[0]); st.push(A0.map((q, i) => q + ((B0[i] ?? q) - q) * u));
  const hg = new Geo(); loft(hg, st, H.L, null, false); const hood = new THREE.Mesh(hg.build(true), car.paint); hood.userData.keep = true; group.add(hood);
  if (car.closed) {
    const s = SHAPE[v.body], W = s.cab[1][1], ry = Math.max(s.cab[2][3], ey + .2), fx = s.cab[0][0], fy = s.cab[0][3] - .02;
    loft(g, [[ex + 1.02, W * 1.05, ey - .6, ey - .215, .4], [ex + .8, W * 1.08, ey - .7, ey - .19, .4], [ex + .62, W * 1.08, ey - .7, ey - .25, .5]], 4, IN); // Armaturenbrett
    g.box(ex + .72, ey - .19, ez, .14, .06, .32, IN2);
    for (const z of [-1, 1]) { bar([fx + .1, fy, z * W * 1.18], [ex + .5, ry, z * W * .95], .02, '#17191c'); bar([ex + .5, ry, z * W * .95], [ex - .7, ry + .02, z * W * .95], .025, '#17191c'); g.box(ex - .05, ey - .38, z * (W + .2), 1.9, .3, .06, IN); bar([ex - .2, ey - .5, z * W * 1.1], [ex - .25, ry, z * W * .95], .022, '#30343a'); }
    g.face([[ex + .56, ry + .012, -W], [ex + .56, ry + .012, W], [ex - .8, ry + .05, W], [ex - .8, ry + .05, -W]], null, IN);
    const sv = canvasTex(512, 28, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'italic 800 25px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RING FREI!', w / 2, h / 2 + 1); }, { repeat: false }), sm = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.95, .05), new THREE.MeshBasicMaterial({ map: sv })); sm.rotation.y = -Math.PI / 2; sm.position.set(ex + .55, ry - .012, 0); group.add(sm);
    wp = [ex + .56, ey - .27, ez]; tilt = 0.32; R = .16;
  } else if (v.body === 'formula') {
    for (const z of [-1, 1]) { bar([ex + .5, ey - .17, z * .3], [ex - .4, ey - .12, z * .34], .045, '#15171a'); g.box(ex + .68, ey - .16, z * .62, .05, .1, .2, IN); }
    bar([ex + .5, ey - .17, -.3], [ex + .62, ey - .16, 0], .04, '#15171a'); bar([ex + .5, ey - .17, .3], [ex + .62, ey - .16, 0], .04, '#15171a');
    bar([ex + .85, ey - .2, 0], [ex + .52, ey + .13, 0], .017, '#101214'); // Halo
    let p = null; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * Math.PI, q = [ex - .1 + Math.cos(a) * .62, ey + .135 + .02 * Math.cos(a), Math.sin(a) * .36]; if (p) bar(p, q, .026, '#101214'); p = q; }
    g.box(ex + .3, ey - .5, 0, 1.0, .1, .6, C('#0e1012')); wp = [ex + .5, ey - .235, 0]; tilt = 0.2; R = .125;
  } else {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .44, .17, 20, 1, true, Math.PI * .5 - 1.0, 2.0), new THREE.MeshStandardMaterial({ color: '#cfe6ee', transparent: true, opacity: .22, roughness: .05, side: THREE.DoubleSide })); w.position.set(ex + .25, ey - .1, 0); group.add(w); g.box(ex + .55, ey - .27, 0, .05, .16, .5, C('#3a3d40')); for (const z of [-.14, 0, .14]) { const d = new THREE.Mesh(new THREE.CircleGeometry(.045, 16), new THREE.MeshLambertMaterial({ color: '#0c0d0e' })); d.rotation.y = -Math.PI / 2; d.position.set(ex + .52, ey - .25, z); group.add(d); }
    g.box(ex + .1, ey - .6, 0, 1.0, .1, .66, C('#0e1012')); wp = [ex + .46, ey - .27, 0]; tilt = 0.3; R = .165;
  }
  if (g.i.length) group.add(new THREE.Mesh(g.build(true), lit));
  // Lenkrad: Ebene YZ, dreht um X
  const piv = new THREE.Group(), whl = new THREE.Group(); piv.position.set(...wp); piv.rotation.z = tilt; piv.add(whl); group.add(piv);
  const old = !!SHAPE[v.body]?.old, thin = v.body === 'cigar' || old, dm = new THREE.MeshLambertMaterial({ color: v.body === 'cigar' ? '#5a3a22' : old ? '#2a2421' : '#191b1e' }), gm = new THREE.MeshLambertMaterial({ color: '#c9cdd2' });
  if (thin) { const t = new THREE.Mesh(new THREE.TorusGeometry(R, .013, 8, 28), dm); t.rotation.y = Math.PI / 2; whl.add(t); for (const a of old ? [1.9, -1.9] : [0, 2.1, 4.2]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.008, R, .022), gm); s.position.set(0, Math.cos(a) * R / 2, Math.sin(a) * R / 2); s.rotation.x = a; whl.add(s); } }
  else { const t = new THREE.Mesh(new THREE.TorusGeometry(R, .017, 8, 28), dm); t.rotation.y = Math.PI / 2; t.scale.set(1, .78, 1); whl.add(t); const b = new THREE.Mesh(new THREE.BoxGeometry(.03, R * 1.05, R * 1.55), dm); whl.add(b); }
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(.032, 10, 8), new THREE.MeshLambertMaterial({ color })); h.scale.set(1, 1.25, .8); h.position.set(-.012, .01, s * R); whl.add(h); const arm = new THREE.Mesh(new THREE.CylinderGeometry(.024, .036, .34, 8), new THREE.MeshLambertMaterial({ color: '#24282d' })); arm.position.set(-.17, -.11, s * R * 1.12); arm.rotation.z = -1.05; whl.add(arm); }
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 144; const ctx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(thin ? .001 : R * 1.25, R * .72), new THREE.MeshBasicMaterial({ map: tex })); scr.rotation.y = -Math.PI / 2; scr.position.x = -.018; scr.position.y = .012; whl.add(scr);
  const draw = d => {
    ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, 256, 144); for (let i = 0; i < 12; i++) { ctx.fillStyle = d.rev * 14 - 2 > i ? (i < 5 ? '#27e05a' : i < 9 ? '#ff3b2f' : '#4da3ff') : '#1b2026'; ctx.fillRect(8 + i * 20.2, 6, 16, 13); }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '800 100px "Barlow Condensed",sans-serif'; ctx.fillText(d.gear, 128, 108); ctx.font = '700 44px "Barlow Condensed",sans-serif'; ctx.fillText(d.kmh, 45, 72); ctx.font = '600 20px "Barlow Condensed",sans-serif'; ctx.fillStyle = '#9aa4ae'; ctx.fillText('km/h', 45, 94); ctx.fillText(d.lapTxt, 210, 50); ctx.fillStyle = d.delta > 0 ? '#ff6a5e' : '#3fe070'; ctx.font = '700 32px "Barlow Condensed",sans-serif'; ctx.fillText(d.delta == null ? '–' : (d.delta > 0 ? '+' : '−') + Math.abs(d.delta).toFixed(2), 210, 86); ctx.fillStyle = '#ffd400'; ctx.font = '600 22px "Barlow Condensed",sans-serif'; ctx.fillText(d.time, 128, 136); tex.needsUpdate = true;
  };
  return { group, wheel: whl, draw, dispose() { group.traverse(o => { o.geometry?.dispose(); if (o.userData.keep) return; o.material?.map?.dispose(); o.material?.dispose(); }); } };
}

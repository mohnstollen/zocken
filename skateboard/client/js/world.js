// Landschaft, Straße und alles, was am Rand steht – aus den Streckendaten erzeugt.
import * as THREE from 'three';
import { DS, START, SHOULDER, ITEMS, rng } from '/shared/track.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, C = c => new THREE.Color(c);
export const QUALITY = { niedrig: { px: 1, shadow: 0, props: 0.45, far: 420 }, mittel: { px: 1.5, shadow: 1024, props: 0.8, far: 650 }, hoch: { px: 2, shadow: 2048, props: 1.2, far: 900 } };
const THEME = {
  wein: { sky: ['#4f7fc4', '#ffd9a0'], fog: '#f2d3a8', sun: '#ffd9a6', sunAt: [-0.8, 0.5, 0.6], amb: 1.5, ground: ['#7f9a3c', '#a9ae4e'], rock: '#8c7a55', rise: 0.28, props: 'baum', extra: 'busch', density: 260, vines: true },
  insel: { sky: ['#1583d8', '#c8f1f7'], fog: '#c5ebf2', sun: '#fff4dc', sunAt: [0.6, 1, 0.3], amb: 1.9, ground: ['#7fb04c', '#d9c98a'], rock: '#e2d2a2', rise: -0.32, sea: '#14a3bd', props: 'palme', extra: 'busch', density: 420 },
  herbst: { sky: ['#6f9cc4', '#f3e6cf'], fog: '#e8d8bf', sun: '#ffe2b4', sunAt: [0.7, 0.7, -0.3], amb: 1.6, ground: ['#8a7a35', '#a8692c'], rock: '#7b6a50', rise: 0.3, props: 'baum', extra: 'tanne', density: 1000, crowns: ['#d9731f', '#e3a11f', '#b8391f', '#c98a2b', '#8f9a35'] },
  canyon: { sky: ['#2c86cf', '#f7dcb8'], fog: '#efcda5', sun: '#fff0d0', sunAt: [-0.5, 0.9, -0.4], amb: 1.6, ground: ['#c96f3d', '#dc9257'], rock: '#a94a2a', rise: 0.85, steps: 7, props: 'kaktus', extra: 'fels', density: 330 },
  stadt: { sky: ['#070b1e', '#2a2a55'], fog: '#1a1d3d', sun: '#8fa3e6', sunAt: [0.4, 1, 0.5], amb: 2.2, ground: ['#3d4148', '#484b52'], rock: '#3d4148', rise: 0.03, night: true, props: 'haus', density: 0 },
  alpen: { sky: ['#2a7bd1', '#d8eefa'], fog: '#d2e7f2', sun: '#fff6e2', sunAt: [0.5, 0.9, 0.6], amb: 1.8, ground: ['#5f9c49', '#83b45b'], rock: '#8d8e8a', rise: 0.45, snow: true, props: 'tanne', extra: 'fels', density: 900 },
};
// mehrere Grundformen mit Farbe zu einer Geometrie verschmelzen (ein Zeichenaufruf je Art)
function merge(parts) {
  const pos = [], nor = [], col = []; for (const [g0, c] of parts) { const g = g0.index ? g0.toNonIndexed() : g0, k = C(c); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(k.r, k.g, k.b); g.dispose(); g0.dispose(); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return o;
}
const cone = (r, h, y, n = 7) => new THREE.ConeGeometry(r, h, n).translate(0, y, 0), stem = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0), blob = (r, x, y, z, sy = 1) => new THREE.IcosahedronGeometry(r, 1).scale(1, sy, 1).translate(x, y, z), box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const SHAPE = {
  tanne: () => merge([[stem(0.16, 0.24, 1.4), '#5d4630'], [cone(1.7, 3, 2.5), '#2f6b3c'], [cone(1.3, 2.6, 4.1), '#37794a'], [cone(0.85, 2.2, 5.6), '#418654']]),
  baum: () => merge([[stem(0.16, 0.26, 2.4), '#5b4433'], [blob(1.6, 0, 3.6, 0, 0.9), '#ffffff'], [blob(1.1, 0.9, 4.3, 0.4), '#f1f1f1'], [blob(1, -0.8, 4.2, -0.5), '#dddddd']]),
  palme: () => { const p = [[stem(0.14, 0.24, 5.6), '#9a7a52']]; for (let i = 0; i < 8; i++) p.push([new THREE.ConeGeometry(0.42, 2.8, 4).scale(1, 1, 0.22).rotateX(Math.PI / 2 + 0.5).translate(0, 5.3, 1.25).rotateY(i * 0.785), i % 2 ? '#3f9a4a' : '#58b356']); p.push([blob(0.22, 0.2, 5.3, 0.1), '#6b4a2a']); return merge(p); },
  busch: () => merge([[blob(0.8, 0, 0.45, 0, 0.75), '#4f9444'], [blob(0.55, 0.7, 0.35, 0.2, 0.8), '#66a84e'], [blob(0.12, 0.3, 1.02, 0.3), '#ff5f8f'], [blob(0.12, -0.35, 0.98, 0.2), '#ffd23c']]),
  kaktus: () => merge([[stem(0.26, 0.3, 3.2, 8), '#4d8a4c'], [stem(0.17, 0.17, 1.2, 7).translate(0.75, 1.5, 0), '#569655'], [box(0.8, 0.28, 0.28, 0.4, 1.5, 0), '#569655'], [stem(0.15, 0.15, 0.9, 7).translate(-0.65, 1.9, 0), '#569655'], [box(0.7, 0.24, 0.24, -0.35, 1.9, 0), '#569655']]),
  fels: () => merge([[new THREE.DodecahedronGeometry(1.1).scale(1.2, 0.8, 1).translate(0, 0.4, 0), '#ffffff'], [new THREE.DodecahedronGeometry(0.6).translate(1.1, 0.2, 0.5), '#dddddd']]),
  rebe: () => merge([[box(0.08, 1.3, 0.08, 0, 0.65, 0), '#6b5236'], [box(0.5, 0.8, 3.2, 0, 1.15, 0), '#4c8a36'], [box(0.62, 0.35, 2.9, 0, 0.85, 0), '#3d7430'], [blob(0.13, 0.32, 0.72, 0.8), '#5a2a6b'], [blob(0.13, -0.32, 0.74, -0.7), '#5a2a6b']]),
  haus: () => merge([[box(9, 1, 8, 0, 0.5, 0), '#ffffff'], [new THREE.CylinderGeometry(0.01, 6.4, 0.45, 4, 1).rotateY(Math.PI / 4).scale(1.05, 1, 0.94).translate(0, 1.22, 0), '#a5503c']]),
  laterne: () => merge([[stem(0.06, 0.09, 4.6), '#30363d'], [box(0.12, 0.1, 1.5, 0, 4.6, 0.6), '#30363d']]),
  mensch: () => merge([[stem(0.2, 0.17, 0.75), '#2c3a4c'], [stem(0.2, 0.24, 0.65).translate(0, 0.72, 0), '#ffffff'], [blob(0.15, 0, 1.55, 0), '#e0ab86'], [box(0.1, 0.6, 0.1, 0.3, 1.6, 0), '#ffffff'], [box(0.1, 0.6, 0.1, -0.3, 1.6, 0), '#ffffff']]),
};
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export class World {
  constructor(tr, q) { this.tr = tr; this.q = q; this.t = THEME[tr.theme]; this.night = !!this.t.night; this.group = new THREE.Group(); this.rnd = rng(tr.seed || tr.n); this.fx = []; this.fog = new THREE.Fog(this.t.fog, this.night ? 30 : 90, q.far); this.sunDir = new THREE.Vector3(...this.t.sunAt).normalize(); }
  mesh(g, m, cast = false, rec = true) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = rec; this.group.add(o); return o; }
  build() { this.lights(); this.terrain(); this.road(); this.rails(); this.items(); this.gates(); this.scenery(); return this; }

  lights() {
    const t = this.t; this.group.add(new THREE.HemisphereLight(t.sky[1], t.ground[0], t.amb)); const s = this.sun = new THREE.DirectionalLight(t.sun, this.night ? 0.7 : 2.6);
    if (this.q.shadow) { s.castShadow = true; s.shadow.mapSize.set(this.q.shadow, this.q.shadow); const c = s.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 5; c.far = 160; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; } this.group.add(s, s.target);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C(t.sky[0]) }, b: { value: C(t.sky[1]) }, f: { value: C(t.fog) }, d: { value: this.sunDir }, g: { value: C(this.night ? '#dfe6ff' : t.sun) }, n: { value: this.night ? 1 : 0 } },
      vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p;uniform vec3 a,b,f,d,g;uniform float n;float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}
        void main(){float y=max(p.y,0.);vec3 c=mix(f,b,smoothstep(0.,.14,y));c=mix(c,a,smoothstep(.06,.65,y));float s=max(dot(normalize(p),d),0.);c+=g*(smoothstep(.9994,.9998,s)+pow(s,28.)*.28*(1.-n*.7));if(n>.5){vec3 q=floor(p*170.);c+=step(.9975,h(q))*.8*smoothstep(.05,.3,y);}gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }` })); this.sky.renderOrder = -1; this.group.add(this.sky);
    // ferne Berge im Dunst
    if (!t.sea) { const g = new THREE.ConeGeometry(1, 1, 5), n = 26, m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: C(t.fog).lerp(C(this.night ? '#05070f' : t.rock), 0.28), fog: false }), n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const w = i / n * 6.283, h = 120 + this.rnd() * 190; M.makeRotationY(this.rnd() * 6).scale(new THREE.Vector3(110 + this.rnd() * 90, h, 110 + this.rnd() * 90)).setPosition(Math.cos(w) * 900, h / 2 - 90, Math.sin(w) * 900); m.setMatrixAt(i, M); } m.frustumCulled = false; this.far = m; this.group.add(m); }
  }
  // Abstand zur Straße und geglättete Höhe an einer Stelle
  near(x, z) { const tr = this.tr; let best = 1e9, w = 0, h = 0, low = 1e9; for (let i = 0; i < tr.n; i += 2) { const dx = x - tr.x[i], dz = z - tr.z[i], d = dx * dx + dz * dz; if (d < best) best = d; const k = 1 / (d * d + 1); w += k; h += k * tr.y[i]; if (d < 324 && tr.y[i] < low) low = tr.y[i]; } return { d: Math.sqrt(best), h: h / w, low }; }
  terrain() {
    const tr = this.tr, t = this.t, cell = 6, pad = 140, x0 = Math.min(...tr.x) - pad, z0 = Math.min(...tr.z) - pad, nx = Math.ceil((Math.max(...tr.x) + pad - x0) / cell) + 1, nz = Math.ceil((Math.max(...tr.z) + pad - z0) / cell) + 1, H = new Float32Array(nx * nz), D = new Float32Array(nx * nz), ph = [0, 1, 2, 3].map(() => this.rnd() * 6);
    const noise = (x, z) => 0.5 + 0.25 * Math.sin(x / 37 + ph[0] + Math.sin(z / 51)) + 0.25 * Math.sin(z / 43 + ph[1] + Math.sin(x / 29 + ph[2]));
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * cell, z = z0 + j * cell, n = this.near(x, z), o = Math.max(0, n.d - 18); let y;
      if (n.low < 1e8) y = n.low - 0.5 - n.d * 0.03; else { let r = o * t.rise * (0.35 + 1.1 * noise(x, z)); if (t.steps) r = Math.floor(r / t.steps) * t.steps + clamp((r % t.steps) / t.steps * 3 - 2, 0, 1) * t.steps; y = n.h - 0.7 + r + (noise(z * 3, x * 3) - 0.5) * Math.min(3, o * 0.15); }
      if (t.sea) y = Math.max(y, -26); H[j * nx + i] = y; D[j * nx + i] = n.d;
    }
    this.field = { H, D, x0, z0, nx, nz, cell }; const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), idx = [], A = C(t.ground[0]), B = C(t.ground[1]), R = C(t.rock), S = C('#f6fafc'), k = C(0);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const o = j * nx + i, y = H[o], sl = Math.hypot(H[j * nx + Math.min(nx - 1, i + 1)] - y, H[Math.min(nz - 1, j + 1) * nx + i] - y) / cell; pos.set([x0 + i * cell, y, z0 + j * cell], o * 3);
      k.copy(A).lerp(B, noise(x0 + i * 40, z0 + j * 47)).lerp(R, clamp((sl - 0.55) * 1.8, 0, 1)); if (t.snow) k.lerp(S, clamp((D[o] - 85) / 40 + noise(i * 50, j * 50) - 0.5, 0, 1)); if (t.sea) k.lerp(R, clamp((6 - y) / 4, 0, 1)); const v = 0.92 + this.rnd() * 0.16; col.set([k.r * v, k.g * v, k.b * v], o * 3);
      if (i && j) idx.push(o - nx - 1, o - 1, o, o - nx - 1, o, o - nx);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); this.mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    const flat = this.mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), t.sea ? new THREE.MeshStandardMaterial({ color: t.sea, roughness: 0.25, metalness: 0.1 }) : new THREE.MeshLambertMaterial({ color: t.ground[0] }), false, false); flat.position.set(tr.x[tr.n >> 1], t.sea ? -4 : -30, tr.z[tr.n >> 1]);
  }
  ground(x, z) { const f = this.field, u = clamp((x - f.x0) / f.cell, 0, f.nx - 1.001), v = clamp((z - f.z0) / f.cell, 0, f.nz - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * f.nx + i, H = f.H; return a > b ? H[o] + (H[o + 1] - H[o]) * a + (H[o + 1 + f.nx] - H[o + 1]) * b : H[o] + (H[o + f.nx + 1] - H[o + f.nx]) * a + (H[o + f.nx] - H[o]) * b; }

  // Band entlang der Strecke; prof: [[Querversatz, Höhe, u, Farbe?], …] von links nach rechts
  ribbon(prof, vlen, colorAt = null, from = 0, to = this.tr.n - 1) {
    const tr = this.tr, m = prof.length, pos = [], uv = [], col = [], idx = [], p = {};
    for (let i = from; i <= to; i++) for (let q = 0; q < m; q++) { const [d, h, u] = prof[q]; tr.pos(i * DS, d, p); pos.push(p.x, p.y + h, p.z); uv.push(u, i * DS / vlen); if (colorAt) { const c = colorAt(i, q); col.push(c.r, c.g, c.b); } if (i > from && q) { const a = (i - from) * m + q; idx.push(a - 1, a - m - 1, a - m, a - 1, a - m, a); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (colorAt) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  road() {
    const w = this.tr.half, o = w + SHOULDER, t = this.t, r = this.rnd, base = this.night ? '#4a4e57' : '#60646a', cob = this.tr.theme === 'stadt';
    const asphalt = tex(512, 1024, (c, W, H) => {
      c.fillStyle = base; c.fillRect(0, 0, W, H);
      if (cob) for (let y = 0; y < H; y += 16) for (let x = -(y / 16 % 2) * 10; x < W; x += 20) { const g = 88 + r() * 34 | 0; c.fillStyle = `rgb(${g},${g + 2},${g + 10})`; c.fillRect(x + 1, y + 1, 18, 14); }
      else { for (let i = 0; i < 14000; i++) { const g = 70 + r() * 70 | 0; c.fillStyle = `rgba(${g},${g},${g + 4},.35)`; c.fillRect(r() * W, r() * H, 2, 2); } c.strokeStyle = 'rgba(35,37,40,.55)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); let x = r() * W, y = r() * H; c.moveTo(x, y); for (let j = 0; j < 7; j++) c.lineTo(x += (r() - 0.5) * 50, y += r() * 32); c.stroke(); } }
      c.fillStyle = 'rgba(245,243,232,.9)'; c.fillRect(12, 0, 9, H); c.fillRect(W - 21, 0, 9, H); if (!cob) for (let y = 0; y < H; y += 512) c.fillRect(W / 2 - 5, y, 10, 256);
    }); asphalt.wrapT = THREE.RepeatWrapping;
    this.mesh(this.ribbon([[w, 0.02, 0], [0, 0.05, 0.5], [-w, 0.02, 1]], 16), new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.9 }));
    const G = C(t.ground[1]).lerp(C(t.rock), 0.35), E = C(t.ground[0]), side = s => this.mesh(this.ribbon(s > 0 ? [[o + 4, -5, 0], [o + 0.8, -0.3, 0], [o, 0, 0], [w - 0.02, 0.015, 1]] : [[0.02 - w, 0.015, 0], [-o, 0, 1], [-o - 0.8, -0.3, 1], [-o - 4, -5, 1]], 4, (i, q) => (s > 0 ? q > 1 : q < 2) ? G : E), new THREE.MeshLambertMaterial({ vertexColors: true })); side(1); side(-1);
  }
  rails() { // Leitplanke, in Kurven außen rot-weiß
    const o = this.tr.half + SHOULDER, k = this.tr.k, red = C('#e0332b'), white = C('#f7f4ec'), grey = C(this.night ? '#77808c' : '#b9bfc2'), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide });
    for (const s of [1, -1]) { const g = this.ribbon([[s * o, 0.28, 0], [s * o, 0.72, 1]], 2, i => { let m = 0; for (let j = -4; j <= 4; j++) m = Math.max(m, -s * (k[i + j] || 0)); return m > 0.014 ? (i >> 1) % 2 ? red : white : grey; }); this.mesh(g, mat, true); }
    const n = Math.floor(this.tr.n / 2) * 2, posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), new THREE.MeshLambertMaterial({ color: '#7b8287' }), n), M = new THREE.Matrix4(), p = {}; for (let i = 0; i < n; i++) { this.tr.pos((i >> 1) * 4, (i & 1 ? 1 : -1) * (o + 0.07), p); M.makeTranslation(p.x, p.y + 0.35, p.z); posts.setMatrixAt(i, M); } this.group.add(posts);
    // Kurventafeln
    const arrow = tex(256, 128, (c) => { c.fillStyle = '#e0332b'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#fff'; for (const x of [10, 90, 170]) { c.beginPath(); c.moveTo(x, 10); c.lineTo(x + 36, 10); c.lineTo(x + 76, 64); c.lineTo(x + 36, 118); c.lineTo(x, 118); c.lineTo(x + 40, 64); c.fill(); } }), flip = arrow.clone(); flip.wrapS = THREE.RepeatWrapping; flip.repeat.x = -1; const geo = new THREE.PlaneGeometry(2.6, 1.3), mats = [arrow, flip].map(map => new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }));
    for (let i = 10, last = -99; i < this.tr.finish / DS; i++) if (Math.abs(k[i]) > 0.02 && i - last > 5) { last = i; const L = k[i] > 0, m = this.mesh(geo, mats[L ? 1 : 0], false, false); this.tr.pos(i * DS, (L ? -1 : 1) * (o + 0.5), p); m.position.set(p.x, p.y + 1.55, p.z); m.rotation.y = p.h + Math.PI + (L ? 0.9 : -0.9); }
  }
  items() {
    const p = {}, std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }), flat = (w, l, map, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: y })); m.receiveShadow = true; return m; };
    const pf = tex(128, 192, (c, W, H) => { c.fillStyle = '#ff5a3c'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe14a'; for (const y of [8, 70, 132]) { c.beginPath(); c.moveTo(W / 2, y); c.lineTo(W - 10, y + 40); c.lineTo(W - 10, y + 56); c.lineTo(W / 2, y + 18); c.lineTo(10, y + 56); c.lineTo(10, y + 40); c.fill(); } }), r = this.rnd;
    const kies = tex(256, 256, (c, W) => { for (let i = 0; i < 1500; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * W * 0.48, g = 120 + r() * 90 | 0; c.fillStyle = `rgb(${g + 20},${g + 5},${g - 25})`; c.beginPath(); c.arc(W / 2 + Math.cos(a) * d, W / 2 + Math.sin(a) * d, 2 + r() * 4, 0, 7); c.fill(); } });
    const loch = tex(128, 128, c => { c.fillStyle = '#8a8d90'; c.beginPath(); c.ellipse(64, 64, 62, 56, 0, 0, 7); c.fill(); c.fillStyle = '#17181a'; c.beginPath(); c.ellipse(64, 66, 50, 44, 0.2, 0, 7); c.fill(); });
    const wedge = new THREE.BufferGeometry(), W = ITEMS.rampe.hw, L = ITEMS.rampe.len, T = 0.6, q = (...v) => [v[0], v[1], v[2], v[0], v[2], v[3]].flat(), a = [W, 0, 0], b = [-W, 0, 0], c = [-W, T, L], d = [W, T, L], e = [W, 0, L], f = [-W, 0, L]; wedge.setAttribute('position', new THREE.Float32BufferAttribute([...q(a, d, c, b), ...q(d, e, f, c), ...a, ...e, ...d, ...b, ...c, ...f], 3)); wedge.setAttribute('uv', new THREE.Float32BufferAttribute([1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, ...Array(24).fill(0)], 2)); wedge.computeVertexNormals();
    const wood = tex(128, 128, (x) => { x.fillStyle = '#c89a5f'; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(80,50,20,.4)'; for (let i = 0; i < 128; i += 16) x.fillRect(0, i, 128, 2); x.fillStyle = '#ffe14a'; x.fillRect(0, 0, 128, 12); x.fillStyle = '#2fb8a6'; for (const y of [96, 62]) { x.beginPath(); x.moveTo(64, y - 34); x.lineTo(104, y); x.lineTo(104, y + 14); x.lineTo(64, y - 18); x.lineTo(24, y + 14); x.lineTo(24, y); x.fill(); } });
    const rampM = new THREE.MeshStandardMaterial({ map: wood, side: THREE.DoubleSide, roughness: 0.8 }), coneG = merge([[new THREE.ConeGeometry(0.16, 0.62, 12).translate(0, 0.34, 0), '#ff6a1f'], [new THREE.CylinderGeometry(0.075, 0.105, 0.14, 12).translate(0, 0.36, 0), '#ffffff'], [box(0.42, 0.05, 0.42, 0, 0.025, 0), '#e2570f']]), coneM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
    this.cones = []; this.tr.items.forEach((it, i) => {
      const I = ITEMS[it.t], g = it.t === 'rampe' ? new THREE.Mesh(wedge, rampM) : it.t === 'huetchen' ? new THREE.Mesh(coneG, coneM) : flat(I.hw * 2, I.len, { pfeil: pf, kies, loch }[it.t], it.t === 'pfeil' ? 0.45 : 0); if (it.t === 'rampe' || it.t === 'huetchen') g.castShadow = true;
      this.tr.pos(it.s + (it.t === 'rampe' ? 0 : I.len / 2), it.d, p); g.position.set(p.x, p.y + (it.t === 'rampe' ? 0.03 : 0.07), p.z); g.rotation.order = 'YXZ'; g.rotation.y = p.h; g.rotation.x = Math.atan(this.tr.grade(it.s)); if (it.t !== 'rampe' && it.t !== 'huetchen') g.rotation.y += Math.PI, g.rotation.x *= -1; this.group.add(g); if (it.t === 'huetchen') this.cones.push({ g, s: it.s, d: it.d, home: g.position.clone(), rot: g.rotation.clone(), v: null });
    });
  }
  knock(c, v, h) { c.v = new THREE.Vector3(Math.sin(h) * v * 0.7 + (Math.random() - 0.5) * 4, 3 + Math.random() * 2, Math.cos(h) * v * 0.7 + (Math.random() - 0.5) * 4); c.floor = c.g.position.y - 1.2; c.spin = 6 + Math.random() * 8; }
  reset() { for (const c of this.cones) { c.v = null; c.g.visible = true; c.g.position.copy(c.home); c.g.rotation.copy(c.rot); } }
  gates() {
    const p = {}, gate = (s, text, bg, fg) => { const w = this.tr.half + SHOULDER + 0.4, g = new THREE.Group(), t = tex(1024, 128, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); const n = 8; for (let x = 0; x < W; x += H / n) for (let y = 0; y < 2; y++) if ((x / (H / n) + y) % 2) { c.fillStyle = fg; c.fillRect(x, y * H / n, H / n, H / n); c.fillRect(x, H - (y + 1) * H / n, H / n, H / n); } c.fillStyle = fg; c.font = '72px Bungee'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 4); });
      const plate = side => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, w / 4), new THREE.MeshBasicMaterial({ map: t })); m.position.set(0, 5, side * 0.12); if (side < 0) m.rotation.y = Math.PI; g.add(m); }; plate(1); plate(-1); for (const x of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6, 10), new THREE.MeshLambertMaterial({ color: fg })); m.position.set(x * w, 2.9, 0); m.castShadow = true; g.add(m); } this.tr.pos(s, 0, p); g.position.set(p.x, p.y, p.z); g.rotation.y = p.h; this.group.add(g); };
    gate(START, 'START', '#ffc928', '#10262e'); gate(this.tr.finish, 'ZIEL', '#f7f4ec', '#10262e');
    const line = tex(256, 32, (c) => { for (let x = 0; x < 32; x++) for (let y = 0; y < 4; y++) { c.fillStyle = (x + y) % 2 ? '#111' : '#fff'; c.fillRect(x * 8, y * 8, 8, 8); } }); for (const s of [START, this.tr.finish]) { const m = this.mesh(new THREE.PlaneGeometry(this.tr.half * 2, 1.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: line, polygonOffset: true, polygonOffsetFactor: -3 })); this.tr.pos(s, 0, p); m.position.set(p.x, p.y + 0.08, p.z); m.rotation.order = 'YXZ'; m.rotation.set(Math.atan(this.tr.grade(s)), p.h, 0); }
  }
  scenery() {
    const t = this.t, tr = this.tr, r = this.rnd, p = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), list = {}, w = tr.half + SHOULDER, put = (k, x, y, z, rot, sx, sy = sx, sz = sx, c = '#ffffff') => { M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(up, rot), new THREE.Vector3(sx, sy, sz)); (list[k] ||= []).push([M.clone(), C(c)]); };
    const nearest = (x, z) => { let m = 1e9; for (let i = 0; i < tr.n; i += 2) m = Math.min(m, (tr.x[i] - x) ** 2 + (tr.z[i] - z) ** 2); return Math.sqrt(m); };
    for (let i = 0; i < t.density * this.q.props; i++) { // Pflanzen und Felsen
      const s = r() * tr.length, d = (r() < 0.5 ? 1 : -1) * (w + 3.5 + r() ** 1.6 * 85); tr.pos(s, d, p);
      if (nearest(p.x, p.z) < w + 2.6) continue; const y = this.ground(p.x, p.z); if (t.sea && y < 1) continue; const k = r() < 0.2 ? t.extra : t.props, S = 0.75 + r() * 0.7;
      put(k, p.x, y - 0.15, p.z, r() * 6.3, S, S * (0.85 + r() * 0.35), S, k === 'baum' ? (t.crowns || ['#5f9a3a', '#77a844'])[Math.floor(r() * (t.crowns?.length || 2))] : k === 'fels' ? t.rock : C('#ffffff').multiplyScalar(0.82 + r() * 0.3));
    }
    if (t.vines) for (let i = 0, n = 46 * this.q.props; i < n; i++) { // Weinberge: Reihen quer zur Straße
      const s = (i + r()) / n * tr.length, sd = r() < 0.5 ? -1 : 1, base = tr.pos(s, 0, {}).h + Math.PI / 2, cols = 6 + r() * 5 | 0, rows = 7 + r() * 6 | 0; tr.pos(s, sd * (w + 7), p); const x0 = p.x, z0 = p.z, ox = Math.sin(base) * sd, oz = Math.cos(base) * sd, ax = Math.cos(base), az = -Math.sin(base);
      for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) { const x = x0 + ox * a * 3.3 + ax * (b - cols / 2) * 2.5, z = z0 + oz * a * 3.3 + az * (b - cols / 2) * 2.5; if (nearest(x, z) < w + 3.2) continue; put('rebe', x, this.ground(x, z) - 0.2, z, base, 1, 0.9 + r() * 0.25, 1, C('#ffffff').multiplyScalar(0.85 + r() * 0.3)); }
    }
    const glow = [];
    if (t.props === 'haus') { const walls = ['#d9b38a', '#c98f74', '#b7c0b0', '#d8cfb4', '#a7b3c4', '#cfa0a0']; for (let s = 6; s < tr.length; s += 11) for (const sd of [1, -1]) { const h = 7 + r() * 7, d = sd * (w + 6.2); tr.pos(s, d, p); if (nearest(p.x, p.z) < w + 5.6) continue; const y = Math.min(this.ground(p.x, p.z), p.y) - 2; put('haus', p.x, y, p.z, p.h + Math.PI / 2, 1, h + 2, 1, walls[Math.floor(r() * walls.length)]); const a = p.h, ox = Math.cos(a) * -sd, oz = -Math.sin(a) * -sd; for (let f = 1.6; f < h - 1.6; f += 2.6) for (const u of [-2.8, 0, 2.8]) if (r() < 0.62) glow.push([p.x + ox * 4.05 + Math.sin(a) * u, y + 2 + f, p.z + oz * 4.05 + Math.cos(a) * u, a + (sd > 0 ? -1 : 1) * Math.PI / 2]); } }
    if (this.night) { const lamps = []; for (let s = 4, k = 0; s < tr.length; s += 24, k++) { const sd = k % 2 ? 1 : -1; tr.pos(s, sd * (w + 0.4), p); put('laterne', p.x, p.y - 0.2, p.z, p.h - sd * Math.PI / 2, 1); const q = tr.pos(s, sd * (w - 0.8), {}); lamps.push([q.x, q.y + 4.3, q.z, p.h, Math.atan(tr.grade(s))]); }
      const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe2a0' }), lamps.length), pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, map: tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,200,120,.95)'); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }) }), lamps.length); const eu = new THREE.Euler(0, 0, 0, 'YXZ'); lamps.forEach(([x, y, z, h, g], i) => { bulbs.setMatrixAt(i, M.makeTranslation(x, y, z)); pool.setMatrixAt(i, M.makeRotationFromEuler(eu.set(g, h, 0)).setPosition(x, y - 4.15, z)); }); this.group.add(bulbs, pool);
      if (glow.length) { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), glow.length); glow.forEach(([x, y, z, a], i) => { m.setMatrixAt(i, M.makeRotationY(a).setPosition(x, y, z)); m.setColorAt(i, C(['#ffd37a', '#ffb765', '#ffe9b8', '#8fb7e8'][i * 7 % 4])); }); this.group.add(m); } }
    for (const s0 of [START, tr.finish]) for (let i = 0; i < 34; i++) { const sd = i % 2 ? 1 : -1; tr.pos(s0 - 14 + r() * 30, sd * (w + 0.7 + r() * 0.5), p); put('mensch', p.x, p.y - 0.05, p.z, p.h - sd * Math.PI / 2 + r() - 0.5, 0.9 + r() * 0.2, undefined, undefined, ['#ff5a3c', '#ffc928', '#2fb8a6', '#4a7dff', '#f2f2ee', '#c34bd6'][i % 6]); }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }); for (const [k, l] of Object.entries(list)) { const m = new THREE.InstancedMesh(SHAPE[k](), mat, l.length); l.forEach(([a, c], i) => { m.setMatrixAt(i, a); m.setColorAt(i, c); }); m.castShadow = k !== 'mensch'; m.receiveShadow = k === 'haus'; m.frustumCulled = false; this.group.add(m); }
  }
  update(dt, focus) { this.sky.position.copy(focus); if (this.far) this.far.position.set(focus.x, focus.y, focus.z); this.sun.position.copy(focus).addScaledVector(this.sunDir, 70); this.sun.target.position.copy(focus);
    for (const c of this.cones) if (c.v && c.g.visible) { c.v.y -= 9.8 * dt; c.g.position.addScaledVector(c.v, dt); c.g.rotation.x += c.spin * dt; c.g.rotation.z += c.spin * 0.6 * dt; if (c.g.position.y < c.floor) c.g.visible = false; } }
  dispose() { this.group.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } o.dispose?.(); }); this.group.removeFromParent(); }
}

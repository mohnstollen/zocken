// Die sichtbare Landkarte: Gelände, Gewässer, Wege, Orte, Bewegung und Kamera
import * as THREE from 'three';
import { LAND } from './land.js';
import { Kit, mix, rng } from './kit.js';
import { modell } from './modelle.js';
import { groesse, plaetze, feld, imSee, KM } from './karte.js';
import { sehenswert } from './sehenswert.js';

const FARBEN = {
  f: { tisch: '#b9c8b4', acker: ['#a9b85a', '#b8b862', '#9fb554'], wald: '#3f7a3c', fern: '#dfe6cf' }, m: { tisch: '#d9c9a0', acker: ['#a8b952', '#c9b95c', '#94b04c', '#d2c06a'], wald: '#4b8440', fern: '#efe3c2' },
  i: { tisch: '#b9b0a0', acker: ['#a9ad54', '#c6b25a', '#90a04c', '#b9a558'], haeuser: '#b3a68c', wald: '#4a7a42', fern: '#ddd5c6' }, d: { tisch: '#aeb9b8', acker: ['#b6b25a', '#cdbb62', '#9aa952', '#c3a95a'], haeuser: '#b4ac98', wald: '#4d7d48', fern: '#d5dcd8' },
  g: { tisch: '#a9cbd6', acker: ['#9fbe55', '#d3c863', '#86b04e', '#bcc65c', '#e0d45a'], haeuser: '#bdb49e', wald: '#4c8a45', fern: '#dcedf0' },
};
const BODEN = 1.5, WASSER = '#4b9fc9', V = new THREE.Vector3(), HELL = new THREE.Color();
const klemme = (v, a, b) => Math.max(a, Math.min(b, v)), glatt = t => t * t * (3 - 2 * t);
const versatz = (m, n) => { m.polygonOffset = true; m.polygonOffsetFactor = -n; m.polygonOffsetUnits = -n * 2; return m; };

/** Material, dessen Instanzen versetzt aus dem Boden wachsen (uGrow 0 → 1) */
export function wachs(M, grow, opt) {
  const m = new M(opt); m.onBeforeCompile = s => { s.uniforms.uGrow = grow; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGrow;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat gD = fract(sin(dot(floor(instanceMatrix[3].xz * 8.0), vec2(12.9898, 78.233))) * 43758.5453); float gT = clamp(uGrow * 1.8 - gD * 0.8, 0.0, 1.0); transformed *= gT * gT * (3.0 - 2.0 * gT);\n#endif'); }; return m;
}

export class Welt {
  constructor(canvas, karte) {
    this.k = karte; this.cx = karte.W / 2; this.cz = karte.H / 2; this.canvas = canvas; this.klein = matchMedia('(pointer: coarse)').matches; this.ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.szene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, 1, 600); this.szene.add(new THREE.HemisphereLight('#f4f8ff', '#cbb893', 1.9));
    const s = this.sonne = new THREE.DirectionalLight('#fff0d2', 2.5); s.position.set(-52, 60, 26); s.castShadow = true; const q = this.klein ? 2048 : 4096; s.shadow.mapSize.set(q, q); const c = s.shadow.camera; c.left = -56; c.right = 56; c.top = 44; c.bottom = -44; c.near = 1; c.far = 170; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; this.szene.add(s);
    this.ziel = { x: 1, z: 2, d: 150, yaw: 0 }; this.jetzt = { ...this.ziel }; this.t = 0; this.fest = new THREE.Group(); this.szene.add(this.fest); this.gelaende(); this.meer(); this.fluesse(); this.lage = null; this.beweg = []; this.sicht = { orte: true, wege: true }; this.neu = true;
    this.puffs = new THREE.InstancedMesh(modell('puff'), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false }), 90); this.puffs.frustumCulled = false; this.puffs.count = 0; this.szene.add(this.puffs);
  }

  // ---------- Fester Untergrund ----------
  gelaende() {
    const { k } = this, P = [], add = (x, y) => P.push(x - this.cx, k.hoehe(x, y), y - this.cz), S = k.S;
    this.mitte = []; const face = (...p) => { let x = 0, y = 0; for (const [a, b] of p) { add(a, b); x += a / 3; y += b / 3; } this.mitte.push(x, y); };
    for (let j = 0; j < k.gh; j++) for (let i = 0; i < k.gw; i++) { const m = k.maske[j * k.gw + i], a = [i / S, j / S], b = [i / S, (j + 1) / S], c = [(i + 1) / S, (j + 1) / S], d = [(i + 1) / S, j / S]; if (m & 1) face(a, b, c); if (m & 2) face(a, c, d); }
    const R = k.d.rand; for (let i = 0; i < R.length; i += 6) face([R[i], R[i + 1]], [R[i + 4], R[i + 5]], [R[i + 2], R[i + 3]]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setAttribute('color2', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.computeVertexNormals();
    this.misch = { value: 1 }; const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { s.uniforms.uMisch = this.misch; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 color2; uniform float uMisch;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.xyz = mix(color, color2, uMisch);'); };
    this.boden = new THREE.Mesh(g, m); this.boden.receiveShadow = true; this.boden.castShadow = true; this.fest.add(this.boden);
    // Kante der Landscholle: Grasnarbe, darunter Erde in Schichten
    const kit = new Kit(4), u = k.umriss, E = ['#9a6e49', '#8d6240', '#a37a52', '#94694a']; let wand = [];
    for (let i = 0; i + 1 < u.length; i++) { const [a, b] = u[i], [c, d] = u[i + 1], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 0.2)); for (let q = 0; q < n; q++) wand.push([a + (c - a) * q / n, b + (d - b) * q / n]); } wand.push(u[0]);
    let fl = 0; for (const [i, [x, y]] of u.entries()) { const [c, d] = u[(i + 1) % u.length]; fl += x * d - c * y; } if (fl < 0) wand = wand.reverse(); // Außenseite nach außen
    const q = (a, b, o1, u1, o2, u2, c) => kit.quad([a[0] - this.cx, u1, a[1] - this.cz], [b[0] - this.cx, u2, b[1] - this.cz], [b[0] - this.cx, o2, b[1] - this.cz], [a[0] - this.cx, o1, a[1] - this.cz], c);
    for (let i = 0; i + 1 < wand.length; i++) { const a = wand[i + 1], b = wand[i], h1 = k.hoehe(...a), h2 = k.hoehe(...b), n = 3, nass = k.art && k.imMeer((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); q(a, b, h1 + (nass ? 0.014 : 0), h1 - 0.12, h2 + (nass ? 0.014 : 0), h2 - 0.12, nass ? '#3f8db8' : '#6f9a3d'); for (let s = 0; s < n; s++) { const f = (h, t) => h - 0.12 - (h - 0.12 + BODEN) * t; q(a, b, f(h1, s / n), f(h1, (s + 1) / n), f(h2, s / n), f(h2, (s + 1) / n), nass && !s ? '#3a7fa8' : mix(E[(i * 7 + s * 3 + (i >> 2)) % 4], '#4f3422', s * 0.16)); } }
    const rand = new THREE.Mesh(kit.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); rand.castShadow = true; this.fest.add(rand);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.2 })); t.position.y = -BODEN - 0.02; t.receiveShadow = true; this.fest.add(t);
  }
  /** Höhe der Fahrbahn: das Gelände oder, wo eine große Brücke steht (steg: Mitte x/y, Richtung u/v, halbe Länge l, Höhe h), deren Oberkante. In einem Tunnel (tunnel: Höhe der beiden Eingänge) geht es unter dem Berg hindurch. */
  bahnhoehe(x, y) { const g = this.k.hoehe(x, y), s = this.steg; if (!s) return g; const e = (x - s.x) * s.u + (y - s.y) * s.v, a = Math.abs(e), q = Math.abs((x - s.x) * s.v - (y - s.y) * s.u); if (s.tunnel) return q > 0.4 || a >= s.l ? g : Math.min(g, s.tunnel[0] + (s.tunnel[1] - s.tunnel[0]) * (e / s.l + 1) / 2) - 0.3 * Math.min(1, (s.l - a) / 0.35); const t = (s.l + 0.7 - a) / 0.7; return q > 0.4 || t <= 0 ? g : Math.max(g, g + (s.h - g) * Math.min(1, t)); }
  /** Band entlang einer Linie, das genau auf dem Gelände liegt */
  band(o, l, b, dy, farbe, strich) {
    const p = []; for (let i = 0; i + 3 < l.length; i += 2) { const [a, c, d, e] = l.slice(i, i + 4), L = Math.hypot(d - a, e - c), n = Math.max(1, Math.ceil(L / 0.16)); for (let q = 0; q < n; q++) p.push([a + (d - a) * q / n, c + (e - c) * q / n]); } p.push([l[l.length - 2], l[l.length - 1]]);
    const c = Array.isArray(farbe) ? farbe.map(f => new THREE.Color(f)) : [new THREE.Color(farbe)]; let vl, vr;
    for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], d = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1, nx = -(d[1] - a[1]) / L * b / 2, ny = (d[0] - a[0]) / L * b / 2, ql = [p[i][0] + nx, p[i][1] + ny], qr = [p[i][0] - nx, p[i][1] - ny], y = q => this.bahnhoehe(q[0], q[1]) + dy, P = q => [q[0] - this.cx, y(q), q[1] - this.cz], nl = P(ql), nr = P(qr);
      if (i && !(strich && i % strich === 0)) { const f = c[(i >> 1) % c.length]; o.p.push(...vl, ...nl, ...nr, ...vl, ...nr, ...vr); for (let q = 0; q < 6; q++) o.c.push(f.r, f.g, f.b); } vl = nl; vr = nr; }
  }
  netz(o, n) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); const N = new Float32Array(o.p.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); const m = new THREE.Mesh(g, versatz(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true }), n)); m.receiveShadow = true; m.renderOrder = n; return m; }
  /** Seen als Dreiecke in eine Liste legen, die mit netz() zur Fläche wird */
  seeflaeche(o, L) { const c = new THREE.Color('#58acd2'), { k } = this; for (const s of L) for (let i = 0; i < s.t.length; i += 6) { const t = s.t.slice(i, i + 6), um = (t[2] - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (t[3] - t[1]) > 0; for (const q of um ? [0, 4, 2] : [0, 2, 4]) { o.p.push(t[q] - this.cx, k.hoehe(t[q], t[q + 1]) + 0.014, t[q + 1] - this.cz); o.c.push(c.r, c.g, c.b); } } }
  /** Kanäle, die es in diesem Jahr schon gibt */
  kanaele(o, jahr) { let n = 0; for (const f of this.k.d.kanal || []) if (f.j <= jahr) { n++; this.band(o, f.l, 0.05 + f.b * 0.052, 0.013, WASSER); } return n; }
  /** Die Grenze in der Mitte des Landes: art 'mauer' zeigt die Mauer um Westberlin, 'stadt' die heutige Stadtgrenze von Berlin (auf der Karte von Berlin selbst: wo die Mauer stand) */
  mitte0(o, art) { const { k } = this; const r = k.d.innen || k.d.west; if (!r) return; if (art === 'mauer') { const l = k.mauer(); this.band(o, l, 0.34, 0.028, '#8a8374'); this.band(o, l, 0.25, 0.033, '#e2d5ab'); } else this.band(o, r, 0.1, 0.03, '#a3493c', 3); }
  /** Die Mauer selbst: graue Platten mit rundem Rohr obendrauf, alle paar Kilometer ein Wachturm. Sie steht auf dem hellen Sandstreifen aus mitte0. */
  mitteMauer() {
    const l = this.k.mauer(); if (!l) return null; const K = new Kit(3); let turm = 1.2;
    for (let i = 0; i + 3 < l.length; i += 2) { const [a, c, d, e] = l.slice(i, i + 4), L = Math.hypot(d - a, e - c), n = Math.max(1, Math.round(L / 0.3)), rot = -Math.atan2(e - c, d - a);
      for (let q = 0; q < n; q++) { const t = (q + 0.5) / n, x = a + (d - a) * t, y = c + (e - c) * t, h = this.bahnhoehe(x, y); K.at(x - this.cx, h - 0.02, y - this.cz, rot, 1, () => { K.box(0, 0, 0, L / n + 0.012, 0.13, 0.026, '#d3d0c6'); K.box(0, 0.125, 0, L / n + 0.012, 0.03, 0.044, '#a19e94', '#bab7ac'); }); turm -= L / n; if (turm < 0) { turm = 2.6; K.at(x - this.cx - Math.sin(rot) * 0.1, h, y - this.cz - Math.cos(rot) * 0.1, rot, 1, () => { K.box(0, 0, 0, 0.055, 0.25, 0.055, '#b9b5a8'); K.box(0, 0.25, 0, 0.11, 0.07, 0.11, '#5f6f74', '#8f8a80'); K.box(0, 0.32, 0, 0.13, 0.018, 0.13, '#8f8a80'); }); } } }
    const m = new THREE.Mesh(K.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = m.receiveShadow = true; return m;
  }
  /** Das Meer: flaches Wasser an der Küste hell, weiter draußen dunkler, am Ufer ein Streifen Sand */
  meer() {
    const { k } = this, S = k.S; if (!k.art) return; const o = { p: [], c: [] }, sand = { p: [], c: [] }, n = k.art.length, weit = new Uint8Array(n).fill(9), hell = new THREE.Color('#66b9cf'), dunkel = new THREE.Color('#3f8fbd'), c = new THREE.Color(); let rand = []; for (let i = 0; i < n; i++) if (k.art[i] !== 's') { weit[i] = 0; if (k.art[i] === 'x') rand.push(i); }
    for (let s = 1; rand.length && s < 9; s++) { const neu = []; for (const i of rand) for (const j of [i - 1, i + 1, i - k.gw, i + k.gw]) if (j >= 0 && j < n && weit[j] === 9) { weit[j] = s; neu.push(j); } rand = neu; }
    const dazu = (L, t) => { c.copy(hell).lerp(dunkel, Math.min(1, t / 6)); for (const [x, y] of L) { o.p.push(x - this.cx, k.hoehe(x, y) + 0.014, y - this.cz); o.c.push(c.r, c.g, c.b); } };
    for (let j = 0; j < k.gh; j++) for (let i = 0; i < k.gw; i++) { const q = j * k.gw + i; if (k.art[q] !== 's') continue; const a = [i / S, j / S], b = [i / S, (j + 1) / S], d = [(i + 1) / S, (j + 1) / S], e = [(i + 1) / S, j / S]; dazu([a, b, d, a, d, e], weit[q]); }
    const u = k.d.meer.ufer; for (let i = 0; i < u.length; i += 6) { const t = u.slice(i, i + 6), um = (t[2] - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (t[3] - t[1]) > 0; dazu((um ? [0, 4, 2] : [0, 2, 4]).map(q => [t[q], t[q + 1]]), 0); }
    for (const l of k.d.meer.kueste) { let p = []; const fertig = () => { if (p.length > 3) this.band(sand, p, 0.13, 0.01, '#eadcb2'); p = []; }; for (let i = 0; i < l.length; i += 2) if (k.innen(l[i], l[i + 1])) p.push(l[i], l[i + 1]); else fertig(); fertig(); }
    this.fest.add(this.netz(sand, 1), this.netz(o, 2));
  }
  fluesse() { const o = { p: [], c: [] }; for (const f of this.k.d.fluss) this.band(o, f.l, 0.05 + f.b * 0.052, 0.012, WASSER); this.fest.add(this.netz(o, 2)); }

  // ---------- Epoche ----------
  faerben(ep, F) {
    const { k } = this, g = this.boden.geometry, a = g.getAttribute('color'), b = g.getAttribute('color2'); a.array.set(b.array); a.needsUpdate = true; const R = rng(9), dicht = this.orte.filter(o => o.r > 0.3), C = {}, col = c => C[c] ||= new THREE.Color(c); const st = col('#b7ad98'), wald = col(F.wald), tag = [col('#7b6650'), col('#5d4d40'), col('#8c7458')], hoch = col('#7d9a6a');
    for (let i = 0; i < this.mitte.length; i += 2) {
      const x = this.mitte[i], y = this.mitte[i + 1], gr = k.grund(ep, x, y), z = R(); HELL.copy(gr === 'w' ? wald : gr === 'h' ? col(F.haeuser) : gr === 't' ? tag[Math.floor(z * 3)] : col(F.acker[(Math.floor(x * 1.4) * 7 + Math.floor(y * 1.7) * 13 + Math.floor(z * 1.2)) % F.acker.length])); if (gr === 'w') HELL.lerp(hoch, klemme((k.meter(x, y) - 700) / 900, 0, 0.4)); HELL.multiplyScalar(0.93 + z * 0.12);
      if (ep !== 'f' && gr !== 't') for (const o of dicht) { const e = Math.hypot(o.x - x, o.y - y); if (e < o.r + 0.25) { HELL.lerp(st, ep === 'm' ? 0.4 : 0.75); break; } }
      for (let q = 0; q < 3; q++) b.setXYZ(i / 2 * 3 + q, HELL.r, HELL.g, HELL.b);
    }
    b.needsUpdate = true; this.misch.value = 0;
  }
  setze(ep, sofort) {
    if (this.lage?.ep.id === ep.id) return; const { k } = this, id = ep.id, F = FARBEN[id]; this.orte = k.orte.filter(o => o.ep.includes(id)).map(o => ({ ...o, ...groesse(o, id) })); this.faerben(id, F); document.documentElement.style.setProperty('--tisch', F.tisch); document.documentElement.style.setProperty('--fern', F.fern);
    const G = new THREE.Group(), grow = { value: sofort ? 1 : 0 }, sehen = this.sehen = [], merke = (p, art, x, y, s = 1) => { if (sehenswert(p, art, id)) sehen.push({ art, x, y, s, ort: p.id, punkt: !!p.punkt }); }, mat = wachs(THREE.MeshLambertMaterial, grow, { vertexColors: true }), tief = wachs(THREE.MeshDepthMaterial, grow, { depthPacking: THREE.RGBADepthPacking }), inst = new Map(), R = rng(31), Y = (x, y) => k.hoehe(x, y);
    const setz = (art, v, x, y, rot = 0, s = 1, dy = 0) => { const q = art + '|' + v; if (!inst.has(q)) inst.set(q, []); inst.get(q).push([x, Y(x, y) + dy, y, rot, s]); };
    // Seen
    const o = { p: [], c: [] }; this.seen = k.seen(ep); this.seeflaeche(o, this.seen); this.kanaele(o, ep.stand); const flach = []; if (o.p.length) flach.push(this.netz(o, 3));
    // Wege: Handelsstraßen, Straßen, Autobahnen, Bahnen
    const w = { p: [], c: [] }, w2 = { p: [], c: [] }; this.spur = [];
    for (const l of k.d.wege[id] || []) { this.band(w, l.l, 0.25, 0.018, id === 'f' ? '#b7a06a' : '#8a6234', id === 'f' ? 3 : 0); if (id === 'm') this.band(w2, l.l, 0.15, 0.02, '#ecd49a'); this.spur.push({ l: l.l, n: l.n }); }
    if (id === 'd') for (const l of k.d.autobahn.zu) this.band(w, l, 0.24, 0.022, '#a7a596'); if (id === 'd' || id === 'g') { for (const l of k.d.strasse) this.band(w, l, 0.065, 0.018, '#f1e7cb'); for (const l of k.d.autobahn[id]) { this.band(w, l, 0.24, 0.022, id === 'd' ? '#8f8f86' : '#d98a2b'); this.band(w2, l, 0.145, 0.024, id === 'd' ? '#dcd8ca' : '#ffe08a'); } }
    if (id === 'd' || id === 'g') this.mitte0(w2, id === 'd' ? 'mauer' : 'stadt'); if (id === 'd' && k.mauer()) G.add(this.mitteMauer()); const gl = { p: [], c: [] }; if (id !== 'f' && id !== 'm') for (const l of k.d.bahn[id === 'g' ? 'g' : 'i']) this.band(gl, l, id === 'i' ? 0.11 : 0.075, 0.028, ['#33383a', '#f2eee2']);
    const wege = new THREE.Group(); for (const [q, n] of [[w, 4], [w2, 5], [gl, 6]]) if (q.p.length) { const m = this.netz(q, n); flach.push(m); wege.add(m); } wege.visible = this.sicht.wege; G.add(wege); if (o.p.length) G.add(flach[0]); G.wege = wege;
    // Orte
    const amMeer = (x, y) => k.art && [[-0.13, 0], [0.13, 0], [0, -0.13], [0, 0.13]].some(([a, b]) => k.imMeer(x + a, y + b)), nass = (x, y) => k.imMeer(x, y) || this.seen.some(s => Math.hypot(s.x - x, s.y - y) < Math.sqrt(s.a / Math.PI) / KM * 0.95 + 0.05 && s.a < 2 || imSee(s, x, y)), /* Dorf oder Haus mit etwas Abstand zum Wasser */ nah = (x, y, r) => nass(x, y) || [[r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => nass(x + a, y + b)), rauch = [], rand = [] /* Bauten am Stadtrand: Dort stehen keine Bäume im Weg */, naechst = (x, y, d) => this.orte.some(p => Math.hypot(p.x - x, p.y - y) < p.r + d);
    const ring = id === 'd' && k.mauer(), streifen = (x, y) => { if (ring) for (let i = 0; i + 3 < ring.length; i += 2) { const a = ring[i], c = ring[i + 1], u = ring[i + 2] - a, v = ring[i + 3] - c, t = klemme(((x - a) * u + (y - c) * v) / (u * u + v * v || 1), 0, 1); if (Math.hypot(a + u * t - x, c + v * t - y) < 0.27) return true; } return false; }; // Am Mauerstreifen steht kein Haus
    for (const p of this.orte) {
      const bau = (p.bau?.[id] || '').split(' ').filter(b => b && b !== 'dorf' && b !== 'mauer'), belegt = []; let n = 0;
      if (p.punkt) { const b = bau[0]; if (b) { const [x, y, dreh] = this.stelle(p, b); p.x = x; p.y = y; merke(p, b, x, y); setz(b, 0, x, y, dreh ?? (b === 'bruecke' ? -0.5 : b === 'bagger' ? 0.6 : 0.35)); if (b === 'hallen') for (const v of [-1.3, 1.3]) { const [a, c, w] = this.stelle({ x: x + v, y }, b); setz(b, 0, a, c, w); } if (b === 'kraftwerk') rauch.push([x - 0.43, Y(x, y) + 0.72, y - 0.05, id === 'd' ? 0.62 : 0.85, 1.7], [x + 0.03, Y(x, y) + 0.72, y - 0.25, id === 'd' ? 0.62 : 0.85, 1.3]); if (b === 'zeche') rauch.push([x - 0.3, Y(x, y) + 0.55, y, 0.4, 0.7]); } continue; }
      // Wahrzeichen in die Mitte, Fabriken an den Rand
      const plan = plaetze(p, id), mitKirche = p.n > 26 && !/kirche|dom/.test(p.bau?.[id] || ''); if (mitKirche) belegt.push([...plan.kirche, 0.34]);
      for (const { b, aussen, dreh, ...q } of plan.bau) { let { x, y } = q, art = b.replace('fabrik2', 'fabrik'); if (art === 'fabrik' && (id === 'd' || id === 'g')) art = 'werk'; if (art === 'platte' && id === 'g') art = 'plattebunt'; if (!k.innen(x, y)) { x = p.x * 2 - x; y = p.y * 2 - y; } belegt.push([x, y, /burg|dom|wall/.test(b) ? 0.6 : 0.45]); setz(art, 0, x, y, dreh); merke(p, art, x, y); if (aussen) rand.push([x, y]); if (/fabrik|zeche/.test(b) && id !== 'g') rauch.push([x + 0.05, Y(x, y) + 0.62, y - 0.1, id === 'i' ? 0.35 : 0.55, 0.7]); }
      for (let i = 0; n < p.n && i < p.n * 3; i++) { const r = Math.sqrt((i + 0.6) / p.n) * p.r * (0.94 + R() * 0.12), a = i * 2.39996 + p.x, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (belegt.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2]) || !k.innen(x, y) || nass(x, y) || amMeer(x, y) || streifen(x, y) || r > p.r * 1.3) continue; n++; const kern = r < p.r * 0.45, los = Math.abs(Math.sin(i * 12.9898 + p.x * 78.233) * 43758.5453) % 1, block = p.n > 40 && los < (id === 'd' ? 0.42 : id === 'g' ? 0.28 : 0); /* gleiche Nummer, gleicher Platz: Plattenbauten aus der DDR stehen heute großteils noch */ setz('haus:' + id, id === 'm' || id === 'f' || id === 'i' ? Math.floor(R() * 3) % (id === 'f' ? 2 : 3) : id === 'd' ? (block ? 0 : kern ? 2 : 1) : block ? 3 : kern ? 1 : R() < 0.25 && p.n > 35 ? 2 : 0, x, y, id === 'd' || block ? (los * 1000 & 1) * 1.57 + 0.2 : a + 1.57, 0.92 + R() * 0.2); }
      if (/mauer/.test(p.bau?.[id] || '')) G.add(this.mauer(p));
      if (mitKirche) { setz('kirche', 0, ...plan.kirche, 0.2, 0.9); merke(p, 'kirche', ...plan.kirche, 0.9); }
    }
    // Namenlose Dörfer und Windräder
    const zahl = { f: 60, m: 150, i: 300, d: 270, g: 270 }[id], doerfer = []; for (let i = 0, n = 0; n < zahl && i < 6000; i++) { const x = R() * k.W, y = R() * k.H; if (k.grund(id, x, y) !== 'f' || !k.innen(x, y) || !k.innen(x + 0.4, y) || !k.innen(x, y + 0.4) || !k.innen(x - 0.4, y) || !k.innen(x, y - 0.4) || naechst(x, y, 0.65) || nah(x, y, 0.3) || doerfer.some(d => Math.hypot(d[0] - x, d[1] - y) < 1.1)) continue; n++; doerfer.push([x, y]); if (id === 'g' && n % 4 === 0 && k.meter(x, y) > (LAND.windhoch ?? 110)) { for (let q = 0; q < 3; q++) { const a = x + (q - 1) * 0.42, b = y + (q % 2) * 0.3; if (k.innen(a, b)) { setz('wind', 0, a, b, 0.7); this.neueFluegel ||= []; this.neueFluegel.push([a, Y(a, b) + 0.585, b]); } } continue; } const m = 2 + Math.floor(R() * 3); for (let q = 0; q < m; q++) { const a = q / m * 6.28 + R(), e = 0.16 + R() * 0.06; setz('haus:' + id, id === 'i' ? 2 : id === 'd' ? 1 : id === 'g' ? 0 : q % 2, x + Math.cos(a) * e, y + Math.sin(a) * e, a, 0.78); } if (id !== 'f' && n % 3 === 0) setz('kirche', 0, x, y, 0.2, 0.62); }
    // Wald
    const lichte = this.orte.filter(p => p.r), frei = k.decke[id].includes('h') && k.frei(id, ep.stand); for (let j = 0; j < k.gh; j++) for (let i = 0; i < k.gw; i++) { const x0 = (i + 0.5) / k.S, y0 = (j + 0.5) / k.S, g = k.decke[id][j * k.gw + i]; for (let q = 0, n = g === '.' ? 0 : this.klein ? 1 : 2; q < n; q++) { const x = x0 + (R() - 0.5) * 0.5, y = y0 + (R() - 0.5) * 0.5, g = k.grund(id, x, y); if (g === 'h' && R() < 0.72) { if (k.innen(x, y) && !frei.da(x, y) && !nass(x, y) && !lichte.some(p => Math.abs(p.x - x) < p.r + 0.2 && Math.hypot(p.x - x, p.y - y) < p.r + (p.punkt ? 0.2 : 0.06)) && !rand.some(([a, b]) => Math.abs(a - x) < 0.5 && Math.hypot(a - x, b - y) < 0.5)) setz(...this.haus(id, x, y, R), 0.8 + R() * 0.25); continue; } if (g === 'h' ? R() > 0.3 : g !== 'w' && (g !== 'f' || R() > 0.06)) continue; if (!k.innen(x, y) || lichte.some(p => Math.abs(p.x - x) < p.r + 0.2 && Math.hypot(p.x - x, p.y - y) < p.r + 0.18) || nass(x, y)) continue; const nadel = g === 'w' && R() < (id === 'f' || id === 'm' ? 0.25 : 0.55) + klemme((k.meter(x, y) - 350) / 500, 0, 0.5) + (LAND.kiefern(x, y) ? 0.3 : 0); const v = Math.floor(R() * 3), rot = R() * 6.28, gr = (g === 'w' ? 1.05 : 0.75) * (0.8 + R() * 0.45) * (this.klein ? 1.25 : 1); if (!rand.some(([a, b]) => Math.abs(a - x) < 0.5 && Math.hypot(a - x, b - y) < 0.5)) setz(nadel ? 'nadel' : 'laub', v, x, y, rot, gr); } }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), Sc = new THREE.Vector3(), meshes = [];
    for (const [q, l] of inst) { const [art, v] = q.split('|'), m = new THREE.InstancedMesh(modell(art, +v), mat, l.length); l.forEach(([x, h, y, rot, s], i) => m.setMatrixAt(i, M.compose(A.set(x - this.cx, h, y - this.cz), Q.setFromAxisAngle(U, rot), Sc.set(s, s, s)))); m.customDepthMaterial = tief; m.castShadow = true; m.receiveShadow = !/laub|nadel/.test(art); m.frustumCulled = false; G.add(m); meshes.push(m); }
    if (this.neueFluegel) { this.fluegel = this.neueFluegel; this.neueFluegel = null; const f = G.fluegel = new THREE.InstancedMesh(modell('fluegel'), mat, this.fluegel.length); f.customDepthMaterial = tief; f.frustumCulled = false; G.add(f); } else this.fluegel = null;
    const alt = this.lage; if (alt) { alt.raus = 1; this.gehend?.forEach(a => this.weg(a)); this.gehend = [alt]; } this.lage = { ep, G, grow, mat, tief, flach, meshes, rein: sofort ? 1 : 0 }; this.szene.add(G); if (sofort) { this.misch.value = 1; if (alt) this.weg(alt); this.gehend = []; } this.rauch = rauch.slice(0, 30); this.fahren(id); this.schatten = true; this.neu = true;
  }
  /** Ein Haus der Großstadt zwischen den Ortsteilen: in den Vierteln von 1910 Mietshäuser, weiter draußen kleinere Häuser. Gibt [Modell, Variante, x, y, Drehung] zurück. */
  haus(ep, x, y, R) { const alt = this.k.grund('i', x, y) === 'h', z = R(), rot = 0.3 + Math.sin(x * 0.21) * 0.25 + Math.sin(y * 0.17) * 0.25 + (z < 0.5 ? 0 : 1.57); return alt ? [ep === 'i' ? 'haus:i' : 'haus:k', ep === 'i' ? Math.floor(z * 9) % 3 : Math.floor(z * 9) % 3, x, y, rot] : ep === 'g' ? ['haus:g', z < 0.16 ? 2 : z < 0.3 ? 1 : 0, x, y, rot] : ['haus:d', z < 0.3 ? 2 : 1, x, y, rot]; }
  /** Punkte wie Brücke oder Boot genau an die passende Stelle rücken */
  stelle(p, b) {
    if (/^(hub|trog)bruecke$/.test(b)) { let n = [p.x, p.y], d = 9; for (const { l, b } of this.k.d.fluss) if (b >= 3) for (let i = 0; i + 1 < l.length; i += 2) { const e = Math.hypot(l[i] - p.x, l[i + 1] - p.y); if (e < d) { const v = Math.max(0, i - 4), h = Math.min(l.length - 2, i + 4); d = e; n = [l[i], l[i + 1], Math.atan2(l[v] - l[h], l[v + 1] - l[h + 1])]; } } return n; } // quer über den Strom
    if (b === 'boot') { const s = this.seen.slice().sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y))[0]; if (s && Math.hypot(s.x - p.x, s.y - p.y) < 3) return [s.x, s.y]; } if (b === 'hallen') { let n = [p.x, p.y], d = 9; for (const l of this.k.d.autobahn.zu) for (let i = 0; i + 3 < l.length; i += 2) for (let t = 0; t < 1; t += 0.1) { const x = l[i] + (l[i + 2] - l[i]) * t, y = l[i + 1] + (l[i + 3] - l[i + 1]) * t, e = Math.hypot(x - p.x, y - p.y); if (e < d) { d = e; n = [x, y, -Math.atan2(l[i + 3] - l[i + 1], l[i + 2] - l[i])]; } } return n; } return [p.x, p.y]; }
  mauer(p) { const k = new Kit(3), n = 14, r = p.r + 0.12, q = i => { const a = i / n * 6.283, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; return [x - this.cx, this.k.hoehe(x, y), y - this.cz]; }; for (let i = 0; i < n; i++) { const a = q(i), b = q(i + 1), L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (i % 7 !== 2) k.at((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.03, (a[2] + b[2]) / 2, -Math.atan2(b[2] - a[2], b[0] - a[0]), 1, () => k.box(0, 0, 0, L, 0.12, 0.035, '#b5a98f', '#cbbfa3')); if (i % 2 === 0) { k.cyl(a[0], a[1] - 0.03, a[2], 0.042, 0.19, 6, '#c2b69a'); k.cyl(a[0], a[1] + 0.16, a[2], 0.056, 0.08, 6, '#9c5338', 0); } } const m = new THREE.Mesh(k.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; return m; }
  weg(a) { this.szene.remove(a.G); a.G.traverse(m => { if (m.isInstancedMesh) m.dispose(); else if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); a.mat.dispose(); a.tief.dispose(); }

  // ---------- Bewegung ----------
  fahren(id) {
    for (const b of this.beweg) this.szene.remove(b.m); this.beweg = []; if (this.ruhig) return; const { d } = this.k, lang = l => { let s = 0; for (let i = 0; i + 3 < l.length; i += 2) s += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); return s; }, top = (L, n) => L.map(l => [lang(l), l]).filter(l => l[0] > 4).sort((a, b) => b[0] - a[0]).slice(0, n);
    const strom = top(d.fluss.filter(f => f.n === LAND.strom).map(f => f.l), 1), see = this.k.seeweg ? top([this.k.seeweg], 1) : [], add = (art, L, v, je = 1, hoch = 0.03) => { for (const [len, l] of L) for (let i = 0; i < je; i++) { const m = new THREE.Mesh(modell(art), new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = false; m.scale.setScalar(1.25); this.szene.add(m); this.beweg.push({ m, l, len, v, s: (i + 0.35) / je * len * 2, hoch, wege: !/kahn|dampfer|kogge|faehre/.test(art) }); } };
    if (id === 'f') add('kahn', strom, 0.22, 2, 0.02); if (id === 'm') { add('ochse', top(this.spur.map(s => s.l), 4), 0.2, 3); add('kahn', strom, 0.25, 3, 0.02); }
    if (id === 'i') { add('dampf', top(d.bahn.i, 9), 0.7); add('dampfer', strom, 0.35, 3, 0.02); } if (id === 'd') { add('zug', top(d.bahn.i, 7), 0.8); add('trabi', top(d.autobahn.d, 5), 0.8, 4, 0.035); add('dampfer', strom, 0.35, 1, 0.02); } if (id === 'g') { add('ice', top(d.bahn.g, 7), 1.1); add('auto', top(d.autobahn.g, 6), 1.0, 5, 0.035); add('dampfer', strom, 0.35, 2, 0.02); }
    add(...{ f: ['kahn', see, 0.25, 3, 0.02], m: ['seekogge', see, 0.3, 5, 0.02], i: ['dampfer', see, 0.4, 4, 0.02], d: ['faehre', see, 0.45, 3, 0.02], g: ['faehre', see, 0.5, 4, 0.02] }[id]);
  }
  schritt(dt) {
    for (const b of this.beweg) { b.m.visible = !b.wege || this.sicht.wege; b.s = (b.s + dt * b.v) % (b.len * 2); const hin = b.s < b.len; let s = hin ? b.s : b.len * 2 - b.s, i = 0; const l = b.l; for (; i + 3 < l.length - 2; i += 2) { const L = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); if (s <= L) break; s -= L; } const dx = l[i + 2] - l[i], dy = l[i + 3] - l[i + 1], L = Math.hypot(dx, dy) || 1, t = Math.min(1, s / L), x = l[i] + dx * t, y = l[i + 1] + dy * t, z = hin ? 1 : -1, e = 0.12, h = this.bahnhoehe(x, y), h2 = this.bahnhoehe(x + dx / L * e * z, y + dy / L * e * z); b.m.position.set(x - this.cx, h + b.hoch, y - this.cz); const r = Math.atan2(dx * z, dy * z); let dr = r - b.m.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); b.m.rotation.order = 'YXZ'; b.m.rotation.y += dr * Math.min(1, dt * 6); b.m.rotation.x = -Math.atan2(h2 - h, e) * 0.8; }
    const f = this.lage?.G.fluegel; if (f) { const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1); this.fluegel.forEach(([x, h, y], i) => f.setMatrixAt(i, M.compose(V.set(x - this.cx + 0.02, h, y - this.cz + 0.045), Q.setFromEuler(E.set(0, 0.7, this.ruhig ? i : this.t * 1.5 + i * 1.3, 'YXZ')), one))); f.instanceMatrix.needsUpdate = true; }
    const P = this.puffs, M = new THREE.Matrix4(); let n = 0; if (this.rauch && !this.ruhig && this.lage?.rein > 0.9) for (const [i, [x, h, y, ton, gr, dick = 1]] of this.rauch.entries()) for (let q = 0; q < 3; q++) { const t = (this.t * 0.22 + q / 3 + i * 0.37) % 1, s = (0.1 + t * 0.32) * gr * dick * (t > 0.75 ? (1 - t) * 4 : 1); M.makeScale(s, s, s).setPosition(x - this.cx + t * t * 0.55 * gr, h + t * 0.75 * gr, y - this.cz - t * 0.12); P.setMatrixAt(n, M); P.setColorAt(n, HELL.setScalar(ton)); n++; } P.count = n; P.instanceMatrix.needsUpdate = true; if (P.instanceColor) P.instanceColor.needsUpdate = true;
  }

  // ---------- Kamera ----------
  groesse() { const w = innerWidth, h = innerHeight; if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.klein ? 1.75 : 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.neu = true; }
  weite() { return klemme(112 * (LAND.weit || 1) * Math.max(0.9 * this.k.gh / 136 / (this.frei2 || 1), 1.72 / (this.cam.aspect * (this.frei || 1))), 90, 440 * (LAND.weit || 1)); } // Abstand, bei dem das ganze Land ins Bild passt. frei und frei2: Anteil der Breite und der Höhe, den nichts verdeckt
  neigung(d) { return 0.56 + 0.3 * klemme((d - 14) / 80, 0, 1); }
  dreh(d) { this.ziel.yaw += d; }
  /** Norden wieder nach oben drehen, der Ausschnitt bleibt derselbe */
  norden() { this.ziel.yaw = Math.round(this.ziel.yaw / (2 * Math.PI)) * 2 * Math.PI; }
  get verdreht() { return Math.abs(Math.sin(this.ziel.yaw / 2)) > 0.01; }
  zoom(f, px, py) { const z = this.ziel, d = klemme(z.d * f, 9, this.weite() * 1.12); if (px !== undefined) { const p = this.punkt(px, py), k = 1 - d / z.d; if (p) { z.x += (p.x - z.x) * k; z.z += (p.z - z.z) * k; } } z.d = d; this.halt(); }
  schieb(a, b) { const p = this.punkt(...a), q = this.punkt(...b); if (!p || !q) return; const z = this.ziel, j = this.jetzt, x = klemme(p.x - q.x, -40, 40), y = klemme(p.z - q.z, -40, 40); z.x += x; z.z += y; this.gleit = 0; this.halt(); j.x = z.x; j.z = z.z; this.stell(); }
  halt() { this.ziel.x = klemme(this.ziel.x, -this.cx, this.cx); this.ziel.z = klemme(this.ziel.z, -this.cz, this.cz); }
  flieg(x, y, d) { Object.assign(this.ziel, { x: x - this.cx, z: y - this.cz, d: d ?? this.ziel.d }); this.halt(); }
  ganz() { Object.assign(this.ziel, { x: 0.5, z: 1.5, d: this.weite(), yaw: Math.round(this.ziel.yaw / 6.283) * 6.283 }); }
  punkt(px, py) { V.set(px / this.w * 2 - 1, 1 - py / this.h * 2, 0.5).unproject(this.cam).sub(this.cam.position).normalize(); if (V.y > -0.02) return null; const t = (0.4 - this.cam.position.y) / V.y; return { x: this.cam.position.x + V.x * t, z: this.cam.position.z + V.z * t }; }
  bild(x, y, h = 0) { V.set(x - this.cx, this.k.hoehe(x, y) + h, y - this.cz).project(this.cam); return [(V.x + 1) / 2 * this.w, (1 - V.y) / 2 * this.h]; }
  bildFrei(x, y) { V.set(x - this.cx, -BODEN, y - this.cz).project(this.cam); return [(V.x + 1) / 2 * this.w, (1 - V.y) / 2 * this.h]; }
  stell() { const j = this.jetzt, e = this.neigung(j.d), c = this.cam; let y = 0.4; c.position.set(j.x + Math.sin(j.yaw) * Math.cos(e) * j.d, y + Math.sin(e) * j.d, j.z + Math.cos(j.yaw) * Math.cos(e) * j.d); c.lookAt(j.x, y, j.z); if (this.schub) c.setViewOffset(this.w, this.h, ...this.schub, this.w, this.h); else if (c.view) c.clearViewOffset(); c.near = Math.max(1, j.d * 0.2); c.far = j.d + 160; c.updateProjectionMatrix(); c.updateMatrixWorld(); }

  /** Welches Wahrzeichen liegt unter dem Finger? Zählt von der Grundfläche bis zur Spitze (schlanke Türme etwas breiter), aber nur, wenn es groß genug zu sehen ist. */
  wahrzeichen(px, py, luft) {
    let best = null, bd = 1; for (const s of this.sehen || []) {
      const g = modell(s.art); g.boundingBox || g.computeBoundingBox(); const { min, max } = g.boundingBox, r = Math.min(0.5, Math.max((max.x - min.x + max.z - min.z) / 4, max.y * 0.22) * s.s) * this.h / (this.jetzt.d * 0.4617); if (r < 11) continue;
      const [a, b] = this.bild(s.x, s.y), [c, d] = this.bild(s.x, s.y, max.y * s.s * 0.9), u = c - a, v = d - b, t = klemme(((px - a) * u + (py - b) * v) / (u * u + v * v || 1), 0, 1), e = Math.hypot(a + u * t - px, b + v * t - py) / (r * 0.8 + luft); if (e < bd) { bd = e; best = s; }
    } return best;
  }

  /** Ein Bild zeichnen; gibt zurück, ob sich die Ansicht bewegt hat */
  tick(dt) {
    this.groesse(); this.t += dt; const j = this.jetzt, z = this.ziel, f = this.ruhig && this.gleit ? 1 : 1 - Math.exp(-dt * (this.gleit || 7)); let los = this.neu; for (const q of ['x', 'z', 'd', 'yaw']) { const e = z[q] - j[q]; if (Math.abs(e) > 0.0008) { j[q] += e * f; los = true; } } this.stell();
    const l = this.lage; if (l) {
      if (l.rein < 1) { l.rein = Math.min(1, l.rein + dt / 1.7); l.grow.value = l.rein; this.misch.value = glatt(Math.min(1, l.rein * 1.5)); for (const m of l.flach) m.material.opacity = klemme(l.rein * 2 - 0.5, 0, 1); this.schatten = true; }
      for (const a of this.gehend || []) { a.raus -= dt / 0.7; a.grow.value = Math.max(0, a.raus); for (const m of a.flach) m.material.opacity = Math.max(0, a.raus); if (a.raus <= 0) this.weg(a); } if (this.gehend?.length) this.gehend = this.gehend.filter(a => a.raus > 0);
    }
    this.schritt(dt); if (this.schatten) { this.r.shadowMap.needsUpdate = true; this.schatten = false; } this.r.render(this.szene, this.cam); this.neu = false; return los;
  }
  zeige(was, an) { this.sicht[was] = an; if (was === 'wege' && this.lage) this.lage.G.wege.visible = an; }
}
export { feld };

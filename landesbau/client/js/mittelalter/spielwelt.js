// Zeichnet das Mittelalter-Spiel auf die Landkarte: Wald zum Roden, Äcker, wachsende Orte, Wege, Bauplätze
import * as THREE from 'three';
import { modell } from '../modelle.js';
import { rng } from '../kit.js';
import { wachs } from '../welt.js';
import { bau } from './regeln.js';

const F = { wald: '#4b8440', hoch: '#7d9a6a', wiese: ['#a5c263', '#9cbc5c', '#adc86a'], acker: ['#dcc55c', '#c3b84c', '#a9ba4b', '#e2cf74', '#b9a94a'], stadt: '#b7ad98', papier: ['#e2d7b6', '#ddd1ad', '#e6dcbf'], papierwald: '#cfc59d' };
export const BILD = { forst: 'forst', stein: 'steinbruch', muehle: 'muehle', burg: 'burg', kloster: 'kloster', mine: 'silber', dorf: 'haus:m', erz: 'sucher' };
const C = {}, col = c => C[c] ||= new THREE.Color(c), H = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
const klemme = (v, a, b) => Math.max(a, Math.min(b, v)), pop = t => t <= 0 ? 0 : t >= 0.7 ? 1 : 1 + 2.2 * (t / 0.7 - 1) ** 3 + 1.2 * (t / 0.7 - 1) ** 2; // wächst mit leichtem Überschwung
/** Wie viele Häuschen eine Siedlung zeigt */
export const haeuser = ew => Math.round(ew ** 0.42 * 0.55), radius = o => Math.sqrt(haeuser(o.ew)) * 0.19;
const JAHRESZEIT = [[1.0, 1.05, 1.14], [1.0, 1.04, 0.96], [1.03, 1.0, 0.94], [1.07, 0.97, 0.86]];

export class Spielwelt {
  constructor(welt, land) {
    const k = welt.k; this.w = welt; this.l = land; this.k = k; this.t = 0; this.alter = new Map(); this.I = new Map(); this.mauern = new Map(); this.faellt = []; this.misch = 1; const G = this.G = new THREE.Group(); this.mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.flach = new THREE.Group(); this.marke = new THREE.Group(); this.lose = new THREE.Group(); G.add(this.flach, this.marke, this.lose); const m = welt.mitte; this.tt = new Int32Array(m.length / 2); for (let i = 0; i < m.length; i += 2) this.tt[i / 2] = this.feldvon(m[i], m[i + 1]);
    // Bäume: je Gebiet ein eigener Satz, der beim Gewinnen des Gebiets aus dem Boden wächst
    this.grow = [0, 1, 2, 3, 4].map(() => ({ value: 0 })); this.gmat = this.grow.map(g => [wachs(THREE.MeshLambertMaterial, g, { vertexColors: true }), wachs(THREE.MeshDepthMaterial, g, { depthPacking: THREE.RGBADepthPacking })]); const R = rng(31), satz = new Map(); this.baum = [];
    for (let j = 0; j < k.gh; j++) for (let i = 0; i < k.gw; i++) for (let q = 0; q < (welt.klein ? 1 : 2); q++) { const x = (i + 0.5) / k.S + (R() - 0.5) * 0.5, y = (j + 0.5) / k.S + (R() - 0.5) * 0.5, z = R(), v = Math.floor(R() * 3), rot = R() * 6.28, gr = 0.8 + R() * 0.45; if (!k.innen(x, y)) continue; const f = this.feldvon(x, y), w = land.wald0[f]; if (!w && z > 0.03) continue; const nadel = R() < 0.3 + klemme((land.hoch[f] - 300) / 450, 0, 0.6) + (y < 26 && x > 55 ? 0.3 : 0), id = land.gebiet[f] + (nadel ? 'nadel|' : 'laub|') + v; if (!satz.has(id)) satz.set(id, []); const b = { x, y, h: k.hoehe(x, y), rot, s: (w ? 1.05 : 0.75) * gr * (welt.klein ? 1.25 : 1), f, id, i: satz.get(id).length, da: true }; satz.get(id).push(b); this.baum.push(b); }
    this.satz = new Map(); for (const [id, l] of satz) { const [art, v] = id.slice(1).split('|'), g = +id[0], b = new THREE.InstancedMesh(modell(art, +v), this.gmat[g][0], l.length); b.customDepthMaterial = this.gmat[g][1]; b.castShadow = true; for (const t of l) { t.m = b; this.stellBaum(t); } b.computeBoundingSphere(); G.add(b); this.satz.set(id, b); }
    welt.beweg.forEach(b => welt.szene.remove(b.m)); welt.beweg = []; welt.rauch = [];
  }
  /** Feld zu einem Punkt, mit leicht verbogenen Rändern, damit man kein Raster sieht */
  feldvon(x, y) { const { l } = this, lies = (a, b) => { const f = Math.floor(b) * l.W + Math.floor(a); return l.drin[f] ? f : -1; }; let f = lies(x + 0.2 * Math.sin(y * 3.1 + x) + 0.1 * Math.sin(y * 7.7), y + 0.2 * Math.sin(x * 2.7 - y) + 0.1 * Math.sin(x * 8.3)); if (f < 0) f = lies(x, y); if (f < 0) for (const [a, b] of [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7], [0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]]) if ((f = lies(x + a, y + b)) >= 0) break; return Math.max(0, f); }
  stellBaum(b, t = b.da ? 0 : 1) { const s = b.s * (1 - t ** 5); Q.setFromEuler(E.set(t * 1.5, b.rot, 0, 'YXZ')); b.m.setMatrixAt(b.i, M.compose(A.set(b.x - this.w.cx, b.h, b.y - this.w.cz), Q, S.set(s, s, s))); b.m.instanceMatrix.needsUpdate = true; }

  /** An die Stelle der Epochenkarte treten bzw. sie wieder freigeben */
  zeig() { const w = this.w; if (w.lage) w.weg(w.lage); w.gehend?.forEach(a => w.weg(a)); w.gehend = []; w.lage = { ep: { id: 'spiel' }, G: this.G, grow: { value: 1 }, flach: [], meshes: [], rein: 1 }; this.G.wege = this.flach; w.szene.add(this.G); w.fluegel = null; const s = document.documentElement.style; s.setProperty('--tisch', '#d9c9a0'); s.setProperty('--fern', '#efe3c2'); w.schatten = w.neu = true; }
  ende() { const w = this.w; w.szene.remove(this.G); this.karren([]); w.rauch = []; w.lage = null; w.misch.value = 1; w.boden.material.color.set('#fff'); this.G.traverse(m => { if (m.isInstancedMesh) m.dispose(); }); this.raeum(this.flach); this.raeum(this.marke); for (const [, m] of this.mauern) { m.m.geometry.dispose(); m.m.material.dispose(); } for (const m of this.gmat.flat()) m.dispose(); this.mat.dispose(); }
  raeum(g) { for (const m of [...g.children]) { g.remove(m); if (!m.userData.geteilt) { m.geometry.dispose(); m.material.dispose(); } } }

  // ---------- Stand des Spiels zeichnen ----------
  zeichne(st, d, erst) {
    this.st = st; this.d = d; this.boden(erst); this.orte(erst); this.strassen(); this.baumstand(erst); this.loses(); for (const g of st.gebiete) if (erst) this.grow[g].value = 1; this.w.schatten = this.w.neu = true;
  }
  boden(erst) {
    const { w, l, d } = this, g = w.boden.geometry, a = g.getAttribute('color'), b = g.getAttribute('color2'), R = rng(9), dicht = d.orte.filter(o => o.st); if (this.misch >= 1) a.array.set(b.array); else for (let i = 0; i < a.array.length; i++) a.array[i] += (b.array[i] - a.array[i]) * w.misch.value; a.needsUpdate = true;
    for (let i = 0; i < this.tt.length; i++) {
      const f = this.tt[i], z = R(), x = w.mitte[i * 2], y = w.mitte[i * 2 + 1], mein = d.mein(f), wald = d.wald(f);
      if (!mein) H.copy(wald ? col(F.papierwald) : col(F.papier[Math.floor(z * 3)])); else if (wald) H.copy(col(F.wald)).lerp(col(F.hoch), klemme((l.hoch[f] - 700) / 900, 0, 0.4)); else if (d.acker.has(f)) H.copy(col(F.acker[(Math.floor(x * 2.2) * 7 + Math.floor(y * 1.5) * 13 + Math.floor(z * 1.3)) % F.acker.length])); else H.copy(col(F.wiese[(Math.floor(x) * 3 + Math.floor(y) * 5 + Math.floor(z * 1.5)) % 3]));
      H.multiplyScalar(mein ? 0.94 + z * 0.1 : 0.97 + z * 0.05); if (mein) for (const o of dicht) { const e = radius(o); if (Math.hypot(o.x - x, o.y - y) < e + 0.2) { H.lerp(col(F.stadt), 0.45); break; } }
      for (let q = 0; q < 3; q++) b.setXYZ(i * 3 + q, H.r, H.g, H.b);
    }
    b.needsUpdate = true; this.misch = erst ? 1 : 0; w.misch.value = this.misch;
  }
  orte(erst) {
    const { w, k, l, d, st } = this, L = new Map(), jetzt = this.t, sah = new Set(), Y = (x, y) => k.hoehe(x, y), setz = (key, art, v, x, y, rot = 0, s = 1) => { const q = art + '|' + v; if (!L.has(q)) L.set(q, []); if (!this.alter.has(key)) this.alter.set(key, erst ? -9 : jetzt + (this.verzug || 0) * Math.random()); sah.add(key); L.get(q).push([x - w.cx, Y(x, y), y - w.cz, rot, s, this.alter.get(key)]); };
    const rauch = [], mauern = new Set(); for (const o of d.orte) {
      const R = rng(o.i * 97 + 13), n = haeuser(o.ew), r = radius(o), belegt = [], art = bau(l, o).split(' ').filter(b => b && b !== 'dorf' && b !== 'mauer');
      if (!art.some(a => /kirche|dom/.test(a)) && (o.st || o.ew > 330)) art.unshift('kirche'); if (o.st >= 3) art.push('kirche');
      art.forEach((b, i) => { const aussen = b === 'silber', a = 2.4 + i * 1.9 + o.x, e = aussen ? r * 0.86 + 0.32 : i ? 0.5 : 0; let x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (!k.innen(x, y)) { x = o.x * 2 - x; y = o.y * 2 - y; } const s = b === 'kirche' ? o.st >= 3 ? 1.4 : o.st ? 1 : 0.7 : 1; belegt.push([x, y, /burg|dom|wall/.test(b) ? 0.6 : b === 'kirche' ? 0.3 * s : 0.45]); setz(`${o.i}b${i}${b}${s}`, b, 0, x, y, aussen ? a * 3 % 6.28 : 0.2, s); });
      for (let i = 0, m = 0; m < n && i < n * 3; i++) { const e = Math.sqrt(i + 0.6) * 0.19 * (0.94 + R() * 0.12), a = i * 2.39996 + o.x, v = Math.floor(R() * 3), g = 0.9 + R() * 0.2, x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (belegt.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2]) || !k.innen(x, y)) continue; m++; setz(`${o.i}h${i}`, 'haus:m', v, x, y, a + 1.57, g); }
      if (o.st >= 2) { mauern.add(o.i); const alt = this.mauern.get(o.i); if (!alt || Math.abs(alt.r - r) > 0.06) { if (alt) { this.G.remove(alt.m); alt.m.geometry.dispose(); alt.m.material.dispose(); } const m = w.mauer({ x: o.x, y: o.y, r: Math.max(r, 0.55) }); this.G.add(m); this.mauern.set(o.i, { r, m }); } }
    }
    for (const [i, m] of this.mauern) if (!mauern.has(i)) { this.G.remove(m.m); m.m.geometry.dispose(); m.m.material.dispose(); this.mauern.delete(i); }
    for (const b of d.bauten) { const [x, y, rot] = this.platz(b.art, b.f, b), s = { mine: 1.05, stein: 1.15, muehle: 1.25, forst: 1.2 }[b.art] || 1; setz('b' + b.i, BILD[b.art], 0, x, y, rot, s); if (b.art === 'mine') rauch.push([x + 0.1, Y(x, y) + 0.3, y - 0.05, 0.6, 0.5]); }
    for (const q of this.alter.keys()) if (!sah.has(q)) this.alter.delete(q); w.rauch = rauch.slice(0, 30);
    for (const [q, i] of this.I) if (!L.has(q)) i.m.count = 0;
    for (const [q, liste] of L) { let i = this.I.get(q); if (!i || i.gross < liste.length) { if (i) { this.G.remove(i.m); i.m.dispose(); } const [art, v] = q.split('|'), gross = Math.ceil(liste.length * 1.6) + 4, m = new THREE.InstancedMesh(modell(art, +v), this.mat, gross); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.G.add(m); this.I.set(q, i = { m, gross }); } i.liste = liste; i.m.count = liste.length; this.stellHaus(i); }
  }
  stellHaus(i) { let lebt = false; i.liste.forEach(([x, h, y, rot, s, t], n) => { const a = this.t - t, z = s * pop(a); if (a < 0.7) lebt = true; i.m.setMatrixAt(n, M.compose(A.set(x, h, y), Q.setFromAxisAngle(U, rot), S.set(z, z, z))); }); i.m.instanceMatrix.needsUpdate = true; i.lebt = lebt; return lebt; }
  /** Genaue Stelle im Feld; Mühlen rücken ans Ufer */
  platz(art, f, b) {
    if (b?.k) return [b.x, b.y, 0.35]; const [x, y] = this.l.mitte(f); if (art !== 'muehle') return [x, y, f * 1.7 % 0.8 - 0.4]; let n = [x, y, 0], d = 9; for (const s of this.k.d.fluss) for (let i = 0; i + 3 < s.l.length; i += 2) { const [p, q, r, u] = [s.l[i], s.l[i + 1], s.l[i + 2], s.l[i + 3]], L = (r - p) ** 2 + (u - q) ** 2 || 1, t = klemme(((x - p) * (r - p) + (y - q) * (u - q)) / L, 0, 1), a = p + (r - p) * t, c = q + (u - q) * t, e = Math.hypot(a - x, c - y); if (e < d) { d = e; const w = Math.atan2(u - q, r - p), o = 0.13 + s.b * 0.026; n = [a - Math.sin(w) * o, c + Math.cos(w) * o, -w]; } } return this.k.innen(n[0], n[1]) ? n : [x, y, 0];
  }
  strassen() {
    const { w, d, st } = this, mein = { p: [], c: [] }, hell = { p: [], c: [] }, fremd = { p: [], c: [] }; this.raeum(this.flach); for (const s of st.wege) if (d.handel.has(s.i)) { w.band(mein, s.l, 0.21, 0.018, '#8a6234'); w.band(hell, s.l, 0.12, 0.02, '#ecd49a'); } else w.band(fremd, s.l, 0.1, 0.018, '#a8926a', 3);
    for (const [o, n] of [[fremd, 3], [mein, 4], [hell, 5]]) if (o.p.length) this.flach.add(w.netz(o, n)); this.karren(d.wege.filter(s => d.handel.get(s.i) > 0).sort((a, b) => d.handel.get(b.i) - d.handel.get(a.i)).slice(0, 12));
  }
  karren(L) {
    const w = this.w, key = L.map(s => s.i).join(); if (key === this.kkey) return; this.kkey = key; const alt = new Map(w.beweg.map(b => [b.id, b])); w.beweg = [];
    const add = (id, art, l, v, s, hoch) => { const b = alt.get(id); alt.delete(id); if (b) return w.beweg.push(b); let len = 0; for (let i = 0; i + 3 < l.length; i += 2) len += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); const m = new THREE.Mesh(modell(art), this.mat); m.scale.setScalar(1.25); w.szene.add(m); w.beweg.push({ id, m, l, len, v, s: s * len * 2, hoch, wege: false }); };
    if (!w.ruhig && L.length) { for (const s of L) add(s.i, 'ochse', s.l, 0.35, Math.random(), 0.03); const e = this.k.d.fluss.filter(f => f.n === 'Elbe').sort((a, b) => b.l.length - a.l.length)[0]; for (const q of [0.2, 0.45, 0.8]) add('kahn' + q, 'kahn', e.l, 0.3, q, 0.02); } for (const b of alt.values()) w.szene.remove(b.m);
  }
  baumstand(erst) {
    const { d, l, st } = this, nah = new Map(), wege = new Set(); for (const o of d.orte) { const r = radius(o) + 0.16, R = Math.ceil(r); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const f = (Math.floor(o.y) + b) * l.W + Math.floor(o.x) + a; if (!nah.has(f)) nah.set(f, []); nah.get(f).push([o.x, o.y, r]); } }
    for (const w of st.wege) if (d.handel.has(w.i)) for (let i = 0; i + 3 < w.l.length; i += 2) { const [a, b, c, e] = [w.l[i], w.l[i + 1], w.l[i + 2], w.l[i + 3]], n = Math.ceil(Math.hypot(c - a, e - b) / 0.12); for (let q = 0; q <= n; q++) wege.add(Math.floor((a + (c - a) * q / n) * 5) + Math.floor((b + (e - b) * q / n) * 5) * 1000); }
    const bauten = d.bauten.map(b => this.platz(b.art, b.f, b)); for (const b of this.baum) {
      const weg = l.wald0[b.f] && !d.wald(b.f) || bauten.some(([x, y]) => Math.abs(b.x - x) < 0.46 && Math.hypot(b.x - x, b.y - y) < 0.46) || wege.has(Math.floor(b.x * 5) + Math.floor(b.y * 5) * 1000) || nah.get(Math.floor(b.y) * l.W + Math.floor(b.x))?.some(([x, y, r]) => Math.hypot(b.x - x, b.y - y) < r);
      if (weg === !b.da) continue; b.da = !weg; if (weg && !erst && this.grow[l.gebiet[b.f]].value >= 1) this.faellt.push([b, -Math.random() * 0.25]); else this.stellBaum(b);
    }
  }
  /** Erzsucher und Funde */
  loses() { const { st, l } = this; this.raeum(this.lose); for (const s of st.sucher) { const m = new THREE.Mesh(modell('sucher'), this.mat); m.userData = { geteilt: 1, art: 's', f: s.f }; m.scale.setScalar(1.5); this.lose.add(m); } for (const id of st.funde) { const m = new THREE.Mesh(modell('fund'), this.mat); m.userData = { geteilt: 1, art: 'f', f: l.erz.find(e => e.id === id).f }; m.scale.setScalar(1.6); this.lose.add(m); } }

  // ---------- Bauplätze, Vorschau, Auswahl ----------
  leer() { this.raeum(this.marke); this.geist = null; this.w.neu = true; }
  /** Bauplätze hervorheben: [[Feld, Güte 0–1], …] */
  felder(L, farbe = '#fff6b8', gut = '#ffd23d', dicht = 0.62) {
    if (!L.length) return; const { k, l, w } = this, P = [], Co = [], c = new THREE.Color(), e = 0.07; for (const [f, g] of L) { const x = f % l.W, y = Math.floor(f / l.W), a = [e, 0.5, 1 - e], p = (i, j) => [x + a[i] - w.cx, k.hoehe(x + a[i], y + a[j]) + 0.03, y + a[j] - w.cz]; c.set(farbe).lerp(col(gut), g); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { P.push(...p(i, j), ...p(i, j + 1), ...p(i + 1, j + 1), ...p(i, j), ...p(i + 1, j + 1), ...p(i + 1, j)); for (let q = 0; q < 6; q++) Co.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Co, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: dicht, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16 })); m.renderOrder = 8; m.userData.puls = dicht; this.marke.add(m); w.neu = true;
  }
  linie(l, farbe, b = 0.1, strich = 0) { const o = { p: [], c: [] }; this.w.band(o, l, b, 0.05, farbe, strich); if (!o.p.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: farbe, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false, depthTest: false })); m.renderOrder = 9; this.marke.add(m); this.w.neu = true; }
  kreis(x, y, r, farbe = '#ffffff', strich = 0) { const l = []; for (let i = 0; i <= 60; i++) l.push(x + Math.cos(i / 60 * 6.2832) * r, y + Math.sin(i / 60 * 6.2832) * r); this.linie(l, farbe, 0.09, strich); }
  rahmen(f, farbe = '#ffffff') { const x = f % this.l.W, y = Math.floor(f / this.l.W); this.linie([x, y, x + 1, y, x + 1, y + 1, x, y + 1, x, y], farbe, 0.09); }
  /** Das neue Gebäude schon einmal auf den Platz stellen */
  vorschau(art, f) { this.rahmen(f, '#1c3a4a'); if (!BILD[art]) return; const [x, y, rot] = this.platz(art, f), m = this.geist = new THREE.Group(); for (const [a, b, v] of art === 'dorf' ? [[-0.16, 0.05, 0], [0.15, -0.1, 1], [0.08, 0.18, 2]] : [[0, 0, 0]]) { const q = new THREE.Mesh(modell(BILD[art], v), this.mat); q.position.set(a, 0, b); q.rotation.y = rot + v; q.scale.setScalar(1.2); m.add(q); } m.position.set(x - this.w.cx, this.k.hoehe(x, y), y - this.w.cz); m.userData = { geteilt: 1, h: this.k.hoehe(x, y) }; this.marke.add(m); }

  /** Punkt auf dem Gelände unter dem Finger (Berge verschieben das Bild, darum Schritt für Schritt entlang des Blicks) */
  treffe(px, py) { const { w, k } = this, c = w.cam.position; A.set(px / w.w * 2 - 1, 1 - py / w.h * 2, 0.5).unproject(w.cam).sub(c).normalize(); if (A.y > -0.02) return null; const a = (4.4 - c.y) / A.y, e = (-0.1 - c.y) / A.y, h = t => c.y + A.y * t - k.hoehe(c.x + A.x * t + w.cx, c.z + A.z * t + w.cz); let v = a; for (let i = 1; i <= 80; i++) { const t = a + (e - a) * i / 80; if (h(t) <= 0) { let u = v, o = t; for (let q = 0; q < 12; q++) { const m = (u + o) / 2; h(m) <= 0 ? o = m : u = m; } v = o; break; } v = t; } return [c.x + A.x * v + w.cx, c.z + A.z * v + w.cz]; }

  tick(dt) {
    const w = this.w; this.t += dt; if (this.misch < 1) { this.misch = Math.min(1, this.misch + dt / 0.6); w.misch.value = this.misch; } for (const i of this.I.values()) if (i.lebt) { this.stellHaus(i); w.schatten = true; }
    for (const g of this.st.gebiete) { const v = this.grow[g]; if (v.value < 1) { v.value = Math.min(1, v.value + dt / 1.8); w.schatten = true; } } if (this.faellt.length) { for (const e of this.faellt) { e[1] += dt / 0.7; this.stellBaum(e[0], klemme(e[1], 0, 1)); } this.faellt = this.faellt.filter(e => e[1] < 1); if (!this.faellt.length) w.schatten = true; }
    const puls = Math.sin(this.t * 3.2); for (const m of this.marke.children) if (m.userData.puls) m.material.opacity = m.userData.puls * (0.86 + puls * 0.14); if (this.geist) this.geist.position.y = this.geist.userData.h + 0.05 + Math.abs(puls) * 0.05;
    for (const m of this.lose.children) { const { art, f } = m.userData, [x, y] = this.l.mitte(f), t = this.t * 0.7, a = art === 's' ? x + Math.cos(t) * 0.3 : x, b = art === 's' ? y + Math.sin(t * 2) * 0.22 : y; m.position.set(a - w.cx, this.k.hoehe(a, b) + (art === 'f' ? 0.06 + Math.abs(puls) * 0.05 : Math.abs(Math.sin(this.t * 6)) * 0.025), b - w.cz); m.rotation.y = art === 's' ? -Math.atan2(Math.cos(t * 2) * 0.44, -Math.sin(t) * 0.3) + 1.57 : this.t; }
    const j = (this.st.monat % 12 + 0.5) / 3, a = JAHRESZEIT[Math.floor(j) % 4], b = JAHRESZEIT[(Math.floor(j) + 1) % 4], q = klemme((j % 1 - 0.6) / 0.4, 0, 1); H.setRGB(...a.map((v, i) => v + (b[i] - v) * q), THREE.LinearSRGBColorSpace); w.boden.material.color.lerp(H, Math.min(1, dt * 1.5));
  }
}

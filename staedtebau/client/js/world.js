// Die sichtbare Stadt: Gelände, Wege, Gebäude (instanziert), Verkehr, Rauch, Bauvorschau, Kamera
import * as THREE from 'three';
import { Kit, mix } from './kit.js';
import { model, variants, PARTS, SMOKE } from './models.js';
import { paint, lights, crust, night } from './look.js';
import { N, G, DIRS, at, area, span, cells, isWay, isRoad, isWater, rng } from '../../shared/rules.js';

const C = N / 2, EL = 0.64, GRASS = ['#a9b758', '#94be4e', '#8cc04c', '#88c04c', '#84c04d', '#82c250'], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), COL = new THREE.Color();
export const QUALITY = { hoch: { dpr: 2, shadow: 4096, agents: 1 }, mittel: { dpr: 1.5, shadow: 2048, agents: 0.7 }, niedrig: { dpr: 1, shadow: 0, agents: 0.4 } };
const hash = n => { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); n = Math.imul(n ^ n >>> 12, 0x297a2d39); return (n ^ n >>> 15) >>> 0; };
const pop = t => t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // federt leicht über

/** Eine Modellart mit vielen Kopien; wächst bei Bedarf */
class Flock {
  constructor(scene, geo, mat, cap = 8, shadow = true) { Object.assign(this, { scene, geo, mat, shadow }); this.make(cap); }
  make(cap) { if (this.mesh) { this.scene.remove(this.mesh); this.mesh.dispose(); } const m = this.mesh = new THREE.InstancedMesh(this.geo, this.mat, cap); m.castShadow = this.shadow; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; this.cap = cap; this.scene.add(m); }
  room(n) { if (n > this.cap) this.make(Math.ceil(n * 1.5)); this.mesh.count = n; }
  put(i, x, y, z, rot, s = 1, sy = s) { this.mesh.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromAxisAngle(UP, rot), S.set(s, sy, s))); }
  done() { this.mesh.instanceMatrix.needsUpdate = true; }
}

export class World3D {
  constructor(canvas, cfg, quality) {
    this.cfg = cfg; this.canvas = canvas; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setClearColor(0, 0); r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 300); this.L = lights(this.scene); this.mat = paint(); this.sunBase = this.L.sun.intensity; this.skyBase = this.L.sky.intensity;
    this.flocks = new Map(); this.parts = new Map(); this.movers = new Map(); this.yaw = this.yawTo = 0; this.view = this.viewTo = 9; this.tx = this.tz = this.gx = this.gz = 0; this.time = 0; this.anims = new Map(); this.agents = []; this.puffs = []; this.nightTo = 0;
    this.ground = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.ground.receiveShadow = true; this.ways = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.ways.receiveShadow = true; this.ways.castShadow = true; this.scene.add(this.ground, this.ways);
    this.water = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, n: night }, vertexShader: 'varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 p; uniform float t, n; void main(){ float a = sin(p.x*3.1 + t*.9 + sin(p.y*2.3 - t*.5)*1.6), b = sin(p.y*3.7 - t*.7 + sin(p.x*1.9 + t*.4)*1.4); float s = smoothstep(1.45, 1.8, a + b); vec3 c = mix(vec3(.25,.62,.80), vec3(.36,.72,.87), .5 + .25*(a - b)); c = mix(c, vec3(.86,.96,1.), s*.6); gl_FragColor = vec4(mix(c, c*vec3(.34,.4,.62), n), 1.); }' })); this.scene.add(this.water);
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, 'rgba(60,70,60,.42)'); g.addColorStop(0.6, 'rgba(60,70,60,.2)'); g.addColorStop(1, 'rgba(60,70,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    this.under = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); this.under.rotation.x = -Math.PI / 2; this.scene.add(this.under);
    this.aid = new THREE.Group(); this.scene.add(this.aid); this.flatOk = new THREE.MeshBasicMaterial({ color: '#eaffd0', transparent: true, opacity: 0.6, depthWrite: false }); this.flatBad = new THREE.MeshBasicMaterial({ color: '#ff6a55', transparent: true, opacity: 0.6, depthWrite: false }); this.ghostMat = paint({ transparent: true, opacity: 0.82 }); this.unit = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.tiles = new THREE.InstancedMesh(this.unit, this.flatOk, 200); this.tiles.count = 0; this.tiles.frustumCulled = false; this.tiles.renderOrder = 3; this.scene.add(this.tiles); this.ring = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#fffbe0', transparent: true, opacity: 0.38, depthWrite: false })); this.ring.visible = false; this.ring.renderOrder = 2; this.scene.add(this.ring);
    this.sel = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffd23f', depthTest: true })); this.sel.visible = false; this.scene.add(this.sel); this.grid = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, depthWrite: false })); this.grid.visible = false; this.scene.add(this.grid);
    this.quality(quality); addEventListener('resize', () => this.resize());
  }
  quality(q) {
    const o = this.q = QUALITY[q] || QUALITY.mittel, s = this.L.sun; this.r.setPixelRatio(Math.min(devicePixelRatio, o.dpr)); this.r.shadowMap.enabled = !!o.shadow; s.castShadow = !!o.shadow; s.shadow.mapSize.set(o.shadow || 16, o.shadow || 16); s.shadow.map?.dispose(); s.shadow.map = null; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.025;
    this.scene.traverse(m => { if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(k => { k.needsUpdate = true; }); }); this.resize(); if (this.city) { this.sun(); this.populate(true); }
  }
  resize() { const w = innerWidth, h = innerHeight; this.w = w; this.h = h; this.r.setSize(w, h, false); }

  // ---------- Stadt setzen und ändern ----------
  set(city, fit = true) { this.city = city; this.anims.clear(); this.puffs = []; this.terrain(); this.pave(); this.sync(); this.populate(true); this.select(null); if (fit) this.fit(); }
  fit() { const s = this.size + 2; this.gx = this.tx = 0; this.gz = this.tz = 0; const a = this.w / this.h; this.viewTo = Math.min(20, Math.max(s * 0.55, s * 0.76 / a)); this.view = this.viewTo * 1.12; }
  /** ids: neu oder geändert (federn herein), ground: Wege oder Wasser geändert */
  change({ ids = [], ground = false }) { ids.forEach(id => this.anims.set(+id, this.time)); if (ground) { this.terrain(); this.pave(); this.populate(); } this.sync(); }
  grow(old) { const a = area(this.cfg, old), c = this.city; for (const id in c.b) { const b = c.b[id]; if (b.x < a.lo || b.y < a.lo || b.x >= a.hi || b.y >= a.hi) this.anims.set(+id, this.time + 0.2 + Math.hypot(b.x - C, b.y - C) * 0.05); } this.terrain(); this.pave(); this.sync(); this.populate(); this.viewTo = Math.max(this.viewTo, Math.min(20, (this.size + 2) * 0.55)); this.gx = this.gz = 0; }
  terrain() {
    const { cfg, city } = this, a = area(cfg, city.rank), lo = a.lo - 1, hi = a.hi + 1, k = new Kit(11), base = GRASS[city.rank - 1], wet = (x, y) => x >= 0 && y >= 0 && x < N && y < N && isWater(city.g[at(x, y)]), w = []; this.size = a.size; this.lo = lo; this.hi = hi;
    for (let y = lo; y < hi; y++) for (let x = lo; x < hi; x++) {
      const X = x - C, Z = y - C, h = hash(x * 91 + y * 7919); if (!wet(x, y)) { const rim = x < a.lo || y < a.lo || x >= a.hi || y >= a.hi; let c = mix(base, (x + y) % 2 ? '#ffffff' : '#5d8f2c', 0.028); c = mix(c, h % 3 ? '#c4c455' : '#4f8f2f', (h % 97) / 97 * 0.07); if (rim) c = mix(c, '#5f9a35', 0.14); k.flat(X + 0.5, 0, Z + 0.5, 1, 1, c); continue; }
      w.push(X, -0.09, Z + 1, X + 1, -0.09, Z + 1, X + 1, -0.09, Z, X, -0.09, Z + 1, X + 1, -0.09, Z, X, -0.09, Z);
      DIRS.forEach(([dx, dy], d) => { const nx = x + dx, ny = y + dy; if (wet(nx, ny) || nx < lo || ny < lo || nx >= hi || ny >= hi) return; k.at(X + 0.5, 0, Z + 0.5, d * Math.PI / 2, 1, () => { k.quad([0.5, -0.09, 0.5], [-0.5, -0.09, 0.5], [-0.5, 0, 0.5], [0.5, 0, 0.5], '#b89a62'); k.quad([-0.5, -0.082, 0.5], [0.5, -0.082, 0.5], [0.5, -0.082, 0.42], [-0.5, -0.082, 0.42], '#d9c68e'); }); });
    }
    const L = lo - C, H = hi - C, edge = (s, i) => { const q = [[i, hi - lo - 1], [hi - lo - 1, hi - lo - 1 - i], [hi - lo - 1 - i, 0], [0, i]][s]; return wet(lo + q[0], lo + q[1]); }; crust(k, L, H, 1.5 + this.size * 0.02, base, edge);
    this.ground.geometry.dispose(); this.ground.geometry = k.geometry(); this.water.geometry.dispose(); this.water.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); this.water.geometry.computeBoundingSphere();
    this.under.position.y = -2.6 - this.size * 0.02; this.under.scale.setScalar((hi - lo) * 1.5); const p = []; for (let i = a.lo; i <= a.hi; i++) p.push(i - C, 0.012, a.lo - C, i - C, 0.012, a.hi - C, a.lo - C, 0.012, i - C, a.hi - C, 0.012, i - C); this.grid.geometry.dispose(); this.grid.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const R = rng(77); this.rim = []; for (let y = lo; y < hi; y++) for (let x = lo; x < hi; x++) { if (x > lo && y > lo && x < hi - 1 && y < hi - 1) continue; const q = R(), t = R(), s = R(); if (wet(x, y)) continue; if (q < 0.62) this.rim.push([t < 0.36 ? 'tanne' : t < 0.68 ? 'baum' : t < 0.92 ? 'busch' : 'fels', x, y, Math.floor(s * 3.99)]); }
    this.sun(); this.dirty();
  }
  pave() {
    const { city, lo, hi } = this, k = new Kit(5), g = (x, y) => x >= lo && y >= lo && x < hi && y < hi && x >= 0 && y >= 0 && x < N && y < N ? city.g[at(x, y)] : 0;
    for (let y = Math.max(0, lo); y < Math.min(N, hi); y++) for (let x = Math.max(0, lo); x < Math.min(N, hi); x++) {
      const v = g(x, y); if (!isWay(v)) continue; const kind = v % 4, over = v > G.WATER, con = DIRS.map(([dx, dy]) => isWay(g(x + dx, y + dy))), n = con.filter(Boolean).length, Y = over ? 0.05 : 0;
      k.at(x - C + 0.5, 0, y - C + 0.5, 0, 1, () => {
        if (over) { k.box(0, -0.02, 0, 1, 0.07, 1, kind === 1 ? '#a8763f' : '#b9b4a8'); con.forEach((q, d) => { if (!q) k.at(0, 0, 0, d * Math.PI / 2, 1, () => { k.box(0, 0.05, 0.47, 1, 0.09, 0.03, kind === 1 ? '#8a5b33' : '#cfcabd'); for (const i of [-0.4, 0, 0.4]) k.box(i, -0.09, 0.45, 0.07, 0.17, 0.07, kind === 1 ? '#7a5330' : '#a39e92'); }); }); }
        if (kind === 1) { const c = mix('#d2b57e', '#b9975c', (hash(x * 31 + y) % 100) / 260); if (over) { for (let i = 0; i < 6; i++) k.flat(-0.42 + i * 0.168, Y + 0.003, 0, 0.012, 0.98, '#8a5b33'); return; } k.disc(0, 0.011, 0, 0.33, c, 10); con.forEach((q, d) => { if (q) k.at(0, 0, 0, d * Math.PI / 2, 1, () => k.quad([-0.27, 0.01, 0.5], [0.27, 0.01, 0.5], [0.27, 0.01, 0], [-0.27, 0.01, 0], c)); }); for (let i = 0; i < 3; i++) { const a = k.R() * 6.28, r = k.R() * 0.24; k.box(Math.sin(a) * r, 0.008, Math.cos(a) * r, 0.04, 0.01, 0.035, '#a98a55'); } return; }
        if (kind === 3) { k.box(0, Y, 0, 1, 0.022, 1, '#dccdab'); for (let i = -1; i <= 1; i++) { k.flat(i * 0.33, Y + 0.024, 0, 0.012, 1, '#c6b38a'); k.flat(0, Y + 0.024, i * 0.33, 1, 0.012, '#c6b38a'); } if (hash(x * 7 + y * 13) % 3 === 0) k.flat(0.165, Y + 0.0235, 0.165, 0.32, 0.32, '#d2bf97'); return; }
        k.flat(0, Y + 0.014, 0, 1, 1, '#5f646a'); const rd = DIRS.map(([dx, dy]) => isRoad(g(x + dx, y + dy))), W = 0.12, H = 0.03, c = '#cfccc2';
        for (let d = 0; d < 4; d++) k.at(0, 0, 0, d * Math.PI / 2, 1, () => {
          if (!con[d]) k.box(0, Y, 0.5 - W / 2, 1 - 2 * W, H, W, c); const e = (d + 1) % 4, [ax, ay] = DIRS[d], [bx, by] = DIRS[e]; if (!(rd[d] && rd[e] && isRoad(g(x + ax + bx, y + ay + by)))) k.box(0.5 - W / 2, Y, 0.5 - W / 2, W, H, W, c);
          if (!rd[d]) return; if (n > 2 && !(isRoad(g(x + ax + bx, y + ay + by)) && isRoad(g(x + ax - bx, y + ay - by)))) for (let i = -2; i <= 2; i++) k.flat(i * 0.13, Y + 0.0165, 0.4, 0.065, 0.12, '#ece9df'); else if (n <= 2) k.flat(0, Y + 0.0165, 0.31, 0.024, 0.2, '#ece9df');
        });
        if (n === 2 && rd[0] === rd[2]) { const s = rd[0] ? 0 : 1; k.at(0, 0, 0, s * Math.PI / 2, 1, () => k.flat(0, Y + 0.0165, 0, 0.024, 0.18, '#ece9df')); }
      });
    }
    this.ways.geometry.dispose(); this.ways.geometry = k.geometry(); this.dirty();
  }
  key(b, id) { return `${b.t}|${b.lv || 1}|${hash(+id + 3) % variants(b.t)}`; }
  where(b) { const [w, d] = span(this.cfg.buildings[b.t], b.r); return [b.x + w / 2 - C, b.y + d / 2 - C]; }
  sync() { // verteilt alle Gebäude auf ihre Modellgruppen
    const { city, lo, hi } = this, groups = new Map(), add = (key, e) => { let l = groups.get(key); if (!l) groups.set(key, l = []); l.push(e); }, parts = {}, taken = new Set(); this.emit = []; this.boxes = [];
    for (const id in city.b) { const b = city.b[id]; if (b.x < lo || b.y < lo || b.x >= hi || b.y >= hi) continue; const [x, z] = this.where(b); taken.add(at(b.x, b.y)); const lean = this.cfg.buildings[b.t].nature; add(this.key(b, id), { id: +id, x, z, r: b.r * Math.PI / 2 + (lean ? hash(+id) % 60 / 100 : 0) }); if (PARTS[b.t]) (parts[b.t] ||= []).push({ x, z, r: b.r * Math.PI / 2, id: +id }); const e = SMOKE[b.t]; if (e && (b.t !== 'huette' || b.lv > 1)) { const c = Math.cos(b.r * Math.PI / 2), s = Math.sin(b.r * Math.PI / 2); this.emit.push([x + e[0] * c + e[2] * s, e[1], z - e[0] * s + e[2] * c, b.t === 'fabrik' ? 1.5 : 0.7]); } if (!lean) { const g = model(b.t, b.lv, hash(+id + 3) % variants(b.t)), [w, d] = span(this.cfg.buildings[b.t], b.r); this.boxes.push({ id: +id, x, z, w: w / 2 - 0.08, d: d / 2 - 0.08, h: Math.max(0.12, g.boundingBox.max.y * 0.94) }); } }
    this.emit = this.emit.sort((a, b) => b[3] - a[3]).slice(0, 24); // wenige Schornsteine rauchen richtig, statt dass viele tupfen
    for (const [t, x, y, v] of this.rim) if (!taken.has(at(x, y))) add(`${t}|1|${v % variants(t)}`, { id: 0, x: x - C + 0.5, z: y - C + 0.5, r: v, s: 0.72 });
    for (const [key, f] of this.flocks) if (!groups.has(key)) f.room(0);
    this.live = [];
    for (const [key, l] of groups) { let f = this.flocks.get(key); if (!f) { const [t, lv, v] = key.split('|'); this.flocks.set(key, f = new Flock(this.scene, model(t, +lv, +v), this.mat, l.length + 4)); } f.room(l.length); l.forEach((e, i) => { const t0 = this.anims.get(e.id); if (t0 !== undefined) this.live.push({ f, i, e, t0 }); f.put(i, e.x, 0, e.z, e.r, t0 !== undefined ? 0.001 : e.s || 1); }); f.list = l; f.done(); }
    for (const t in PARTS) { const l = parts[t] || [], key = PARTS[t].key; let f = this.parts.get(t); if (!f) { if (!l.length) continue; this.parts.set(t, f = new Flock(this.scene, model(key), this.mat, 2, false)); } f.room(l.length); f.list = l; }
    this.heat(this.heatFn); this.dirty();
  }
  /** Färbt Gebäude ein: fn(id) → 0–1 (rot bis grün), null = grau; ohne fn normale Farben */
  heat(fn) { if (!fn && !this.heatFn) return; this.heatFn = fn; for (const f of this.flocks.values()) { if (!f.mesh.count) continue; f.list.forEach((e, i) => { const v = fn ? fn(e.id) : 1; if (!fn) COL.set('#ffffff'); else if (v == null) COL.setRGB(0.62, 0.64, 0.66); else COL.setHSL(v * 0.33, 0.85, 0.62); f.mesh.setColorAt(i, COL); }); f.mesh.instanceColor.needsUpdate = true; f.mesh.material.needsUpdate = true; } }
  dirty() { this.r.shadowMap.needsUpdate = true; }
  sun() { const s = this.L.sun, a = this.yaw * Math.PI / 2, R = (this.size + 2) * 0.72 + 3, dir = V.set(-0.75, 1.35, 0.5).applyAxisAngle(UP, a); s.position.copy(dir).multiplyScalar(60 / dir.length()); s.target.position.set(0, 0, 0); s.target.updateMatrixWorld(); const c = s.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 130; c.updateProjectionMatrix(); this.dirty(); }

  // ---------- Verkehr und Menschen ----------
  populate(reset) {
    if (reset) this.agents = []; const { city } = this, roads = [], ways = []; for (let i = 0; i < N * N; i++) { const x = i % N, y = i / N | 0; if (x < this.lo || y < this.lo || x >= this.hi || y >= this.hi) continue; const g = city.g[i]; if (isWay(g)) ways.push(i); if (isRoad(g)) roads.push(i); }
    this.roads = roads; this.wayList = ways; const cnt = t => Object.values(city.b).filter(b => b.t === t).length, k = this.q.agents, p = city.pop || 0, want = { auto: Math.min(roads.length * 0.3, 3 + p / 22, 80) * k, laster: Math.min(roads.length * 0.04, p / 200, 10) * k, bus: roads.length > 6 ? Math.min(cnt('bus') * 1.5, 10) : 0, tram: roads.length > 10 ? Math.min(cnt('tram') * 1.5, 8) : 0, mensch: Math.min(ways.length * 0.8, 3 + p / 7, 110) * k }; if (!roads.length) want.auto = want.laster = 0;
    const ok = a => a.k === 'mensch' ? isWay(city.g[at(a.x, a.y)]) : isRoad(city.g[at(a.x, a.y)]); this.agents = this.agents.filter(ok);
    for (const kind in want) { const l = this.agents.filter(a => a.k === kind); let d = Math.floor(want[kind]) - l.length; while (d-- > 0) this.spawn(kind); if (d < -4) l.slice(d).forEach(a => this.agents.splice(this.agents.indexOf(a), 1)); }
  }
  spawn(k) { const l = k === 'mensch' ? this.wayList : this.roads; if (!l.length) return; const i = l[Math.random() * l.length | 0], a = { k, x: i % N, y: i / N | 0, t: Math.random(), v: Math.random() * 97 | 0, sp: k === 'mensch' ? 0.16 + Math.random() * 0.1 : k === 'auto' ? 0.8 + Math.random() * 0.4 : 0.6, side: Math.random() < 0.5 ? 1 : -1 }; a.i = Math.random() * 4 | 0; a.o = this.turn(a); a.i = a.o; this.agents.push(a); }
  turn(a) { const g = (x, y) => x >= this.lo && y >= this.lo && x < this.hi && y < this.hi && x >= 0 && y >= 0 && x < N && y < N && (a.k === 'mensch' ? isWay : isRoad)(this.city.g[at(x, y)]), back = (a.i + 2) % 4, l = [0, 1, 2, 3].filter(d => d !== back && g(a.x + DIRS[d][0], a.y + DIRS[d][1])); if (!l.length) return back; return l.includes(a.i) && Math.random() < 0.55 ? a.i : l[Math.random() * l.length | 0]; }
  traffic(dt) {
    const busy = new Map(); for (const a of this.agents) if (a.k !== 'mensch') { const q = at(a.x, a.y) * 4 + a.i, v = busy.get(q); if (v === undefined || a.t < v) busy.set(q, a.t); }
    const n = {}; for (let j = this.agents.length - 1; j >= 0; j--) {
      const a = this.agents[j], walk = a.k === 'mensch', L = walk ? 0.435 * a.side : 0.17, ds = a.sp * dt * (a.i === a.o ? 1 : 0.8);
      if (!walk && a.t > 0.8) { const f = busy.get(at(a.x + DIRS[a.o][0], a.y + DIRS[a.o][1]) * 4 + a.o); a.t = f !== undefined && f < 0.45 ? Math.min(0.97, a.t + ds) : a.t + ds; } else a.t += ds;
      if (a.t >= 1) { const x = a.x + DIRS[a.o][0], y = a.y + DIRS[a.o][1], ok = x >= 0 && y >= 0 && x < N && y < N && (walk ? isWay : isRoad)(this.city.g[at(x, y)]); if (ok) { a.x = x; a.y = y; a.i = a.o; a.o = this.turn(a); a.t -= 1; } else { a.i = a.o; a.o = this.turn(a); a.t = 0.5; if (!(walk ? isWay : isRoad)(this.city.g[at(a.x, a.y)])) { this.agents.splice(j, 1); continue; } } }
      const [ix, iz] = DIRS[a.i], [ox, oz] = DIRS[a.o], t = a.t, cx = a.x - C + 0.5, cz = a.y - C + 0.5, ax = cx - ix * 0.5 - iz * L, az = cz - iz * 0.5 + ix * L, bx = cx + ox * 0.5 - oz * L, bz = cz + oz * 0.5 + ox * L; let X, Z, dx, dz;
      if (a.i === a.o) { X = ax + (bx - ax) * t; Z = az + (bz - az) * t; dx = ix; dz = iz; } else if ((a.i + 2) % 4 === a.o) { const w = t * Math.PI, m = -Math.cos(w) * L, s = Math.sin(w) * 0.42; X = cx - ix * 0.5 + iz * m + ix * s; Z = cz - iz * 0.5 - ix * m + iz * s; dx = Math.sin(w) * iz * L + Math.cos(w) * ix * 0.42; dz = -Math.sin(w) * ix * L + Math.cos(w) * iz * 0.42; }
      else { const qx = cx - iz * L - oz * L, qz = cz + ix * L + ox * L, u = 1 - t; X = u * u * ax + 2 * u * t * qx + t * t * bx; Z = u * u * az + 2 * u * t * qz + t * t * bz; dx = u * (qx - ax) + t * (bx - qx); dz = u * (qz - az) + t * (bz - qz); }
      const kinds = walk ? 6 : a.k === 'auto' ? 7 : 1, key = `x_${a.k}|${a.v % kinds}`; let f = this.movers.get(key); if (!f) this.movers.set(key, f = new Flock(this.scene, model('x_' + a.k, 1, a.v % kinds), this.mat, walk ? 60 : 40, false)); const i = n[key] = (n[key] ?? -1) + 1; if (i >= f.cap) f.make(f.cap * 2);
      const br = city5(this.city.g[at(a.x, a.y)]); f.put(i, X, br + (walk ? 0.03 + Math.abs(Math.sin(this.time * 9 + a.v)) * 0.012 : 0.015), Z, Math.atan2(dx, dz), walk ? 1.25 : 1);
    }
    for (const [key, f] of this.movers) { f.mesh.count = (n[key] ?? -1) + 1; f.done(); }
  }
  smoke(dt) {
    let f = this.smokeF; if (!f) f = this.smokeF = new Flock(this.scene, model('x_rauch'), paint({ transparent: true, opacity: 0.7 }), 90, false); if (this.emit?.length && this.puffs.length < 88) for (const e of this.emit) if (Math.random() < dt * 1.3) this.puffs.push({ x: e[0], y: e[1], z: e[2], s: e[3], t: 0, w: Math.random() * 6 });
    this.puffs = this.puffs.filter(p => (p.t += dt / 2.6) < 1).slice(-88); f.room(this.puffs.length); this.puffs.forEach((p, i) => f.put(i, p.x + p.t * 0.25 + Math.sin(p.w + p.t * 3) * 0.04, p.y + p.t * 0.75 * p.s, p.z - p.t * 0.12, p.w, p.s * (0.35 + p.t) * (p.t > 0.7 ? (1 - p.t) / 0.3 : 1))); f.done();
  }

  // ---------- Bauhilfen ----------
  /** o: { type, x, y, r, lv, ok, radius } oder null */
  ghost(o) {
    const g = this.aid; this.ring.visible = false; if (!o) { g.clear(); this.gkey = null; if (!this.painting) this.tiles.count = 0; return; } const t = this.cfg.buildings[o.type], lv = o.lv || 1, key = o.type + lv; if (this.gkey !== key) { g.clear(); const m = new THREE.Mesh(model(o.type, lv, 0), this.ghostMat); m.renderOrder = 4; g.add(m); const P = PARTS[o.type]; if (P) { const q = new THREE.Mesh(model(P.key), this.ghostMat); q.position.set(0, P.y, P.z); g.add(q); } this.gkey = key; }
    const [x, z] = this.where({ t: o.type, x: o.x, y: o.y, r: o.r }); g.position.set(x, 0.03, z); g.rotation.y = o.r * Math.PI / 2; this.ghostMat.color.set(o.ok ? '#ffffff' : '#ff9a88'); this.mark(cells(t, o.x, o.y, o.r), o.ok); if (o.radius) this.reach(o.x, o.y, o.r, t, o.radius);
  }
  reach(x, y, r, t, R) { const [w, d] = span(t, r), a = x - C - R - 0.3, b = x + w - C + R + 0.3, e = y - C - R - 0.3, f = y + d - C + R + 0.3, rr = Math.min(R + 0.3, 20), s = new THREE.Shape(); s.absarc(b - rr, f - rr, rr, 0, Math.PI / 2); s.absarc(a + rr, f - rr, rr, Math.PI / 2, Math.PI); s.absarc(a + rr, e + rr, rr, Math.PI, Math.PI * 1.5); s.absarc(b - rr, e + rr, rr, Math.PI * 1.5, Math.PI * 2); const key = [a, b, e, f].join(); if (this.rkey !== key) { this.rkey = key; this.ring.geometry.dispose(); this.ring.geometry = new THREE.ShapeGeometry(s, 10).rotateX(Math.PI / 2); this.ring.material.side = THREE.DoubleSide; } this.ring.position.y = 0.035; this.ring.visible = true; }
  mark(list, ok = true) { const m = this.tiles; m.material = ok ? this.flatOk : this.flatBad; m.count = Math.min(200, list.length); for (let i = 0; i < m.count; i++) m.setMatrixAt(i, M4.makeScale(0.94, 1, 0.94).setPosition(list[i][0] - C + 0.5, 0.045, list[i][1] - C + 0.5)); m.instanceMatrix.needsUpdate = true; this.painting = list.length > 0; }
  select(id) { const b = id && this.city.b[id]; this.sel.visible = !!b; if (!b) return; const t = this.cfg.buildings[b.t], [w, d] = span(t, b.r), [x, z] = this.where(b), k = new Kit(), q = 0.055; for (const s of [-1, 1]) { k.box(0, 0, s * (d / 2 - q / 2), w, 0.05, q, '#fff'); k.box(s * (w / 2 - q / 2), 0, 0, q, 0.05, d, '#fff'); } this.sel.geometry.dispose(); this.sel.geometry = k.geometry(); this.sel.position.set(x, 0.012, z); }

  // ---------- Kamera und Auswahl ----------
  rotate(d) { this.yawTo += d; } zoom(f, px, py) { const v = Math.max(2.6, Math.min(24, this.viewTo * f)); if (px !== undefined) { const p = this.floor(px, py), k = 1 - v / this.viewTo; if (p) { this.gx += (p.x - this.gx) * k; this.gz += (p.z - this.gz) * k; } } this.viewTo = v; this.clamp(); }
  clamp() { const m = this.size / 2 + 1; this.gx = Math.max(-m, Math.min(m, this.gx)); this.gz = Math.max(-m, Math.min(m, this.gz)); }
  pan(dx, dy, soft) { const s = 2 * this.view / this.h, a = this.yaw * Math.PI / 2 + Math.PI / 4, X = -dx * s, Y = -dy * s / Math.sin(EL); this.gx += X * Math.cos(a) + Y * Math.sin(a); this.gz += -X * Math.sin(a) + Y * Math.cos(a); this.clamp(); if (!soft) { this.tx = this.gx; this.tz = this.gz; } }
  look(x, y) { this.gx = x - C + 0.5; this.gz = y - C + 0.5; }
  ray(px, py) { const v = new THREE.Vector3(px / this.w * 2 - 1, 1 - py / this.h * 2, -1).unproject(this.cam), d = new THREE.Vector3(); this.cam.getWorldDirection(d); return { o: v, d }; }
  floor(px, py) { const { o, d } = this.ray(px, py), t = -o.y / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t }; }
  tile(px, py) { const p = this.floor(px, py); return { fx: p.x + C, fy: p.z + C, x: Math.floor(p.x + C), y: Math.floor(p.z + C) }; }
  pick(px, py) { const { o, d } = this.ray(px, py); let best = null, bt = 1e9; for (const b of this.boxes || []) { let t0 = -1e9, t1 = 1e9; for (const [p, q, a, c] of [[o.x, d.x, b.x - b.w, b.x + b.w], [o.y, d.y, 0, b.h], [o.z, d.z, b.z - b.d, b.z + b.d]]) { const u = (a - p) / q, v = (c - p) / q; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t0 <= t1 && t0 < bt) { bt = t0; best = b.id; } } return best; }
  /** Feldkoordinaten → Bildschirm */
  screen(x, y, h = 0) { V.set(x - C, h, y - C).project(this.cam); return [(V.x + 1) / 2 * this.w, (1 - V.y) / 2 * this.h]; }
  height(id) { return this.boxes?.find(b => b.id === id)?.h || 0.5; }

  frame(dt) {
    this.time += dt; const k = 1 - Math.exp(-dt * 9), oldYaw = this.yaw; this.yaw += (this.yawTo - this.yaw) * k; if (Math.abs(this.yawTo - this.yaw) < 0.002) this.yaw = this.yawTo; if (this.yaw !== oldYaw) this.sun(); this.view += (this.viewTo - this.view) * k; this.tx += (this.gx - this.tx) * k; this.tz += (this.gz - this.tz) * k;
    const a = this.yaw * Math.PI / 2 + Math.PI / 4, c = this.cam, asp = this.w / this.h; c.top = this.view; c.bottom = -this.view; c.right = this.view * asp; c.left = -c.right; c.position.set(this.tx + Math.sin(a) * Math.cos(EL) * 90, Math.sin(EL) * 90, this.tz + Math.cos(a) * Math.cos(EL) * 90); c.lookAt(this.tx, 0, this.tz); c.updateProjectionMatrix(); c.updateMatrixWorld();
    if (this.live?.length) { this.live = this.live.filter(({ f, i, e, t0 }) => { const t = (this.time - t0) / 0.45, s = t <= 0 ? 0.001 : pop(t); f.put(i, e.x, 0, e.z, e.r, s, t < 1 ? s * (1 + 0.25 * Math.sin(Math.max(0, t) * Math.PI)) : s); f.mesh.instanceMatrix.needsUpdate = true; if (t >= 1) { this.anims.delete(e.id); return false; } return true; }); this.dirty(); }
    for (const [t, f] of this.parts) { const P = PARTS[t]; f.list?.forEach((e, i) => { const x = e.x + Math.sin(e.r) * P.z, z = e.z + Math.cos(e.r) * P.z; if (P.spin) { Q.setFromAxisAngle(UP, e.r).multiply(QZ.setFromAxisAngle(AZ, this.time * P.spin + e.id)); f.mesh.setMatrixAt(i, M4.compose(V.set(x, P.y, z), Q, S.set(1, 1, 1))); } else f.put(i, x, P.y + Math.sin(this.time * 0.8 + e.id) * P.bob, z, e.r + (P.bob > 0.1 ? this.time * 0.1 : 0)); }); f.done(); }
    if (night.value !== this.nightTo) { const d = this.nightTo - night.value; night.value = Math.abs(d) < 0.01 ? this.nightTo : night.value + Math.sign(d) * Math.min(Math.abs(d), dt * 0.5); const n = night.value; this.L.sun.intensity = this.sunBase * (1 - n * 0.72); this.L.sky.intensity = this.skyBase * (1 - n * 0.55); this.L.sun.color.set('#fff1d6').lerp(COL.set('#8fa6ff'), n); this.L.sky.color.set('#f2f7ff').lerp(COL.set('#7f8fd8'), n); }
    this.water.material.uniforms.t.value = this.time; if (this.city) { this.traffic(Math.min(dt, 0.1)); this.smoke(Math.min(dt, 0.1)); } this.r.render(this.scene, c);
  }
}
const QZ = new THREE.Quaternion(), AZ = new THREE.Vector3(0, 0, 1), city5 = g => g > G.WATER ? 0.05 : 0;

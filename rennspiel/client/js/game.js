// Ein laufendes Rennen im Browser: eigenes Auto wird lokal simuliert, alle anderen kommen vom Server.
import * as THREE from 'three';
import { Track } from '/shared/track.js';
import { makeSpec, newCar, step, sync, placeAt, collide, draftFrom, DT } from '/shared/physics.js';
import { speedProfile } from '/shared/ai.js';
import { World, QUALITY } from './world.js';
import { makeCar, makeCockpit } from './cars.js';
import { audio, EngineSound } from './audio.js';
import { Input } from './input.js';
import { Particles, Skids, Rain, RaceLine } from './fx.js';
import { Hud } from './hud.js';
import { preload } from './sponsors.js';
import { brakeZones } from '/shared/brake.js';

export const CAMS = [['cockpit', 'Cockpit'], ['haube', 'Haube'], ['nah', 'Verfolger'], ['fern', 'Verfolger weit'], ['heli', 'Helikopter'], ['tv', 'TV-Kamera']];
const tracks = new Map();
export const loadTrack = (track, rev = 0) => { const id = track + '@' + rev; if (!tracks.has(id)) tracks.set(id, fetch(`/tracks/${track}.json${rev ? '?v=' + rev : ''}`).then(r => { if (!r.ok) throw new Error('Strecke nicht ladbar'); return r.json(); }).then(d => new Track(d)).catch(e => { tracks.delete(id); throw e; })); return tracks.get(id); };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

export class Game {
  constructor(app, msg, replay = null) { this.app = app; this.replay = replay; this.net = replay?.net || app.net; // replay: { net:{time}, rate, tick(game, dt), close() }
    this.m = msg; this.cars = new Map(); this.order = []; this.alive = true; this.vis = { x: 0, z: 0, h: 0, y: 0 }; this.cam = new THREE.PerspectiveCamera(65, 1, 0.08, 9000); this.scene = new THREE.Scene(); this.camPos = new THREE.Vector3(); this.camLook = new THREE.Vector3(); this.input = new Input(app.prefs); this.acc = 0; this.sent = 0; this.fr = 0; this.shake = 0; this.queue = []; this.slow = 0; }
  async init(progress) {
    const m = this.m, app = this.app; this.meta = app.cfg.tracks[m.track]; progress('Strecke laden', 0); const tr = this.tr = await loadTrack(m.track, this.meta.rev); await preload();
    const mine = m.cars.find(c => c.id === m.me) || m.cars[0], zones = mine ? brakeZones(tr, makeSpec(app.cfg.vehicles.find(v => v.id === mine.vid), mine.setup), m.wet) : [];
    this.quality = app.prefs.quality; const Q = this.q = QUALITY[this.quality];
    this.world = await new World(tr, this.meta, { quality: this.quality, wet: m.wet, time: m.time, zones, sponsors: app.cfg.sponsors }).build(progress);
    if (!this.alive) { this.world.dispose(); return; }
    this.scene.add(this.world.group); this.scene.fog = this.world.fog; this.scene.add(this.cam); const r = app.renderer; r.shadowMap.enabled = !!Q.shadow; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMappingExposure = m.time === 'nacht' ? 1.25 : 1.0; app.resize();
    const es = new THREE.Scene(), d = this.world.dome; es.add(d.clone()); const pm = new THREE.PMREMGenerator(r); this.env = pm.fromScene(es, 0, 1, 12000); pm.dispose(); this.scene.environment = this.env.texture; this.scene.environmentIntensity = m.time === 'nacht' ? 0.5 : 0.8;
    this.parts = new Particles(this.scene); this.skids = new Skids(this.scene); if (m.wet) this.rain = new Rain(this.scene); this.line = new RaceLine(this.scene); this.line.m.visible = false;
    this.hud = new Hud(this); this.input.bindTouch(document.getElementById('touch'));
    for (const c of m.cars) this.addCar(c); this.setMe(m.me);
    if (m.ghost) { const v = app.cfg.vehicles.find(v => v.id === m.ghost.vid); if (v) { const g = this.ghost = makeCar(v, m.ghost.color || '#ffffff', '#ffffff', '★', {}); g.group.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.3; o.material.depthWrite = false; } o.castShadow = false; }); g.group.visible = false; this.scene.add(g.group); this.ghostDelta = this.traceTimes(m.ghost.p); } }
    this.tvs = []; let last = -1e9; for (let i = 0; i < tr.n; i++) { const s = i * tr.ds; if (s - last > (Math.abs(tr.curv[i]) > 0.006 ? 150 : 330)) { last = s; const sd = tr.curv[i] > 0 ? -1 : 1, b = sd > 0 ? tr.br[i] : tr.bl[i], tn = tr.tunnels.some(([a, z]) => i >= a - 8 && i <= z + 8), o = sd * (tn ? b - 0.6 : b + 1.5); this.tvs.push({ s, x: tr.x[i] - tr.tz[i] * o, y: tr.y[i] + (tn ? 3 : 4.5 + (i % 3)), z: tr.z[i] + tr.tx[i] * o }); } }
    if (this.world.night) { const sp = this.spot = new THREE.SpotLight('#fff3d6', 1500, 190, 0.42, 0.8, 1.5); this.scene.add(sp, sp.target); }
    if (Q.mirror) { this.mrt = new THREE.WebGLRenderTarget(512, 144); this.mcam = new THREE.PerspectiveCamera(34, 512 / 144, 0.3, 500); const g = new THREE.PlaneGeometry(0.36, 0.1); g.attributes.uv.array.forEach((v, i, a) => { if (i % 2 === 0) a[i] = 1 - v; }); this.mirror = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.mrt.texture, fog: false, toneMapped: false, depthTest: false })); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.375, 0.112), new THREE.MeshBasicMaterial({ color: '#0b0c0e', fog: false, depthTest: false })); f.position.z = -0.001; f.renderOrder = 10; this.mirror.renderOrder = 11; this.mirror.add(f); this.mirror.position.set(0, 0.35, -0.62); this.mirror.visible = false; this.cam.add(this.mirror); }
    this.world.update(this.cam); this.ready = true; for (const q of this.queue) this.handle(q); this.queue = []; this.camSnap = true;
  }
  addCar(c) {
    if (this.cars.has(c.id)) return; const v = this.app.cfg.vehicles.find(v => v.id === c.vid), model = makeCar(v, c.color, c.color2, c.number, { shadow: !!this.q.shadow, ads: c.ads, hi: this.quality === 'niedrig' ? 1 : c.id === this.m.me ? 4 : 2 }), spec = makeSpec(v, c.setup), s = c.st, p = { x: s[1], z: s[2], h: s[3], i: Math.max(0, this.tr.nearest(s[1], s[2], 200)), prog: s[12] };
    const st = newCar(spec, p); st.vx = s[4]; st.vy = s[5]; st.gear = s[10]; sync(st, this.tr); const e = { ...c, v, model, spec, st, net: null, t: 0, ai: s[14], rpm: spec.v.idle, pitch: 0, roll: 0 }; model.group.rotation.order = 'YZX'; this.scene.add(model.group); this.cars.set(c.id, e);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 48; const g = cv.getContext('2d'); g.font = '700 32px "Barlow Condensed",sans-serif'; const w = Math.min(240, g.measureText(c.name).width + 26); g.fillStyle = c.pid ? 'rgba(255,212,0,.92)' : 'rgba(18,20,24,.72)'; g.fillRect(128 - w / 2, 4, w, 38); g.fillStyle = c.pid ? '#111' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.name, 128, 24, 230); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const sp = e.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, depthWrite: false, transparent: true, fog: false, sizeAttenuation: false })); sp.scale.set(0.16, 0.03, 1); this.scene.add(sp);
    if (this.world.night) { const mk = (col, x, y, s) => { for (const z of [-.6, .6]) { const q = new THREE.Sprite(new THREE.SpriteMaterial({ color: col, map: this.glow(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); q.position.set(x, y, z); q.scale.setScalar(s); model.group.add(q); if (x > 0) (e.heads ||= []).push(q); } }; mk('#fff0c8', v.len / 2 + .05, .55, 1.5); mk('#ff2010', -v.len / 2 - .05, .6, .8); }
  }
  glow() { if (!this._glow) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), G = g.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, 'rgba(255,255,255,1)'); G.addColorStop(0.2, 'rgba(255,255,255,.5)'); G.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = G; g.fillRect(0, 0, 64, 64); this._glow = new THREE.CanvasTexture(c); } return this._glow; }
  setMe(id) {
    this.me = id == null ? null : this.cars.get(id) || null; this.focusId = this.me?.id ?? this.focusId ?? this.m.cars[0]?.id; this.cockpit?.dispose(); if (this.cockpit) { this.cockpit.group.removeFromParent(); for (const e of this.cars.values()) if (e.model.body) e.model.body.visible = true; } this.cockpit = null; if (!this.me) return;
    const e = this.me; e.sound?.stop(); e.sound = null; e.ai = 0; this.cockpit = makeCockpit(e.model, e.color); e.model.group.add(this.cockpit.group); this.cur = e.st; this.prev = { ...e.st }; this.prof = speedProfile(this.tr, e.spec, this.m.wet); this.trace = []; this.bestTrace = null; this.lapStart = null;
  }
  // ---------- Nachrichten ----------
  handle(m) {
    if (!this.ready) { this.queue.push(m); return; }
    if (Array.isArray(m)) { for (const s of m[2]) { const e = this.cars.get(s[0]); if (!e) continue; if (e === this.me) { if (s[14] && this.started()) this.net.send({ t: 'resume' }); continue; } e.net = s; e.t = m[1]; e.ai = s[14]; } return; }
    if (m.t === 'joined') this.addCar(m.car);
    if (m.t === 'gone') this.removeCar(m.id);
    if (m.t === 'race') { // Wiedereinstieg in laufendes Rennen: Position vom Server übernehmen
      this.m = { ...this.m, startAt: m.startAt }; for (const c of m.cars) this.addCar(c); const c = m.cars.find(c => c.id === m.me); if (c) { const e = this.cars.get(c.id), s = c.st, i = this.tr.nearest(s[1], s[2], 200); Object.assign(e.st, { x: s[1], z: s[2], h: s[3], vx: s[4], vy: s[5], r: 0, i: i < 0 ? e.st.i : i }); sync(e.st, this.tr); e.st.prog = s[12]; if (this.me !== e) this.setMe(c.id); this.prev = { ...e.st }; }
    }
    if (m.t === 'timing') { this.order = m.rows; this.app.plugins.emit('timing', m.rows, this); const r = this.me && m.rows.find(r => r[0] === this.me.id); if (r) { if (r[7] !== this.lapStart) this.newLap(r[7]); this.lapStart = r[7]; } }
    if (m.t === 'lap') { this.lastLap = m; this.hud.lap(m); this.app.plugins.emit('lap', m, this); }
    if (m.t === 'finish') this.app.plugins.emit('finish', m, this);
    if (m.t === 'finish' && this.me?.id === m.id) { this.hud.flash(m.pos === 1 ? 'SIEG!' : `Platz ${m.pos}`, 'Zieleinlauf', 6); const e = this.me; this.setMe(null); this.focusId = e.id; e.net = null; this.finished = true; audio.beep(880, 0.5); }
  }
  removeCar(id) { const e = this.cars.get(id); if (!e) return; e.sound?.stop(); e.model.group.removeFromParent(); e.tag.removeFromParent(); e.model.dispose(); this.cars.delete(id); }
  started() { return this.net.time() >= this.m.startAt; }
  traceTimes(p) { const a = new Float32Array(this.tr.n).fill(NaN); let h = Math.max(0, this.tr.nearest(p[0]?.[1] || 0, p[0]?.[2] || 0, 200)); for (const q of p) { h = this.tr.project(q[1], q[2], h).i; if (Number.isNaN(a[h])) a[h] = q[0] / 1000; } let l = 0; for (let i = 0; i < a.length; i++) Number.isNaN(a[i]) ? a[i] = l : l = a[i]; return a; }
  newLap(t) { if (this.lapStart != null && this.trace?.length) { const time = (t - this.lapStart) / 1000; if (this.lastLap?.valid !== false && (!this.bestLap || time < this.bestLap)) { this.bestLap = time; const a = Float32Array.from(this.trace); let l = 0; for (let i = 0; i < a.length; i++) a[i] ? l = a[i] : a[i] = l; this.bestTrace = a; } } this.trace = new Float32Array(this.tr.n); }

  // ---------- Schleife ----------
  frame(now) {
    if (!this.ready || !this.alive) return; let dt = Math.min(0.25, (now - (this.last || now)) / 1000); this.last = now; if (this.replay) { this.replay.tick(this, dt); dt *= this.replay.rate; } this.fr++; const T = this.net.time(), go = T >= this.m.startAt, r = this.app.renderer, tr = this.tr;
    const inp = this.input.read(dt, this.me ? this.me.st.vx : 0), opt = { wet: this.m.wet, assist: this.app.prefs.assist }, plug = this.app.plugins; this.raw = { steer: inp.steer, thr: inp.thr, brk: inp.brk }; plug.pressed(this); if (!this.alive) return;
    if (this.input.hit('KeyC')) this.nextCam(); if (this.input.hit('Tab') && !this.me) this.nextFocus(); if (this.input.hit('Escape', 'KeyP')) { if (this.replay) { this.replay.close(); return; } this.app.ui.pause(); } if (this.input.hit('KeyL')) { this.app.setPref('line', !this.app.prefs.line); } if (this.input.hit('KeyH')) document.body.classList.toggle('nohud');
    // andere Autos
    for (const e of this.cars.values()) {
      if (e === this.me || !e.net) continue; const s = e.net, c = e.st, a = clamp((T - e.t) / 1000, 0, 0.35), h1 = s[3] + s[6] * a, hm = s[3] + s[6] * a * 0.5, vx = s[4], vy = s[5];
      const X = s[1] + (Math.cos(hm) * vx - Math.sin(hm) * vy) * a, Z = s[2] + (Math.sin(hm) * vx + Math.cos(hm) * vy) * a, far = Math.hypot(X - c.x, Z - c.z) > 12, k = far ? 1 : Math.min(1, dt * 11);
      c.x += (Math.cos(c.h) * c.vx - Math.sin(c.h) * c.vy) * dt * (1 - k); c.z += (Math.sin(c.h) * c.vx + Math.cos(c.h) * c.vy) * dt * (1 - k); c.x += (X - c.x) * k; c.z += (Z - c.z) * k; c.h += wrapA(h1 - c.h) * (far ? 1 : Math.min(1, dt * 14));
      const ax = (vx - c.vx) / Math.max(dt, 0.008); c.ax = (c.ax || 0) * 0.9 + clamp(ax, -30, 20) * 0.1; c.ay = vx * s[6]; c.vx = vx; c.vy = vy; c.r = s[6]; c.steer = s[7]; c.thr = s[8]; c.brk = s[9]; c.gear = s[10]; c.rpm += (s[11] - c.rpm) * Math.min(1, dt * 12); c.off = s[13];
      if (far) { const i = tr.nearest(c.x, c.z, 200); if (i >= 0) c.i = i; } sync(c, tr); c.prog = s[12]; c.slip = clamp(Math.abs(vy) / 2.6 - 0.55, 0, 1); c.surf = c.off > 0.3 ? (c.lat > 0 ? tr.sr : tr.sl)[c.i] : 'r';
    }
    // eigenes Auto
    if (this.me) {
      const c = this.cur; if (this.input.hit('KeyR') && go) this.reset();
      if (!go) { c.rpm += ((this.me.v.idle + inp.thr * (this.me.v.redline * 0.8 - this.me.v.idle)) - c.rpm) * Math.min(1, dt * 7); c.thr = inp.thr; c.brk = 1; this.acc = 0; }
      else {
        this.acc += dt; let n = 0; const ctl = { dt: DT, auto: false }, list = [...this.cars.values()].filter(e => e !== this.me).map(e => e.st).filter(o => Math.abs(o.x - c.x) + Math.abs(o.z - c.z) < 90);
        while (this.acc >= DT && n++ < 34) {
          this.acc -= DT; this.prev = { x: c.x, z: c.z, h: c.h, y: c.y }; c.draft = 0; for (const o of list) c.draft = Math.max(c.draft, draftFrom(c, o)); ctl.inp = inp; ctl.opt = opt; plug.emit('input', ctl, this); if (ctl.auto) this.auto = 1; step(c, inp, tr, DT, opt); inp.up = inp.down = false;
          if (c.hit > 1.2) { audio.crash(c.hit); this.shake = Math.min(1, this.shake + c.hit * 0.06); this.sparks(c, c.hit); }
          if (this.m.collisions) for (const o of list) { const v = collide(c, o); if (v > 1) { audio.crash(v * 0.8); this.shake = Math.min(1, this.shake + v * 0.05); this.sparks(c, v); } }
          if (this.lapStart != null && this.trace) { const i = c.i; if (!this.trace[i]) this.trace[i] = Math.max(0.001, (T - this.lapStart) / 1000); }
        }
        if (n >= 34) this.acc = 0;
      }
      if (now - this.sent > 31) { this.sent = now; const q = v => Math.round(v * 1000) / 1000; this.net.send(['s', T, q(c.x), q(c.z), q(c.h), q(c.vx), q(c.vy), q(c.r), q(c.steer), q(c.thr), q(c.brk), c.gear, Math.round(c.rpm), q(c.prog), q(c.off), this.auto || 0]); this.auto = 0; }
      const cosT = Math.cos(c.h) * c.tx + Math.sin(c.h) * c.tz; this.wrong = c.vx > 5 && cosT < -0.3 ? (this.wrong || 0) + dt : 0;
    }
    // Startampel
    const left = (this.m.startAt - T) / 1000, lamps = left > 5.6 ? 0 : left > 0.6 ? Math.min(5, Math.floor(5.6 - left) + 1) : 5; if (this.m.mode !== 'training') { if (lamps !== this.lamps && !go) { if (lamps) audio.beep(440, 0.12); this.world.lights(lamps, false); this.hud.lamps(lamps, false); this.lamps = lamps; } if (go && this.lamps !== 'go') { if (this.lamps != null && T - this.m.startAt < 1500) audio.beep(880, 0.5); this.world.lights(5, true); this.hud.lamps(5, true, T - this.m.startAt > 2500); this.lamps = 'go'; } }
    this.models(dt, T); this.camera(dt, inp); this.effects(dt); this.sounds(dt); this.hud.update(dt, T); plug.emit('frame', this, dt, T); if (!this.alive) return;
    // Bild
    const f = this.focus(); if (f && this.q.shadow) this.world.focus(f.st.x, f.st.y, f.st.z); this.world.signs = this.app.prefs.signs !== false; this.world.update(this.cam);
    const L = this.line.m; L.visible = !!(this.me && this.app.prefs.line && !this.finished); if (L.visible && this.fr % 2 === 0) this.line.update(tr, this.prof, this.cur.s, this.cur.vx);
    const cp = this.mode === 'cockpit' && this.me && !inp.back;
    if (this.mirror) { this.mirror.visible = cp && innerWidth > innerHeight; if (this.mirror.visible && this.fr % 2 === 0) { const g = this.me.model.group; this.mirror.visible = false; g.visible = false; const p = this.mcam.position.set(-0.6, 1.35, 0); g.localToWorld(p); this.mcam.quaternion.copy(g.quaternion).multiply(this.qb ||= new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0))); const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.mrt); r.setClearColor(this.world.mood?.hor || '#c3d9ec'); r.render(this.scene, this.mcam); r.setRenderTarget(null); r.shadowMap.autoUpdate = sh; g.visible = true; this.mirror.visible = true; } }
    r.render(this.scene, this.cam);
  }
  reset() { const c = this.cur; placeAt(c, this.tr, c.s, this.tr.at(c.s, 0, {}).line); this.prev = { ...c }; this.hud.flash('Zurück auf die Strecke', '', 1.2); }
  focus() { return this.me || this.cars.get(this.focusId) || this.cars.values().next().value; }
  nextFocus() { const l = this.order.map(r => r[0]).filter(i => this.cars.has(i)); if (l.length) this.focusId = l[(l.indexOf(this.focusId) + 1) % l.length]; this.camSnap = true; }
  nextCam() { const i = CAMS.findIndex(c => c[0] === this.app.prefs.cam); this.app.setPref('cam', CAMS[(i + 1) % CAMS.length][0]); this.camSnap = true; this.hud.flash('', CAMS.find(c => c[0] === this.app.prefs.cam)[1], 1); }

  models(dt) {
    const a = this.started() ? clamp(this.acc / DT, 0, 1) : 1;
    for (const e of this.cars.values()) {
      const c = e.st, g = e.model.group; let { x, z, h, y } = c; if (e === this.me && this.prev) { const p = this.prev; x = p.x + (c.x - p.x) * a; z = p.z + (c.z - p.z) * a; h = p.h + wrapA(c.h - p.h) * a; y = (p.y ?? c.y) + (c.y - (p.y ?? c.y)) * a; }
      const ch = Math.cos(h), sh = Math.sin(h), al = c.grade * (ch * c.tx + sh * c.tz), cr = c.grade * (-sh * c.tx + ch * c.tz), sp = Math.abs(c.vx), rough = c.off > 0.3 ? 0.02 : Math.abs(c.lat) > this.tr.half ? 0.012 : 0.0015, stiff = e.v.body === 'formula' || e.v.body === 'proto' ? 0.35 : 1;
      e.pitch += ((c.ax || 0) * 0.0016 * stiff - e.pitch) * Math.min(1, dt * 7); e.roll += (-(c.ay || 0) * 0.0022 * stiff - e.roll) * Math.min(1, dt * 7); const j = Math.min(1, sp / 30) * rough;
      g.position.set(x, y + (Math.random() - 0.5) * j * 1.6, z); g.rotation.set(-Math.atan(cr) + e.roll + (Math.random() - 0.5) * j, -h, Math.atan(al) + e.pitch + (Math.random() - 0.5) * j);
      const sa = clamp(c.steer * (e === this.me ? c.kMax : Math.min(0.14, 18 / Math.max(100, sp * sp))) * e.v.len * 0.62, -0.45, 0.45) - Math.atan2(c.vy, Math.max(8, sp)) * 0.6; for (const w of e.model.wheels) { if (w.front) w.h.rotation.y = -sa; w.m.rotation.z -= c.vx / w.R * dt; }
      e.model.brake(c.brk > 0.08); e.x = x; e.z = z; e.y = y; e.h = h;
      const d = this.cam.position.distanceTo(g.position); g.visible = d < this.world.view; e.d = d; const tag = e.tag; tag.visible = this.app.prefs.names && e !== this.me && d < 160 && d > 5 && e !== (this.me ? null : this.focus()); if (tag.visible) { const k = Math.tan(this.cam.fov * Math.PI / 360) / 0.6; tag.scale.set(0.16 * k, 0.03 * k, 1); tag.position.set(x, y + 2.1, z); tag.material.opacity = clamp((160 - d) / 60, 0, 1); }
    }
    if (this.ghost) { const G = this.ghost.group, p = this.m.ghost.p; let on = this.app.prefs.ghost && this.me && this.lapStart != null; if (on) { const t = this.net.time() - this.lapStart; let i = this.gi || 0; if (i >= p.length || p[i][0] > t) i = 0; while (i < p.length - 1 && p[i + 1][0] < t) i++; this.gi = i; if (t < 0 || i >= p.length - 1) on = false; else { const A = p[i], B = p[i + 1], u = (t - A[0]) / (B[0] - A[0]), q = this.gp ||= { i: 0 }; const x = A[1] + (B[1] - A[1]) * u, z = A[2] + (B[2] - A[2]) * u, k = this.tr.project(x, z, i ? q.i : this.tr.nearest(x, z, 100)); q.i = k.i; G.position.set(x, k.y, z); G.rotation.order = 'YZX'; G.rotation.set(0, -(A[3] + wrapA(B[3] - A[3]) * u), Math.atan(k.grade)); on = this.cam.position.distanceTo(G.position) > 5; } } G.visible = !!on; }
  }
  camera(dt, inp) {
    const e = this.focus(); if (!e) return; const cam = this.cam, c = e.st, own = e === this.me, sp = Math.abs(c.vx); let mode = this.app.prefs.cam; if (!own && mode === 'cockpit') mode = 'haube'; if (this.finished && !this.me && (mode === 'cockpit' || mode === 'haube')) mode = 'tv';
    if (mode !== this.mode) { this.mode = mode; this.camSnap = true; } const inside = mode === 'cockpit' && own; for (const m of e.model.cabin) m.visible = !inside || false; if (e.model.halo) for (const m of e.model.halo) m.visible = !inside; if (e.model.body) e.model.body.visible = !inside; if (e.heads) for (const q of e.heads) q.visible = !inside && mode !== 'haube'; if (this.cockpit) this.cockpit.group.visible = inside; for (const o of this.cars.values()) if (o !== e) for (const m of o.model.cabin) m.visible = true;
    const ch = Math.cos(e.h), sh = Math.sin(e.h), back = inp.back && own ? -1 : 1; let fov = 62; this.shake *= Math.exp(-dt * 5); const sk = this.app.prefs.shake === false ? 0 : 1, j = () => (Math.random() - 0.5) * sk;
    if (mode === 'cockpit' || mode === 'haube') {
      const [ex, ey, ez] = e.model.eye, open = !e.model.closed, p = mode === 'cockpit' ? [ex, ey, ez] : open ? [-0.62, 1.32, 0] : [e.v.body === 'proto' ? 1.0 : 0.75, e.v.body === 'proto' ? 1.0 : 1.22, 0]; cam.position.set(...p); e.model.group.localToWorld(cam.position); const look = mode === 'cockpit' ? clamp(c.r * 0.16, -0.22, 0.22) : 0; this.lookY = (this.lookY || 0) + (look - (this.lookY || 0)) * Math.min(1, dt * 5);
      cam.quaternion.copy(e.model.group.quaternion).multiply((this.qf ||= new THREE.Quaternion()).setFromEuler(new THREE.Euler(0, -Math.PI / 2 - this.lookY + (back < 0 ? Math.PI : 0), 0))); cam.rotateX(-0.045); const s = 0.0011 * Math.min(1, sp / 70) + this.shake * 0.03; cam.rotateZ(j() * s); cam.rotateX(j() * s); fov = 68 + Math.min(10, sp * 0.1);
      if (this.mirror) this.mirror.position.y = 0.62 * Math.tan(this.cam.fov * Math.PI / 360) - 0.066;
      if (inside && this.cockpit) { this.cockpit.wheel.rotation.x = clamp(Math.atan(c.steer * c.kMax * e.v.len * 0.62) * 6, -1.7, 1.7); if (this.fr % 4 === 0) this.cockpit.draw({ rev: c.rpm / e.v.redline, gear: c.gear || 'R', kmh: Math.round(sp * 3.6), delta: this.delta, lapTxt: this.hud.lapTxt, time: this.hud.timeTxt }); }
    } else if (mode === 'tv') {
      let b = this.tv, bd = b ? Math.hypot(b.x - e.x, b.z - e.z) * 0.62 : 1e9; for (const q of this.tvs) { const d = Math.hypot(q.x - e.x - ch * sp * 0.8, q.z - e.z - sh * sp * 0.8); if (d < bd) { bd = d; b = q; } } if (b !== this.tv) { this.tv = b; this.camSnap = true; } cam.position.set(b.x, b.y, b.z); this.camLook.lerp(new THREE.Vector3(e.x + ch, e.y + 0.7, e.z + sh), this.camSnap ? 1 : Math.min(1, dt * 14)); cam.up.set(0, 1, 0); cam.lookAt(this.camLook); fov = clamp(Math.atan(7.5 / cam.position.distanceTo(this.camLook)) * 2 * 57.3, 9, 58);
    } else {
      const H = mode === 'heli', D = H ? 26 : mode === 'fern' ? 9.4 : 6.1, Y = H ? (this.tr.data.sea ? 46 : 34) : mode === 'fern' ? 3.2 : 1.95; const vh = sp > 4 ? Math.atan2(sh * c.vx + ch * c.vy, ch * c.vx - sh * c.vy) : e.h; this.ch = this.camSnap || this.ch == null ? vh : this.ch + wrapA(vh - this.ch) * Math.min(1, dt * (H ? 1.5 : 7)); const a = this.ch, bx = Math.cos(a) * back, bz = Math.sin(a) * back;
      const gy = c.grade * (Math.cos(a) * c.tx + Math.sin(a) * c.tz) * D * (H ? 0 : 0.85) * back; this.cd = (this.cd ?? D) + (D + (H ? 0 : clamp((c.ax || 0) * 0.035, -0.5, 0.6)) - (this.cd ?? D)) * Math.min(1, dt * 4); if (this.camSnap) this.cd = D; cam.position.set(e.x - bx * this.cd + j() * this.shake * 0.35, e.y + Y - gy + j() * this.shake * 0.35, e.z - bz * this.cd); cam.up.set(0, 1, 0); cam.lookAt(e.x + bx * (H ? 9 : 5), e.y + (H ? 0 : 0.95) + (H ? 0 : gy * 0.5), e.z + bz * (H ? 9 : 5)); fov = H ? 50 : 60 + Math.min(16, sp * 0.17);
    }
    fov = innerWidth < innerHeight ? fov + 18 : fov; cam.near = mode === 'cockpit' ? 0.06 : 0.25; cam.fov = this.camSnap || mode === 'tv' ? fov : cam.fov + (fov - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); this.camSnap = false;
    if (this.spot) { this.spot.position.set(e.x + ch * 1.5, e.y + 4.5, e.z + sh * 1.5); // höher als echt, damit der Asphalt im flachen Winkel Licht abbekommt
      const g = c.grade * (ch * c.tx + sh * c.tz); this.spot.target.position.set(e.x + ch * 38, e.y + g * 38 - 0.4, e.z + sh * 38); }
  }
  sparks(c, v) { const n = Math.min(14, v * 2); for (let i = 0; i < n; i++) this.parts.emit(c.x + (Math.random() - 0.5) * 2, c.y + 0.3 + Math.random() * 0.5, c.z + (Math.random() - 0.5) * 2, Math.cos(c.h) * c.vx * 0.5 + (Math.random() - 0.5) * 8, 1 + Math.random() * 4, Math.sin(c.h) * c.vx * 0.5 + (Math.random() - 0.5) * 8, [1, 0.75, 0.3], 0.07, 0.25 + Math.random() * 0.3, 1, 0); }
  effects(dt) {
    const P = this.parts, wet = this.m.wet, n = this.world.night ? 0.25 : this.m.time === 'abend' ? 0.8 : 1;
    for (const e of this.cars.values()) { const c = e.st, sp = Math.abs(c.vx); if (e.d > 140) continue; const ch = Math.cos(e.h), sh = Math.sin(e.h), bx = e.x - ch * e.v.len * 0.36, bz = e.z - sh * e.v.len * 0.36, inside = this.mode === 'cockpit' && e === this.me;
      for (const s of [-1, 1]) { const X = bx - sh * s * e.v.wid * 0.42, Z = bz + ch * s * e.v.wid * 0.42;
        if (c.off > 0.4 && sp > 5) { if (Math.random() < dt * 45) { const col = c.surf === 'k' ? [.72, .64, .5] : c.surf === 'g' ? [.42, .38, .24] : [.6, .6, .6]; P.emit(X, e.y + .15, Z, ch * sp * .25 + (Math.random() - .5) * 3, 1 + Math.random() * 1.6, sh * sp * .25 + (Math.random() - .5) * 3, col.map(v => v * n), .7, .9, wet ? .2 : .5, 2.6); } }
        else if (wet && sp > 14 && !inside) { if (Math.random() < dt * 40) P.emit(X, e.y + .25, Z, ch * sp * .45, 1.2 + Math.random(), sh * sp * .45, [.74 * n, .78 * n, .82 * n], .6, .7, .24, 4.2); }
        else if (c.slip > .35 && !wet && !inside && Math.random() < dt * 50 * c.slip) P.emit(X, e.y + .15, Z, (Math.random() - .5) * 2, .6, (Math.random() - .5) * 2, [.82 * n, .82 * n, .84 * n], .5, .9, .28 * c.slip, 2.4);
        this.skids.mark(e.id * 2 + (s > 0 ? 1 : 0), X, e.y + 0.025, Z, -sh, ch, c.slip > .42 && !wet && c.off < .3 && sp > 5); }
      if (e.v.sound.bank === 'zweitakt' && !inside && Math.random() < dt * (5 + 20 * (c.thr || 0))) P.emit(e.x - ch * e.v.len * .5 - sh * .42, e.y + .28, e.z - sh * e.v.len * .5 + ch * .42, ch * sp * .5 + (Math.random() - .5), .5, sh * sp * .5 + (Math.random() - .5), [.66 * n, .72 * n, .84 * n], .35, .9, .2 + .16 * (c.thr || 0), 1.9); // blaue Zweitaktfahne
      if (e.v.body === 'formula' || e.v.sound.turbo > 0.7) { if (c.brk > 0.6 && sp > 50 && Math.random() < dt * 20 && !inside) P.emit(e.x - ch * e.v.len * .5, e.y + .35, e.z - sh * e.v.len * .5, ch * sp * .6, .3, sh * sp * .6, [1, .55, .15], .28, .12, .9, 0); } }
    P.update(dt); P.m.material.uniforms.h.value = this.app.renderer.domElement.height / (2 * Math.tan(this.cam.fov * Math.PI / 360)); if (this.rain) { const f = this.focus()?.st; this.rain.update(dt, this.cam.position, f ? Math.cos(f.h) * f.vx : 0, f ? Math.sin(f.h) * f.vx : 0); }
  }
  sounds(dt) {
    if (!audio.ready || this.fr % 2) return; if (this.replay && !this.replay.rate) { for (const e of this.cars.values()) { e.sound?.stop(); e.sound = null; } return; } const f = this.focus(), cp = this.cam.position, right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.cam.quaternion), list = [...this.cars.values()].map(e => ({ e, d: Math.hypot(e.x - cp.x, e.z - cp.z, e.y - cp.y) })).sort((a, b) => a.d - b.d); let n = 0;
    for (const { e, d } of list) {
      const own = e === f && this.mode !== 'tv' && this.mode !== 'heli', on = own || (d < 170 && n < 6); if (!on) { if (e.sound) { e.sound.stop(); e.sound = null; } continue; } if (!own) n++;
      if (e.sound && e.sound.own !== own) { e.sound.stop(); e.sound = null; } e.sound ||= new EngineSound(e.v, own); const c = e.st;
      const dx = e.x - cp.x, dz = e.z - cp.z, vd = f ? ((Math.cos(e.h) * c.vx - (this.mode === 'tv' ? 0 : Math.cos(f.h) * f.st.vx)) * dx + (Math.sin(e.h) * c.vx - (this.mode === 'tv' ? 0 : Math.sin(f.h) * f.st.vx)) * dz) / Math.max(d, 1) : 0;
      e.sound.set({ rpm: Math.max(700, c.rpm), thr: c.thr, gear: c.gear, speed: Math.abs(c.vx), slip: c.slip, off: c.off, surf: c.surf, dist: d, side: d > 1 ? (dx * right.x + dz * right.z) / d : 0, dopp: clamp(340 / (340 + vd), 0.75, 1.35), muffle: this.mode === 'cockpit' && e.model.closed ? 0.62 : 1, open: !e.model.closed });
    }
  }
  dispose() { this.alive = false; for (const id of [...this.cars.keys()]) this.removeCar(id); this.ghost?.dispose(); this.world?.dispose(); this.env?.dispose(); this.mrt?.dispose(); this.cockpit?.dispose(); this.hud?.close(); }
}

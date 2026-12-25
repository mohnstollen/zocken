// Eine laufende Abfahrt: das eigene Board wird hier gerechnet, alle anderen kommen vom Server. Ohne Netz (demo) fährt die KI fürs Menübild.
import * as THREE from 'three';
import { Track, START } from '/shared/track.js';
import { newRider, step, draftFrom, bump, DT, ANIM, TRICKS } from '/shared/physics.js';
import { drive, newBrain, assist } from '/shared/ai.js';
import { World, QUALITY } from './world.js';
import { Rider } from './rider.js';
import { Input } from './input.js';
import { audio } from './audio.js';
export const CAMS = { nah: 'Hinter dem Board', fern: 'Weiter weg', kopf: 'Aus den Augen' };
const tracks = new Map(), $ = id => document.getElementById(id), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const loadTrack = id => { if (!tracks.has(id)) tracks.set(id, fetch(`/tracks/${id}.json`).then(r => { if (!r.ok) throw new Error('Strecke nicht ladbar'); return r.json(); }).then(d => new Track(d)).catch(e => { tracks.delete(id); throw e; })); return tracks.get(id); };
export const fmt = t => t == null ? '–' : `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export class Game {
  constructor(app, m) { this.app = app; this.m = m; this.demo = m.mode === 'demo'; this.riders = new Map(); this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(65, 1, 0.1, 2200); this.input = new Input(app.prefs); this.alive = true; this.acc = 0; this.run = m.run || 0; this.look = new THREE.Vector3(); this.eye = new THREE.Vector3(); this.last = 0; this.fov = 65; this.shake = 0; this.tricks = 0; this.count = 9; this.tmp = {}; this.sent = 0; this.sparks = []; this.done = null; this.spect = 0; }
  async init() {
    const tr = this.tr = await loadTrack(this.m.track); await document.fonts.load('72px Bungee', 'STARTZIEL').catch(() => {}); if (!this.alive) return; await new Promise(r => setTimeout(r, 30));
    const Q = this.q = QUALITY[this.app.prefs.quality], R = this.app.renderer; this.world = new World(tr, Q).build(); this.scene.add(this.world.group); this.scene.fog = this.world.fog; R.shadowMap.enabled = !!Q.shadow; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMappingExposure = this.world.night ? 1.25 : 1;
    if (this.world.night) { this.spot = new THREE.SpotLight('#ffe9c4', 260, 60, 0.6, 0.7, 1.4); this.scene.add(this.spot, this.spot.target); }
    const pg = new THREE.BufferGeometry(); this.pp = new Float32Array(240); pg.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); this.points = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.13, color: '#ffd27a', transparent: true, opacity: 0.9 })); this.points.frustumCulled = false; this.scene.add(this.points);
    if (this.demo) { const bs = this.app.cfg.boards; for (let i = 0; i < 4; i++) { const e = this.add({ id: i, name: '', shirt: ['#ff5a3c', '#ffc928', '#2fb8a6', '#4a7dff'][i], helmet: ['#ffc928', '#f2f2ee', '#ff5a3c', '#f2f2ee'][i], board: bs[i % bs.length].id, st: null }); e.st = { ...newRider({ s: START + 30 - i * 5, d: (i % 2 ? 1 : -1) * 1.3 }), v: 6 }; e.brain = newBrain(0.76); } this.focusId = 1; }
    else { for (const r of this.m.riders) this.add(r); this.me = this.riders.get(this.m.me) || null; if (this.me) { this.me.st = { ...newRider({ s: 0, d: 0 }), ...this.me.st, vy: 0 }; this.st = this.me.st; } this.setGhost(this.m.ghost); this.input.bindTouch($('touch')); this.hud(); }
    this.ready = true;
  }
  add(r) { const spec = this.app.cfg.boards.find(b => b.id === r.board) || this.app.cfg.boards[0], fig = new Rider(r, spec), e = { ...r, spec, fig, buf: [], st: r.st ? this.unpack(r.st) : null }; this.riders.set(r.id, e); this.scene.add(fig.root);
    const sh = e.blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 })); sh.scale.z = 1.25; this.scene.add(sh);
    if (r.name && r.id !== this.m.me && this.app.prefs.names) { const c = document.createElement('canvas'); c.width = 256; c.height = 48; const x = c.getContext('2d'); x.font = '600 30px Rubik'; const w = Math.min(248, x.measureText(r.name).width + 24); x.fillStyle = 'rgba(16,38,46,.8)'; x.beginPath(); x.roundRect?.(128 - w / 2, 2, w, 44, 10); x.fill(); x.fillStyle = r.pid ? '#ffc928' : '#f7f4ec'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(r.name, 128, 25, 236); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = e.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, fog: false })); this.scene.add(s); }
    return e; }
  unpack(a) { return { s: a[1], d: a[2], psi: a[3], v: a[4], y: a[5], steer: a[6], anim: a[7], trick: a[8], kind: a[9], boost: a[10], ai: a[11], fall: 0 }; }
  setGhost(g) { if (this.ghost) { this.ghost.fig.dispose(); this.ghost = null; } this.rec = g; if (!g || !this.app.prefs.ghost || !g.p?.length) return; const fig = new Rider(g, this.app.cfg.boards.find(b => b.id === g.board) || this.app.cfg.boards[0], true); fig.root.visible = false; this.scene.add(fig.root); this.ghost = { ...g, fig, i: 0 }; }

  handle(m) {
    if (!this.ready) { (this.queue ||= []).push(m); return; }
    if (Array.isArray(m)) { if (m[0] === 'w') { const seen = m[2]; for (const a of seen) { const e = this.riders.get(a[0]); if (!e) continue; e.net = a; if (e !== this.me || this.done || a[11]) { e.buf.push([m[1], a]); if (e.buf.length > 20) e.buf.shift(); } } } return; }
    if (m.t === 'race') { this.m.me = m.me; this.me = this.riders.get(m.me) || null; }
    if (m.t === 'gone') { const e = this.riders.get(m.id); if (e) { this.drop(e); this.riders.delete(m.id); } }
    if (m.t === 'joined' && !this.riders.has(m.rider.id)) this.add(m.rider);
    if (m.t === 'ghost') this.setGhost(m.ghost);
    if (m.t === 'takeback' && this.st) { Object.assign(this.st, m.st); this.flash('Weiter geht’s', 'Die KI ist kurz für dich gefahren'); }
    if (m.t === 'finish') { const e = this.riders.get(m.id); if (!e) return; if (e === this.me) this.finished(m); else this.app.ui.toast(m.pos ? `${e.name} ist im Ziel: Platz ${m.pos}` : `${e.name}: ${fmt(m.time)}${m.rec === 1 ? ' – Streckenrekord!' : ''}`); }
  }
  finished(m) {
    this.done = m; audio.win(); const tr = this.m.mode === 'training', el = $('fin'); el.hidden = false;
    el.innerHTML = `<b>${tr ? fmt(m.time) : m.pos + '. Platz'}</b><p>${tr ? '' : fmt(m.total) + '<br>'}${m.rec === 1 ? 'Neuer Streckenrekord!' : m.rec ? `Platz ${m.rec} in der Bestenliste` : this.rec ? `Rekord: ${fmt(this.rec.time)} (${esc(this.rec.name)})` : ''}</p>${tr ? '<div><button class="btn go" data-a="again">Nochmal</button><button class="btn" data-a="leave">Verlassen</button></div>' : '<p class="dim">Warten auf die anderen …</p><div><button class="btn" data-a="watch">Zuschauen</button></div>'}`;
  }
  restart() { if (this.m.mode !== 'training' || !this.me) return; this.run++; this.app.net.send({ t: 'restart', run: this.run }); const g = this.tr.grid(this.me.id % 3); Object.assign(this.st, newRider(g)); this.done = null; this.tricks = 0; this.line = null; this.me.buf = []; if (this.ghost) this.ghost.i = 0; $('fin').hidden = true; this.world.reset(); this.snap = true; }

  frame(now) {
    if (this.queue) { const q = this.queue; this.queue = null; q.forEach(m => this.handle(m)); }
    const dt = Math.min(0.1, (now - (this.last || now)) / 1000); this.last = now; const T = this.demo ? now : this.app.net.time();
    if (this.demo) { this.acc = Math.min(0.1, this.acc + dt); while (this.acc >= DT) { this.acc -= DT; const all = [...this.riders.values()].map(e => e.st); for (const e of this.riders.values()) { step(e.st, drive(e.st, this.tr, e.spec, e.brain, DT, all), this.tr, e.spec, DT); if (e.st.s > this.tr.finish - 5) { Object.assign(e.st, newRider({ s: START + 20 - e.id * 5, d: 0 }), { v: 6 }); this.world.reset(); this.snap = true; } } } }
    else { this.keys(); if (this.me && !this.done) this.drive(dt, T); this.others(T); this.lamps(T); }
    for (const e of this.riders.values()) this.pose(e, dt); this.poseGhost(T, dt);
    const f = this.focus(); if (f?.st) { this.camera(f, dt); this.world.update(dt, f.fig.root.position); this.sparkle(f, dt); if (!this.demo) { audio.ride(f === this.me && !this.done ? { ...f.st, slide: f.st.anim === ANIM.SLIDE } : null, Math.abs(f.st.d) > this.tr.half); this.hudFrame(T); } }
    this.app.renderer.render(this.scene, this.cam);
  }
  focus() { if (this.demo) return this.riders.get(this.focusId); if (this.me && !(this.done && this.spect)) return this.me; const l = [...this.riders.values()].sort((a, b) => (b.st?.s || 0) - (a.st?.s || 0)); return l[this.spect % l.length] || l[0]; }
  keys() {
    const i = this.input; if (i.hit('Escape')) this.app.ui.pause(); if (i.hit('KeyC')) { const k = Object.keys(CAMS), n = k[(k.indexOf(this.app.prefs.cam) + 1) % k.length]; this.app.setPref('cam', n); this.snap = true; this.app.ui.toast(CAMS[n]); }
    if (i.hit('KeyR')) { if (this.m.mode === 'training') this.restart(); } if (i.hit('Tab')) this.watch();
  }
  watch() { if (this.me && !this.done || this.m.mode === 'training' && this.me) return; this.spect++; this.snap = true; $('fin').hidden = true; }
  drive(dt, T) {
    const st = this.st, go = T >= this.m.startAt, raw = this.input.read(); this.acc = Math.min(0.25, this.acc + dt); if (!go) { this.acc = 0; st.anim = 0; } if (this.app.ui.modal) raw.jump = raw.slide = false;
    const near = [...this.riders.values()].filter(e => e !== this.me && e.st).map(e => e.st);
    while (this.acc >= DT) {
      this.acc -= DT; const s0 = st.s, inp = assist(raw, st, this.tr, this.me.spec, this.app.prefs.assist); inp.draft = this.m.bumping ? draftFrom(st, near) : 0; this.draft = inp.draft;
      step(st, inp, this.tr, this.me.spec, DT, (e, x) => this.event(e, x)); if (this.m.bumping) for (const o of near) if (bump(st, o) && !this.bt) { audio.knock(); this.bt = 20; } if (this.bt) this.bt--;
      if (this.line == null && s0 < START && st.s >= START) this.line = T;
    }
    if (T - this.sent > 33) { this.sent = T; const r = (v, k = 1000) => Math.round(v * k) / k; this.app.net.send(['s', this.run, r(T, 10), r(st.s), r(st.d), r(st.psi, 1e4), r(st.v), r(st.y), r(st.steer), st.anim, r(st.trick), st.kind, r(st.boost), this.tricks]); }
  }
  event(e, x) {
    if (e === 'fall') { audio.crash(); this.shake = 1; this.flash('Autsch!', '', 1.2); } else if (e === 'jump') audio.jump(); else if (e === 'ramp') { audio.jump(); } else if (e === 'trick') this.kind = x;
    else if (e === 'land') { audio.land(); if (x) { this.tricks += x; audio.trick(); this.flash(x > 1 ? `${x} Tricks!` : TRICKS[this.kind], 'Schwung!', 1.2); } } else if (e === 'boost') audio.boost(); else if (e === 'scrape') { if (x > 1) { audio.knock(); this.shake = Math.max(this.shake, x * 0.1); } } else if (e === 'huetchen' || e === 'loch') { audio.knock(); this.shake = 0.5; }
  }
  others(T) { // etwas in der Vergangenheit zeigen, dann läuft es rund
    const t = T - 110; for (const e of this.riders.values()) { if (e === this.me && !this.done) continue; const b = e.buf; if (!b.length) { if (!e.st && e.net) e.st = this.unpack(e.net); continue; } while (b.length > 2 && b[1][0] <= t) b.shift(); const [t0, p] = b[0], [t1, q] = b[1] || b[0], f = t1 > t0 ? clamp((t - t0) / (t1 - t0), 0, 1.5) : 0, u = this.unpack(f > 0.5 ? q : p); if (Math.abs(q[1] - p[1]) < 8) for (const [k, i] of [['s', 1], ['d', 2], ['psi', 3], ['v', 4], ['y', 5], ['steer', 6]]) u[k] = p[i] + (q[i] - p[i]) * f; e.st = e.st ? Object.assign(e.st, u) : u; }
  }
  pose(e, dt) {
    const st = e.st, p = this.tmp; if (!st) return; this.tr.pos(st.s, st.d, p); let ramp = 0; for (const q of this.tr.items) { if (q.s > st.s) break; if (q.t === 'rampe' && st.y <= 0 && st.s < q.s + 3 && Math.abs(st.d - q.d) < 1.6) ramp = (st.s - q.s) * 0.2; }
    const o = e.fig.root; o.position.set(p.x, p.y + 0.05 + st.y + ramp, p.z); o.rotation.set(Math.atan(this.tr.grade(st.s)) - (ramp ? 0.2 : 0), p.h + st.psi, 0); e.fig.update(st, dt); e.blob.position.set(p.x, p.y + 0.07 + ramp, p.z); e.blob.rotation.set(o.rotation.x, p.h, 0, 'YXZ'); e.blob.material.opacity = 0.32 / (1 + st.y * 1.5);
    const hide = e === this.focus() && this.app.prefs.cam === 'kopf' && !this.demo; e.fig.body.visible = !hide; if (e.tag) { e.tag.position.set(p.x, p.y + st.y + 2.15, p.z); const far = e.tag.position.distanceTo(this.cam.position), k = Math.max(1, far / 11); e.tag.scale.set(1.9 * k, 0.36 * k, 1); e.tag.visible = !hide && far < 60; }
    for (const c of this.world.cones) if (!c.v && st.y < 0.4 && Math.abs(st.s - c.s - 0.25) < 0.5 && Math.abs(st.d - c.d) < 0.55 && st.v > 1) this.world.knock(c, st.v, p.h);
  }
  poseGhost(T, dt) { const g = this.ghost; if (!g) return; const on = this.line != null && !this.done; g.fig.root.visible = on; if (!on) return; const t = T - this.line, P = g.p; if (g.i >= P.length || P[g.i][0] > t) g.i = 0; while (g.i < P.length - 2 && P[g.i + 1][0] <= t) g.i++; const a = P[g.i], b = P[g.i + 1] || a, f = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : 0, L = i => a[i] + (b[i] - a[i]) * f, p = this.tr.pos(L(1), L(2), this.tmp), o = g.fig.root; o.position.set(p.x, p.y + 0.05 + L(4), p.z); o.rotation.set(Math.atan(this.tr.grade(L(1))), p.h + L(3), 0); g.fig.update({ steer: 0, v: 8, anim: a[5] || 0, trick: 0, kind: 0 }, dt); }
  camera(e, dt) {
    const st = e.st, mode = this.demo ? 'demo' : this.app.prefs.cam, tr = this.tr, a = {}, b = {}, hd = tr.lerp(tr.h, st.s) + st.psi * 0.7, o = e.fig.root.position, back = { nah: 4.3, fern: 7.2, demo: 5.4 }[mode] || 0, up = { nah: 2.15, fern: 3.4, demo: 1.9 }[mode] || 0; this.shake = Math.max(0, this.shake - dt * 2.2);
    if (mode === 'kopf') { this.cam.position.set(o.x, o.y + 1.62 - (st.anim === ANIM.TUCK ? 0.4 : st.anim === ANIM.FALL ? 0.8 : 0), o.z); tr.pos(st.s + 9, st.d * 0.6, a); this.look.set(a.x, a.y + 0.9, a.z); this.cam.up.set(0, 1, 0); this.cam.lookAt(this.look); this.cam.rotateZ(st.steer * 0.12); }
    else {
      const an = hd + (this.demo ? Math.sin(performance.now() / 7000) * 0.7 : 0); tr.pos(st.s + 7 + st.v * 0.35, st.d * 0.4, b); this.eye.set(o.x - Math.sin(an) * back, o.y - st.y * 0.5 + up + tr.grade(st.s) * back, o.z - Math.cos(an) * back); const k = this.snap || this.camT == null ? 1 : 1 - Math.exp(-dt * 9); this.camT = 1; this.snap = false;
      this.cam.position.lerp(this.eye, k); const d = this.cam.position.distanceTo(this.eye); if (d > 2.5) this.cam.position.lerp(this.eye, 1 - 2.5 / d); a.x = o.x * 0.55 + b.x * 0.45; a.y = o.y * 0.55 + b.y * 0.45 + 0.95; a.z = o.z * 0.55 + b.z * 0.45; this.look.lerp(new THREE.Vector3(a.x, a.y, a.z), k === 1 ? 1 : 1 - Math.exp(-dt * 14)); this.cam.up.set(0, 1, 0); this.cam.lookAt(this.look); if (this.app.prefs.shake) this.cam.rotateZ(st.steer * 0.045);
    }
    if (this.app.prefs.shake && this.shake) { this.cam.position.x += (Math.random() - 0.5) * this.shake * 0.25; this.cam.position.y += (Math.random() - 0.5) * this.shake * 0.25; }
    const asp = innerWidth / innerHeight, base = asp < 1 ? 82 : 62, want = base + clamp(st.v - 6, 0, 20) * 0.75 + (st.boost > 0 ? 9 : 0); this.fov += (want - this.fov) * Math.min(1, dt * 4); this.cam.fov = this.fov; this.cam.aspect = asp;
    if (this.demo && asp > 1.1) this.cam.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.22, 0, innerWidth, innerHeight); this.cam.updateProjectionMatrix();
    if (this.spot) { this.spot.position.set(o.x - Math.sin(hd) * 3, o.y + 4, o.z - Math.cos(hd) * 3); this.spot.target.position.set(o.x + Math.sin(hd) * 14, o.y - 1, o.z + Math.cos(hd) * 14); }
  }
  sparkle(e, dt) { // Staub und Funken beim Sliden und mit Schwung
    const st = e.st, L = this.sparks, o = e.fig.root.position, slide = st.anim === ANIM.SLIDE, hot = st.boost > 0 || slide && (st.charge || 0) > 0.4; if ((slide || st.boost > 0) && L.length < 78) for (let i = 0; i < 2; i++) L.push({ x: o.x + (Math.random() - 0.5) * 0.4, y: o.y + 0.08, z: o.z + (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 3, vy: 0.6 + Math.random() * 2, vz: (Math.random() - 0.5) * 3, t: 0.35 + Math.random() * 0.25 });
    this.points.material.color.set(hot ? '#ff7a2a' : '#e9e4d8'); this.pp.fill(-9999); let n = 0; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if ((q.t -= dt) <= 0) { L.splice(i, 1); continue; } q.vy -= 6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; this.pp.set([q.x, q.y, q.z], n++ * 3); } this.points.geometry.attributes.position.needsUpdate = true;
  }

  // ---------- Anzeige ----------
  hud() { $('hud').hidden = false; $('fin').hidden = true; $('count').textContent = ''; document.body.classList.add('racing'); $('bar').innerHTML = '<i></i>'; this.dots = new Map(); }
  flash(a, b = '', s = 1.6) { const f = $('flash'); f.innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span>`; f.className = ''; void f.offsetWidth; f.className = 'on'; this.until = performance.now() + s * 1000; }
  lamps(T) { const n = Math.ceil((this.m.startAt - T) / 1000); if (n === this.count) return; const was = this.count; this.count = n; const c = $('count'); if (n > 0 && n <= 3) { c.textContent = n; audio.beep(false); } else if (n <= 0 && was > 0 && was < 9) { c.textContent = 'Los!'; audio.beep(true); setTimeout(() => { if (c.textContent === 'Los!') c.textContent = ''; }, 900); } else c.textContent = ''; c.className = ''; void c.offsetWidth; c.className = 'on'; }
  hudFrame(T) {
    const now = performance.now(); if (this.until && now > this.until) { $('flash').className = ''; this.until = 0; } const f = this.focus(), st = f.st; $('charge').style.setProperty('--c', this.st && this.me && !this.done ? Math.min(1, this.st.charge / 1.4) : 0); $('charge').classList.toggle('full', (this.st?.charge || 0) > 0.4);
    if (now - (this.ht || 0) < 90) return; this.ht = now; const training = this.m.mode === 'training', L = [...this.riders.values()].filter(e => e.st).sort((a, b) => b.st.s - a.st.s), pos = L.indexOf(f) + 1, fin = this.tr.finish, D = this.done;
    $('kmh').firstChild.textContent = Math.round(st.v * 3.6); $('pos').innerHTML = training ? '' : D ? `${D.pos}.<small>/${L.length}</small>` : `${pos}.<small>/${L.length}</small>`;
    const t0 = training ? this.line : this.m.startAt, t = D ? (training ? D.time : D.total) : t0 != null && T > t0 ? (T - t0) / 1000 : 0; $('time').textContent = fmt(t); $('trk').textContent = this.tricks ? `${this.tricks} ${this.tricks === 1 ? 'Trick' : 'Tricks'}` : '';
    let dl = ''; if (this.ghost && this.line != null && !D && this.st) { const P = this.ghost.p; let i = 0; while (i < P.length - 1 && P[i][1] < this.st.s) i++; const d = (T - this.line - P[i][0]) / 1000; dl = (d > 0 ? '+' : '−') + Math.abs(d).toFixed(1); $('delta').className = d > 0 ? 'p' : 'm'; } $('delta').textContent = dl;
    for (const [id, el] of this.dots) if (!this.riders.has(id)) { el.remove(); this.dots.delete(id); }
    for (const e of L) { let el = this.dots.get(e.id); if (!el) { el = document.createElement('s'); el.style.background = e.shirt; el.className = e === this.me ? 'me' : e.pid ? 'hu' : ''; if (e.pid) el.textContent = e.name.slice(0, 1).toUpperCase(); $('bar').append(el); this.dots.set(e.id, el); } el.style.top = clamp((e.st.s - START) / (fin - START), 0, 1) * 100 + '%'; }
    $('note').textContent = !this.me ? `Du schaust zu: ${f.name}` : D && !training ? `Du schaust zu: ${f.name}` : this.draft > 0.3 ? 'Windschatten!' : '';
  }
  drop(e) { e.fig.dispose(); e.blob.geometry.dispose(); e.blob.material.dispose(); e.blob.removeFromParent(); if (e.tag) { e.tag.material.map.dispose(); e.tag.material.dispose(); e.tag.removeFromParent(); } }
  dispose() { this.alive = false; this.ready = false; for (const e of this.riders.values()) this.drop(e); this.ghost?.fig.dispose(); this.world?.dispose(); this.points?.geometry.dispose(); this.points?.material.dispose(); audio.ride(null); if (!this.demo) { $('hud').hidden = true; $('fin').hidden = true; document.body.classList.remove('racing'); } }
}

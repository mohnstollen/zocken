// Ein Raum: Lobby → Rennen/Training → Ergebnis, inklusive KI, Rundenzählung und Meisterschaft.
import { makeSpec, newCar, step, sync, collide, draftFrom, placeAt, DT } from '../shared/physics.js';
import { drive, newBrain, DIFFICULTY } from '../shared/ai.js';
import * as C from './content.js';
import { activeSponsors, SLOTS } from '../shared/sponsors.js';

const now = () => performance.now();
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
const AI_NAMES = ['Kiesbett-Kalle', 'Gerda Gaspedal', 'Rolf Reifenplatzer', 'Schikanen-Uschi', 'Ingo Innenspur', 'Boxen-Bärbel', 'Turbo-Torsten', 'Frieda Führung', 'Drift-Dieter', 'Vollgas-Vroni', 'Lars Leitplanke', 'Karla Karussell', 'Heinz Halbgas', 'Petra Pole', 'Schalt-Schorsch', 'Quer-Konstantin', 'Undine Untersteuer', 'Bremspunkt-Bernd', 'Windschatten-Willi', 'Rita Rundenrekord', 'Otto Ölspur', 'Gisela Grip', 'Slick-Sigi', 'Hanne Hinterrad'];
const PAINT = ['#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe', '#008080', '#e6beff', '#9a6324', '#fffac8', '#800000', '#aaffc3', '#808000', '#ffd8b1', '#000075', '#a9a9a9', '#ffffff', '#1a1a1a', '#c0392b', '#2980b9'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class Room {
  constructor(id, hub) {
    this.id = id; this.hub = hub; this.clients = new Set(); this.host = null; this.phase = 'lobby'; this.race = null; this.results = null; this.champ = null;
    this.s = { mode: 'rennen', track: 'nuerburgring', class: 'gt3', length: 'normal', laps: 5, cars: C.server.defaultCars, difficulty: C.server.defaultDifficulty, time: 'tag', wet: false, collisions: true, preset: 'ikonen', grid: 'zufall' };
  }
  get round() { return this.champ?.rounds[this.champ.idx]; }
  info() { return { id: this.id, host: this.host?.profile?.name || '–', mode: this.s.mode, track: this.s.track, class: this.s.class, phase: this.phase, players: [...this.clients].map(c => c.profile.name) }; }
  state() {
    return {
      t: 'room', id: this.id, phase: this.phase, hostId: this.host?.profile.id, settings: this.s, results: this.results, champ: this.champ,
      players: [...this.clients].map(c => ({ id: c.profile.id, name: c.profile.name, color: c.profile.color, number: c.profile.number, ready: c.ready, car: this.carFor(c.profile).id })),
    };
  }
  push() { const m = JSON.stringify(this.state()); for (const c of this.clients) c.raw(m); this.hub.lobbyChanged(); }
  cast(o) { const m = JSON.stringify(o); for (const c of this.clients) c.raw(m); }
  carFor(p) { const id = p.cars?.[this.s.class], v = C.vehicle[id]; return v?.class === this.s.class ? v : C.byClass[this.s.class][0]; }

  join(c) {
    c.room = this; c.ready = false; this.clients.add(c); if (!this.host) this.host = c;
    if (this.race) {
      let e = this.race.cars.find(x => x.pid === c.profile.id);
      if (!e && this.race.mode === 'training') e = this.addTrainee(c.profile);
      this.sendRace(c, e);
    }
    this.push();
  }
  leave(c) {
    this.clients.delete(c); c.room = null;
    if (this.host === c) this.host = this.clients.values().next().value || null;
    const e = this.race?.cars.find(x => x.pid === c.profile.id);
    if (e) { if (this.race.mode === 'training') { this.race.cars.splice(this.race.cars.indexOf(e), 1); this.cast({ t: 'gone', id: e.id }); } else e.ctrl = 'ai'; }
    if (!this.clients.size) this.hub.closeRoom(this); else this.push();
  }

  // ---------- Einstellungen ----------
  settings(p) {
    if (this.phase === 'race') return;
    const s = this.s, pick = (k, ok) => { if (k in p && ok(p[k])) s[k] = p[k]; };
    if (this.champ && this.phase !== 'lobby') p = Object.fromEntries(Object.entries(p).filter(([k]) => ['difficulty', 'time', 'wet', 'cars', 'collisions', 'grid'].includes(k)));
    pick('mode', v => ['training', 'rennen', 'meisterschaft'].includes(v));
    pick('track', v => Object.hasOwn(C.tracks, v)); pick('class', v => Object.hasOwn(C.classes, v));
    pick('length', v => ['kurz', 'normal', 'lang', 'frei'].includes(v)); pick('difficulty', v => Object.hasOwn(DIFFICULTY, v));
    pick('time', v => ['tag', 'abend', 'nacht'].includes(v)); pick('preset', v => C.champ.presets.some(x => x.id === v)); pick('grid', v => ['zufall', 'vorne', 'hinten'].includes(v));
    for (const k of ['wet', 'collisions']) if (k in p) s[k] = !!p[k];
    if (Number.isFinite(p.cars)) s.cars = clamp(Math.round(p.cars), C.server.minCars, C.server.maxCars);
    if (p.mode && p.mode !== 'meisterschaft') this.champ = null;
    // Klasse muss zur Strecke passen
    if (!C.tracks[s.track].classes.includes(s.class)) s.class = C.tracks[s.track].classes[0];
    if (s.length === 'frei') { if (Number.isFinite(p.laps)) s.laps = clamp(Math.round(p.laps), 1, 50); } else s.laps = C.lapsFor(s.track, s.class, s.length);
    for (const c of this.clients) c.ready = false;
    this.push();
  }

  // ---------- Meisterschaft ----------
  newChampionship() {
    const p = C.champ.presets.find(x => x.id === this.s.preset), id = Date.now().toString(36);
    this.champ = { id, name: p.name, preset: p.id, rounds: p.rounds.map(([track, cls]) => ({ track, class: cls })), idx: 0, done: false, created: new Date().toISOString(), entries: {}, settings: { length: this.s.length === 'frei' ? 'normal' : this.s.length, difficulty: this.s.difficulty, cars: this.s.cars, collisions: this.s.collisions } };
    this.applyRound(); this.saveChamp();
  }
  loadChampionship(ch) { this.champ = structuredClone(ch); this.s.mode = 'meisterschaft'; this.s.preset = ch.preset; Object.assign(this.s, ch.settings); this.results = null; this.applyRound(); this.phase = 'standings'; this.push(); }
  applyRound() { const r = this.round; if (!r) return; this.s.track = r.track; this.s.class = r.class; this.s.length = this.champ.settings.length; this.s.laps = C.lapsFor(r.track, r.class, this.s.length); }
  saveChamp() { const d = this.hub.store.data.championships; this.champ.updated = new Date().toISOString(); d[this.champ.id] = structuredClone(this.champ); this.hub.store.save('championships', 200); this.hub.lobbyChanged(); }
  entry(key, name, color) { return this.champ.entries[key] ||= { key, name, color, points: 0, wins: 0, results: [] }; }

  // ---------- Rennen ----------
  start() {
    if (this.phase === 'race') return;
    if (this.s.mode === 'meisterschaft') { if (!this.champ || this.champ.done) this.newChampionship(); else { this.champ.settings.difficulty = this.s.difficulty; this.champ.settings.cars = this.s.cars; } }
    const s = this.s, tr = C.track(s.track), training = s.mode === 'training', humans = [...this.clients].map(c => c.profile);
    const total = training ? humans.length : Math.min(C.server.maxCars, Math.max(s.cars, C.server.minCars, humans.length));
    const R = this.race = { mode: s.mode, tr, track: s.track, class: s.class, laps: training ? 0 : s.laps, wet: s.wet, cars: [], startAt: now() + (training ? 2500 : 9000), acc: now(), nextSnap: 0, nextTiming: 0, leaderDone: 0, endAt: 0, collisions: s.collisions && !training, seq: 0, best: Infinity };
    this.tick0 = now();
    const pool = C.byClass[s.class], spons = activeSponsors(this.hub.store.data.sponsors), names = this.champ ? AI_NAMES : shuffle([...AI_NAMES]), ai = [];
    for (let k = 0; k < total - humans.length; k++) { const v = pool[k % pool.length], j = AI_NAMES.indexOf(names[k]); ai.push(this.makeEntry({ ads: Object.fromEntries(Object.keys(SLOTS).map((q, i) => [q, spons[(k * 3 + i + (names[k].length % 5)) % spons.length].id])), key: 'a:' + names[k], name: names[k], number: 11 + j * 4, v, color: k < pool.length ? v.color : PAINT[j], color2: k < pool.length ? v.color2 : PAINT[(j * 7 + 5) % PAINT.length] })); }
    const hu = shuffle(humans.map(p => this.humanEntry(p)));
    let order = s.grid === 'vorne' ? [...hu, ...ai] : s.grid === 'hinten' ? [...ai, ...hu] : shuffle([...ai, ...hu]);
    if (this.champ && this.champ.idx > 0) { const pt = e => this.champ.entries[e.key]?.points || 0; order.sort((a, b) => pt(a) - pt(b)); } // umgekehrte Meisterschaftsreihenfolge
    order.forEach((e, i) => { const g = tr.grid(i); e.car = newCar(e.spec, g); sync(e.car, tr); e.car.prog = g.prog; e.lastProg = g.prog; e.grid = i + 1; });
    R.cars = order; this.phase = 'race'; this.results = null;
    for (const c of this.clients) { c.ready = false; this.sendRace(c, R.cars.find(e => e.pid === c.profile.id)); }
    this.push();
  }
  makeEntry(o) { return { id: this.race.seq++, pid: null, ctrl: 'ai', spec: makeSpec(o.v, o.setup), brain: newBrain(), inp: {}, lap: 0, lapT: null, last: null, best: null, total: null, fin: 0, valid: true, trace: null, ...o, vid: o.v.id }; }
  humanEntry(p) { const v = this.carFor(p); return this.makeEntry({ key: 'p:' + p.id, pid: p.id, ctrl: 'human', name: p.name, number: p.number, v, setup: p.setup?.[v.id], color: p.color || v.color, color2: p.color2 || v.color2, ads: p.ads || {}, seen: now() + 15000, trace: [] }); }
  addTrainee(p) {
    const R = this.race, e = this.humanEntry(p), g = R.tr.grid(R.cars.length); e.car = newCar(e.spec, g); sync(e.car, R.tr); e.car.prog = g.prog; e.lastProg = g.prog; e.grid = R.cars.length + 1;
    R.cars.push(e); this.cast({ t: 'joined', car: this.pub(e) }); return e;
  }
  pub(e) { return { id: e.id, pid: e.pid, name: e.name, number: e.number, vid: e.vid, color: e.color, color2: e.color2, ads: e.ads || {}, grid: e.grid, setup: e.setup || {}, st: this.snap(e) }; }
  sendRace(c, e) {
    const R = this.race; if (e && !e.fin) { e.ctrl = 'human'; e.seen = now() + 15000; }
    c.send({ t: 'race', mode: R.mode, track: R.track, class: R.class, laps: R.laps, wet: R.wet, time: this.s.time, collisions: R.collisions, startAt: R.startAt, now: now(), me: e && !e.fin ? e.id : null, cars: R.cars.map(x => this.pub(x)), ghost: R.mode === 'training' ? this.hub.store.ghost(this.recKey()) : null });
  }
  recKey() { return this.race.track + '|' + this.race.class + (this.race.wet ? '|nass' : ''); }
  snap(e) { const c = e.car; return [e.id, r2(c.x), r2(c.z), r3(c.h), r2(c.vx), r2(c.vy), r3(c.r), r2(c.steer), r2(c.thr), r2(c.brk), c.gear, Math.round(c.rpm), r2(c.prog), r2(c.off), e.ctrl === 'ai' ? 1 : 0]; }

  // Zustand vom Client: ['s', t, x, z, h, vx, vy, r, steer, thr, brk, gear, rpm, prog, off]
  input(c, m) {
    const R = this.race, e = R?.cars.find(x => x.pid === c.profile.id); if (!e || e.ctrl !== 'human') return;
    for (let i = 1; i < 15; i++) if (!Number.isFinite(m[i])) return;
    const k = e.car, t = m[1]; if (t <= (e.lastT || 0) || t > now() + 250) return;
    const dt = Math.min(5, (t - (e.lastT || t - 33)) / 1000); if (Math.abs(m[13] - k.prog) > 130 * dt + 40) return; // Sprünge verwerfen
    [k.x, k.z, k.h, k.vx, k.vy, k.r, k.steer, k.thr, k.brk, k.gear, k.rpm] = m.slice(2, 13); k.off = m[14]; e.seen = now();
    const i = R.tr.nearest(k.x, k.z, 80); if (i >= 0) { k.i = Math.abs(((i - k.i + R.tr.n * 1.5) % R.tr.n) - R.tr.n / 2) < 60 ? k.i : i; sync(k, R.tr); }
    if (m[15] === 1) { e.auto = true; e.valid = false; } // Autopilot: Runde zählt nicht für Bestzeiten
    k.prog = m[13]; this.progress(e, t); e.lastT = t;
  }
  progress(e, t) {
    const R = this.race, L = R.tr.length, p = e.car.prog, p0 = e.lastProg, t0 = e.lastT ?? t; if (e.fin) return;
    if (e.car.off > 0.85) e.valid = false;
    if (e.trace) { const q = e.trace; if (!q.length || t - q[q.length - 1][0] > 99) q.push([Math.round(t), r2(e.car.x), r2(e.car.z), r3(e.car.h)]); }
    const line = (e.lap + (e.lapT == null ? 0 : 1)) * L; // nächste relevante Zieldurchfahrt
    if (e.lapT == null && R.mode !== 'training') { if (t >= R.startAt) { e.lapT = R.startAt; } }
    else if (p >= line && p0 < p) {
      const f = clamp((line - p0) / (p - p0), 0, 1), tc = t0 + (t - t0) * f;
      if (e.lapT != null) this.lapDone(e, tc); else { e.valid = true; e.auto = false; }
      e.lapT = tc; if (e.trace) e.trace = [[Math.round(tc), r2(e.car.x), r2(e.car.z), r3(e.car.h)]];
    }
    e.lastProg = p;
  }
  lapDone(e, tc) {
    const R = this.race, time = (tc - e.lapT) / 1000; e.lap++; e.last = time; const pb = e.best == null || time < e.best; if (pb && e.valid) e.best = time;
    const fast = e.valid && time < R.best; if (fast) { R.best = time; R.bestId = e.id; }
    let rec = 0;
    if (e.pid && e.valid && time > 20) {
      const key = this.recKey(), st = this.hub.store; rec = st.record(key, { pid: e.pid, name: e.name, car: e.vid, time: r3(time), date: new Date().toISOString() });
      if (rec === 1) st.saveGhost(key, { name: e.name, time: r3(time), vid: e.vid, color: e.color, p: e.trace.filter(q => q[0] <= tc).map(q => [q[0] - Math.round(e.lapT), ...q.slice(1)]) });
      if (rec) this.hub.recordsChanged();
      const pr = this.hub.store.data.profiles[e.pid]; if (pr) { pr.stats.km += R.tr.length / 1000; this.hub.store.save('profiles', 8000); }
    }
    this.cast({ t: 'lap', id: e.id, lap: e.lap, time: r3(time), valid: e.valid, auto: !!e.auto, pb, fast, rec }); e.valid = true; e.auto = false;
    if (R.laps && (e.lap >= R.laps || R.leaderDone)) {
      e.fin = ++R.finSeq || (R.finSeq = 1); e.total = (tc - R.startAt) / 1000; if (!R.leaderDone) R.leaderDone = tc;
      e.ctrl = 'ai'; this.cast({ t: 'finish', id: e.id, pos: this.order().indexOf(e) + 1, total: r3(e.total) });
    }
  }
  order() {
    if (this.race.mode === 'training') return [...this.race.cars].sort((a, b) => (a.best ?? 1e9) - (b.best ?? 1e9));
    return [...this.race.cars].sort((a, b) => (a.fin && b.fin) ? b.lap - a.lap || a.total - b.total : a.fin ? -1 : b.fin ? 1 : b.car.prog - a.car.prog);
  }

  tick(t) {
    const R = this.race; if (!R) return;
    let n = 0; while (R.acc + DT * 1000 <= t && n++ < 12) { R.acc += DT * 1000; this.sim(R.acc); if (!this.race) return; } if (n >= 12) R.acc = t;
    if (t >= R.nextSnap) { R.nextSnap = t + 32; const m = JSON.stringify(['w', Math.round(R.acc * 10) / 10, R.cars.map(e => this.snap(e))]); for (const c of this.clients) if (c.ws.bufferedAmount < 60000) c.raw(m); }
    if (t >= R.nextTiming) { R.nextTiming = t + 400; const o = this.order(); this.cast({ t: 'timing', rows: o.map(e => [e.id, e.lap, r2(e.car.prog), e.last && r3(e.last), e.best && r3(e.best), e.fin, e.total && r3(e.total), e.lapT == null ? null : Math.round(e.lapT), e.auto ? 2 : e.valid ? 1 : 0]) }); }
  }
  sim(t) {
    const R = this.race, tr = R.tr, list = R.cars.map(e => e.car), D = DIFFICULTY[this.s.difficulty], go = t >= R.startAt;
    const hp = R.cars.filter(e => e.pid && !e.fin).map(e => e.car.prog), lead = hp.length ? Math.max(...hp) : null;
    for (const e of R.cars) {
      const c = e.car;
      if (e.ctrl === 'human') { // Koppelnavigation bis zum nächsten Paket
        if (go && t - e.seen > 6000) { e.ctrl = 'ai'; e.brain = newBrain(); continue; }
        c.h += c.r * DT; const a = Math.cos(c.h), b = Math.sin(c.h); c.x += (a * c.vx - b * c.vy) * DT; c.z += (b * c.vx + a * c.vy) * DT; const p = c.prog; sync(c, tr); c.prog = p; continue;
      }
      if (!go) continue;
      if (t < R.startAt + e.brain.react * 1000) continue;
      let sc = D.skill; if (D.band && lead != null && !e.pid) sc *= 1 + D.band * clamp((lead - c.prog) / 350, -1, 1); if (e.fin) sc *= 0.7;
      const stuck = drive(c, e.brain, tr, list, sc, R.wet, DT, e.inp);
      if (e.fin && R.mode !== 'training' && e.inp.thr > 0.6) e.inp.thr = 0.6;
      c.draft = 0; for (const o of list) if (o !== c) c.draft = Math.max(c.draft, draftFrom(c, o));
      step(c, e.inp, tr, DT, { wet: R.wet, assist: 2 });
      if (R.collisions) for (const o of list) if (o !== c) collide(c, o);
      if (stuck) { placeAt(c, tr, c.s, tr.at(c.s, 0, {}).line); e.brain = newBrain(); c.vx = 8; }
      this.progress(e, t); e.lastT = t;
    }
    if (!R.laps) return;
    // Rennende: alle Menschen im Ziel (oder Zeitlimit nach dem Sieger)
    const open = R.cars.some(e => e.pid && !e.fin && e.ctrl === 'human'), limit = R.leaderDone && t > R.leaderDone + Math.max(120000, (R.leaderDone - R.startAt) / R.laps);
    if (!R.endAt && ((R.leaderDone && !open) || limit)) R.endAt = t + 5000;
    if (R.endAt && t >= R.endAt) this.finishRace();
  }
  finishRace() {
    const R = this.race, L = R.tr.length, el = (R.acc - R.startAt) / 1000, o = this.order(), win = o[0];
    const rows = o.map((e, i) => {
      const est = e.fin ? e.total : el + Math.max(0, (e.lap + 1) * L - e.car.prog) / Math.max(15, e.car.prog / el), laps = e.fin ? e.lap : Math.min(R.laps, e.lap + 1);
      return { pos: i + 1, key: e.key, pid: e.pid, name: e.name, vid: e.vid, color: e.color, grid: e.grid, laps, total: r3(est), gapLaps: Math.max(0, win.lap - laps), best: e.best && r3(e.best), points: 0, fast: e.id === R.bestId };
    });
    if (this.champ) {
      for (const r of rows) {
        r.points = (C.champ.points[r.pos - 1] || 0) + (r.fast && r.pos <= 10 ? C.champ.fastestLapPoint : 0);
        const e = this.entry(r.key, r.name, r.color); e.name = r.name; e.color = r.color; e.points += r.points; if (r.pos === 1) e.wins++; e.results[this.champ.idx] = r.pos;
      }
      this.champ.rounds[this.champ.idx].winner = rows[0].name; this.champ.idx++;
      if (this.champ.idx >= this.champ.rounds.length) { this.champ.done = true; this.champ.champion = Object.values(this.champ.entries).sort((a, b) => b.points - a.points || b.wins - a.wins)[0]; }
      this.saveChamp();
    }
    for (const r of rows) if (r.pid) { const p = this.hub.store.data.profiles[r.pid]; if (p) { p.stats.races++; if (r.pos === 1) p.stats.wins++; if (r.pos <= 3) p.stats.podiums++; if (this.champ?.done && this.champ.champion.key === r.key) p.stats.titles++; } }
    this.hub.store.save('profiles');
    this.results = { track: R.track, class: R.class, laps: R.laps, rows, round: this.champ ? this.champ.idx : 0 };
    if (this.champ && !this.champ.done) this.applyRound();
    this.race = null; this.phase = 'results'; this.push();
  }
  abort() { if (this.phase === 'race') { this.race = null; this.phase = this.champ ? 'standings' : 'lobby'; if (this.champ) this.applyRound(); this.push(); } }
  back() { if (this.phase === 'race') return; if (this.phase === 'results' && this.champ) { this.phase = 'standings'; if (this.champ.done) this.results = null; } else { this.phase = 'lobby'; this.champ = null; this.results = null; } this.push(); }
}

// Ein Raum: Lobby → Abfahrt → Ergebnis. Rechnet die KI, stoppt die Zeiten und führt die Tour-Wertung.
import { newRider, step, draftFrom, bump, DT } from '../shared/physics.js';
import { drive, newBrain, DIFFICULTY } from '../shared/ai.js';
import { START } from '../shared/track.js';
import * as C from './content.js';

const now = () => performance.now(), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
const AI = ['Kiesel-Klara', 'Rollo Rollsplitt', 'Ollie Oleander', 'Bordstein-Berta', 'Achsen-Achim', 'Schramme Schulz', 'Serpentinen-Sepp', 'Grip-Gitti', 'Wackel-Walter', 'Halfpipe-Hilde', 'Knieschoner-Kai', 'Lenkrollen-Lotte', 'Pflaster-Paul', 'Kurven-Kurt', 'Gully-Gabi', 'Schwung-Sven'];
const PAINT = ['#ff5a3c', '#ffc928', '#2fb8a6', '#4a7dff', '#c34bd6', '#8fce3c', '#ff8fb0', '#f2f2ee', '#7a5236', '#17c3e6', '#e0263f', '#5b4bd0', '#ff9b2f', '#3c8c4a', '#9aa4ad', '#e6e04a'];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class Room {
  constructor(id, hub) {
    this.id = id; this.hub = hub; this.clients = new Set(); this.host = null; this.phase = 'lobby'; this.race = null; this.results = null; this.tour = null;
    this.s = { mode: 'rennen', track: C.tracks[0].id, riders: C.server.defaultRiders, difficulty: 'mittel', bumping: true, tour: C.tours[0].id };
  }
  info() { return { id: this.id, host: this.host?.profile.name || '–', mode: this.s.mode, track: C.track(this.s.track).meta.name, phase: this.phase, players: [...this.clients].map(c => c.profile.name) }; }
  state() { return { t: 'room', id: this.id, phase: this.phase, hostId: this.host?.profile.id, settings: this.s, track: C.track(this.s.track).meta, results: this.results, tour: this.tour, players: [...this.clients].map(c => ({ id: c.profile.id, name: c.profile.name, shirt: c.profile.shirt, helmet: c.profile.helmet, board: c.profile.board, ready: c.ready })) }; }
  push() { this.cast(this.state()); this.hub.lobbyChanged(); }
  cast(o) { const m = JSON.stringify(o); for (const c of this.clients) c.raw(m); }

  join(c) {
    c.room = this; c.ready = false; this.clients.add(c); this.host ||= c;
    if (this.race) { let e = this.mine(c); if (!e && this.race.mode === 'training') e = this.trainee(c.profile); this.sendRace(c, e); }
    this.push();
  }
  leave(c) {
    this.clients.delete(c); c.room = null; if (this.host === c) this.host = this.clients.values().next().value || null;
    const e = this.mine(c); if (e) { if (this.race.mode === 'training') { this.race.riders.splice(this.race.riders.indexOf(e), 1); this.cast({ t: 'gone', id: e.id }); } else e.ctrl = 'ai'; }
    if (this.clients.size) this.push(); else { this.race = null; this.hub.closeRoom(this); }
  }
  mine(c) { return this.race?.riders.find(e => e.pid === c.profile.id); }

  settings(p) {
    if (this.phase !== 'lobby') return; const s = this.s;
    if (['training', 'rennen', 'tour'].includes(p.mode)) s.mode = p.mode;
    if (C.validTrack(p.track)) s.track = p.track; if (Object.hasOwn(DIFFICULTY, p.difficulty)) s.difficulty = p.difficulty;
    if (C.tours.some(t => t.id === p.tour)) s.tour = p.tour; if ('bumping' in p) s.bumping = !!p.bumping;
    if (Number.isFinite(p.riders)) s.riders = clamp(Math.round(p.riders), C.server.minRiders, C.server.maxRiders);
    if (s.mode === 'tour') s.track = C.tours.find(t => t.id === s.tour).tracks[0];
    for (const c of this.clients) c.ready = false; this.push();
  }

  start() {
    if (this.phase === 'race') return; const s = this.s, training = s.mode === 'training';
    if (s.mode === 'tour') {
      if (!this.tour || this.tour.done) { const t = C.tours.find(x => x.id === s.tour); this.tour = { name: t.name, rounds: t.tracks.map(id => ({ id, name: C.track(id).meta.name })), idx: 0, done: false, table: [] }; }
      s.track = this.tour.rounds[this.tour.idx].id;
    } else this.tour = null;
    const tr = C.track(s.track).tr, humans = shuffle([...this.clients].map(c => c.profile)), T = now();
    const R = this.race = { mode: s.mode, tr, track: s.track, riders: [], startAt: T + (training ? 3500 : 7000), acc: T, nextSnap: 0, bumping: s.bumping && !training, seq: 0, places: 0, endAt: 0 };
    for (const p of humans) this.trainee(p, false);
    if (!training) { const names = this.tour ? AI : shuffle([...AI]); for (let k = humans.length; k < s.riders; k++) { const n = names[k - humans.length], j = AI.indexOf(n); this.add({ key: 'a:' + n, name: n, shirt: PAINT[j], helmet: PAINT[(j * 5 + 3) % PAINT.length], board: C.boards[j % C.boards.length].id, ctrl: 'ai' }); } }
    // Startplätze: auf der Tour stehen die Führenden hinten, sonst wird gelost
    if (!training) { shuffle(R.riders); if (this.tour?.idx) { const pt = e => this.tour.table.find(x => x.key === e.key)?.points || 0; R.riders.sort((a, b) => pt(a) - pt(b)); } }
    R.riders.forEach((e, i) => this.toStart(e, i));
    this.phase = 'race'; this.results = null; for (const c of this.clients) { c.ready = false; this.sendRace(c, this.mine(c)); } this.push();
  }
  add(o) { const e = { id: this.race.seq++, pid: null, spec: C.board(o.board), brain: newBrain(DIFFICULTY[this.s.difficulty].skill), run: 0, tricks: 0, ...o }; this.race.riders.push(e); return e; }
  trainee(p, tell = true) { const e = this.add({ key: 'p:' + p.id, pid: p.id, name: p.name, shirt: p.shirt, helmet: p.helmet, board: p.board, ctrl: 'human' }); this.toStart(e, tell ? this.race.riders.length - 1 : 0); if (tell) this.cast({ t: 'joined', rider: this.pub(e) }); return e; }
  toStart(e, i) { const g = this.race.tr.grid(this.race.mode === 'training' ? i % 3 : i); e.grid = i; e.st = newRider(g); e.line = null; e.fin = 0; e.total = null; e.trace = []; e.lastT = 0; e.seen = now() + 12000; e.tricks = 0; }
  pub(e) { return { id: e.id, pid: e.pid, name: e.name, shirt: e.shirt, helmet: e.helmet, board: e.board, st: this.snap(e, now()) }; }
  recKey() { return this.race.track; }
  sendRace(c, e) {
    const R = this.race; if (e && !e.fin) { e.ctrl = 'human'; e.seen = now() + 12000; }
    c.send({ t: 'race', mode: R.mode, track: R.track, startAt: R.startAt, bumping: R.bumping, me: e && !e.fin ? e.id : null, run: e?.run || 0, riders: R.riders.map(x => this.pub(x)), ghost: R.mode === 'training' ? this.hub.store.ghost(this.recKey()) : null });
  }
  // [id, s, d, psi, v, y, steer, anim, Trick, Trickart, boost, KI?]
  snap(e, t) { const q = e.st, late = e.ctrl === 'human' && !e.fin && e.lastT ? clamp((t - e.lastT) / 1000, 0, 0.25) : 0; return [e.id, r2(q.s + q.v * Math.cos(q.psi) * late), r2(q.d), r3(q.psi), r2(q.v), r2(q.y), r2(q.steer), q.anim, r2(q.trick), q.kind, q.boost > 0 ? 1 : 0, e.ctrl === 'ai' ? 1 : 0]; }

  // Vom Browser: ['s', run, t, s, d, psi, v, y, steer, anim, trick, kind, boost, tricks]
  input(c, m) {
    const R = this.race, e = this.mine(c); if (!e || m.length !== 14) return; for (let i = 1; i < 14; i++) if (!Number.isFinite(m[i])) return;
    const t = m[2], T = now(); if (m[1] !== e.run || t <= e.lastT || t > T + 300 || e.fin) return;
    if (e.ctrl === 'ai') { e.ctrl = 'human'; e.seen = T; e.lastT = T; c.send({ t: 'takeback', st: e.st }); return; } // war kurz weg, die KI ist weitergefahren
    const q = e.st, dt = Math.min(5, (t - (e.lastT || t - 50)) / 1000), s0 = q.s, t0 = e.lastT || t; if (m[3] < s0 - 2 || m[3] - s0 > 45 * dt + 8) return;
    [q.s, q.d, q.psi, q.v, q.y, q.steer, q.anim, q.trick, q.kind, q.boost] = m.slice(3, 13); e.tricks = clamp(m[13] | 0, 0, 999); q.vy = 0; q.fall = q.anim === 6 ? Math.max(q.fall, 0.5) : 0; e.lastT = t; e.seen = T;
    this.progress(e, s0, t0, t);
  }
  progress(e, s0, t0, t) {
    const R = this.race, q = e.st; if (e.fin) return; const at = s => t0 + (t - t0) * clamp((s - s0) / Math.max(1e-6, q.s - s0), 0, 1);
    if (e.line == null && q.s >= START) e.line = Math.max(R.startAt, at(START));
    if (e.pid && e.line != null && e.trace.length < 6000 && (!e.trace.length || t - e.trace.at(-1)[0] > 99)) e.trace.push([Math.round(t), r2(q.s), r2(q.d), r2(q.psi), r2(q.y), q.anim]);
    if (q.s >= R.tr.finish && e.line != null) this.finish(e, at(R.tr.finish));
  }
  finish(e, tc) {
    const R = this.race, store = this.hub.store, training = R.mode === 'training', time = r3((tc - e.line) / 1000); let rec = 0;
    e.fin = ++R.places; e.total = (tc - (training ? e.line : R.startAt)) / 1000; e.time = time;
    if (e.pid && time > 20) {
      rec = store.record(this.recKey(), { pid: e.pid, name: e.name, board: e.board, time, date: new Date().toISOString() });
      if (rec === 1) store.saveGhost(this.recKey(), { name: e.name, shirt: e.shirt, helmet: e.helmet, board: e.board, time, p: e.trace.map(x => [x[0] - Math.round(e.line), ...x.slice(1)]) });
      if (rec) this.hub.recordsChanged(); const p = store.data.profiles[e.pid]; if (p) { p.stats.rides++; p.stats.km = r2(p.stats.km + (R.tr.finish - START) / 1000); p.stats.tricks += e.tricks; store.save('profiles', 8000); }
    }
    this.cast({ t: 'finish', id: e.id, pos: training ? 0 : this.order().indexOf(e) + 1, time, total: r3(e.total), rec });
  }
  restart(c, m) { const e = this.mine(c); if (!e || this.race.mode !== 'training' || !Number.isInteger(m.run)) return; e.run = m.run; this.toStart(e, e.grid); if (this.hub.store.ghost(this.recKey())) c.send({ t: 'ghost', ghost: this.hub.store.ghost(this.recKey()) }); }
  order() { return [...this.race.riders].sort((a, b) => a.fin && b.fin ? a.total - b.total : a.fin ? -1 : b.fin ? 1 : b.st.s - a.st.s); }

  tick(t) {
    const R = this.race; if (!R) return; let n = 0;
    while (R.acc + DT * 1000 <= t && n++ < 15) { R.acc += DT * 1000; this.sim(R.acc); } if (n >= 15) R.acc = t;
    if (t >= R.nextSnap) { R.nextSnap = t + 32; const m = JSON.stringify(['w', r2(t), R.riders.map(e => this.snap(e, t))]); for (const c of this.clients) if (c.ws.bufferedAmount < 60000) c.raw(m); }
    if (R.mode === 'training') return; const hu = R.riders.filter(e => e.pid && [...this.clients].some(c => c.profile.id === e.pid));
    if (!R.endAt && R.places) R.endAt = t + C.server.secondsAfterFirst * 1000;
    if (hu.every(e => e.fin) && !R.allIn) { R.allIn = true; R.endAt = Math.min(R.endAt || Infinity, t + 5000); }
    if (R.endAt && t > R.endAt) this.end();
  }
  sim(t) {
    const R = this.race, go = t >= R.startAt, all = R.riders.map(e => e.st);
    for (const e of R.riders) {
      if (e.ctrl === 'human') { if (R.mode !== 'training' && go && !e.fin && t - e.seen > 4000) e.ctrl = 'ai'; if (!e.fin) continue; }
      if (!go) continue; const q = e.st, s0 = q.s; let inp = drive(q, R.tr, e.spec, e.brain, DT, all); inp.draft = draftFrom(q, all);
      if (e.fin) { inp.push = inp.jump = false; inp.brake = q.s > R.tr.finish + 20 + e.fin * 4 % 45 || q.v > 9; }
      step(q, inp, R.tr, e.spec, DT, (ev, k) => { if (ev === 'land') e.tricks += k; }); if (R.bumping) for (const o of all) if (o !== q) bump(q, o);
      if (!e.fin) { this.progress(e, s0, t - DT * 1000, t); e.lastT = t; }
    }
  }
  end() {
    const R = this.race, el = (now() - R.startAt) / 1000;
    for (const e of R.riders) if (!e.fin && e.ctrl === 'ai' && !e.pid) { const f = (e.st.s - START) / (R.tr.finish - START); e.est = el / Math.max(0.05, f); }
    const rank = [...R.riders].sort((a, b) => a.fin && b.fin ? a.total - b.total : a.fin ? -1 : b.fin ? 1 : b.st.s - a.st.s);
    this.results = { track: C.track(R.track).meta.name, rows: rank.map((e, i) => ({ key: e.key, pid: e.pid, name: e.name, shirt: e.shirt, board: e.spec.name, total: e.fin ? r3(e.total) : e.est ? r3(e.est) : null, est: !e.fin, tricks: e.tricks, points: this.tour ? C.points[i] || 0 : 0 })) };
    const win = rank[0]; if (win.pid && rank.length > 1) { const p = this.hub.store.data.profiles[win.pid]; if (p) { p.stats.wins++; this.hub.store.save('profiles'); } }
    if (this.tour) { const T = this.tour; for (const r of this.results.rows) { let x = T.table.find(y => y.key === r.key); if (!x) T.table.push(x = { key: r.key, pid: r.pid, name: r.name, shirt: r.shirt, points: 0 }); x.points += r.points; } T.table.sort((a, b) => b.points - a.points); if (++T.idx >= T.rounds.length) T.done = true; }
    this.race = null; this.phase = 'results'; this.push();
  }
  abort() { if (this.phase === 'lobby') return; this.race = null; this.results = null; this.tour = null; this.phase = 'lobby'; if (this.s.mode === 'tour') this.s.track = C.tours.find(t => t.id === this.s.tour).tracks[0]; this.push(); }
}

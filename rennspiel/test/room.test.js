import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Uhr unter Kontrolle bringen, damit Rennen im Zeitraffer laufen
let T = 1000; performance.now = () => T;
const { Room } = await import('../server/room.js');
const { Store } = await import('../server/store.js');
const C = await import('../server/content.js');
const { makeSpec, newCar, sync, step, collide, DT } = await import('../shared/physics.js');
const { drive, newBrain } = await import('../shared/ai.js');

const mkHub = () => { const store = new Store(fs.mkdtempSync(path.join(os.tmpdir(), 'ringfrei-'))); store.save = () => {}; return { store, lobbyChanged() {}, recordsChanged() {}, closeRoom(r) { this.closed = r; } }; };
const profile = (hub, id, name) => hub.store.data.profiles[id] = { id, name, color: '#ff0000', color2: '#ffffff', number: 7, cars: {}, setup: {}, stats: { races: 0, wins: 0, podiums: 0, titles: 0, km: 0 } };

// Simulierter Browser: fährt mit derselben Physik, meldet seinen Zustand mit 30 Hz
class Bot {
  constructor(p, pace) { this.profile = p; this.pace = pace; this.ws = { bufferedAmount: 0 }; this.log = []; this.on = true; this.cars = new Map(); }
  raw(s) { this.msg(JSON.parse(s)); } send(o) { this.msg(o); }
  msg(m) {
    if (Array.isArray(m)) { this.snap = m[2]; return; } if (m.t !== 'timing') this.log.push(m);
    if (m.t === 'race') { this.tr = C.track(m.track); this.start = m.startAt; this.opt = { wet: m.wet, assist: 2 }; this.car = null; const me = m.cars.find(c => c.id === m.me); if (me) { this.id = me.id; const s = me.st; this.car = newCar(makeSpec(C.vehicle[me.vid], me.setup), { x: s[1], z: s[2], h: s[3], i: this.tr.nearest(s[1], s[2]) }); this.car.vx = s[4]; sync(this.car, this.tr); this.car.prog = s[12]; this.b = newBrain(() => 0.5); this.inp = {}; } }
    if (m.t === 'finish' && m.id === this.id) this.car = null;
    if (m.t === 'room' && m.phase !== 'race') this.car = null;
  }
  tick(k) {
    const c = this.car; if (!c || !this.on) return;
    if (T >= this.start) { if (drive(c, this.b, this.tr, [], this.pace, this.opt.wet, DT, this.inp)) { this.b = newBrain(() => 0.5); } step(c, this.inp, this.tr, DT, this.opt); }
    if (k % 2 === 0) this.room.input(this, ['s', T, c.x, c.z, c.h, c.vx, c.vy, c.r, c.steer, c.thr, c.brk, c.gear, c.rpm, c.prog, c.off, this.auto?.(c) ? 1 : 0]);
  }
}
const run = (room, bots, sec, until, hook) => { for (let k = 0; k < sec * 60; k++) { T += 1000 / 60; for (const b of bots) b.tick(k); room.tick(T); hook?.(k); if (until()) return true; } return false; };

test('komplette Meisterschaft mit zwei Spielern, Punkten, Bestzeiten und Fortsetzen', () => {
  const hub = mkHub(), room = new Room(1, hub), a = new Bot(profile(hub, 'aa', 'Anna'), 1.0), b = new Bot(profile(hub, 'bb', 'Ben'), 0.8);
  room.join(a); room.join(b); assert.equal(room.host, a);
  room.settings({ mode: 'meisterschaft', preset: 'dtm', length: 'kurz', cars: 3 }); assert.equal(room.s.cars, C.server.minCars, 'Mindestfeld wird erzwungen');
  let r = room;
  for (let round = 0; round < 3; round++) {
    r.start(); assert.equal(r.phase, 'race'); assert.equal(r.race.cars.length, 8); assert.equal(r.race.track, ['norisring', 'sachsenring', 'nuerburgring'][round]);
    assert.ok(r.race.cars.every(e => C.vehicle[e.vid].class === 'dtm'));
    assert.ok(run(r, [a, b], 1500, () => r.phase !== 'race'), 'Rennen endet');
    const rows = r.results.rows; console.log(`Runde ${round + 1}:`, rows.map(x => `${x.pos}.${x.name} ${x.total}s ${x.points}P${x.gapLaps ? ' -' + x.gapLaps + 'R' : ''}`).join(' | '));
    assert.deepEqual(rows.map(x => x.pos), [1, 2, 3, 4, 5, 6, 7, 8]);
    assert.equal(rows.reduce((s, x) => s + x.points, 0), 25 + 18 + 15 + 12 + 10 + 8 + 6 + 4 + 1);
    const pa = rows.find(x => x.pid === 'aa'), pb = rows.find(x => x.pid === 'bb'); assert.ok(pa.pos < pb.pos, 'die Schnellere gewinnt das Duell');
    r.back(); 
    if (round === 0) { // Server-Neustart simulieren: aus Speicherstand weiterspielen
      const save = hub.store.data.championships[r.champ.id]; assert.equal(save.idx, 1);
      hub.store.write('championships.json', hub.store.data.championships); const again = new Store(hub.store.dir).data.championships[save.id];
      r.leave(a); r.leave(b); assert.equal(hub.closed, room); r = new Room(2, hub); r.join(a); r.join(b); r.loadChampionship(again); assert.equal(r.phase, 'standings'); assert.equal(r.s.track, 'sachsenring');
    }
  }
  assert.ok(r.champ.done); assert.equal(Object.values(r.champ.entries).reduce((s, e) => s + e.points, 0), 3 * 99); console.log('Champion:', r.champ.champion.name, r.champ.champion.points);
  assert.equal(hub.store.data.profiles.aa.stats.races, 3);
  const rec = hub.store.data.records['norisring|dtm']; assert.equal(rec[0].name, 'Anna'); assert.ok(rec[0].time > 45 && rec[0].time < 60, String(rec[0].time));
  assert.ok(hub.store.ghost('norisring|dtm').p.length > 300);
});

test('KI übernimmt bei Verbindungsabbruch, Rückkehrer bekommt sein Auto zurück', () => {
  const hub = mkHub(), room = new Room(1, hub), a = new Bot(profile(hub, 'aa', 'Anna'), 0.9), b = new Bot(profile(hub, 'bb', 'Ben'), 0.9); room.join(a); room.join(b);
  room.settings({ mode: 'rennen', track: 'norisring', class: 'gt3', length: 'frei', laps: 3 }); room.start();
  run(room, [a, b], 40, () => false); const e = room.race.cars.find(x => x.pid === 'aa'), p0 = e.car.prog; assert.equal(e.ctrl, 'human');
  room.leave(a); assert.equal(e.ctrl, 'ai'); assert.equal(room.host, b); run(room, [b], 20, () => false); assert.ok(e.car.prog > p0 + 300, 'KI fährt weiter');
  room.join(a); assert.equal(e.ctrl, 'human'); assert.ok(Math.abs(a.car.prog - e.car.prog) < 1); run(room, [a, b], 10, () => false); assert.ok(e.car.prog > p0 + 500);
  a.on = false; run(room, [a, b], 8, () => false); assert.equal(e.ctrl, 'ai', 'stiller Client wird ersetzt'); assert.ok(run(room, [b], 400, () => room.phase !== 'race'));
});

test('Training: freie Runden, später Einsteigen, Klasse passt immer zur Strecke', () => {
  const hub = mkHub(), room = new Room(1, hub), a = new Bot(profile(hub, 'aa', 'Anna'), 0.95), b = new Bot(profile(hub, 'bb', 'Ben'), 0.9); room.join(a);
  room.settings({ mode: 'training', track: 'monaco', class: 'gt3' }); assert.equal(room.s.class, 'formel1'); room.settings({ track: 'gibtsnicht' }); assert.equal(room.s.track, 'monaco');
  room.start(); assert.equal(room.race.cars.length, 1); run(room, [a], 30, () => false); room.join(b); assert.equal(room.race.cars.length, 2);
  run(room, [a, b], 210, () => false); const e = room.race.cars[0]; assert.ok(e.lap >= 1 && e.best > 60, 'Runde gezählt'); room.abort(); assert.equal(room.phase, 'lobby');
});

test('volles Feld: 20 KI-Autos kommen auf jeder Strecke gut durch', () => {
  for (const [track, cls] of [['monaco', 'formel1'], ['norisring', 'dtm'], ['spa', 'gt3'], ['nordschleife', 'klassik']]) {
    const hub = mkHub(), room = new Room(1, hub), a = new Bot(profile(hub, 'aa', 'Anna'), 0.9); room.join(a); room.settings({ track, class: cls, cars: 20, length: 'frei', laps: 1, difficulty: 'schwer' }); room.start(); a.on = false; room.race.cars.find(e => e.pid).ctrl = 'ai';
    let stuck = 0, inc = 0; const seen = new Map(), t0 = process.hrtime.bigint(); let sim = 0;
    run(room, [], 420, () => !room.race, () => { sim++; for (const e of room.race?.cars || []) { if (e.car.hit > 4) inc++; if (T > room.race.startAt + 8000 && e.car.vx < 1.5 && !e.fin) stuck++; } });
    const ms = Number(process.hrtime.bigint() - t0) / 1e6; console.log(`${track}/${cls}: harte Einschläge ${inc}, Stillstand ${(stuck / 60).toFixed(1)} Autosekunden, ${(ms / sim).toFixed(3)} ms je Tick`);
    assert.ok(stuck / 60 < 60, 'kein Dauerstau');
  }
});

test('Runden mit Autopilot zählen nicht als Bestzeit, die nächste eigene wieder', () => {
  const hub = mkHub(), room = new Room(1, hub), a = new Bot(profile(hub, 'aa', 'Anna'), 1); a.auto = c => c.prog > 300 && c.prog < 400; room.join(a); room.settings({ mode: 'training', track: 'norisring', class: 'dtm' }); room.start();
  const laps = () => a.log.filter(m => m.t === 'lap'); assert.ok(run(room, [a], 300, () => laps().length >= 2)); const [x, y] = laps();
  assert.deepEqual([x.auto, x.valid, x.rec], [true, false, 0]); assert.deepEqual([y.auto, y.valid, y.rec], [false, true, 1]); assert.equal(hub.store.data.records['norisring|dtm'].length, 1);
});

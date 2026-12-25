// Ganze Abfahrten im Zeitraffer: die Uhr wird gestellt, "Bot" spielt den Browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
let T = 1000; performance.now = () => T;
const { Room } = await import('../server/room.js'), { Store } = await import('../server/store.js'), C = await import('../server/content.js');
const { newRider, step, DT } = await import('../shared/physics.js'), { assist } = await import('../shared/ai.js'), { START } = await import('../shared/track.js');
const mkHub = () => { const store = new Store(fs.mkdtempSync(path.join(os.tmpdir(), 'kk-'))); store.save = () => {}; return { store, closed: 0, lobbyChanged() {}, recordsChanged() {}, closeRoom() { this.closed++; } }; };
const prof = (hub, id, name) => hub.store.data.profiles[id] = { id, name, shirt: '#ff5a3c', helmet: '#ffffff', board: 'allround', stats: { rides: 0, wins: 0, km: 0, tricks: 0 } };
class Bot {
  constructor(p) { this.profile = p; this.ws = { bufferedAmount: 0 }; this.on = true; this.got = {}; this.next = 0; }
  raw(s) { const m = JSON.parse(s); if (Array.isArray(m)) return; (this.got[m.t] ||= []).push(m); if (m.t === 'race') { this.m = m; this.run = m.run; const g = m.riders.find(r => r.id === m.me)?.st; this.st = g && newRider({ s: g[1], d: g[2] }); this.done = false; } if (m.t === 'takeback') Object.assign(this.st, m.st); if (m.t === 'finish' && m.id === this.m.me) this.done = true; if (m.t === 'room') this.room_ = m; }
  send(o) { this.raw(JSON.stringify(o)); }
  tick(room) { if (!this.on || !this.st || this.done || !room.race) return; if (T >= this.m.startAt) step(this.st, assist({ steer: 0, push: true }, this.st, room.race.tr, C.boards[0], 2), room.race.tr, C.boards[0]); if (T >= this.next) { this.next = T + 33; const s = this.st; room.input(this, ['s', this.run, T, s.s, s.d, s.psi, s.v, s.y, s.steer, s.anim, s.trick, s.kind, s.boost, 2]); } }
}
const run = (room, bots, sec, until = () => false) => { const end = T + sec * 1000; while (T < end && !until()) { T += DT * 1000; for (const b of bots) b.tick(room); room.tick(T); } };

test('Rennen: alle kommen an, Zeiten, Rekord und Ergebnis stimmen', () => {
  const hub = mkHub(), room = new Room(1, hub), a = new Bot(prof(hub, 'aa', 'Anna')), b = new Bot(prof(hub, 'bb', 'Ben')); room.join(a); room.join(b); room.settings({ mode: 'rennen', track: 'herbstwald', riders: 8, difficulty: 'schwer' }); room.start();
  assert.equal(room.race.riders.length, 8); run(room, [a, b], 300, () => room.phase === 'results'); assert.equal(room.phase, 'results'); const rows = room.results.rows; assert.equal(rows.length, 8);
  const me = rows.find(r => r.pid === 'aa'); assert.ok(me.total > 50 && !me.est && me.tricks === 2); const f = rows.filter(r => !r.est).map(r => r.total); assert.deepEqual(f, [...f].sort((x, y) => x - y)); assert.equal(hub.store.data.records.herbstwald.length, 2); assert.ok(hub.store.ghost('herbstwald').p.length > 300); assert.equal(hub.store.data.profiles.aa.stats.rides, 1);
});
test('Training: Neustart zählt neu, alte Nachrichten werden verworfen, Nachzügler fahren gleich mit', () => {
  const hub = mkHub(), room = new Room(1, hub), a = new Bot(prof(hub, 'aa', 'Anna')), b = new Bot(prof(hub, 'bb', 'Ben')); room.join(a); room.settings({ mode: 'training', track: 'zufall-42' }); room.start(); run(room, [a], 20); const e = room.race.riders[0]; assert.ok(e.st.s > 60);
  room.restart(a, { run: 1 }); assert.ok(e.st.s < START); room.input(a, ['s', 0, T, 90, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0]); assert.ok(e.st.s < START); a.run = 1; a.st = newRider(e.st); room.join(b); assert.equal(room.race.riders.length, 2);
  run(room, [a, b], 260, () => a.done && b.done); assert.ok(a.done && b.done); assert.equal(room.phase, 'race'); assert.equal(hub.store.data.records['zufall-42'].length, 2); room.leave(b); assert.equal(room.race.riders.length, 1); room.abort(); assert.equal(room.phase, 'lobby');
});
test('Abgelenkt: KI übernimmt und gibt wieder ab; wer nie ankommt, hält das Rennen nicht auf', () => {
  const hub = mkHub(), room = new Room(1, hub), a = new Bot(prof(hub, 'aa', 'Anna')), b = new Bot(prof(hub, 'bb', 'Ben')); room.join(a); room.join(b); room.settings({ track: 'weinberge', riders: 4 }); room.start(); run(room, [a, b], 20); a.on = false; const e = room.race.riders.find(x => x.pid === 'aa'), s = e.st.s; run(room, [b], 10); assert.equal(e.ctrl, 'ai'); assert.ok(e.st.s > s + 20); a.on = true; run(room, [a, b], 2); assert.equal(e.ctrl, 'human'); assert.ok(a.got.takeback && Math.abs(a.st.s - e.st.s) < 5);
  a.tick = r => { if (r.race && T >= a.next) { a.next = T + 33; const q = e.st; r.input(a, ['s', 0, T, q.s, q.d, 0, 0, 0, 0, 0, 0, 0, 0, 0]); } }; run(room, [a, b], 400, () => room.phase === 'results'); assert.equal(room.phase, 'results'); assert.equal(room.results.rows.find(r => r.pid === 'aa').total, null);
});
test('Tour: Punkte summieren sich über alle Strecken, letzter Spieler schließt den Raum', () => {
  const hub = mkHub(), room = new Room(1, hub), a = new Bot(prof(hub, 'aa', 'Anna')); room.join(a); room.settings({ mode: 'tour', tour: 'klein', riders: 5, difficulty: 'leicht' }); let n = 0;
  do { room.start(); run(room, [a], 400, () => room.phase === 'results'); assert.equal(room.phase, 'results'); n++; } while (!room.tour.done && n < 9);
  assert.equal(n, 3); assert.equal(room.tour.table.length, 5); assert.equal(room.tour.table.reduce((x, r) => x + r.points, 0), 3 * C.points.slice(0, 5).reduce((x, y) => x + y, 0)); room.abort(); room.leave(a); assert.equal(hub.closed, 1);
});
test('Unsinnige Eingaben ändern nichts', () => { const hub = mkHub(), room = new Room(1, hub), a = new Bot(prof(hub, 'aa', 'Anna')); room.join(a); const before = JSON.stringify(room.s); room.settings({ mode: 'x', track: '../../etc', difficulty: '__proto__', riders: 'viele', tour: 5 }); assert.equal(JSON.stringify(room.s), before); room.settings({ riders: 999 }); assert.equal(room.s.riders, C.server.maxRiders); room.start(); T += 50; room.input(a, ['s', 0, T, 9999, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); room.input(a, ['s', 0, T, 'a', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); assert.ok(room.race.riders[0].st.s < START); });
test('Wer im Ziel ist und neu verbindet, schaut zu statt noch einmal zu fahren', () => { const hub = mkHub(), room = new Room(1, hub), a = new Bot(prof(hub, 'aa', 'Anna')), b = new Bot(prof(hub, 'bb', 'Ben')); room.join(a); room.join(b); room.settings({ track: 'altstadt', riders: 2 }); room.start(); b.on = false; run(room, [a], 200, () => a.done); assert.equal(room.phase, 'race'); room.leave(a); room.join(a); assert.equal(a.m.me, null); });

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Track, buildTrack, randomDef, rng, START, DS } from '../shared/track.js';
import { newRider, step, DT } from '../shared/physics.js';
import { drive, newBrain, assist, DIFFICULTY } from '../shared/ai.js';
const read = f => JSON.parse(fs.readFileSync(new URL('../config/' + f, import.meta.url))), defs = read('tracks.json'), boards = read('boards.json');
const tracks = defs.map(d => new Track(buildTrack(d))), random = Array.from({ length: 60 }, (_, i) => new Track(buildTrack(randomDef(i * 37 + 1))));
const ride = (tr, spec, control, max = 400) => { const st = newRider(tr.grid(1)), c = { falls: 0, tricks: 0, vmax: 0, off: 0 }; let t = 0; for (; t < max && st.s < tr.finish; t += DT) { step(st, control(st), tr, spec, DT, (e, n) => { if (e === 'fall') c.falls++; if (e === 'land') c.tricks += n; }); c.vmax = Math.max(c.vmax, st.v); if (Math.abs(st.d) > tr.half) c.off += DT; for (const k of ['s', 'd', 'v', 'psi', 'y']) assert.ok(Number.isFinite(st[k])); } return { t, ...c }; };

test('Strecken überschneiden sich nicht und passen in die Kurvenkoordinaten', () => {
  for (const tr of [...tracks, ...random]) {
    let near = 1e9, kmax = 0; for (let i = 0; i < tr.n; i += 2) { kmax = Math.max(kmax, Math.abs(tr.k[i])); for (let j = i + 36; j < tr.n; j += 2) near = Math.min(near, Math.hypot(tr.x[i] - tr.x[j], tr.z[i] - tr.z[j])); }
    assert.ok(near > 24, `${tr.id}: Abstand ${near.toFixed(1)} m`); assert.ok(kmax * tr.lim < 0.65, `${tr.id}: zu eng`); assert.ok(tr.finish > 900 && tr.finish < 2600, `${tr.id}: ${tr.finish} m`); assert.ok(tr.items.some(q => q.t === 'rampe'), tr.id + ' ohne Rampe');
  }
});
test('KI kommt überall in sinnvoller Zeit an, schwerer ist schneller', () => {
  for (const tr of tracks) { const r = Object.values(DIFFICULTY).map(d => ride(tr, boards[0], (b => st => drive(st, tr, boards[0], b, DT))(newBrain(d.skill, rng(5)))));
    console.log(tr.id, tr.finish + ' m', r.map(x => `${x.t.toFixed(0)}s v${(x.vmax * 3.6).toFixed(0)} Stürze${x.falls} Tricks${x.tricks} Wiese${x.off.toFixed(1)}`).join(' | '));
    assert.ok(r[0].t > r[1].t && r[1].t > r[2].t, tr.id); assert.ok(r[2].t > 50 && r[0].t < 220); for (const x of r) assert.ok(x.falls <= 1 && x.off < 8, tr.id); }
  for (const tr of random) assert.ok(ride(tr, boards[1], (b => st => drive(st, tr, boards[1], b, DT))(newBrain(0.9, rng(3)))).t < 260, tr.id);
});
test('Starke Fahrhilfe bringt auch ohne Lenken ins Ziel, auch wenn man wild lenkt', () => {
  for (const tr of [...tracks, ...random.slice(0, 15)]) for (const wild of [0, 1]) { let t = 0; const r = ride(tr, boards[0], st => assist({ steer: wild ? Math.sin((t += DT) * 2) : 0, push: true }, st, tr, boards[0], 2)); assert.ok(r.t < 260 && r.falls <= 1, `${tr.id} ${r.t} ${r.falls}`); }
});
test('Ohne Hilfe und ohne Lenken klebt man in der Leitplanke – aber hängt nie fest', () => { for (const tr of tracks) { const r = ride(tr, boards[0], () => ({ steer: 0, push: true })); assert.ok(r.t < 399, tr.id); assert.ok(r.off > 10); } });
test('Slide in der Kurve lädt Schwung, Trick beim Landen kostet oder belohnt', () => {
  const tr = tracks[5], s = tr.k.findIndex(k => Math.abs(k) > 0.05) * DS, st = { ...newRider({ s, d: 0 }), v: 11 }, sg = Math.sign(tr.curv(s)); let boost = 0; for (let i = 0; i < 50; i++) step(st, { steer: sg, slide: true }, tr, boards[0]); assert.ok(st.slide && st.charge > 0.4); step(st, { steer: 0 }, tr, boards[0], DT, (e, c) => { if (e === 'boost') boost = c; }); assert.ok(boost > 0.4 && st.boost > 0);
  const air = late => { const q = { ...newRider({ s: START + 2, d: 0 }), v: 6 }, ev = []; for (let i = 0; i < 80; i++) step(q, { steer: 0, jump: i === 0 || i === late }, tr, boards[0], DT, (e, n) => ev.push(e + (n ?? ''))); return ev; };
  assert.ok(air(4).includes('land1')); assert.ok(air(35).some(e => e.startsWith('fall')));
});

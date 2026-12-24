import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TEMPLATES, buildTrack, cleanSpec, layout, randomPoints, LAND, RUNOFF, HILLS } from '../shared/build.js';
import { brakeZones } from '../shared/brake.js';
import { Track } from '../shared/track.js';
import { makeSpec, newCar, step, sync, DT } from '../shared/physics.js';
import { drive, newBrain } from '../shared/ai.js';
import { Store } from '../server/store.js';
import { Workshop } from '../server/workshop.js';
import * as C from '../server/content.js';

const spec = (o = {}) => cleanSpec({ name: 'Test', pts: TEMPLATES.kurvig.pts, half: 6, classes: ['gt3'], ...o }, C.classes);
const lap = (tr, v) => { const c = newCar(makeSpec(v), tr.grid(0)), b = newBrain(() => 0.5), i = {}; sync(c, tr); let t = 0, hits = 0; while (c.prog < tr.length && t < 600) { if (drive(c, b, tr, [], 0.95, false, DT, i)) break; step(c, i, tr, DT, { wet: false, assist: 2 }); if (c.hit > 1) hits++; t += DT; } return { ok: c.prog >= tr.length, t, hits }; };

test('Vorlagen und Zufallskurse sind baubar und die KI kommt herum', () => {
  let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, lands = Object.keys(LAND), run = Object.keys(RUNOFF), hills = Object.keys(HILLS);
  const all = [...Object.values(TEMPLATES).map(t => t.pts), ...Array.from({ length: 5 }, () => randomPoints(rnd))];
  all.forEach((pts, i) => {
    const sp = spec({ pts, land: lands[i % 4], runoff: run[i % 4], hills: hills[i % 3], seed: i + 1 }), d = buildTrack(sp, 'x' + i), tr = new Track(JSON.parse(JSON.stringify(d)));
    for (const a of ['x', 'z', 'y', 'bl', 'br', 'line']) assert.ok(d[a].length === d.n && d[a].every(Number.isFinite), a);
    assert.equal(d.sl.length, d.n); assert.equal(d.dem.y.length, d.dem.w * d.dem.h); assert.deepEqual(buildTrack(sp, 'x' + i), d, 'gleiche Eingabe, gleiche Strecke');
    for (const v of ['tr-limo', 'f1-silber']) { const r = lap(tr, C.vehicle[v]); assert.ok(r.ok && r.hits < 5, `${i} ${v}: ${JSON.stringify(r)}`); }
  });
});
test('unfahrbare Kurse werden erklärt', () => {
  const msg = pts => layout(spec({ pts })).problems.map(p => p.msg).join(' ');
  assert.match(msg([[0, 0], [600, 400], [600, 0], [0, 400]]), /gekreuzt/); assert.match(msg([[0, 0], [100, 0], [100, 60], [0, 60]]), /Zu kurz/);
  assert.match(msg([[0, 0, 0], [500, 0, 80], [520, 300, 0], [0, 300, 0]].map((p, i) => i === 1 ? p : p).concat([[-60, 150, 80]])), /steil/); assert.match(msg([[0, 0]]), /vier Punkte/);
  assert.equal(cleanSpec(null), null); assert.deepEqual(cleanSpec({ pts: [[NaN, 1], 'x', [1e9, 2, 999, '<b>K</b>']], classes: ['constructor', 'gt3', 'gt3'] }, C.classes).classes, ['gt3']);
});
test('Bremszonen liegen vor der Kurve', () => {
  const z = brakeZones(C.track('norisring'), makeSpec(C.vehicle['dt-stern'] || C.byClass.dtm[0])); assert.ok(z.length >= 3 && z.length <= 6, String(z.length));
  for (const b of z) { const d = (b.corner - b.brake + 2240) % 2240; assert.ok(d > 10 && d < 260, String(d)); assert.ok(b.v0 > b.v1); }
  const t = brakeZones(C.track('norisring'), makeSpec(C.byClass.trabant[0])); assert.ok(t[0].corner - t[0].brake < z[0].corner - z[0].brake, 'der Trabi bremst später');
});
test('Werkstatt: Strecken speichern, kopieren, ändern, löschen, neu laden', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-')), store = new Store(dir); let busy = false; const w = new Workshop(store, () => busy), a = { id: 'a', name: 'Anna' }, b = { id: 'b', name: 'Ben' }; store.data.profiles = { a, b };
  const id = await w.saveTrack(a, { spec: spec({ name: 'Hausrunde' }) }); assert.ok(C.tracks[id].custom); assert.equal(C.outline[id].len, Math.round(C.track(id).length));
  store.record(id + '|gt3', { pid: 'a', time: 60 }); store.saveGhost(id + '|gt3', { p: [] });
  await w.saveTrack(a, { id, spec: spec({ name: 'Umbenannt' }) }); assert.equal(C.tracks[id].name, 'Umbenannt'); assert.ok(store.data.records[id + '|gt3'], 'Umbenennen behält Zeiten');
  await assert.rejects(w.saveTrack(b, { id, spec: spec({ name: 'Umbenannt' }) }), /gibt es schon/); const kopie = await w.saveTrack(b, { id, spec: spec({ name: 'Bens Kopie' }) }); assert.notEqual(kopie, id); assert.throws(() => w.deleteTrack(b, id), /gehört Anna/);
  busy = true; await assert.rejects(w.saveTrack(a, { id, spec: spec({ name: 'Umbenannt', half: 7 }) }), /gerade gefahren/); busy = false;
  await w.saveTrack(a, { id, spec: spec({ name: 'Umbenannt', half: 7 }) }); assert.equal(C.track(id).half, 7); assert.equal(store.data.records[id + '|gt3'], undefined, 'neuer Verlauf, neue Zeiten'); assert.equal(store.ghost(id + '|gt3'), null);
  store.flushAll(); C.removeTrack(id); C.removeTrack(kopie); fs.rmSync(path.join(dir, 'tracks', kopie + '.json')); const w2 = new Workshop(new Store(dir), () => false); await w2.load(); assert.equal(C.track(id).half, 7); assert.ok(C.tracks[kopie], 'fehlende Datei wird neu gebaut');
  w2.deleteTrack(a, id); assert.equal(C.tracks[id], undefined); await assert.rejects(w2.saveTrack(a, { spec: spec({ name: '' }) }), /Namen/);
});
test('Werkstatt: Sponsoren mit und ohne Logo', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-')), w = new Workshop(new Store(dir), () => false), png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const id = w.saveSponsor({ text: '<b>Oma</b>', bg: 'rot', fg: '#123456' }), s = w.sponsors().list[0]; assert.equal(s.text, 'bOma/b'); assert.equal(s.bg, '#ffffff');
  w.saveSponsor({ id, text: 'Oma', img: png }); assert.ok(fs.existsSync(path.join(dir, 'sponsors', id + '.png'))); assert.throws(() => w.saveSponsor({ text: 'x', img: 'data:image/svg+xml;base64,AAAA' }), /Bild/); assert.throws(() => w.saveSponsor({}), /Namen/);
  w.deleteSponsor(id); assert.equal(w.sponsors().list.length, 0); assert.ok(!fs.existsSync(path.join(dir, 'sponsors', id + '.png')));
});

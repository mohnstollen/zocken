import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Track } from '../shared/track.js';
import { makeSpec, newCar, step, sync, DT } from '../shared/physics.js';
import { drive, newBrain } from '../shared/ai.js';

const read = p => JSON.parse(fs.readFileSync(new URL('../' + p, import.meta.url)));
const cars = read('config/vehicles.json'), tracks = read('config/tracks.json');
export function lap(tr, v, skill = 1, wet = false) {
  const car = newCar(makeSpec(v), tr.grid(0)); sync(car, tr); const b = newBrain(() => 0.5), inp = {}; let t = 0, t1 = 0, hits = 0, off = 0, top = 0;
  while (car.prog < 2 * tr.length && t < 1500) {
    if (drive(car, b, tr, [], skill, wet, DT, inp)) break;
    step(car, inp, tr, DT, { wet, assist: 2 }); t += DT; if (car.hit > 1) hits++; if (car.off > 0.6) off += DT; top = Math.max(top, car.vx);
    if (!t1 && car.prog >= tr.length) t1 = t;
  }
  return { time: car.prog >= 2 * tr.length ? t - t1 : NaN, hits, off, top: top * 3.6 };
}
// plausible Rundenzeiten in Sekunden je Strecke/Klasse (großzügig)
const real = { nuerburgring: { formel1: 90, gt3: 116 }, nordschleife: { gt3: 485 }, lemans: { hypercar: 208, gt3: 235 }, spa: { formel1: 105, gt3: 137 }, monaco: { formel1: 72 }, norisring: { dtm: 47 }, sachsenring: { gt3: 78 } };
for (const id in tracks) test(`KI fährt saubere Runden: ${id}`, () => {
  const tr = new Track(read(`tracks/${id}.json`));
  for (const cl of tracks[id].classes) {
    const v = cars.find(c => c.class === cl), r = lap(tr, v), z = Number.isFinite(r.time) ? `${Math.floor(r.time / 60)}:${(r.time % 60).toFixed(1).padStart(4, '0')}` : 'DNF';
    console.log(`${id} ${cl}: ${z}, Vmax ${r.top.toFixed(0)}, Treffer ${r.hits}, neben der Strecke ${r.off.toFixed(1)} s`);
    assert.ok(Number.isFinite(r.time), `${id}/${cl} kommt ins Ziel`);
    assert.ok(r.hits < 5, `${id}/${cl}: ${r.hits} Einschläge`);
    if (real[id][cl]) assert.ok(Math.abs(r.time / real[id][cl] - 1) < 0.2, `${id}/${cl}: ${r.time.toFixed(1)} s statt ~${real[id][cl]} s`);
  }
});

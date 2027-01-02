// Sammelalbum: was hineinkommt, wie gezählt wird und dass zwei Geräte einander nichts wegnehmen
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Album, vereint } from '../client/js/album.js';
import { sammlung } from '../client/js/sehenswert.js';
import { LAND } from '../client/js/land.js';


export async function pruefe(P) {
const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/${LAND.id}/${f}`, import.meta.url), 'utf8')), O = lies('orte.json'), E = lies('epochen.json'), M = ['modelle', 'modelle-sachsen-anhalt', 'modelle-brandenburg', 'modelle-mecklenburg-vorpommern', 'modelle-berlin'].map(f => fs.readFileSync(new URL(`../client/js/${f}.js`, import.meta.url), 'utf8')).join('\n');
test('Jede Epoche hat eine ordentliche Seite, jedes Bauwerk Namen, Text und Modell', () => {
  for (const e of E) { const L = sammlung(O, e.id); assert.ok(L.length >= 12 && L.length <= P.hoechstens, `${e.id}: ${L.length}`); assert.equal(new Set(L.map(b => b.k)).size, L.length); for (const b of L) { assert.ok(b.name.length < 30 && b.text.length > 20, b.k); assert.doesNotMatch(b.name + b.text, /[–—]/, b.k); assert.match(M, new RegExp(`^  ${b.art}: `, 'm'), b.k); assert.ok(b.o.ep.includes(e.id), b.k); } }
  const da = e => sammlung(O, e).map(b => b.k); for (const [e, k] of P.da) assert.ok(da(e).includes(k), `${e} ${k}`); for (const [e, k] of P.fehlt) assert.ok(!da(e).includes(k), `${e} ${k}`);
});
test('Gezählt wird jedes Bauwerk einmal und nur in seiner Epoche', () => {
  let neu = 0; const a = new Album(O, E, { neu: () => neu++ }), von = a.stand('g')[1]; assert.deepEqual(a.stand('g'), [0, von]); assert.equal(a.finde('g', P.bau), true); assert.equal(a.finde('g', P.bau), false); assert.equal(a.finde('g', P.klein), false); assert.equal(a.finde('f', P.bau), false); assert.deepEqual(a.stand('g'), [1, von]); assert.equal(a.stand()[0], 1); assert.equal(neu, 1);
  assert.equal(a.ort('f', P.burg), true, 'eine frühe Burg zählt, sobald man den Ort ansieht'); assert.equal(a.ort('g', P.stadt), false, 'ein Stadtname allein reicht sonst nicht'); assert.equal(a.ort('g', P.berg), true);
  for (const b of sammlung(O, 'i')) a.finde('i', b.k); const [n, v] = a.stand('i'); assert.equal(n, v); assert.match(a.zeile('i', true), /komplett/); assert.equal(a.zeile('i', false, true), '');
});
test('Zwei Geräte legen ihre Funde zusammen', () => {
  const s = vereint({ v: 1, wann: 5, da: { g: ['a', 'b'], f: ['x'] } }, { v: 1, wann: 9, da: { g: ['b', 'c'], m: [7, 'y'] } }); assert.deepEqual(s, { v: 1, wann: 9, da: { f: ['x'], m: ['y'], i: [], d: [], g: ['a', 'b', 'c'] } }); assert.deepEqual(vereint(null).da.g, []);
});
}

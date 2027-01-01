// Bauwerke zum Antippen: Jeder Eintrag passt zu einem Ort und hat in jeder Epoche, in der er zu sehen ist, einen kurzen Text
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { alle, sehenswert } from '../client/js/sehenswert.js';

const lies = f => fs.readFileSync(new URL('../client/' + f, import.meta.url), 'utf8'), O = JSON.parse(lies('karte/orte.json')), M = lies('js/modelle.js'), EP = ['f', 'm', 'i', 'd', 'g'];

test('Jedes Bauwerk gehört zu einem bekannten Ort und hat ein Modell', () => {
  for (const k of alle) { const [o, art] = k.split(':'); assert.ok(O.some(q => q.id === o), k); assert.match(M, new RegExp(`^  ${art}: `, 'm'), k); assert.ok(EP.some(e => sehenswert(O.find(q => q.id === o), art, e)), k); }
});
test('Texte sind kurz und ohne Gedankenstriche', () => {
  for (const k of alle) for (const e of EP) { const [o, art] = k.split(':'), s = sehenswert(O.find(q => q.id === o), art, e); if (!s) continue; assert.ok(s.name.length < 30 && s.text.length > 40 && s.text.length < 240, `${k} ${e}: ${s.text.length}`); assert.doesNotMatch(s.text, /[–—]/, k); assert.match(s.text, /[.!?]$/, k); }
});
test('Was auf der Karte der Epochen berühmt ist, lässt sich antippen', () => {
  const da = (id, art, e) => sehenswert(O.find(o => o.id === id), art, e)?.name;
  assert.equal(da('dresden', 'frauenkirche', 'i'), 'Frauenkirche'); assert.equal(da('dresden', 'ruine', 'd'), 'Ruine der Frauenkirche'); assert.equal(da('chemnitz', 'marx', 'd'), 'Karl-Marx-Monument'); assert.equal(da('leipzig', 'kirche', 'm'), 'Nikolaikirche');
  for (const o of O.filter(o => o.punkt)) for (const [e, b] of Object.entries(o.bau || {})) if (Object.keys(o.text || {}).length) for (const art of b.split(' ')) assert.ok(sehenswert(o, art, e), `${o.id} ${e}`);
});
test('Gewöhnliche Häuser und Kirchen kleiner Orte öffnen kein Bauwerk', () => {
  assert.equal(sehenswert(O.find(o => o.id === 'riesa'), 'kirche', 'g'), null); assert.equal(sehenswert(O.find(o => o.id === 'dresden'), 'platte', 'd'), null); assert.equal(sehenswert(O.find(o => o.id === 'chemnitz'), 'marx', 'i'), null);
});
test('Jede Epoche hat zwei kurze Texte für den Flug am Anfang', () => {
  for (const e of ['fruehzeit', 'mittelalter', 'industrie', 'ddr', 'gegenwart']) { const z = lies(`js/${e}/spiel.js`).match(/film: \['([^']+)', '([^']+)'\]/); assert.ok(z, e); for (const t of z.slice(1)) { assert.ok(t.length < 200, `${e}: ${t.length}`); assert.doesNotMatch(t, /[–—]/); } }
  assert.match(lies('js/industrie/spiel.js'), /zwei: 'Tippe erst auf Leipzig/); // Die Industriezeit beginnt mit einer Bahnstrecke
});

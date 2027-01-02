// Bauwerke zum Antippen: Jeder Eintrag passt zu einem Ort und hat in jeder Epoche, in der er zu sehen ist, einen kurzen Text
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { alle, sehenswert } from '../client/js/sehenswert.js';
import { LAND } from '../client/js/land.js';


export async function pruefe(P) {
const lies = f => fs.readFileSync(new URL('../client/' + f, import.meta.url), 'utf8'), O = JSON.parse(lies(`karte/${LAND.id}/orte.json`)), M = lies('js/modelle.js') + lies('js/modelle-sachsen-anhalt.js') + lies('js/modelle-brandenburg.js') + lies('js/modelle-mecklenburg-vorpommern.js') + lies('js/modelle-berlin.js'), EP = ['f', 'm', 'i', 'd', 'g'];

test('Jedes Bauwerk gehört zu einem bekannten Ort und hat ein Modell', () => {
  for (const k of alle) { const [o, art] = k.split(':'); assert.ok(O.some(q => q.id === o), k); assert.match(M, new RegExp(`^  ${art}: `, 'm'), k); assert.ok(EP.some(e => sehenswert(O.find(q => q.id === o), art, e)), k); }
});
test('Texte sind kurz und ohne Gedankenstriche', () => {
  for (const k of alle) for (const e of EP) { const [o, art] = k.split(':'), s = sehenswert(O.find(q => q.id === o), art, e); if (!s) continue; assert.ok(s.name.length < 30 && s.text.length > 40 && s.text.length < 240, `${k} ${e}: ${s.text.length}`); assert.doesNotMatch(s.text, /[–—]/, k); assert.match(s.text, /[.!?]$/, k); }
});
test('Was auf der Karte der Epochen berühmt ist, lässt sich antippen', () => {
  const da = (id, art, e) => sehenswert(O.find(o => o.id === id), art, e)?.name;
  for (const [id, art, e, n] of P.namen) assert.equal(da(id, art, e), n);
  for (const o of O.filter(o => o.punkt)) for (const [e, b] of Object.entries(o.bau || {})) if (Object.keys(o.text || {}).length) for (const art of b.split(' ')) assert.ok(sehenswert(o, art, e), `${o.id} ${e}`);
});
test('Gewöhnliche Häuser und Kirchen kleiner Orte öffnen kein Bauwerk', () => {
  for (const [id, art, e] of P.nichts) assert.equal(sehenswert(O.find(o => o.id === id), art, e), null, `${id} ${art}`);
});
test('Jede Epoche hat zwei kurze Texte für den Flug am Anfang', async () => {
  for (const e of ['fruehzeit', 'mittelalter', 'industrie', 'ddr', 'gegenwart']) { const { TEXTE } = await import(`../client/js/${e}/inhalt.js`), z = TEXTE.start.film; assert.equal(z.length, 2, e); for (const t of z) { assert.ok(t.length > 40 && t.length < 200, `${e}: ${t.length}`); assert.doesNotMatch(t, /[–—]/); } if (e === 'industrie') assert.match(TEXTE.start.zwei, P.zwei); } // Die Industriezeit beginnt mit einer Bahnstrecke
});
}

// Prüft die Kartendaten: Lage, Maße, Jahreszahlen und Namen
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Karte, einwohner, groesse, plaetze, name, feld } from '../client/js/karte.js';

const lies = f => JSON.parse(fs.readFileSync(new URL('../client/karte/sachsen/' + f, import.meta.url), 'utf8')), D = lies('karte.json'), O = lies('orte.json'), E = lies('epochen.json'), K = new Karte(D, O), ort = id => K.orte.find(o => o.id === id), ep = id => E.find(e => e.id === id);

test('Raster und Listen haben die richtige Länge', () => {
  assert.equal(D.hoehe.length, (K.gw + 1) * (K.gh + 1)); assert.equal(K.maske.length, K.gw * K.gh); for (const e of E) assert.equal(K.decke[e.id].length, K.gw * K.gh, e.id); assert.equal(D.rand.length % 6, 0); assert.ok(D.see.every(s => s.t.length % 6 === 0));
});
test('Die Fläche entspricht Sachsen (18.450 km²)', () => {
  let f = K.maske.reduce((s, m) => s + ((m & 1) + (m >> 1)) / 2 / 4, 0); const R = D.rand; for (let i = 0; i < R.length; i += 6) f += Math.abs((R[i + 2] - R[i]) * (R[i + 5] - R[i + 1]) - (R[i + 4] - R[i]) * (R[i + 3] - R[i + 1])) / 2; assert.ok(Math.abs(f * 6.25 - 18450) < 120, `${(f * 6.25).toFixed(0)} km²`);
});
test('Umrechnung von Länge und Breite trifft bekannte Punkte', () => {
  for (const [lon, lat, x, y] of [[12.3761, 51.3411, 16.8997, 15.5895], [14.9306, 51.1306, 88.0576, 26.2598], [12, 50.38, 4.6865, 57.9259]]) { const [a, b] = feld(lon, lat); assert.ok(Math.hypot(a - x, b - y) < 0.002); }
});
test('Alle Orte liegen in Sachsen und haben eindeutige Kennungen', () => { assert.equal(new Set(O.map(o => o.id)).size, O.length); for (const o of K.orte) assert.ok(K.innen(o.x, o.y), o.id); });
test('Berge sind hoch, die Elbe fließt unten', () => { const f = ort('fichtelberg'), r = ort('riesa'); assert.ok(K.meter(f.x, f.y) > 950); assert.ok(K.meter(r.x, r.y) < 130); });
test('Jede Epoche ist vollständig', () => {
  assert.deepEqual(E.map(e => e.id), ['f', 'm', 'i', 'd', 'g']); for (const e of E) { for (const k of ['name', 'jahr', 'kurz', 'text']) assert.ok(e[k], `${e.id}.${k}`); assert.equal(e.fakten.length, 3); assert.ok(e.gebiete.length >= 3); for (const [n, lon, lat] of e.gebiete) assert.ok(K.innen(...feld(lon, lat)), n); assert.ok(K.orte.filter(o => o.ep.includes(e.id)).length >= 12, e.id); for (const w of e.wege || []) for (const s of w.slice(1)) if (typeof s === 'string') assert.ok(ort(s), s); }
});
test('Texte, Namen und Bauten gehören zu einer Epoche, in der es den Ort gibt', () => { for (const o of O) for (const k of ['text', 'bau', 'namen']) for (const e of Object.keys(o[k] || {})) assert.ok(o.ep.includes(e), `${o.id}.${k}.${e}`); });
test('Kein Ort mit Stadtgeschichte erscheint vor seiner Zeit', () => { for (const o of O) if (o.erst && o.ep.includes('m')) assert.ok(o.erst[0] <= ep('m').stand, `${o.id} ${o.erst[0]}`); });
test('Chemnitz heißt nur in der DDR Karl-Marx-Stadt', () => { const c = ort('chemnitz'); assert.deepEqual(E.map(e => c.ep.includes(e.id) && name(c, e.id)), [false, 'Chemnitz', 'Chemnitz', 'Karl-Marx-Stadt', 'Chemnitz']); });
test('Bauwerke bleiben über die Epochen an ihrem Platz', () => {
  const wo = (id, e, b) => { const p = plaetze(ort(id), e).bau.find(q => q.b === b); assert.ok(p, `${id} ${e} ${b}`); return [p.x, p.y, p.dreh]; }; assert.deepEqual(wo('chemnitz', 'd', 'marx'), wo('chemnitz', 'g', 'marx')); assert.deepEqual(wo('dresden', 'd', 'ruine'), wo('dresden', 'g', 'frauenkirche'));
  for (const o of K.orte.filter(o => o.bau && !o.punkt)) { assert.deepEqual(plaetze(o, 'd').kirche, plaetze(o, 'g').kirche); for (const [a, b] of [['i', 'd'], ['d', 'g'], ['i', 'g']]) for (const p of plaetze(o, a).bau) for (const q of plaetze(o, b).bau) if (p.b === q.b) assert.deepEqual([p.x, p.y, p.dreh], [q.x, q.y, q.dreh], `${o.id} ${p.b}`); }
});
test('Plattenbaugebiete der DDR stehen auch in der Gegenwart', () => { for (const o of O) if (/platte/.test(o.bau?.d || '')) assert.match(o.bau.g || '', /platte/, o.id); });
test('Einwohnerzahlen passen zur Epoche', () => {
  const l = ort('leipzig'); assert.equal(einwohner(l, 'f'), null); assert.equal(einwohner(l, 'm'), null); assert.deepEqual(einwohner(l, 'i'), [1910, 589850]); assert.deepEqual(einwohner(l, 'd'), [1990, 513580]); assert.ok(einwohner(l, 'g')[0] >= 2020);
  for (const e of ['i', 'd', 'g']) for (const o of K.orte) if (o.ep.includes(e) && !o.punkt && o.id + e !== 'moritzburgi') assert.ok(einwohner(o, e)?.[1] > 100, `${o.id} ${e}`); // Moritzburg 1910: im Ortsverzeichnis nur zusammen mit Eisenberg assert.ok(groesse(l, 'g').n > groesse(ort('wurzen'), 'g').n * 3);
});
test('Seen entstehen erst mit der Zeit', () => {
  const da = (n, e) => K.seen(ep(e)).some(s => s.n === n); assert.ok(!da('Cospudener See', 'd') && da('Cospudener See', 'g')); assert.ok(!da('Talsperre Pöhl', 'i') && da('Talsperre Pöhl', 'd')); const n = E.map(e => K.seen(e).length); assert.ok(n.every((v, i) => !i || v >= n[i - 1]), n.join());
});
test('Wald schwindet nach der Frühzeit, Tagebaue gibt es nur in DDR und Gegenwart', () => {
  const z = (e, c) => K.decke[e].filter(x => x === c).length; assert.ok(z('f', 'w') > z('m', 'w') && z('m', 'w') > z('i', 'w')); assert.deepEqual(['f', 'm', 'i'].map(e => z(e, 't')), [0, 0, 0]); assert.ok(z('d', 't') > z('g', 't') && z('g', 't') > 0);
});
test('Verkehr passt zur Epoche', () => { assert.deepEqual(Object.keys(D.wege).sort(), ['f', 'm']); assert.deepEqual([...new Set(D.wege.m.map(w => w.n))], ['Via Regia', 'Via Imperii', 'Frankenstraße']); const lang = L => L.reduce((s, l) => { for (let i = 0; i + 3 < l.length; i += 2) s += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); return s; }, 0); assert.ok(lang(D.autobahn.g) > lang(D.autobahn.d) * 1.3); assert.ok(lang(D.autobahn.zu) * 2.5 > 5); });

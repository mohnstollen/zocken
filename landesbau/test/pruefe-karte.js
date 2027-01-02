// Prüft die Kartendaten des gewählten Landes: Lage, Maße, Jahreszahlen und Namen. P: was sich zwischen den Ländern unterscheidet
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { KM, Karte, einwohner, groesse, plaetze, name, feld } from '../client/js/karte.js';
import { LAND } from '../client/js/land.js';

export function pruefe(P) {
const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/${LAND.id}/${f}`, import.meta.url), 'utf8')), D = lies('karte.json'), O = lies('orte.json'), E = lies('epochen.json'), K = new Karte(D, O), ort = id => K.orte.find(o => o.id === id), ep = id => E.find(e => e.id === id);

test('Raster und Listen haben die richtige Länge', () => {
  assert.equal(D.hoehe.length, (K.gw + 1) * (K.gh + 1)); assert.equal(K.maske.length, K.gw * K.gh); for (const e of E) assert.equal(K.decke[e.id].length, K.gw * K.gh, e.id); assert.equal(D.rand.length % 6, 0); assert.ok(D.see.every(s => s.t.length % 6 === 0));
});
test(`Die Fläche entspricht ${LAND.name}`, () => {
  let f = K.maske.reduce((s, m) => s + ((m & 1) + (m >> 1)) / 2 / 4, 0); const R = D.rand; for (let i = 0; i < R.length; i += 6) f += Math.abs((R[i + 2] - R[i]) * (R[i + 5] - R[i + 1]) - (R[i + 4] - R[i]) * (R[i + 3] - R[i + 1])) / 2; assert.ok(Math.abs(f * KM * KM - P.flaeche) < P.flaeche * 0.0065, `${(f * KM * KM).toFixed(0)} km²`);
});
test('Umrechnung von Länge und Breite trifft bekannte Punkte', () => {
  for (const [lon, lat, x, y] of P.punkte) { const [a, b] = feld(lon, lat); assert.ok(Math.hypot(a - x, b - y) < 0.002); }
});
test('Alle Orte liegen im Land und haben eindeutige Kennungen', () => { assert.equal(new Set(O.map(o => o.id)).size, O.length); for (const o of K.orte) assert.ok(K.innen(o.x, o.y), o.id); });
test('Berge sind hoch, große Flüsse fließen unten', () => { const [b, hoch] = P.berg, [u, tief] = P.tal, f = ort(b), r = ort(u); assert.ok(K.meter(f.x, f.y) > hoch, K.meter(f.x, f.y)); assert.ok(K.meter(r.x, r.y) < tief, K.meter(r.x, r.y)); });
test('Jede Epoche ist vollständig', () => {
  assert.deepEqual(E.map(e => e.id), ['f', 'm', 'i', 'd', 'g']); for (const e of E) { for (const k of ['name', 'jahr', 'kurz', 'text']) assert.ok(e[k], `${e.id}.${k}`); assert.equal(e.fakten.length, 3); assert.ok(e.gebiete.length >= 3); for (const [n, lon, lat] of e.gebiete) assert.ok(K.innen(...feld(lon, lat)), n); assert.ok(K.orte.filter(o => o.ep.includes(e.id)).length >= 12, e.id); for (const w of e.wege || []) for (const s of w.slice(1)) if (typeof s === 'string') assert.ok(ort(s), s); }
});
test('Texte, Namen und Bauten gehören zu einer Epoche, in der es den Ort gibt', () => { for (const o of O) for (const k of ['text', 'bau', 'namen']) for (const e of Object.keys(o[k] || {})) assert.ok(o.ep.includes(e), `${o.id}.${k}.${e}`); });
test('Kein Ort mit Stadtgeschichte erscheint vor seiner Zeit', () => { for (const o of O) if (o.erst && o.ep.includes('m')) assert.ok(o.erst[0] <= ep('m').stand, `${o.id} ${o.erst[0]}`); });
test('Orte heißen in jeder Epoche, wie man sie damals nannte', () => { for (const [id, namen] of Object.entries(P.namen)) { const c = ort(id); assert.deepEqual(E.map(e => c.ep.includes(e.id) && name(c, e.id)), namen); } });
test('Bauwerke bleiben über die Epochen an ihrem Platz', () => {
  const wo = (id, e, b) => { const p = plaetze(ort(id), e).bau.find(q => q.b === b); assert.ok(p, `${id} ${e} ${b}`); return [p.x, p.y, p.dreh]; }; for (const [id, a, b] of P.bleibt) assert.deepEqual(wo(id, 'd', a), wo(id, 'g', b));
  for (const o of K.orte.filter(o => o.bau && !o.punkt)) { assert.deepEqual(plaetze(o, 'd').kirche, plaetze(o, 'g').kirche); for (const [a, b] of [['i', 'd'], ['d', 'g'], ['i', 'g']]) for (const p of plaetze(o, a).bau) for (const q of plaetze(o, b).bau) if (p.b === q.b) assert.deepEqual([p.x, p.y, p.dreh], [q.x, q.y, q.dreh], `${o.id} ${p.b}`); }
});
test('Plattenbaugebiete der DDR stehen auch in der Gegenwart', () => { for (const o of O) if (o.ep.includes('g') && /platte/.test(o.bau?.d || '')) assert.match(o.bau.g || '', /platte/, o.id); });
test('Einwohnerzahlen passen zur Epoche', () => {
  const l = ort(P.gross[0]); assert.equal(einwohner(l, 'f'), null); assert.equal(einwohner(l, 'm'), null); assert.deepEqual(einwohner(l, 'i').slice(0, 2), P.gross[1]); assert.deepEqual(einwohner(l, 'd').slice(0, 2), P.gross[2]); assert.ok(einwohner(l, 'g')[0] >= 2020);
  for (const e of ['i', 'd', 'g']) for (const o of K.orte) if (o.ep.includes(e) && !o.punkt && o.id + e !== P.ohnezahl) assert.ok(einwohner(o, e)?.[1] > 100, `${o.id} ${e}`);
  assert.ok(groesse(l, 'g').n > groesse(ort(P.klein), 'g').n * 3);
});
test('Seen entstehen erst mit der Zeit', () => {
  const da = (n, e) => K.seen(ep(e)).some(s => s.n === n); if (P.see) assert.ok(!da(P.see, 'd') && da(P.see, 'g')); if (P.talsperre) assert.ok(!da(P.talsperre, 'i') && da(P.talsperre, 'd')); const n = E.map(e => K.seen(e).length); assert.ok(n.every((v, i) => !i || v >= n[i - 1]), n.join());
});
test(P.tagebau !== false ? 'Wald schwindet nach der Frühzeit, Tagebaue gibt es nur in DDR und Gegenwart' : 'Wald schwindet nach der Frühzeit, Tagebaue gibt es nie', () => {
  const z = (e, c) => K.decke[e].filter(x => x === c).length; assert.ok(z('f', 'w') > z('m', 'w') && z('m', 'w') > z('i', 'w')); assert.deepEqual(['f', 'm', 'i'].map(e => z(e, 't')), [0, 0, 0]); P.tagebau !== false ? assert.ok(z('d', 't') > z('g', 't') && z('g', 't') >= P.tagebau) : assert.deepEqual([z('d', 't'), z('g', 't')], [0, 0]);
});
if (P.innen) test('Das Land in der Mitte hat eine eigene Grenze', () => { const u = D.innen, [x, y] = feld(...P.innen); let o = false; for (let i = 0, j = u.length - 2; i < u.length; j = i, i += 2) if (u[i + 1] > y !== u[j + 1] > y && x < (u[j] - u[i]) * (y - u[i + 1]) / (u[j + 1] - u[i + 1]) + u[i]) o = !o; assert.ok(o); for (let i = 0; i < u.length; i += 2) assert.ok(K.innen(u[i], u[i + 1])); });
if (P.kanal) test('Kanäle gibt es erst, wenn sie gegraben sind', () => { for (const [n, j] of P.kanal) { const l = D.kanal.filter(k => k.n === n); assert.ok(l.length && l.every(k => k.j === j && k.l.length >= 4), n); } });
test('Verkehr passt zur Epoche', () => { assert.deepEqual(Object.keys(D.wege).sort(), ['f', 'm']); assert.deepEqual([...new Set(D.wege.m.map(w => w.n))], P.wege); const lang = L => L.reduce((s, l) => { for (let i = 0; i + 3 < l.length; i += 2) s += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); return s; }, 0); assert.ok(lang(D.autobahn.g) > lang(D.autobahn.d) * (P.mehr ?? 1.3)); assert.ok(P.luecke === false ? !D.autobahn.zu.length : lang(D.autobahn.zu) * KM > 5); });
}
/** Jedes Gebiet ist eine Fläche. Inseln im Meer zählen nicht. geteilt: Name → so viele Teile dürfen es sein */
export const zusammen = (land, geteilt = {}) => test('Jedes Gebiet hängt zusammen: Kein Ort steht in der Liste eines fremden Gebiets', async () => {
  const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/${land}/${f}`, import.meta.url), 'utf8')), k = new Karte(lies('karte.json'), lies('orte.json')), E = lies('epochen.json');
  for (const [i, o] of ['fruehzeit', 'mittelalter', 'industrie', 'ddr', 'gegenwart'].entries()) {
    const R = await import(`../client/js/${o}/regeln.js`), { GEBIETE } = await import(`../client/js/${o}/inhalt.js`), L = new R.Land(k, E[i]), W = L.W, da = new Uint8Array(L.drin.length), teile = GEBIETE.map(() => []);
    for (let f = 0; f < da.length; f++) { if (!L.drin[f] || da[f] || L.gebiet[f] < 0) continue; const g = L.gebiet[f], offen = [f]; let n = 0; da[f] = 1; while (offen.length) { const a = offen.pop(); n++; for (const b of [a - 1, a + 1, a - W, a + W]) if (L.drin[b] && !da[b] && L.gebiet[b] === g && Math.abs(b % W - a % W) < 2) { da[b] = 1; offen.push(b); } } teile[g].push(n); }
    for (const [g, t] of teile.entries()) assert.ok(t.sort((a, b) => b - a).slice(geteilt[GEBIETE[g].name] || 1).every(n => n < 4), `${o}, ${GEBIETE[g].name}: ${t}`);
  }
});

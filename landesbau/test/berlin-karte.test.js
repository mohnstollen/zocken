// Karte von Berlin: eine Stadt als Land, darum misst ein Feld nur 500 Meter
import './land-berlin.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Karte, KM, feld, imSee } from '../client/js/karte.js';
import { Grund } from '../client/js/spiel/kern.js';
import { pruefe, zusammen } from './pruefe-karte.js';

pruefe({
  flaeche: 891, punkte: [[13.377, 52.516, 41.2392, 36.6608], [13.2035, 52.5365, 17.8085, 31.5431], [13.626, 52.432, 74.6742, 56.0478], [13.295, 52.628, 30.7005, 11.4908]], berg: ['mueggelturm', 70], tal: ['spandau', 36],
  namen: { koepenick: ['Kopanica', 'Copnic', 'Cöpenick', 'Köpenick', 'Köpenick'], mitte: [false, 'Berlin und Cölln', 'Berlin', 'Berlin-Mitte', 'Mitte'], siemensstadt: [false, false, 'Nonnendamm', 'Siemensstadt', 'Siemensstadt'] }, bleibt: [['spandau', 'zitadelle', 'zitadelle'], ['mitte', 'fernsehturm', 'fernsehturm'], ['charlottenburg', 'charlschloss', 'charlschloss']],
  gross: ['koepenick', [1910, 30879], [1990, 52000]], klein: 'luebars', tagebau: false, wege: ['Straße nach Hamburg', 'Straße nach Köpenick', 'Straße nach Frankfurt', 'Straße nach Leipzig', 'Straße nach Stettin', 'Straße nach Potsdam'], luecke: false, mehr: 1.1, kanal: [['Landwehrkanal', 1850], ['Teltowkanal', 1906], ['Gosener Kanal', 1936]], talsperre: 'Flughafensee',
});
const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/berlin/${f}`, import.meta.url), 'utf8')), K = new Karte(lies('karte.json'), lies('orte.json'));

test('Ein Feld ist 500 Meter breit', () => { assert.equal(KM, 0.5); const [a, b] = [feld(13.377, 52.516), feld(13.5765, 52.4445)]; assert.ok(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) * KM - 15.7) < 0.4); });
test('Der Westen hat die Mauer rundherum', () => {
  const w = K.d.west, im = (lon, lat) => { const [x, y] = feld(lon, lat); let o = false; for (let i = 0, j = w.length - 2; i < w.length; j = i, i += 2) if (w[i + 1] > y !== w[j + 1] > y && x < (w[j] - w[i]) * (y - w[i + 1]) / (w[j + 1] - w[i + 1]) + w[i]) o = !o; return o; };
  for (const id of ['charlottenburg', 'kreuzberg', 'wedding', 'gesundbrunnen', 'spandau', 'rudow', 'frohnau', 'wannsee', 'staaken']) { const o = K.orte.find(o => o.id === id); if (id !== 'staaken') assert.ok(im(o.lon, o.lat), id); } for (const id of ['mitte', 'prenzlauerberg', 'friedrichshain', 'treptow', 'pankow', 'rosenthal', 'altglienicke', 'koepenick', 'marzahn']) { const o = K.orte.find(o => o.id === id); assert.ok(!im(o.lon, o.lat), id); }
});
test('Die Havel ist nass, und daneben ist es trocken', () => {
  const G = new Grund(K, [{ orte: ['gatow'] }, { orte: ['mitte'] }], 'd'), see = (lon, lat) => { const [x, y] = feld(lon, lat); return G.see[Math.floor(y) * G.W + Math.floor(x)]; };
  for (const [n, lon, lat] of [['Wannsee', 13.175, 52.435], ['Müggelsee', 13.65, 52.437], ['Tegeler See', 13.26, 52.583]]) assert.equal(see(lon, lat), 2, n); for (const [n, lon, lat] of [['Gatow', 13.14, 52.474], ['Kladow', 13.135, 52.453], ['Grünau', 13.585, 52.405], ['Mitte', 13.41, 52.522]]) assert.ok(see(lon, lat) < 2, n);
  for (const s of K.d.see) if (s.a > 1) { const [x, y] = [s.x + Math.sqrt(s.a) * 8, s.y]; assert.ok(!imSee(s, x, y), 'Auch platte Dreiecke zählen nur, wo sie liegen'); }
});
zusammen('berlin', { Havelseen: 2 }); // nördlich und südlich von Spandau

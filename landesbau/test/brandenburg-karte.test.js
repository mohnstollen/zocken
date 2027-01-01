// Karte von Brandenburg
import './land-brandenburg.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Karte } from '../client/js/karte.js';
import { pruefe } from './pruefe-karte.js';

pruefe({
  flaeche: 30546, punkte: [[13.0645, 52.3906, 48.3171, 52.5016], [13.405, 52.52, 57.7117, 46.9711], [14.55, 52.342, 88.7373, 55.3309], [11.47, 53.09, 6.454, 19.757]], berg: ['rabenstein', 120], tal: ['schwedt', 12],
  namen: { brandenburg: ['Brennabor', 'Brandenburg', 'Brandenburg', 'Brandenburg', 'Brandenburg an der Havel'], berlin: [false, 'Berlin und Cölln', 'Berlin', 'Berlin (Ost und West)', 'Berlin'], eisenhuettenstadt: [false, 'Fürstenberg', 'Fürstenberg (Oder)', 'Eisenhüttenstadt', 'Eisenhüttenstadt'] }, bleibt: [['potsdam', 'sanssouci', 'sanssouci'], ['schwedt', 'erdoel', 'erdoel'], ['eisenhuettenstadt', 'eko', 'eko']],
  gross: ['cottbus', [1910, 48643], [1990, 125891]], klein: 'lebus', see: 'Cottbuser Ostsee', talsperre: 'Talsperre Spremberg', tagebau: 1, wege: ['Straße von Magdeburg zur Oder', 'Straße nach Leipzig', 'Straße nach Hamburg', 'Straße nach Stettin', 'Niedere Straße'], luecke: false, mehr: 1.1,
  innen: [13.405, 52.52], kanal: [['Finowkanal', 1746], ['Teltowkanal', 1906], ['Oder-Havel-Kanal', 1914], ['Havelkanal', 1952]],
});
test('Jedes Gebiet hängt zusammen: Kein Ort steht in der Liste eines fremden Gebiets', async () => {
  const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/brandenburg/${f}`, import.meta.url), 'utf8')), k = new Karte(lies('karte.json'), lies('orte.json')), E = lies('epochen.json');
  for (const [i, o] of ['fruehzeit', 'mittelalter', 'industrie', 'ddr', 'gegenwart'].entries()) {
    const R = await import(`../client/js/${o}/regeln.js`), { GEBIETE } = await import(`../client/js/${o}/inhalt.js`), L = new R.Land(k, E[i]), W = L.W, da = new Uint8Array(L.drin.length), teile = GEBIETE.map(() => []);
    for (let f = 0; f < da.length; f++) { if (!L.drin[f] || da[f] || L.gebiet[f] < 0) continue; const g = L.gebiet[f], offen = [f]; let n = 0; da[f] = 1; while (offen.length) { const a = offen.pop(); n++; for (const b of [a - 1, a + 1, a - W, a + W]) if (L.drin[b] && !da[b] && L.gebiet[b] === g && Math.abs(b % W - a % W) < 2) { da[b] = 1; offen.push(b); } } teile[g].push(n); }
    for (const [g, t] of teile.entries()) assert.ok(t.sort((a, b) => b - a).slice(1).every(n => n < 4), `${o}, ${GEBIETE[g].name}: ${t}`);
  }
});

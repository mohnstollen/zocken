// Die geteilte Stadt: Gespielt wird Ostberlin, der Westen liegt daneben auf der Karte
import './land-berlin.js';
import assert from 'node:assert/strict';
import { pruefe } from './pruefe-ddr.js';

const R = await import('../client/js/ddr/regeln.js'), T = (await import('../client/js/laender/berlin/ddr/texte.js')).TEXTE;
pruefe({ gross: 'friedrichshain', stufe: 0, bloecke: 8, neue: 8, tief: 7, felder: { hafen: 20, stahl: 20 }, strasse: ['schoeneweide', 'lichtenberg'], dorf: 'karlshorst', kohlestadt: 'rummelsburg', ohnekohle: [3, 'marzahn'], klein: ['karow', 'blankenburg'], fern: ['koepenick', 'schoeneweide'], ziel: 5e5, laune: 70, kasse: 30, mehr: [
  ['Westberlin ist zu sehen, aber weder Haus noch Straße geht hinüber', ({ L, neu, reich, ort, weg }) => {
    const st = reich(neu().st), d = R.rechne(st, L), west = L.tabu.filter(Boolean).length, w = ort(st, 'charlottenburg'); assert.ok(west > 1500, `${west}`); assert.equal(w.name, 'Westberlin'); assert.ok(w.ew > 2e6 && !d.orte.includes(w)); for (const art of Object.keys(R.ART)) if (art !== 'weg') for (let f = 0; f < L.tabu.length; f++) if (L.tabu[f]) assert.match(R.warumNicht(st, L, d, art, f), /Westberlin/); assert.match(R.wegplan(st, L, d, ort(st, 'mitte'), w).grund, /Westberlin/); assert.match(weg(st, 'mitte', 'charlottenburg').fehler, /Westberlin/); for (const k of T.ohne) assert.ok(k === 'charlottenburg' || !ort(st, k), k);
  }],
] });

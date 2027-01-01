// DDR-Zeit in Thüringen
import './land-thueringen.js';
import assert from 'node:assert/strict';
import { pruefe } from './pruefe-ddr.js';

const R = await import('../client/js/ddr/regeln.js');
pruefe({ gross: 'gera', stufe: 0, bloecke: 4, tief: 7, felder: { tagebau: 12, kali: 20 }, strasse: ['gera', 'hermsdorf'], dorf: 'stadtroda', kohlestadt: 'meuselwitz', ohnekohle: [2, 'jena'], klein: ['weida', 'gera'], fern: ['rudolstadt', 'saalfeld'], ziel: 2.5e5, laune: 75, mehr: [
  ['Kalisalz liegt nur in den Bezirken Erfurt und Suhl und bringt mit Straße mehr Geld', ({ L, neu, reich, ort, platz, weg }) => {
    const st = reich(neu().st), f = platz(st, 'kali', 'sondershausen'), ertrag = () => { const d = R.rechne(st, L); return d.ertrag.get(st.bauten[0].i); }; assert.ok(f); for (let g = 0; g < L.drin.length; g++) if (L.lager(g) === 'kali') assert.notEqual(L.gebiet[g], 0);
    assert.match(R.warumNicht(st, L, R.rechne(st, L), 'kali', ort(st, 'jena').f + 2), /kein Kalisalz/); assert.match(R.warumNicht(st, L, R.rechne(st, L), 'tagebau', f), /keine Kohle/); assert.ok(R.handle(st, L, { t: 'bau', art: 'kali', f }).ok); const vor = ertrag().geld; assert.ok(vor > 20 && ertrag().kohle < 0); assert.ok(weg(st, 'sondershausen', 'nordhausen').ok); assert.ok(ertrag().geld > vor * 1.3); assert.match(R.warumNicht(st, L, R.rechne(st, L), 'kali', L.um(f, 2).find(g => L.lager(g) === 'kali')), /Kalischacht|Häusern/);
  }],
] });

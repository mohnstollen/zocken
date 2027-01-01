// DDR-Zeit in Brandenburg, mit Berlin und der Mauer in der Mitte
import './land-brandenburg.js';
import assert from 'node:assert/strict';
import { pruefe } from './pruefe-ddr.js';

const R = await import('../client/js/ddr/regeln.js');
pruefe({ gross: 'frankfurt', stufe: 0, bloecke: 6, tief: 7, felder: { tagebau: 20, stahl: 20 }, strasse: ['frankfurt', 'eisenhuettenstadt'], dorf: 'beeskow', kohlestadt: 'muellrose', ohnekohle: [3, 'wittstock'], klein: ['beeskow', 'storkow'], fern: ['fuerstenwalde', 'strausberg'], ziel: 3.3e5, laune: 70, kasse: 30, mehr: [
  ['Stahlwerke brauchen Schiffe und helfen beim Beton', ({ L, neu, reich, platz, weg, je }) => {
    const st = reich(neu().st), d = () => R.rechne(st, L), f = platz(st, 'stahl', 'eisenhuettenstadt'); assert.ok(f); const gut = [...L.drin.keys()].filter(g => L.drin[g] && !R.warumNicht(st, L, d(), 'stahl', g)); assert.ok(gut.length > 60, `${gut.length}`); for (const g of gut) assert.ok(L.fluss[g] >= 2 || L.kanal[g] && L.kanal[g] <= 1952); assert.ok(R.handle(st, L, { t: 'bau', art: 'stahl', f }).ok); const b = st.bauten[0], e = d().ertrag.get(b.i); assert.ok(e.geld > 15 && e.beton > 10 && e.kohle < -5); assert.ok(d().jahr.beton > 10); assert.ok(d().orte.filter(o => L.weit(o.f, f) <= R.SCHMUTZ.stahl).every(o => je(st, o.k).dreck)); assert.match(R.vorschau(st, L, d(), 'stahl', f), /Stahl für \d+ Beton/); assert.ok(weg(st, 'eisenhuettenstadt', 'frankfurt').ok); assert.ok(d().ertrag.get(b.i).geld > e.geld * 1.3);
  }],
  ['Ferienlager stehen am See, Kalisalz gibt es nicht', ({ L, neu, reich, platz }) => { const st = reich(neu().st), d = R.rechne(st, L), F = [...L.drin.keys()].filter(f => L.drin[f] && !R.warumNicht(st, L, d, 'talsperre', f)); assert.ok(F.length > 60, `${F.length}`); assert.ok(F.every(f => L.see[f] === 1)); assert.ok(!R.ART.kali && R.ART.stahl && R.ART.chemie); assert.ok(platz(st, 'chemie', 'schwedt')); }],
  ['In Berlin baut man nicht, aber eine Straße dorthin füllt die Läden', ({ L, neu, reich, ort, weg, monate }) => {
    const st = reich(neu().st), b = ort(st, 'berlin'), d = () => R.rechne(st, L); assert.ok(!d().orte.includes(b) && d().knoten.includes(b)); const ost = L.tabu.filter(t => t === 1).length, west = L.tabu.filter(t => t === 2).length; assert.ok(ost > 40 && west > 50, `${ost} ${west}`); assert.equal(L.tabu[b.f], 1); for (const art of Object.keys(R.ART)) if (art !== 'weg') for (let f = 0; f < L.tabu.length; f++) if (L.tabu[f]) assert.match(R.warumNicht(st, L, d(), art, f), /Berlin|berlin/); const vor = d().jahr.waren; assert.ok(weg(st, 'berlin', 'bernau').ok); assert.ok(d().jahr.waren > vor + 2); const ew = b.ew; st.monat = R.am(1985, 1); monate(st, 1); assert.ok(b.ew !== ew && b.ew > 2.5e6);
  }],
  ['Eisenhüttenstadt hieß erst anders', ({ neu, reich, ort, monate }) => { const st = reich(neu().st), name = () => ort(st, 'eisenhuettenstadt').name; assert.equal(name(), 'Fürstenberg'); monate(st, R.am(1953, 6)); assert.equal(name(), 'Stalinstadt'); monate(st, R.am(1962, 1) - st.monat); assert.equal(name(), 'Eisenhüttenstadt'); }],
] });

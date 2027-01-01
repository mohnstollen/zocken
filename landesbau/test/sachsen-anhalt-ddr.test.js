// DDR-Zeit in Sachsen-Anhalt
import './land-sachsen-anhalt.js';
import assert from 'node:assert/strict';
import { pruefe } from './pruefe-ddr.js';

const R = await import('../client/js/ddr/regeln.js');
pruefe({ gross: 'merseburg', stufe: 0, bloecke: 6, tief: 7, felder: { tagebau: 20, kali: 20 }, strasse: ['halle', 'merseburg'], dorf: 'querfurt', kohlestadt: 'muecheln', ohnekohle: [3, 'stendal'], klein: ['querfurt', 'merseburg'], fern: ['naumburg', 'weissenfels'], ziel: 3.3e5, laune: 72, mehr: [
  ['Chemiewerke brauchen einen Fluss, bringen viel und verderben die Luft', ({ L, neu, reich, ort, platz, weg, je }) => {
    const st = reich(neu().st), d = () => R.rechne(st, L), f = platz(st, 'chemie', 'merseburg'); assert.ok(f); assert.ok(L.um(f, 1).some(g => L.fluss[g])); const fern = [...L.drin.keys()].filter(g => L.drin[g] && !R.warumNicht(st, L, d(), 'chemie', g)); assert.ok(fern.length > 60, `${fern.length}`);
    const trocken = [...L.drin.keys()].find(g => L.drin[g] && !L.um(g, 1).some(h => L.fluss[h]) && /Wasser/.test(R.warumNicht(st, L, d(), 'chemie', g) || '')); assert.ok(trocken); assert.ok(R.handle(st, L, { t: 'bau', art: 'chemie', f }).ok); const b = st.bauten[0], e = d().ertrag.get(b.i); assert.ok(e.geld > 15 && e.waren > 12 && e.kohle < -5); const nah = d().orte.filter(o => L.weit(o.f, f) <= R.SCHMUTZ.chemie); assert.ok(nah.length); assert.ok(nah.every(o => je(st, o.k).dreck));
    assert.match(R.vorschau(st, L, d(), 'chemie', f), /Geld und \d+ Waren/); assert.match(R.warumNicht(st, L, d(), 'chemie', L.um(f, 3).find(g => /nächsten/.test(R.warumNicht(st, L, d(), 'chemie', g) || ''))), /nächsten Chemiewerk/); assert.ok(weg(st, 'halle', 'merseburg').ok); assert.ok(d().ertrag.get(b.i).geld > e.geld * 1.3);
  }],
  ['Kalisalz liegt bei Staßfurt, Teutschenthal und Zielitz', ({ L, neu, reich, platz }) => { const st = reich(neu().st); for (const k of ['bernburg', 'zielitz']) assert.ok(platz(st, 'kali', k), k); }],
] });

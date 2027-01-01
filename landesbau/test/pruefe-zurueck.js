// Rückgängig: In jeder Epoche ist nach dem Zurücknehmen alles genau wie vorher, auch das, was danach kommt
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Karte } from '../client/js/karte.js';
import { FRIST, TIEFE, Zurueck } from '../client/js/spiel/zurueck.js';
import { LAND } from '../client/js/land.js';


export async function pruefe(P) {
const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/${LAND.id}/${f}`, import.meta.url), 'utf8')), K = new Karte(lies('karte.json'), lies('orte.json')), E = lies('epochen.json'), kopie = x => JSON.parse(JSON.stringify(x));
for (const [i, name] of ['fruehzeit', 'mittelalter', 'industrie', 'ddr', 'gegenwart'].entries()) {
  const R = await import(`../client/js/${name}/regeln.js`), L = new R.Land(K, E[i]), alle = [...L.drin.keys()].filter(f => L.drin[f]);
  test(`${name}: jeder Bau lässt sich zurücknehmen`, () => {
    let st = R.neu(L, 5), n = 0; const Z = new Zurueck(), tu = a => { const vor = Z.bild(st), monat = st.monat, r = R.handle(st, L, a); if (!r.fehler) Z.merke(vor, a.art || a.t, monat); return r; }, pruefe = a => { const vorher = kopie(st), da = R.rechne(st, L).jahr; if (tu(a).fehler) return; n++; assert.notDeepEqual(kopie(st), vorher); for (let m = 0; m < 3; m++) { R.monat(st, L); st.offen = null; } const z = Z.nimm(st); assert.equal(z.was, a.art || a.t); st = z.st; assert.deepEqual(kopie(st), vorher, JSON.stringify(a)); assert.deepEqual(R.rechne(st, L).jahr, da); };
    for (const g of R.GUETER) st.gut[g] = 5000; st.frei = [...Object.keys(R.ART), 'stadt', 'gebiet', 'kauf']; for (let m = 0; m < 5; m++) { R.monat(st, L); st.offen = null; }
    for (const art of Object.keys(R.ART)) { if (art === 'weg') continue; const d = R.rechne(st, L), f = alle.find(f => !R.warumNicht(st, L, d, art, f)); if (f !== undefined) pruefe({ t: 'bau', art, f }); }
    const d = R.rechne(st, L), weg = d.orte.flatMap(a => d.orte.filter(b => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < 14).map(b => [a, b])).find(([a, b]) => !R.wegplan(st, L, d, a, b).grund); if (weg) pruefe({ t: 'weg', a: weg[0].i, b: weg[1].i }); for (const o of d.orte) pruefe({ t: 'ausbau', i: o.i }); pruefe({ t: 'kauf', g: Object.keys(R.KAUF)[0], n: 20 }); assert.ok(n > 5, `${n} Handgriffe geprüft`);
  });
}
test('Mehrere Schritte nacheinander, aber nicht beliebig viele', () => {
  const Z = new Zurueck(); let st = { monat: 0, n: 0 }; for (let i = 1; i <= TIEFE + 3; i++) { const t = Z.bild(st); st.n = i; Z.merke(t, 'Bau ' + i, st.monat); } for (let i = TIEFE + 3; i > 3; i--) { const z = Z.nimm(st); assert.equal(z.was, 'Bau ' + i); st = z.st; assert.equal(st.n, i - 1); } assert.equal(Z.nimm(st), null);
});
test('Nach zwei Jahren bleibt es dabei, und eine Einführung beginnt nicht neu', () => {
  const Z = new Zurueck(), st = { monat: 7, lehre: 2 }, t = Z.bild(st); Z.merke(t, 'Weiler', 7); assert.ok(Z.letzter({ monat: 7 + FRIST })); assert.equal(Z.letzter({ monat: 8 + FRIST }), null); assert.equal(Z.letzter({ monat: 7 }), null, 'danach ist die Liste leer'); Z.merke(t, 'Weiler', 7); assert.deepEqual(Z.nimm({ monat: 9 }).st, { monat: 7 });
});
}

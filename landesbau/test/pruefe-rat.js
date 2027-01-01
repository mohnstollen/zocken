// „Zeig mir“ bei Aufträgen ohne festen Ort: Wer nur den Vorschlägen folgt, kommt ans Ziel
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Karte } from '../client/js/karte.js'; import { LAND } from '../client/js/land.js'; import { rat } from '../client/js/spiel/rat.js';
const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/${LAND.id}/${f}`, import.meta.url), 'utf8')), K = new Karte(lies('karte.json'), lies('orte.json')), STOPP = {};

/** vorher: Ziel → so viele Aufträge vorher beginnt die Prüfung, wenn es nicht der übliche Abstand ist */
export function pruefe({ abseits, strecke, vorher = {} }) {
  for (const [ep, nr, ziel, frueh] of [['fruehzeit', 0, 'ware', 5], ['fruehzeit', 0, 'menschen', 2], ['mittelalter', 1, 'silber', 6], ['mittelalter', 1, 'menschen', 0], ['industrie', 2, 'menschen', 0]]) test(`Wer den Vorschlägen folgt, kommt ans Ziel: ${ep}, ${ziel}`, async () => {
    const R = await import(`../client/js/${ep}/regeln.js`), { AUFTRAEGE, EREIGNISSE, TEXTE } = await import(`../client/js/${ep}/inhalt.js`), { spiele } = await import(`./probe-${ep}.js`), L = new R.Land(K, lies('epochen.json')[nr]), t = AUFTRAEGE.findIndex(a => a.hin[0] === 'rat' && a.hin[1] === ziel); assert.ok(t > 0); let st = null;
    try { spiele(L, 7, { abseits, strecke, fleiss: 0.4, nach: s => { if (s.auftrag >= t - (vorher[ziel] ?? frueh)) { st = JSON.parse(JSON.stringify(s)); throw STOPP; } } }); } catch (x) { if (x !== STOPP) throw x; }
    const stand = () => AUFTRAEGE[t].stand(st, R.rechne(st, L), L), [a, n] = stand(); let m = 0, rate = 0; for (; stand()[0] < n && m < 12 * 50; m++) {
      R.monat(st, L); if (st.offen) { const w = EREIGNISSE.find(e => e.id === st.offen.id).wahl(st.offen); R.handle(st, L, { t: 'wahl', w: w.findIndex(x => !x.kosten || R.reicht(st, x.kosten)) }); } if (m % 3) continue;
      const r = rat(R, st, L, ziel, { reihe: TEXTE.reihe }); rate++; if (!r || r.t === 'warte') continue; const q = R.handle(st, L, r); assert.ok(!q.fehler || r.geht === false || /fehl/.test(q.fehler), `${JSON.stringify(r)}: ${q.fehler}`);
    } const [e] = stand(); if (process.env.ZEIG) console.log(LAND.id, ep, ziel, a, '→', e, 'von', n, 'in', m, 'Monaten'); assert.ok(e >= n, `${e} von ${n} nach ${m} Monaten, begonnen bei ${a}`);
  });
  test('Der Vorschlag ändert den Spielstand nicht', async () => { const R = await import('../client/js/fruehzeit/regeln.js'), L = new R.Land(K, lies('epochen.json')[0]), st = R.neu(L, 5); st.frei.push('zeidler', 'weg', 'stadt'); const vor = JSON.stringify(st); rat(R, st, L, 'ware'); assert.equal(JSON.stringify(st), vor); });
  test('Kein Auftrag zeigt nur das ganze Land, ohne ein Werkzeug zu wählen', async () => { for (const ep of ['fruehzeit', 'mittelalter', 'industrie', 'ddr', 'gegenwart']) { const { AUFTRAEGE } = await import(`../client/js/${ep}/inhalt.js`); for (const a of AUFTRAEGE) assert.ok(a.hin[0] !== 'ganz' || a.werkzeug, `${ep}: ${a.titel}`); } });
}

// Industriezeit in Berlin: Die Kohle kommt mit dem Kahn, und aus vielen Dörfern wird eine Stadt
import './land-berlin.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Karte } from '../client/js/karte.js';
import * as R from '../client/js/industrie/regeln.js';
import { TEXTE as T } from '../client/js/industrie/inhalt.js';
import { pruefe } from './pruefe-industrie.js';

pruefe({ beginn: 'Frühling 1838', strecke: ['mitte', 'schoeneberg', 'steglitz', 'zehlendorf'], km: [5, 8], winzig: 30, luftlinie: 14, abseits: 'pankow', normal: [['mitte', 'wedding'], ['mitte', 'kreuzberg']], fremd: 'koepenick', klein: 'steglitz', gross: 'mitte', nachbar: 'wedding', still: ['koepenick', 'friedrichshagen'], ohne: 150000, netz: [['mitte', 'schoeneberg'], ['schoeneberg', 'steglitz'], ['steglitz', 'zehlendorf']], ziel: 18e5, wenig: { werft: 10 }, bis: 1921,
  feste: { zoo: 'Sommer 1844', revolution: 'Frühling 1848', litfass: 'Sommer 1855', reich: 'Frühling 1871', ebahn: 'Sommer 1879', koepenick: 'Herbst 1906', kadewe: 'Frühling 1907', melli: 'Herbst 1911', gross: 'Herbst 1920' } });

const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/berlin/${f}`, import.meta.url), 'utf8')), L = new R.Land(new Karte(lies('karte.json'), lies('orte.json'))), alle = [...L.drin.keys()].filter(f => L.drin[f]), ort = (st, k) => st.orte.find(o => o.k === k);
const reich = () => { const st = R.neu(L, 5); Object.assign(st.gut, { geld: 9e4, kohle: 9e4, eisen: 9e4, ziegel: 9e4 }); st.frei = [...Object.keys(R.ART), 'stadt', 'gebiet', 'kauf']; st.gebiete = [0, 1, 2, 3, 4]; return st; };
test('Kohle kommt mit dem Kahn: Häfen nur an Spree, Havel und fertigen Kanälen', () => {
  const st = reich(); let d = R.rechne(st, L); assert.equal(R.ART.zeche, undefined); const F = art => alle.filter(f => !R.warumNicht(st, L, d, art, f)), frueh = F('hafen').length; assert.ok(F('hafen').every(f => L.fluss[f] >= 2 || L.kanal[f] && L.kanal[f] <= 1838)); assert.ok(frueh > 40, `${frueh}`);
  assert.ok(R.handle(st, L, { t: 'bau', art: 'hafen', f: F('hafen')[0] }).ok); const e = R.rechne(st, L).ertrag.get(st.bauten[0].i); assert.ok(e.kohle > 5 && e.geld > 0); st.fehlt = ['kohle']; assert.equal(R.rechne(st, L).ertrag.get(st.bauten[0].i).kohle, e.kohle, 'auch ohne Kohle kommen Kähne an');
  const s = reich(); s.monat = 12 * 75; d = R.rechne(s, L); assert.ok(alle.filter(f => !R.warumNicht(s, L, d, 'hafen', f)).length > frueh + 20, 'mit Landwehrkanal und Teltowkanal');
});
test('Brauereien stehen auf Anhöhen, Rieselfelder auf offenem Land, und beide helfen', () => {
  const st = reich(); let d = R.rechne(st, L); const F = art => alle.filter(f => !R.warumNicht(st, L, d, art, f)); assert.ok(F('porzellan').every(f => L.hoch[f] >= T.keller)); assert.ok(F('porzellan').some(f => R.stadtBei(L, d, 'porzellan', f).k === 'prenzlauerberg')); assert.ok(F('zucker').every(f => !L.wald0[f]));
  const o = ort(st, 'pankow'); assert.equal(d.je.get(o.i).sauber, false); const f = F('zucker').find(f => L.weit(f, o.f) <= R.reichweite('zucker')); assert.ok(R.handle(st, L, { t: 'bau', art: 'zucker', f }).ok); d = R.rechne(st, L); assert.equal(d.je.get(o.i).sauber, true); assert.ok(d.ertrag.get(st.bauten[0].i).geld > 0); assert.match(R.vorschau(st, L, d, 'zucker', F('zucker')[0]), /Wasser sauber/);
});

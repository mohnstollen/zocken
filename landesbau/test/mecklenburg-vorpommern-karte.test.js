// Karte von Mecklenburg-Vorpommern: Land und Inseln, davor ein Streifen Ostsee
import './land-mecklenburg-vorpommern.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Karte, feld } from '../client/js/karte.js';
import { LAND } from '../client/js/land.js';
import { Grund } from '../client/js/spiel/kern.js';
import { pruefe, zusammen } from './pruefe-karte.js';

pruefe({
  flaeche: 27651, punkte: [[12.14, 54.09, 44.1828, 29.0730], [11.41, 53.63, 24.0566, 48.6610], [13.43, 54.68, 78.5104, 3.8741], [14.2, 53.45, 97.7488, 58.9483]], berg: ['woldegk', 100], tal: ['wolgast', 12],
  namen: { franzburg: [false, 'Neuenkamp', 'Franzburg', 'Franzburg', 'Franzburg'], garz: ['Charenza', 'Garz', 'Garz', 'Garz/Rügen', 'Garz/Rügen'], neukloster: [false, 'Sonnenkamp', 'Neukloster', 'Neukloster', 'Neukloster'] }, bleibt: [['schwerin', 'schwerinschloss', 'schwerinschloss'], ['stralsund', 'stralrathaus', 'stralrathaus'], ['binz', 'rettungsturm', 'rettungsturm']],
  gross: ['rostock', [1910, 65383], [1990, 248800]], klein: 'brueel', tagebau: false, wege: ['Küstenstraße der Hanse', 'Weg nach Brandenburg', 'Landweg durch Stargard'], luecke: false, mehr: 1.1, kanal: [['Ludwigsluster Kanal', 1760], ['Störkanal', 1836], ['Bützow-Güstrow-Kanal', 1896]],
});
const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/mecklenburg-vorpommern/${f}`, import.meta.url), 'utf8')), K = new Karte(lies('karte.json'), lies('orte.json')), E = lies('epochen.json'), da = (lon, lat) => K.imMeer(...feld(lon, lat));

test('Das Meer liegt, wo es hingehört', () => {
  for (const [n, lon, lat] of LAND.meer) assert.ok(da(lon, lat), n); for (const [n, lon, lat] of [['Strelasund', 13.11, 54.31], ['Großer Jasmunder Bodden', 13.48, 54.52], ['Saaler Bodden', 12.44, 54.33], ['Achterwasser', 13.95, 54.0]]) assert.ok(da(lon, lat), n);
  for (const [n, lon, lat] of [['Rostock', 12.14, 54.09], ['Bergen', 13.43, 54.42], ['Poel', 11.43, 54.0], ['Hiddensee', 13.105, 54.555], ['Usedom', 14.0, 53.93], ['Müritz', 12.7, 53.42], ['Zingst', 12.75, 54.44], ['Landgrenze im Süden', 12.3, 53.3]]) assert.ok(!da(lon, lat), n);
  const wasser = ['baltic', 'fischland', 'mukran']; for (const o of K.orte) if (!wasser.includes(o.id)) assert.ok(!K.imMeer(o.x, o.y), o.id);
});
test('Schiffe fahren nur auf dem Wasser', () => { const l = K.seeweg; assert.ok(l.length > 100); for (let i = 0; i < l.length; i += 2) assert.ok(K.innen(l[i], l[i + 1]) && K.imMeer(l[i], l[i + 1]), `${l[i].toFixed(1)}, ${l[i + 1].toFixed(1)}`); });
test('Kein Haus und kein Weg steht mitten im Meer, aber ein Damm nach Rügen ist möglich', () => {
  const G = new Grund(K, [{ orte: ['rostock'] }, { orte: ['bergen'] }], 'd'), f = (lon, lat) => { const [x, y] = feld(lon, lat); return Math.floor(y) * G.W + Math.floor(x); }, weg = (a, b) => G.pfad(...feld(...a), ...feld(...b));
  assert.equal(G.see[f(13.55, 54.24)], 2); assert.equal(G.nass0(f(13.55, 54.24)), 'Hier ist Meer.'); assert.equal(G.nass0(f(12.7, 53.42)), 'Hier ist ein See.'); assert.ok(G.imWasser(...feld(13.55, 54.24)) && !G.imWasser(...feld(12.14, 54.0)));
  const damm = weg([13.03, 54.3], [13.25, 54.32]); assert.equal(G.zuviel(damm), null); assert.ok(G.sund(damm).length >= 1 && G.bruecken(damm).includes(5)); const land = weg([12.14, 54.07], [12.17, 53.8]); assert.deepEqual(G.sund(land), []);
  const offen = [...feld(13.45, 54.2), ...feld(13.5, 54.25), ...feld(13.6, 54.3)]; assert.equal(G.zuviel(offen), 'Dazwischen liegt zu viel Meer.');
});
zusammen('mecklenburg-vorpommern');

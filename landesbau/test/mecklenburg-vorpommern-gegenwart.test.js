// Gegenwart in Mecklenburg-Vorpommern: nasse Moore statt Badeseen, Deiche am Meer, Windparks auf der Ostsee
import './land-mecklenburg-vorpommern.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefe } from './pruefe-gegenwart.js';
import * as R from '../client/js/gegenwart/regeln.js';
import { EREIGNISSE, HALDEN, TAGEBAUE, TEXTE } from '../client/js/gegenwart/inhalt.js';
import { ELBE, MEER } from '../client/js/laender/mecklenburg-vorpommern/gegenwart/inhalt.js';

pruefe({ gross: 'rostock', zweite: 'stralsund', klein: 'marlow', autobahn: ['rostock', 'neustadtglewe', 'wittenburg', 'malchow'], ohneautobahn: ['stralsund', 'wismar', 'greifswald', 'anklam'], still: ['demmin', 'treptow'], grube: ['Torfwerk Göldenitz', 2001, 3], leer: ['Trockenes Hütelmoor', 'Hütelmoor'], badet: 'graal', kraftwerk: ['Kraftwerk Rostock', 'rostock'], trocken: 'wismar', nass: 'stralsund', sicher: 'guestrow', fern: ['stralsund', 'greifswald'], ziel: 30e4, laune: 74, badeorte: ['kuehlungsborn', 'putbus', 'binz', 'sellin', 'goehren'], mehr: [
  ['Windparks im Meer stehen nur weit draußen auf der Ostsee', ({ L, neu, reich, alle, ort }) => {
    const st = reich(neu().st), d = R.rechne(st, L), F = alle.filter(f => !R.warumNicht(st, L, d, 'seewind', f)); assert.ok(F.length > 60, `${F.length}`);
    for (const f of F) { assert.equal(L.meer[f], 2); for (const g of L.um(f, 2)) assert.equal(L.meer[g], 2, 'kein Strand in der Nähe'); }
    assert.match(R.warumNicht(st, L, d, 'seewind', ort(st, 'guestrow').f + 3), /stehen im Meer/); assert.match(R.warumNicht(st, L, d, 'wind', F[0]), /Hier ist Meer/); const r = R.handle(st, L, { t: 'bau', art: 'seewind', f: F[0] }); assert.ok(r.ok); const n = R.rechne(st, L);
    assert.ok(n.jahr.strom - d.jahr.strom >= 45, 'sehr viel Strom'); assert.ok(n.sauber > d.sauber); assert.match(R.warumNicht(st, L, n, 'seewind', F[0] + 1), /nächsten Windpark|steht schon/);
  }],
  ['Am Meer weht mehr Wind als im Binnenland', ({ L, alle }) => { const kueste = alle.filter(f => L.meer[f] === 1), innen = alle.filter(f => !L.meer[f] && L.zurSee(f) > 10 && L.hoch[f] < 40), m = l => l.reduce((s, f) => s + R.windig(L, f), 0) / l.length; assert.ok(m(kueste) > m(innen) * 1.5, `${m(kueste)} ${m(innen)}`); }],
  ['Sturmfluten treffen die Küste, die Elbe trifft Dömitz und Boizenburg', ({ L, neu, reich, ort }) => {
    for (const [id, da, weg] of [['flut', MEER, ELBE], ['flut2', MEER, ELBE], ['elbe', ELBE, MEER]]) { const st = reich(neu().st); st.monat = EREIGNISSE.find(e => e.id === id).am; st.offen = { id }; assert.ok(R.handle(st, L, { t: 'wahl', w: 1 }).ok); for (const k of da) assert.ok(R.nass(st, ort(st, k)), `${id}: ${k}`); for (const k of weg) assert.ok(!R.nass(st, ort(st, k)), `${id}: ${k}`); }
  }],
  ['Trockene Moore, Grenzzaun und Übungsplätze liegen auf festem Boden in allen vier Regionen', ({ L, neu, reich, bau }) => { const st = reich(neu().st); for (const t of [...TAGEBAUE.map(t => t.titel), ...HALDEN.map(h => h.name)]) { const b = bau(st, t); assert.ok(b, t); assert.notEqual(L.see[b.f], 2, t); assert.notEqual(L.meer[b.f], 2, t); } assert.equal(new Set(TAGEBAUE.map(t => L.gebiet[bau(st, t.titel).f])).size, 4); assert.ok(TEXTE.kueste); }],
] });

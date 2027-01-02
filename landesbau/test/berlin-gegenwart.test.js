// Gegenwart in Berlin: Parks statt Flughäfen, Mauerwege statt Grenzstreifen, S-Bahnen statt Autobahnen, Regenspeicher statt Deichen
import './land-berlin.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefe } from './pruefe-gegenwart.js';
import * as R from '../client/js/gegenwart/regeln.js';
import { FLUTORTE, HALDEN, TAGEBAUE } from '../client/js/gegenwart/inhalt.js';

pruefe({ gross: 'prenzlauerberg', zweite: 'spandau', klein: 'heinersdorf', mindest: 400, autobahn: ['mitte', 'charlottenburg', 'koepenick', 'zehlendorf'], ohneautobahn: ['kreuzberg', 'spandau', 'marzahn', 'kladow'], still: ['biesdorf', 'kaulsdorf'], grube: ['Flughafen Tempelhof', 2008, 10], leer: ['Güterbahnhof am Gleisdreieck', 'Park am Gleisdreieck'], badet: 'kreuzberg', kraftwerk: ['Kraftwerk Klingenberg', 'rummelsburg'], trocken: 'tegel', nass: 'pankow', sicher: 'marienfelde', fern: ['spandau', 'staaken'], ziel: 40e4, laune: 74, mehr: [
  ['Parks und Mauerwege liegen auf festem Boden in allen vier Gebieten', ({ L, neu, reich, bau }) => { const st = reich(neu().st); for (const t of [...TAGEBAUE.map(t => t.titel), ...HALDEN.map(h => h.name)]) { const b = bau(st, t); assert.ok(b, t); assert.notEqual(L.see[b.f], 2, t); } assert.equal(new Set(TAGEBAUE.map(t => L.gebiet[bau(st, t.titel).f])).size, 4); assert.ok(HALDEN.some(h => L.gebiet[bau(st, h.name).f] === 0)); }],
  ['Ein Regenspeicher braucht keinen Fluss, nur einen gefährdeten Stadtteil', ({ L, neu, reich, alle, ort }) => { const st = reich(neu().st), d = R.rechne(st, L), F = alle.filter(f => !R.warumNicht(st, L, d, 'deich', f)); assert.ok(F.some(f => !L.fluss[f] && !L.see[f])); for (const f of F) assert.ok(FLUTORTE.some(k => L.weit(ort(st, k).f, f) <= 2.5)); assert.match(R.vorschau(st, L, d, 'deich', F[0]), /wenn es wie aus Eimern gießt/); }],
] });

import test from 'node:test';
import assert from 'node:assert/strict';
import { cfg } from '../server/content.js';
import { derive } from '../shared/rules.js';
import { mkHub, mkWorld, Client, Builder } from './bot.js';
/** Spielt mit einer Handlung alle `alle` Sekunden, gibt die Minute jedes Aufstiegs zurück */
function partie(seed, alle, bis, stunden) { const hub = mkHub(), w = mkWorld(hub, 'shared', seed), c = new Client(hub, 'aa', 'Anna'); w.join(c); const y = w.d.cities.stadt, b = new Builder(c, y), auf = {}; let r = 1; for (let s = 0; s < stunden * 3600 && y.rank < bis; s++) { w.tick(1); if (s % alle === 0) b.act(); assert.ok(y.coins >= 0 && Number.isFinite(y.coins)); if (y.rank !== r) auf[r = y.rank] = Math.round(s / 60); } return { y, w, auf }; }

test('Aus der Einöde wird eine Hauptstadt, weder zu schnell noch endlos', () => { const { y, w, auf } = partie(7, 5, 6, 5); console.log('Aufstiege nach Minuten:', JSON.stringify(auf)); assert.equal(y.rank, 6); assert.ok(auf[2] >= 3 && auf[2] <= 12); assert.ok(auf[3] <= 35); assert.ok(auf[6] >= 80 && auf[6] <= 220); const D = derive(cfg, y, w.fx()); assert.ok(D.sat >= 0.7); assert.ok(w.d.totals.auftrag >= 5); });
test('Auch wer sich viel Zeit lässt, kommt voran', () => { const { y, auf } = partie(5, 25, 4, 3); assert.equal(y.rank, 4, JSON.stringify(auf)); });

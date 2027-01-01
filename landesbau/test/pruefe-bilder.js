// Prüft, ob es zu jedem Werkzeug, Auftrag und Ereignis ein Bild gibt und alle Modelle darin gebaut werden können
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LAND } from '../client/js/land.js';
import { szenen } from '../client/js/bilder.js';
import { modell } from '../client/js/modelle.js';
import { Karte } from '../client/js/karte.js';
import { Spielwelt } from '../client/js/spiel/spielwelt.js';

const ORDNER = { f: 'fruehzeit', m: 'mittelalter', i: 'industrie', d: 'ddr', g: 'gegenwart' };
for (const [e, o] of Object.entries(ORDNER)) test(`${LAND.name}, ${o}: Jedes Bild hat eine Szene`, async () => {
  const S = szenen(e), I = await import(`../client/js/${o}/inhalt.js`), R = await import(`../client/js/${o}/regeln.js`), da = (b, wo) => assert.ok(S[b], `${wo}: ${b}`);
  for (const a of I.AUFTRAEGE) da(a.bild || a.werkzeug || 'stadt', a.titel); for (const q of I.EREIGNISSE) da(typeof q.bild === 'function' ? q.bild({}) : q.bild, q.id); for (const w of I.AUFTRAEGE.flatMap(a => a.frei || [])) if (R.ART[w]) da(w, 'Werkzeug'); da(I.TEXTE.start.bild, 'Anfang');
  for (const [n, s] of [...Object.entries(S), ...Object.entries(szenen())]) for (const [art, v] of s.l) assert.ok(modell(art, v).getAttribute('position').count > 0, `${n}: ${art}`);
});
test(`${LAND.name}: Jeder Baum im Spiel gehört zu einem Gebiet, am Rechner wie auf dem Handy`, async () => {
  const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/${LAND.id}/${f}`, import.meta.url), 'utf8')), k = new Karte(lies('karte.json'), lies('orte.json')), E = lies('epochen.json');
  for (const [i, o] of Object.values(ORDNER).entries()) { const R = await import(`../client/js/${o}/regeln.js`), land = new R.Land(k, E[i]); for (const klein of [false, true]) { const w = new Spielwelt({ k, klein, mitte: [], beweg: [], cx: 0, cz: 0, szene: { remove() {} } }, land); assert.ok(w.baum.length > 1000, `${o} ${w.baum.length}`); assert.ok(w.baum.every(b => land.gebiet[b.f] >= 0), o); } }
});

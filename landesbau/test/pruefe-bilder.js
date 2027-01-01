// Prüft, ob es zu jedem Werkzeug, Auftrag und Ereignis ein Bild gibt und alle Modelle darin gebaut werden können
import test from 'node:test';
import assert from 'node:assert/strict';
import { LAND } from '../client/js/land.js';
import { szenen } from '../client/js/bilder.js';
import { modell } from '../client/js/modelle.js';

const ORDNER = { f: 'fruehzeit', m: 'mittelalter', i: 'industrie', d: 'ddr', g: 'gegenwart' };
for (const [e, o] of Object.entries(ORDNER)) test(`${LAND.name}, ${o}: Jedes Bild hat eine Szene`, async () => {
  const S = szenen(e), I = await import(`../client/js/${o}/inhalt.js`), R = await import(`../client/js/${o}/regeln.js`), da = (b, wo) => assert.ok(S[b], `${wo}: ${b}`);
  for (const a of I.AUFTRAEGE) da(a.bild || a.werkzeug || 'stadt', a.titel); for (const q of I.EREIGNISSE) da(typeof q.bild === 'function' ? q.bild({}) : q.bild, q.id); for (const w of I.AUFTRAEGE.flatMap(a => a.frei || [])) if (R.ART[w]) da(w, 'Werkzeug'); da(I.TEXTE.start.bild, 'Anfang');
  for (const [n, s] of [...Object.entries(S), ...Object.entries(szenen())]) for (const [art, v] of s.l) assert.ok(modell(art, v).getAttribute('position').count > 0, `${n}: ${art}`);
});

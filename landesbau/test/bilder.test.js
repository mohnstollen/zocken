// Kleine Bilder: Die unterste ausgelesene Zeile muss unten landen, durchsichtige Ränder behalten ihre Farbe
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './pruefe-bilder.js';
const s = fs.readFileSync(new URL('../client/js/bilder.js', import.meta.url), 'utf8'), aufrecht = new Function(s.match(/^export (function aufrecht.*)$/m)[1] + '; return aufrecht;')();
test('Bilder stehen aufrecht, egal wie der Browser seine Leinwand ausgibt', () => {
  assert.deepEqual([...aufrecht(new Uint8Array([10, 20, 30, 255, 50, 25, 0, 128, 0, 0, 0, 0, 1, 2, 3, 255]), 2, 2)], [0, 0, 0, 0, 1, 2, 3, 255, 10, 20, 30, 255, 100, 50, 0, 128]);
  assert.doesNotMatch(s, /domElement\.toDataURL/);
});

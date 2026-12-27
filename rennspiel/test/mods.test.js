import test from 'node:test';
import assert from 'node:assert/strict';
import { addMod, MAX } from '../client/js/mods.js';

const code = '// Hupt\nexport default function () {}';

test('Mod bekommt eigene Kennung und ersetzt die alte Fassung', () => {
  const a = addMod([], 'Meine Hupe.js', code, 1), b = addMod(a, 'meine-hupe.js', code, 2);
  assert.equal(a[0].id, 'mod_meine-hupe');
  assert.equal(a[0].info, 'Hupt');
  assert.equal(b.length, 1);
  assert.equal(b[0].rev, 2);
});

test('Umlaute bleiben unterscheidbar, auch in zerlegter Schreibweise (macOS)', () => {
  const l = addMod(addMod([], 'Hüpe.js', code, 1), 'Häpe.js', code, 2);
  assert.deepEqual(l.map(m => m.id), ['mod_huepe', 'mod_haepe']);
  assert.equal(addMod(l, 'Hüpe.js'.normalize('NFD'), code, 3).length, 2);
});

test('ungeeignete Dateien werden abgelehnt', () => {
  assert.throws(() => addMod([], 'x.txt', code), /\.js/);
  assert.throws(() => addMod([], 'x.js', 'alert(1)'), /export default/);
  assert.throws(() => addMod([], 'x.js', code + ' '.repeat(MAX)), /512/);
});

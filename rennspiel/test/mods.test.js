import test from 'node:test';
import assert from 'node:assert/strict';
import { addMod, MAX } from '../client/js/mods.js';

const code = '// Hupt\nexport default function () {}';

test('Mod bekommt eigene Kennung und ersetzt die alte Fassung', () => {
  const a = addMod([], 'Meine Hupe.js', code, 1), b = addMod(a, 'meine-hupe.js', code, 2);
  assert.equal(a[0].id, 'mod-meine-hupe');
  assert.equal(a[0].info, 'Hupt');
  assert.equal(b.length, 1);
  assert.equal(b[0].rev, 2);
});

test('ungeeignete Dateien werden abgelehnt', () => {
  assert.throws(() => addMod([], 'x.txt', code), /\.js/);
  assert.throws(() => addMod([], 'x.js', 'alert(1)'), /export default/);
  assert.throws(() => addMod([], 'x.js', code + ' '.repeat(MAX)), /512/);
});

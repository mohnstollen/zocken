// In Berlin heißt eine Stadt „Ort“ oder „Stadtteil“. Die Sätze der Regeln sollen das mitmachen, mit richtiger Grammatik.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inWorten, wortlaut } from '../client/js/spiel/wortlaut.js';

const lies = f => readFileSync(new URL('../client/js/' + f, import.meta.url), 'utf8'), texte = async e => (await import(`../client/js/laender/berlin/${e}/texte.js`)).TEXTE;

test('Ohne anderes Wort bleibt jeder Satz gleich', () => { const R = { ART: {} }; assert.equal(wortlaut({})('Baue die Stadt aus.'), 'Baue die Stadt aus.'); assert.equal(inWorten(R, null, {}), R); });

test('Die Grammatik stimmt', () => {
  const O = wortlaut({ teil: 'Ort' }), S = wortlaut({ teil: 'Stadtteil', worte: { Autobahn: 'S-Bahn' } });
  for (const [a, o, s] of [
    ['Wähle eine zweite Stadt.', 'Wähle einen zweiten Ort.', 'Wähle einen zweiten Stadtteil.'], ['Zu weit weg von der nächsten Stadt.', 'Zu weit weg vom nächsten Ort.', 'Zu weit weg vom nächsten Stadtteil.'],
    ['Tippe auf ein Feld vor einer Stadt, mit Abstand.', 'Tippe auf ein Feld vor einem Ort, mit Abstand.', 'Tippe auf ein Feld vor einem Stadtteil, mit Abstand.'], ['nah an einer großen Stadt', 'nah an einem großen Ort', 'nah an einem großen Stadtteil'],
    ['in der Nähe einer Stadt', 'in der Nähe eines Ortes', 'in der Nähe eines Stadtteils'], ['Die Stadt braucht zuerst eine Autobahn.', 'Der Ort braucht zuerst eine Autobahn.', 'Der Stadtteil braucht zuerst eine S-Bahn.'],
    ['Es fehlen Wohnungen. Baue die Stadt aus.', 'Es fehlen Wohnungen. Baue den Ort aus.', 'Es fehlen Wohnungen. Baue den Stadtteil aus.'], ['Hier liegt keine gefährdete Stadt.', 'Hier liegt kein gefährdeter Ort.', 'Hier liegt kein gefährdeter Stadtteil.'],
    ['Mitten in der Stadt ist kein Platz.', 'Mitten im Ort ist kein Platz.', 'Mitten im Stadtteil ist kein Platz.'], ['Strom für 3 Städte', 'Strom für 3 Orte', 'Strom für 3 Stadtteile'], ['in deinen Städten', 'in deinen Orten', 'in deinen Stadtteilen'], ['Beide Städte wachsen schneller, die Stadt wächst.', 'Beide Orte wachsen schneller, der Ort wächst.', 'Beide Stadtteile wachsen schneller, der Stadtteil wächst.'],
  ]) { assert.equal(O(a), o); assert.equal(S(a), s); }
});

for (const e of ['industrie', 'ddr', 'gegenwart']) test(`Kein Satz der Regeln spricht in Berlin noch von Städten: ${e}`, async () => {
  const T = await texte(e), W = wortlaut(T); let n = 0;
  for (const f of ['regeln', 'spiel']) for (const [, s] of lies(`${e}/${f}.js`).matchAll(/'((?:[^'\\\n]|\\.)*(?:Stadt\b|Städte|Autobahn|Fernstraße)(?:[^'\\\n]|\\.)*)'/g)) { n++; const neu = W(s); assert.ok(!/\bStadt\b|Städte|\b(eine|die|einer|der|keine) (\S+ )?(Ort|Stadtteil)\b|^$/.test(neu.replace(/\b[Dd]er (Ort|Stadtteil)\b/g, '')), `${s} → ${neu}`); if (T.worte) assert.ok(!Object.keys(T.worte).some(w => neu.includes(w)), neu); }
  assert.ok(n > 10, `${n} Sätze`);
});

test('Auch Gründe und Fehler der Regeln kommen im neuen Wortlaut an', async () => {
  const T = { teil: 'Stadtteil' }, R = { ART: { weg: { name: 'Straße', kurz: 'verbindet zwei Städte', tipp: 'Tippe auf die erste Stadt.', kosten: 3 } }, STUFEN: ['Ruhig'], warumNicht: () => null, vorschau: () => 'Die Stadt ist schon geschützt.', wegplan: () => ({ grund: 'Diese Städte sind schon verbunden.' }), ausbau: () => null, handle: () => ({ fehler: 'Wähle eine zweite Stadt.' }), radius: () => 2 }, Q = inWorten(R, wortlaut(T), T);
  assert.deepEqual(Q.ART.weg, { name: 'Straße', kurz: 'verbindet zwei Stadtteile', tipp: 'Tippe auf den ersten Stadtteil.', kosten: 3 }); assert.equal(Q.warumNicht(), null); assert.equal(Q.ausbau(), null); assert.equal(Q.radius(), 2);
  assert.equal(Q.vorschau(), 'Der Stadtteil ist schon geschützt.'); assert.equal(Q.wegplan().grund, 'Diese Stadtteile sind schon verbunden.'); assert.equal(Q.handle().fehler, 'Wähle einen zweiten Stadtteil.'); assert.equal(R.ART.weg.kurz, 'verbindet zwei Städte');
});

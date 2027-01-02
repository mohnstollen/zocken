// Manche Geschichten passieren nur einmal, andere dürfen wiederkommen
import test from 'node:test'; import assert from 'node:assert/strict';
import { pruefeEreignis } from '../client/js/spiel/kern.js';
const LAENDER = ['berlin', 'brandenburg', 'mecklenburg-vorpommern', 'sachsen', 'sachsen-anhalt', 'thueringen'], EPOCHEN = ['fruehzeit', 'mittelalter', 'industrie', 'ddr', 'gegenwart'];
const spiele = L => { const st = { seed: 5, monat: 0, naechst: 0, offen: null, gesehen: [], gut: {} }, n = {}; for (let i = 0; i < 400; i++, st.monat++) { pruefeEreignis(st, {}, {}, L, () => {}); if (st.offen) { n[st.offen.id] = (n[st.offen.id] || 0) + 1; st.offen = null; } } return n; };
const e = (id, mehr) => ({ id, wann: () => ({}), wahl: () => [{ t: 'Ja' }], ...mehr });

test('Ein einmaliges Ereignis kommt genau einmal, die anderen kommen wieder', () => { const n = spiele([...'abcdefgh'].map(i => e(i)).concat(e('sterne', { einmal: true }))); assert.equal(n.sterne, 1); for (const i of 'abcdefgh') assert.ok(n[i] > 5, i); });
test('Der Monat wird nur einmal eingeschoben', async () => { const { EREIGNISSE } = await import('../client/js/laender/sachsen-anhalt/fruehzeit/ereignisse.js'); assert.equal(EREIGNISSE.find(e => e.id === 'sterne').einmal, true); });
for (const l of LAENDER) test(`Neben den einmaligen bleiben genug Ereignisse, die wiederkommen: ${l}`, async () => { for (const p of EPOCHEN.slice(0, 2)) { const { EREIGNISSE } = await import(`../client/js/laender/${l}/${p}/ereignisse.js`); assert.ok(EREIGNISSE.filter(e => e.am === undefined && !e.einmal).length > 7, p); } });

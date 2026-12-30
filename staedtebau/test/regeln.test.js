import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cfg } from '../server/content.js';
import { N, G, at, area, cells, border, occupancy, whyNot, whyNotWay, wayCode, hasWay, price, upgradePrice, wayPrice, derive, income, rankProgress, generate, levels, isWater, isWay } from '../shared/rules.js';
import { hasModel, model, variants, PARTS } from '../client/js/models.js';
import { icon } from '../client/js/icons.js';
const T = cfg.buildings, B = cfg.balance, leer = (rank = 6) => ({ rank, g: new Array(N * N).fill(0), b: {}, pop: 0 });
const stadt = (rank, list, ways = []) => { const y = leer(rank); list.forEach(([t, x, yy, r = 0, lv = 1], i) => { y.b[i + 1] = { t, x, y: yy, r, lv }; }); ways.forEach(([x, yy, g = 2]) => { y.g[at(x, yy)] = g; }); return y; };
const why = (y, t, x, yy, r = 0, skip) => whyNot(cfg, y, occupancy(cfg, y.b), t, x, yy, r, skip);

test('Ränge und Beispielhaus entsprechen dem Entwurf', () => {
  assert.deepEqual(cfg.ranks.map(r => [r.name, r.pop]), [['Einöde', 0], ['Dorf', 50], ['Kleinstadt', 250], ['Stadt', 1000], ['Großstadt', 5000], ['Hauptstadt', 15000]]);
  assert.equal(T.wohnhaus.coins, 12); assert.equal(cfg.server.maxPlayers, 8); assert.equal(cfg.ranks[5].size, N); for (let i = 1; i < 6; i++) assert.ok(cfg.ranks[i].size > cfg.ranks[i - 1].size && cfg.ranks[i].size % 2 === 0);
});
test('Jedes Gebäude ist vollständig beschrieben und hat ein Modell', () => {
  for (const [k, t] of Object.entries(T)) {
    assert.ok(t.name && t.text !== undefined && t.rank >= 1 && t.rank <= 6 && t.w > 0 && t.d > 0, k); assert.ok(hasModel(k), k + ' ohne Modell'); assert.ok(['start', 'natur', 'wohnen', 'versorgung', 'arbeit', 'stadtleben', 'landmarken', 'parks', 'deko'].includes(t.cat), k);
    for (const g in t.gives || {}) { assert.ok(B.needs[g], `${k}: ${g}`); assert.ok(t.radius > 0, k); } if (t.noise) assert.ok(t.nradius > 0, k); if (t.cost) assert.ok(Number.isInteger(t.cost), k); if (t.cap) assert.ok(t.cap > 0 && t.coins > 0, k);
    for (let lv = 1; lv <= levels(t); lv++) for (let v = 0; v < variants(k); v++) { const g = model(k, lv, v), b = g.boundingBox, p = g.attributes.position.array; assert.ok(p.length > 0 && !p.some(Number.isNaN), k); assert.ok(b.min.x >= -t.w / 2 - 0.35 && b.max.x <= t.w / 2 + 0.35 && b.min.z >= -t.d / 2 - 0.35 && b.max.z <= t.d / 2 + 0.6, `${k} ragt über sein Feld`); }
  }
  for (const k in PARTS) assert.ok(T[k] && hasModel(PARTS[k].key), k);
});
test('Jeder Rang schaltet Wohnen, Arbeit oder Parks frei, und jedes Bedürfnis lässt sich ab seinem Rang erfüllen', () => {
  for (let r = 2; r <= 6; r++) assert.ok(Object.values(T).filter(t => t.rank === r && t.cost).length >= 5, 'Rang ' + r);
  for (const [k, n] of Object.entries(B.needs)) assert.ok(Object.values(T).some(t => t.rank <= n.rank && t.gives?.[k] >= 0.3 && !t.gems), k); // mehrere addieren sich
});
test('Forschung, Aufgaben, Events und Erfolge passen zusammen', () => {
  const C = cfg.coop, M = ['weg', 'baum', 'ausbau', 'hilfe', 'ballon', 'licht', 'deko', 'idee', 'geschenk', 'herz', 'rang', 'auftrag', 'koop', 'event', 'wohnen', 'versorgung', 'arbeit', 'stadtleben', 'landmarken', 'parks'];
  for (const [k, r] of Object.entries(C.research)) { let n = r, i = 0; while (n.needs) { n = C.research[n.needs]; assert.ok(n && n.branch === r.branch && ++i < 9, k); } }
  for (const o of [...C.tasks, ...Object.values(C.events), ...Object.values(C.achievements)]) assert.ok(M.includes(o.metric) && o.n > 0, o.metric); for (const t of C.tasks) assert.ok(t.text.includes('{n}'));
});
test('Alle verwendeten Symbole gibt es', () => {
  const src = ['ui', 'play', 'main'].map(f => fs.readFileSync(new URL(`../client/js/${f}.js`, import.meta.url), 'utf8')).join('\n'), leer = icon('gibtesnicht').replace('gibtesnicht', '');
  for (const [, n] of src.matchAll(/icon\('(\w+)'/g)) assert.notEqual(icon(n), leer, n); for (const n of Object.keys(B.needs)) assert.notEqual(icon(n), leer, n);
});
test('Jeder Knopf hat eine Aktion, jedes Fenster einen Inhalt', () => {
  const src = ['ui', 'play', 'main'].map(f => fs.readFileSync(new URL(`../client/js/${f}.js`, import.meta.url), 'utf8')).join('\n') + fs.readFileSync(new URL('../client/index.html', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/show\('(\w+)'/g)) assert.ok(src.includes(`  ${n}Dlg(`), 'Fenster ' + n); for (const [, n] of src.matchAll(/data-a="([a-z]+)/g)) assert.ok(n === 'aktion' || src.includes(`case '${n}':`), 'Aktion ' + n); for (const [, n] of src.matchAll(/ui\.act\('(\w+)'/g)) assert.ok(src.includes(`case '${n}':`), 'Aktion ' + n);
});

test('Platzieren: Grenzen, Wege, Wasser, Nachbarn, Rang und Einzelstücke', () => {
  const y = stadt(1, [['huette', 18, 18], ['baum', 20, 18]], [[19, 18, 1], [17, 18, 4]]);
  assert.equal(why(y, 'huette', 21, 18), null); assert.equal(why(y, 'huette', 20, 18), null, 'Bäume weichen'); for (const [x, yy] of [[18, 18], [19, 18], [17, 18], [13, 18], [26, 20]]) assert.ok(why(y, 'huette', x, yy), `${x},${yy}`);
  assert.match(why(y, 'schule', 20, 20), /Rang Kleinstadt/); assert.ok(why(y, 'zelt', 21, 21)); assert.ok(why(y, 'gibtsnicht', 21, 21)); assert.ok(why(y, 'baum', 20, 18), 'kein Baum auf Baum'); assert.equal(why(y, 'huette', 18, 18, 0, 1), null, 'eigener Platz beim Versetzen');
  const once = Object.keys(T).find(k => T[k].max === 1), z = stadt(6, [[once, 10, 10]]); assert.match(why(z, once, 20, 20), /gibt es schon/);
});
test('Drehen vertauscht Breite und Tiefe', () => { const k = Object.keys(T).find(k => T[k].w !== T[k].d && !T[k].water), t = T[k]; assert.equal(cells(t, 5, 5, 0).length, t.w * t.d); assert.equal(Math.max(...cells(t, 5, 5, 1).map(c => c[0])) - 4, t.d); assert.equal(border(t, 5, 5, 0).length, 2 * (t.w + t.d)); });
test('Der Hafen braucht Wasser', () => { const y = leer(); assert.match(why(y, 'hafen', 10, 10), /Wasser/); for (let x = 9; x < 14; x++) y.g[at(x, 12)] = G.WATER; assert.equal(why(y, 'hafen', 10, 10), null); });
test('Wege über Wasser werden Brücken, kosten mehr und lassen das Wasser stehen', () => {
  const y = stadt(6, [], [[5, 5, 4]]), g = wayCode(4, 'road'); assert.ok(isWater(g) && isWay(g)); assert.equal(whyNotWay(cfg, y, occupancy(cfg, {}), 'road', 5, 5), null); assert.equal(wayPrice(cfg, 'road', true), wayPrice(cfg, 'road', false) * B.bridgeFactor);
  y.g[at(5, 5)] = g; assert.ok(whyNotWay(cfg, y, occupancy(cfg, {}), 'road', 5, 5)); assert.equal(whyNotWay(cfg, y, occupancy(cfg, {}), 'path', 5, 5), null);
});
test('Rollen, Forschung und Pflanzaktion senken Preise', () => {
  assert.equal(price(cfg, 'wohnhaus').coins, 150); assert.equal(price(cfg, 'wohnhaus', { build: 5 }, 'architekt').coins, 128); assert.ok(price(cfg, 'park', {}, 'gaertner').coins < price(cfg, 'park').coins); assert.equal(price(cfg, 'park', {}, 'architekt').coins, price(cfg, 'park').coins);
  assert.equal(price(cfg, 'baum', { freeTrees: 1 }).coins, 0); assert.ok(price(cfg, 'wohnhaus', { freeTrees: 1 }).coins > 0); assert.equal(upgradePrice(cfg, { t: 'wohnhaus', lv: 1 }).coins, 135); assert.equal(upgradePrice(cfg, { t: 'wohnhaus', lv: 3 }), null); assert.equal(wayPrice(cfg, 'road', false, 'planer'), 5);
});

test('Ohne passenden Weg wohnt niemand im Haus', () => {
  const y = stadt(3, [['mfh', 20, 20]]); assert.equal(derive(cfg, y).cap, 0); assert.deepEqual(derive(cfg, y).noWay, [1]); y.g[at(20, 21)] = 1; assert.ok(!hasWay(cfg, y, y.b[1]), 'Feldweg reicht nicht'); y.g[at(20, 21)] = 2; assert.equal(derive(cfg, y).cap, 32);
});
test('Parks heben die Zufriedenheit, Lärm senkt sie, beides nur in der Nähe', () => {
  const w = [[20, 21, 1]], base = derive(cfg, stadt(2, [['haus', 20, 20]], w)).sat, park = derive(cfg, stadt(2, [['haus', 20, 20], ['park', 22, 20]], [...w, [22, 21, 1]])).sat, weit = derive(cfg, stadt(2, [['haus', 20, 20], ['park', 27, 14]], [...w, [27, 15, 1]])).sat, laut = derive(cfg, stadt(2, [['haus', 20, 20], ['werkstatt', 21, 20]], [...w, [21, 21, 1]])).sat;
  assert.ok(park > base + 0.05); assert.equal(weit, base); assert.ok(laut < base); assert.ok(base >= 0 && park <= 1);
});
test('Ausbau, volle Häuser und Boni bringen mehr Steuern', () => {
  const y = stadt(2, [['wohnhaus', 20, 20]], [[20, 21, 1]]), D = derive(cfg, y), z = stadt(2, [['wohnhaus', 20, 20, 0, 3]], [[20, 21, 1]]), E = derive(cfg, z); assert.equal(E.cap, 24); assert.ok(income(cfg, E, 24).tax > income(cfg, D, 12).tax * 1.9); assert.equal(income(cfg, D, 0).tax, 0); assert.ok(Math.abs(income(cfg, D, 12, { tax: 50 }).tax / income(cfg, D, 12).tax - 1.5) < 1e-9);
  assert.ok(D.target >= D.cap * 0.55, 'auch ohne Versorgung zieht jemand ein');
});
test('Ein Rangaufstieg braucht alle drei: Einwohner, Zufriedenheit, Gebäude', () => { const D = { sat: 0.6, count: 8 }; assert.ok(rankProgress(cfg, { rank: 1, pop: 50 }, D).done); assert.ok(!rankProgress(cfg, { rank: 1, pop: 49 }, D).done); assert.ok(!rankProgress(cfg, { rank: 1, pop: 50 }, { ...D, sat: 0.4 }).done); assert.ok(!rankProgress(cfg, { rank: 1, pop: 50 }, { ...D, count: 7 }).done); assert.equal(rankProgress(cfg, { rank: 6, pop: 1e6 }, D), null); });
test('Neues Gelände: gleicher Same, gleiche Welt; genug Bauplatz und Wasser für den Hafen', () => {
  assert.deepEqual(generate(cfg, 42), generate(cfg, 42));
  for (let s = 1; s <= 40; s++) {
    const y = { rank: 1, pop: 0, ...generate(cfg, s * 977) }, occ = occupancy(cfg, y.b), a = area(cfg, 1); let free = 0, wet = 0; for (let j = a.lo; j < a.hi; j++) for (let i = a.lo; i < a.hi; i++) if (!whyNot(cfg, y, occ, 'huette', i, j, 0)) free++; for (const g of y.g) if (isWater(g)) wet++;
    assert.ok(free > 75, `Same ${s}: nur ${free} freie Felder`); assert.ok(wet > 20 && wet < 160, `Same ${s}: ${wet} Wasser`); assert.ok(derive(cfg, y).cap > 0, 'Zelt ist bewohnt'); y.rank = 5; const o = occupancy(cfg, y.b), l = area(cfg, 5); let ok = false; for (let j = l.lo; j < l.hi && !ok; j++) for (let i = l.lo; i < l.hi && !ok; i++) ok = [0, 1, 2, 3].some(r => !whyNot(cfg, y, o, 'hafen', i, j, r)); assert.ok(ok, `Same ${s}: kein Platz für den Hafen`);
  }
});

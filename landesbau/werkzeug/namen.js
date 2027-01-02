// Schreibt client/js/laender/<Land>/fruehzeit/namen.js: heutige Orte mit einem Namen, der schon in die Frühzeit passt, und ihre Lage.
// Quelle: Geographische Namen 1:250 000 (GN250) des BKG, https://gdz.bkg.bund.de, Datei gn250.utm32s.csv.zip
// Aufruf: LANDESBAU=thueringen node werkzeug/namen.js pfad/zu/GN250.csv
import fs from 'node:fs';
import readline from 'node:readline';
import { Karte, feld } from '../client/js/karte.js';
import { LAND } from '../client/js/land.js';

/** Sachsen: slawische Namen auf -itz und -tzsch. Thüringen: alte Namen auf -leben, -stedt, -ungen, -ingen und -mar. Sachsen-Anhalt: beides, denn hier geht es nur darum, welcher Ort heute an der Stelle liegt. Brandenburg und Mecklenburg-Vorpommern: slawische Namen auf -ow, -itz und -in */
const ART = { sachsen: [/^[A-ZÄÖÜ][a-zäöüß]{2,10}(itz|tzsch)$/, 'slawischem Namen'], thueringen: [/^[A-ZÄÖÜ][a-zäöüß]{2,10}(leben|stedt|städt|ungen|ingen|mar)$/, 'sehr altem Namen'], 'sachsen-anhalt': [/^[A-ZÄÖÜ][a-zäöüß]{2,10}(leben|stedt|städt|ungen|ingen|itz|beck|au|ow|mer|ede)$/, 'altem Namen'], brandenburg: [/^[A-ZÄÖÜ][a-zäöüß]{2,10}(ow|itz|in|itzsch)$/, 'slawischem Namen'], 'mecklenburg-vorpommern': [/^[A-ZÄÖÜ][a-zäöüß]{2,10}(ow|itz|in)$/, 'slawischem Namen'] }[LAND.id];
const lies = f => JSON.parse(fs.readFileSync(new URL(`../client/karte/${LAND.id}/${f}`, import.meta.url), 'utf8')), K = new Karte(lies('karte.json'), lies('orte.json'));
/** UTM Zone 32 → Länge/Breite */
function lage(E, N) {
  const a = 6378137, f = 1 / 298.257222101, k0 = 0.9996, e2 = f * (2 - f), ep = e2 / (1 - e2), m = N / k0 / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256)), e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const p = m + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * m) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * m) + 151 * e1 ** 3 / 96 * Math.sin(6 * m), s = Math.sin(p), c = Math.cos(p), t = Math.tan(p), C = ep * c * c, T = t * t, n = a / Math.sqrt(1 - e2 * s * s), R = a * (1 - e2) / (1 - e2 * s * s) ** 1.5, D = (E - 500000) / (n * k0);
  const la = p - n * t / R * (D * D / 2 - (5 + 3 * T + 10 * C - 4 * C * C - 9 * ep) * D ** 4 / 24 + (61 + 90 * T + 298 * C + 45 * T * T - 252 * ep - 3 * C * C) * D ** 6 / 720), lo = (D - (1 + 2 * T + C) * D ** 3 / 6 + (5 - 2 * C + 28 * T - 3 * C * C + 8 * ep + 24 * T * T) * D ** 5 / 120) / c; return [9 + lo * 180 / Math.PI, la * 180 / Math.PI];
}
const da = new Map(), rl = readline.createInterface({ input: fs.createReadStream(process.argv[2]) }); let kopf = null;
for await (const z of rl) {
  const c = z.split(';'); if (!kopf) { kopf = Object.fromEntries(c.map((k, i) => [k.replace(/^\uFEFF/, ''), i])); continue; } const g = k => c[kopf[k]]; if (g('BUNDESLAND') !== LAND.name || g('OBA') !== 'AX_Ortslage') continue;
  const n = g('NAME'); if (!ART[0].test(n) || /^(Klein|Groß|Neu|Alt|Ober|Nieder|Unter|Hohen|Kirch|Wendisch|Deutsch|Moritz)/.test(n)) continue; const [x, y] = feld(...lage(+g('RECHTS'), +g('HOCH'))); if (K.innen(x, y) && !da.has(n)) da.set(n, `${n} ${x.toFixed(1)} ${y.toFixed(1)}`);
}
const l = [...da.values()].sort((a, b) => a.localeCompare(b, 'de')), zeilen = []; for (let i = 0; i < l.length; i += 12) zeilen.push('  ' + l.slice(i, i + 12).join(';'));
fs.writeFileSync(new URL(`../client/js/laender/${LAND.id}/fruehzeit/namen.js`, import.meta.url), `// Heutige Orte mit ${ART[1]}: Name, x, y (Felder der Karte). Erzeugt mit werkzeug/namen.js aus GN250, © GeoBasis-DE / BKG (2026), dl-de/by-2-0.\nexport const ORTSNAMEN = \`\n${zeilen.join(';\n')}\n\`.trim().split(/;\\s*/).map(z => { const [n, x, y] = z.split(' '); return { name: n, x: +x, y: +y }; });\n`); console.log(l.length, 'Namen');

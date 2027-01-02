// Spielregeln für die DDR-Zeit: Wohnungen, Beton, Braunkohle, volle Läden und zufriedene Menschen. Ohne Grafik und ohne Browser.
import { AB, AUFTRAEGE, EREIGNISSE, GEBIETE, KOHLE, PRODUKT, TEXTE as T, WOHNRAUM, WOHNRAUM_SONST, ZEITTAFEL, am, jahrzahl } from './inhalt.js';
import { FERN, Revier, antworte, einwohnerUm, hauptstadt, jahreszeit, klemme, laenge, notiz, pruefeAuftrag, pruefeEreignis, reicht, wohntNah, zahle } from '../spiel/kern.js';
export { AB, am, jahrzahl, klemme, laenge, reicht };

export const GUETER = ['geld', 'kohle', 'beton', 'waren'], KASSE = 'geld', MONAT = 3, datum = m => `${jahreszeit(m + AB)} ${jahrzahl(m)}`;
export const STUFEN = T.stufen || ['Kleinstadt', 'Stadt mit Kaufhalle', 'Stadt mit Fernwärme', 'Stadt mit neuem Zentrum'];
/** Baukosten je Werkzeug; Straßen rechnen je Feld */
export const ART = {
  neubau: { name: 'Neubaugebiet', knopf: 'Neubau', kosten: { geld: 25, beton: 40 }, kurz: 'neue Wohnungen', tipp: 'Tippe auf ein Feld am Rand einer Stadt.' },
  betonwerk: { name: 'Betonwerk', kosten: { geld: 40 }, kurz: 'gießt fertige Wände', tipp: 'Tippe auf ein Feld vor einer Stadt, mit Abstand zu den Häusern.' },
  betrieb: { name: 'Betrieb', kosten: { geld: 45, beton: 20 }, kurz: 'Waren für die Läden', tipp: 'Tippe auf ein Feld vor einer Stadt, mit Abstand zu den Häusern.' },
  tagebau: { name: 'Tagebau', kosten: { geld: 60, beton: 10 }, kurz: 'fördert Braunkohle', tipp: 'Leuchtende Felder: Hier liegt Braunkohle. Nach 18 Jahren ist ein Feld leer.' },
  kraftwerk: { name: 'Kraftwerk', kosten: { geld: 110, beton: 60 }, kurz: 'Strom und Wärme', tipp: 'Tippe auf ein Feld. Der Kreis zeigt, wie weit der Strom reicht. Auf den hellen Feldern ist Rauch in der Luft.' },
  weg: { name: 'Fernstraße', knopf: 'Straße', kosten: { geld: 1.5, beton: 1 }, kurz: 'verbindet zwei Städte', tipp: 'Tippe auf die erste Stadt.' },
  kultur: { name: 'Kulturhaus', kosten: { geld: 40, beton: 20 }, kurz: 'Freizeit am Abend', tipp: 'Tippe auf ein Feld nah an einer Stadt. Der Kreis zeigt, wer hinkommt.' },
  talsperre: { name: 'Talsperre', kosten: { geld: 90, beton: 70 }, kurz: 'Trinkwasser und Baden', tipp: 'Tippe auf ein Flussfeld im Bergland. Der Kreis zeigt, wer dort badet.' },
  see: { name: 'Badesee', kosten: { geld: 50 }, kurz: 'aus einem leeren Tagebau', tipp: 'Tippe auf einen leeren Tagebau. Er läuft voll Wasser.' },
};
// Ein Land kann Werkzeuge anders nennen oder eigene mitbringen
for (const [art, t] of Object.entries(T.art)) if (t) ART[art] = { ...ART[art], ...t }; else delete ART[art];
/** Was dieses Land anders begründet oder benennt */
const W = T.grund || {}, N = { chemie: 'Chemiewerke', stahl: 'Stahlwerke', stahlbeton: T.haupt ? 'Beton- und Stahlwerke' : 'Betonwerke', ...T.posten }, AM_MEER = /hafen|chemie|stahl/;
export const AUSBAU = [null,
  { kosten: { geld: 40, beton: 30 }, ew: 5000, name: 'Kaufhalle und Poliklinik' },
  { kosten: { geld: 130, beton: 90 }, ew: 18000, name: 'Fernwärme und Straßenbahn' },
  { kosten: { geld: 380, beton: 240 }, ew: T.mitte || 60000, name: 'Neues Stadtzentrum' }];
/** Weitere Bezirke verdient man sich mit Neubauwohnungen (ew: Menschen, die darin leben) */
export const GEBIET_PREIS = [null, ...T.gebietab.map((ew, i) => ({ geld: [120, 260, 420][i], ew }))];
/** Was eine Anlage im Jahr bringt und braucht */
export const FABRIK = { betrieb: { waren: 16, geld: 9, kohle: -3 }, betonwerk: { beton: 24, kohle: -2 }, tagebau: { kohle: 42 }, kraftwerk: { kohle: -13 }, kali: { geld: 32, kohle: -4 }, chemie: { geld: 26, waren: 20, kohle: -10 }, stahl: { geld: 24, beton: 18, kohle: -12 }, hafen: { kohle: 36, waren: 8, geld: -3 }, ...T.fabrik };
/** Je Ausbaustufe: Ertrag der Betriebe und Menschen je Neubaugebiet */
export const STAERKE = [1, 1.2, 1.5, 1.9], WOHNEN = [6000, 12000, 20000, 30000];
export const KAUF = { kohle: 12, beton: 18, waren: 22 }, MENGEN = [20, 100];
/** Kohlezüge aus anderen Bezirken: fahren, wenn sie freigeschaltet sind (extra.zug) und das Lager unter voll sinkt; preis je Kohle */
export const ZUG = { voll: 60, preis: 0.35 };
/** Ein Tagebaufeld ist nach 18 Jahren leer */
export const DAUER = 216, OHNE_STRASSE = 0.7;
const WEITE = { kultur: 3.5, see: 6, talsperre: 7, kraftwerk: 8 }, NAH = 4.5, WEG_MAX = 21, STAEDTISCH = /betrieb|neubau/, VERKAUF = { waren: 0.4, kohle: 0.1, beton: 0.1 };
/** So weit reichen Staub und Rauch */
export const SCHMUTZ = { tagebau: 2.5, kraftwerk: 3.5, chemie: 3, stahl: 3, ...T.schmutz };
export const haeuser = ew => klemme(Math.round(Math.sqrt(ew) * 0.2), 4, 150), radius = o => Math.sqrt(haeuser(o.ew)) * 0.19, plaetze = o => Math.min(10, 1 + Math.floor(Math.sqrt(o.ew) / 85));
export const leer = (st, b) => b.art === 'tagebau' && st.monat - b.neu >= DAUER;

/** Kohle und Kali liegen in ihren Revieren: kohle[f] ist die Nummer in felder, kali steht dort als art */
export class Land extends Revier { constructor(karte) { super(karte, GEBIETE, 'd', KOHLE); if (karte.d.kanal) this.kanaljahre(); if (T.haupt) this.nachbarland(GEBIETE); } lager(f) { return this.kohle[f] < 0 ? '' : this.felder[this.kohle[f]].art || 'tagebau'; } }

// ---------- Spielstand ----------
export function neu(land, seed = Math.floor(Math.random() * 1e9)) {
  const st = { v: 1, id: Math.random().toString(36).slice(2, 10), seed, monat: 0, gut: { geld: 110, kohle: 90, beton: 60, waren: 90 }, gebiete: [0], frei: ['neubau'], orte: [], bauten: [], wege: [], gerodet: [], auftrag: 0, funde: [], sucher: [], chronik: [], offen: null, naechst: 20, nr: 1, extra: { laune: 0, waren: 0, platte: 0, filter: 0, mauer: 0, herbst: 0 }, stat: { ausbau: 0, doerfer: 0 }, fehlt: [], gesehen: [], sieg: 0 };
  for (const o of land.k.orte) if (o.ep.includes('d') && !o.punkt && !T.ohne.includes(o.id)) { const ew = T.schaetzung[o.id] ?? einwohnerUm(o.pop, 1950); st.orte.push({ i: st.nr++, k: o.id, name: T.namen?.[o.id] || o.name, f: land.fest(o.x, o.y), x: +o.x.toFixed(2), y: +o.y.toFixed(2), st: ew > T.gross ? 1 : 0, ew, alt: Math.round(ew * (WOHNRAUM[o.id] ?? WOHNRAUM_SONST)) }); }
  if (T.haupt) st.orte.push(hauptstadt(land, T.haupt.ort, 'd', st.nr++, 1950, T.haupt)); notiz(st, T.beginn); return st;
}

/** Zufriedenheit einer Stadt von 0 bis 100: Wohnungen 40, volle Läden 25, Freizeit 15, saubere Luft 20. Solange niemand frei reisen und wählen darf, zählt alles nur zu 87 Hundertsteln. */
export function zufrieden(st, o, j) {
  const wohnen = 40 * klemme((j.wohnen / o.ew - 0.5) / 0.5, 0, 1), laden = 25 * (st.fehlt.includes('waren') ? 0.35 : 1) * (o.st ? 1 : 0.7) * (j.wege ? 1 : 0.85), luft = 20 * (j.dreck ? st.extra.filter ? 0.6 : 0.25 : 1);
  // Ohne freie Wahlen und freie Reisen ist bei 85 Schluss, egal wie viel man baut
  return klemme((wohnen + laden + (j.freizeit ? 15 : 0) + luft) * (st.extra.herbst ? 1 : 0.87) + st.extra.laune, 5, st.extra.herbst ? 95 : 85);
}
/** Alles, was sich aus dem Spielstand ergibt: Straßennetz, Wohnungen, Zufriedenheit, Erträge je Jahr */
export function rechne(st, land) {
  const mein = f => st.gebiete.includes(land.gebiet[f]) && !land.tabu?.[f], wald = f => land.wald0[f] === 1, orte = st.orte.filter(o => !o.haupt && mein(o.f)), haupt = st.orte.filter(o => o.haupt), knoten = haupt.length ? [...orte, ...haupt] : orte, bauten = st.bauten.filter(b => mein(b.f)), voll = new Map(), je = new Map(), finde = new Map(knoten.map(o => [o.i, o])), nah = (arten, f) => bauten.some(b => arten.includes(b.art) && land.weit(b.f, f) <= WEITE[b.art]);
  for (const o of st.orte) voll.set(o.f, o); for (const b of st.bauten) voll.set(b.f, b);
  for (const o of knoten) je.set(o.i, { wege: 0, fabriken: 0, max: plaetze(o), neu: 0, blocks: 0, geld: 0, waren: 0, strom: nah(['kraftwerk'], o.f), freizeit: nah(['kultur', 'see', 'talsperre'], o.f), dreck: bauten.some(b => SCHMUTZ[b.art] && !leer(st, b) && land.weit(b.f, o.f) <= SCHMUTZ[b.art]), netz: o.i });
  const wege = st.wege.filter(w => finde.has(w.a) && finde.has(w.b)); for (let neu = true; neu;) { neu = false; for (const w of wege) { const a = je.get(w.a), b = je.get(w.b), n = Math.min(a.netz, b.netz); if (a.netz !== b.netz) { a.netz = b.netz = n; neu = true; } } }
  const handel = new Map(), P = { abgaben: 0, betriebe: 0, haus: 0, pflege: 0, strasse: 0, tagebau: 0, werke: 0, ofen: 0, beton: 0, waren: 0, laden: 0, kali: 0, chemie: 0, stoffe: 0, stahl: 0, haupt: 0, zug: 0, hafen: 0, ladung: 0, zoll: 0 }, mangel = st.fehlt.includes('kohle') ? 0.5 : 1; for (const w of wege) { for (const i of [w.a, w.b]) je.get(i).wege++; handel.set(w.i, Math.sqrt(finde.get(w.a).ew) + Math.sqrt(finde.get(w.b).ew)); P.strasse -= 0.06 * laenge(w.l); if (finde.get(w.a).haupt || finde.get(w.b).haupt) P.haupt += T.haupt.waren; }
  let ew = 0, neubau = 0; for (const o of orte) { const j = je.get(o.i); ew += o.ew; P.abgaben += o.ew / (T.abgaben || 9000); P.laden -= o.ew / 30000; P.ofen -= o.ew / 30000 * (o.st >= 2 ? 0.5 : 1); }
  const ertrag = new Map(); for (const b of bauten) {
    const o = finde.get(b.o), j = o && je.get(o.i), e = {}; if (b.art === 'neubau' && o) { const n = WOHNEN[o.st] * (st.extra.platte ? 1.25 : 1); j.neu += n; j.blocks++; e.wohnen = n; e.geld = -0.5; P.haus -= 0.5; ertrag.set(b.i, e); continue; }
    const F = FABRIK[b.art]; if (!F) { const v = { kultur: -2, talsperre: -2 }[b.art] || 0; P.pflege += v; if (v) e.geld = v; ertrag.set(b.i, e); continue; } if (leer(st, b) || !o && b.art !== 'kraftwerk') { ertrag.set(b.i, e); continue; }
    if (b.art === 'kraftwerk') { e.kohle = F.kohle; P.werke += F.kohle; ertrag.set(b.i, e); continue; } if (b.art === 'tagebau') { e.kohle = F.kohle; P.tagebau += F.kohle; ertrag.set(b.i, e); continue; }
    if (b.art === 'hafen') { const v = (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1); e.kohle = F.kohle * v; e.waren = F.waren * v; e.geld = F.geld; P.hafen += e.kohle; P.ladung += e.waren; P.zoll += e.geld; ertrag.set(b.i, e); continue; }
    if (b.art === 'kali') { const v = (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1) * mangel; e.geld = F.geld * v; e.kohle = F.kohle; P.kali += e.geld; P.werke += e.kohle; ertrag.set(b.i, e); continue; }
    if (b.art === 'chemie') { const v = (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1) * mangel; e.geld = F.geld * v; e.waren = F.waren * v; e.kohle = F.kohle * v; P.chemie += e.geld; P.stoffe += e.waren; P.werke += e.kohle; ertrag.set(b.i, e); continue; }
    if (b.art === 'stahl') { const v = (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1) * mangel; e.geld = F.geld * v; e.beton = (F.beton || 0) * v; e.kohle = F.kohle * v; P.stahl += e.geld; P.beton += e.beton; P.werke += e.kohle; ertrag.set(b.i, e); continue; }
    const kraft = (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1) * STAERKE[o.st] * mangel * (b.art === 'betrieb' ? 1 + 0.1 * st.extra.waren : 1); for (const g of GUETER) if (F[g]) e[g] = F[g] * kraft; if (b.art === 'betrieb') { j.fabriken++; j.geld += e.geld; j.waren += e.waren; }
    P.betriebe += e.geld || 0; P.werke += e.kohle || 0; P.beton += e.beton || 0; P.waren += e.waren || 0; ertrag.set(b.i, e);
  }
  let laune = 0; for (const o of orte) { const j = je.get(o.i); j.wohnen = o.alt + j.neu; j.laune = zufrieden(st, o, j); laune += j.laune * o.ew; neubau += Math.min(j.neu, o.ew); }
  const bedarf = -P.tagebau - P.werke - P.ofen; if (st.extra.zug && bedarf > 0 && st.gut.kohle < ZUG.voll && st.gut.geld > 5) P.zug = bedarf + ZUG.voll - st.gut.kohle;
  const posten = { geld: [['Abgaben', P.abgaben], ['Betriebe', P.betriebe], ['Kalisalz', P.kali], [N.chemie, P.chemie], [N.stahl, P.stahl], ['Häfen', P.zoll], ['Billige Mieten', P.haus], [T.wasser?.posten || 'Kulturhäuser und Talsperren', P.pflege], ['Straßen erhalten', P.strasse], ['Kohlezüge', -P.zug * ZUG.preis]], kohle: [['Tagebaue', P.tagebau], ['Häfen', P.hafen], ['Kohlezüge', P.zug], ['Kraftwerke und Betriebe', P.werke], ['Öfen in den Wohnungen', P.ofen]], beton: [[N.stahlbeton, P.beton]], waren: [['Betriebe', P.waren], [N.chemie, P.stoffe], ['Häfen', P.ladung], [T.haupt?.posten, P.haupt], ['Läden', P.laden]] }, jahr = {}; for (const g of GUETER) { posten[g] = posten[g].filter(p => Math.round(p[1])); jahr[g] = posten[g].reduce((s, p) => s + p[1], 0); }
  return { mein, wald, orte, haupt, knoten, bauten, voll, acker: { has: f => !wald(f) }, je, wege, handel, ertrag, posten, jahr, ew: Math.round(ew), neubau: Math.round(neubau), laune: ew ? laune / ew : 0, staedte: orte.filter(o => o.st).length, angebunden: orte.filter(o => je.get(o.i).wege).length };
}
export const ort = (st, k) => st.orte.find(o => o.k === k);

// ---------- Bauen ----------
/** Jede weitere Anlage derselben Art kostet etwas mehr; leere Tagebaue zählen nicht mit */
export function kosten(st, art) { const n = st.bauten.filter(b => b.art === art && !leer(st, b)).length, m = 1 + ({ neubau: 0.025, betrieb: 0.11, betonwerk: 0.12, tagebau: 0.1, kali: 0.2, chemie: 0.25, stahl: 0.25, hafen: 0.2 }[art] || 0.08) * n; return Object.fromEntries(Object.entries(ART[art].kosten).map(([g, k]) => [g, Math.round(k * m)])); }
/** Was Lärm und Rauch macht, braucht Abstand zu Wohnhäusern */
export const INDUSTRIE = /betonwerk|betrieb|tagebau|kraftwerk|kali|chemie|stahl|hafen/;
const rand = (o, art) => art === 'neubau' ? Math.max(1.6, radius(o) + 1.5) : art === 'betrieb' ? radius(o) + FERN : /tagebau|kali/.test(art) ? 9 : T.kueste && AM_MEER.test(art) ? radius(o) + FERN + 1.8 : /chemie|stahl/.test(art) ? radius(o) + 3.5 : Math.max(NAH, radius(o) + FERN);
/** Die Stadt, zu der ein Bau auf diesem Feld gehört. Betriebe brauchen freie Arbeiter, ein Neubau kommt zuerst der Stadt zugute, die Wohnungen braucht. */
export function stadtBei(land, d, art, f) {
  const [x, y] = land.mitte(f); let b = null, bd = 1e9; for (const o of d.orte) { const e = Math.hypot(o.x - x, o.y - y), j = d.je.get(o.i); if (e > rand(o, art) || STAEDTISCH.test(art) && e < radius(o) - 0.6 || art === 'betrieb' && j.fabriken >= j.max) continue; const w = art === 'neubau' ? e / Math.max(1, radius(o)) - (j.wohnen < o.ew ? 0.6 : 0) : e - radius(o) + (art === 'betrieb' ? 1.5 * j.fabriken / j.max : 0); if (w < bd) { bd = w; b = o; } } return b;
}
const aufStrasse = (st, [x, y]) => st.wege.some(({ l }) => { for (let i = 0; i + 3 < l.length; i += 2) { const a = l[i + 2] - l[i], b = l[i + 3] - l[i + 1], t = klemme(((x - l[i]) * a + (y - l[i + 1]) * b) / (a * a + b * b || 1), 0, 1); if (Math.hypot(l[i] + a * t - x, l[i + 1] + b * t - y) < 0.5) return true; } return false; });
/** Ist das Wasser hier tief genug für Kähne oder Schiffe? */
const kahn = (land, f) => T.kueste ? land.schiffbar(f) : land.fluss[f] >= 2 || land.kanal?.[f] && land.kanal[f] <= 1952;
/** Darf hier gebaut werden? null = ja, sonst der Grund */
export function warumNicht(st, land, d, art, f) {
  if (!land.drin[f]) return 'Das liegt außerhalb.'; if (land.tabu?.[f]) return T.haupt.tabu[land.tabu[f]]; if (!d.mein(f)) return 'Hier planst du noch nicht.'; if (land.see[f] === 2) return land.nass0(f); const da = d.voll.get(f);
  if (art === 'see') return da?.art !== 'tagebau' ? 'Ein Badesee entsteht nur in einem leeren Tagebau.' : leer(st, da) ? null : `Hier wird noch Kohle gefördert, etwa ${Math.ceil((DAUER - st.monat + da.neu) / 12)} Jahre lang.`; if (da) return 'Hier steht schon etwas.';
  if (INDUSTRIE.test(art) && (!/tagebau|kali/.test(art) || land.lager(f) === art)) { const n = wohntNah(land, st.orte, radius, f, st.bauten.filter(b => b.art === 'neubau')); if (n) return n; }
  if (art === 'neubau' && st.bauten.some(b => INDUSTRIE.test(b.art) && !leer(st, b) && land.weit(b.f, f) < 2)) return 'Zu nah an einer Industrieanlage. Zwischen Wohnungen und Industrie bleibt ein Feld frei.';
  if (art === 'kali') return land.lager(f) !== 'kali' ? 'Hier liegt kein Kalisalz.' : st.bauten.some(b => b.art === 'kali' && land.weit(b.f, f) < 3) ? 'Zu nah am nächsten Kalischacht.' : stadtBei(land, d, art, f) ? null : 'Zu weit weg von der nächsten Stadt.';
  if (art === 'hafen') return !kahn(land, f) ? W.hafen : st.bauten.some(b => b.art === 'hafen' && land.weit(b.f, f) < 5) ? 'Zu nah am nächsten Hafen.' : stadtBei(land, d, art, f) ? null : 'Zu weit weg von der nächsten Stadt.';
  if (art === 'chemie') return !(T.kueste ? land.schiffbar(f) : land.um(f, 1).some(g => land.fluss[g])) ? W.chemie || 'Ein Chemiewerk braucht viel Wasser. Baue am Fluss.' : st.bauten.some(b => b.art === 'chemie' && land.weit(b.f, f) < 4) ? W.chemienah || 'Zu nah am nächsten Chemiewerk.' : d.wald(f) ? 'Hier steht Wald.' : stadtBei(land, d, art, f) ? null : 'Zu weit weg von der nächsten Stadt.';
  if (art === 'stahl') return !kahn(land, f) ? W.stahl || 'Ein Stahlwerk braucht Schiffe für das Erz. Baue an einem großen Fluss oder Kanal.' : st.bauten.some(b => b.art === 'stahl' && land.weit(b.f, f) < 5) ? W.stahlnah || 'Zu nah am nächsten Stahlwerk.' : stadtBei(land, d, art, f) ? null : 'Zu weit weg von der nächsten Stadt.';
  if (art === 'tagebau') return land.lager(f) !== 'tagebau' ? 'Hier liegt keine Kohle.' : aufStrasse(st, land.mitte(f)) ? 'Hier führt eine Fernstraße entlang.' : null; if (art === 'talsperre') return (T.wasser ? !land.see[f] : !land.fluss[f] || land.hoch[f] < T.sperrhoehe) ? T.wasser?.grund || 'Eine Talsperre braucht einen Fluss im Bergland.' : st.bauten.some(b => b.art === 'talsperre' && land.weit(b.f, f) < 5) ? T.wasser?.nah || 'Zu nah an der nächsten Talsperre.' : null;
  if (art === 'kraftwerk') return st.bauten.some(b => b.art === 'kraftwerk' && land.weit(b.f, f) < 6) ? 'Zu nah am nächsten Kraftwerk.' : null; if (art === 'kultur') return d.wald(f) ? 'Hier steht Wald.' : d.orte.some(o => land.weit(o.f, f) <= WEITE.kultur) ? null : 'Zu weit weg von der nächsten Stadt.';
  if (stadtBei(land, d, art, f)) return art === 'betonwerk' && d.wald(f) ? 'Hier steht Wald.' : null; if (!STAEDTISCH.test(art)) return 'Zu weit weg von der nächsten Stadt.'; const [x, y] = land.mitte(f), o = d.orte.find(o => Math.hypot(o.x - x, o.y - y) <= rand(o, art)); return o && Math.hypot(o.x - x, o.y - y) < radius(o) - 0.6 ? 'Mitten in der Stadt ist kein Platz. Baue am Rand.' : o ? `${o.name} hat nicht genug Arbeiter für noch einen Betrieb.` : art === 'neubau' ? 'Neubaugebiete liegen am Rand einer Stadt.' : 'Zu weit weg von der nächsten Stadt.';
}
const tsd = n => (Math.round(n / 100) * 100).toLocaleString('de-DE');
/** Kurze Vorschau, was ein Bau hier bringt */
export function vorschau(st, land, d, art, f) {
  const o = stadtBei(land, d, art, f), j = o && d.je.get(o.i), orte = r => d.orte.filter(o => land.weit(o.f, f) <= r), namen = l => l.length > 2 ? `${l[0].name}, ${l[1].name} und ${l.length - 2} weitere` : l.map(o => o.name).join(' und '), nach = l => [...l].sort((a, b) => b.ew - a.ew);
  if (art === 'neubau') { const n = WOHNEN[o.st] * (st.extra.platte ? 1.25 : 1), fehlt = o.ew - j.wohnen; return `Wohnungen für ${tsd(n)} Menschen in ${o.name}. ${fehlt > 0 ? `Dort fehlen welche für ${tsd(fehlt)}.` : 'Dort sind schon genug da.'}`; }
  if (art === 'betrieb' || art === 'betonwerk') { const k = (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1) * STAERKE[o.st], F = FABRIK[art]; return `${Math.round((F.waren || F.beton) * k)} ${F.waren ? 'Waren' : 'Beton'} im Jahr, braucht ${Math.round(-F.kohle * k)} Kohle.${art === 'betrieb' && PRODUKT[o.k] ? ` Aus ${o.name} kommt: ${PRODUKT[o.k]}.` : ''}${j.wege ? '' : ' Mit einer Straße wäre es mehr.'}`; }
  if (art === 'kali') return `${Math.round(FABRIK.kali.geld * (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1))} Geld im Jahr, braucht 4 Kohle. Das meiste Salz geht in den Westen.${j.wege ? '' : ' Mit einer Straße wäre es mehr.'}`;
  if (art === 'hafen') { const v = (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1); return `Schiffe bringen ${Math.round(FABRIK.hafen.kohle * v)} Kohle und ${Math.round(FABRIK.hafen.waren * v)} Waren im Jahr. Kräne und Lager kosten ${-FABRIK.hafen.geld} Geld.${j.wege ? '' : ' Mit einer Straße wäre es mehr.'}`; }
  if (art === 'chemie') { const v = (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1), n = nach(orte(SCHMUTZ.chemie)); return `${Math.round(FABRIK.chemie.geld * v)} Geld und ${Math.round(FABRIK.chemie.waren * v)} Waren im Jahr, braucht ${Math.round(-FABRIK.chemie.kohle * v)} Kohle.${n.length ? ` ${W.geruch || 'Es stinkt bis'} ${namen(n)}.` : ''}${j.wege ? '' : ' Mit einer Straße wäre es mehr.'}`; }
  if (art === 'stahl') { const v = (j.wege ? 1 : OHNE_STRASSE) * (j.strom ? 1.3 : 1), n = nach(orte(SCHMUTZ.stahl)); return `${Math.round(FABRIK.stahl.geld * v)} Geld im Jahr${FABRIK.stahl.beton ? ` und Stahl für ${Math.round(FABRIK.stahl.beton * v)} Beton` : ''}, braucht ${Math.round(-FABRIK.stahl.kohle * v)} Kohle.${n.length ? ` Der Staub zieht bis ${namen(n)}.` : ''}${j.wege ? '' : ' Mit einer Straße wäre es mehr.'}`; }
  if (art === 'tagebau') { const n = nach(orte(SCHMUTZ.tagebau)); return `42 Kohle im Jahr, 18 Jahre lang. Ein Dorf muss dafür verschwinden.${n.length ? ` Der Staub zieht bis ${namen(n)}.` : ''}`; } if (art === 'see') return 'Wasser, Strand und Bäume. Hier erholen sich die Menschen im Umkreis.';
  if (art === 'kraftwerk') { const s = orte(WEITE.kraftwerk).filter(o => !d.je.get(o.i).strom), n = nach(orte(SCHMUTZ.kraftwerk)); return `Strom für ${s.length} ${s.length === 1 ? 'Stadt' : 'Städte'}: Betriebe schaffen dort ein Drittel mehr. Braucht 13 Kohle im Jahr.${n.length ? ` Der Rauch zieht nach ${namen(n)}.` : ''}`; }
  const n = nach(orte(WEITE[art]).filter(o => !d.je.get(o.i).freizeit)); return n.length ? `Freizeit für ${namen(n)}: Dort werden die Menschen zufriedener.` : 'Hier haben schon alle Städte etwas für die Freizeit.';
}
export const reichweite = art => WEITE[art] || 0;
/** Plan für eine Straße zwischen zwei Städten: Linie, Kosten, Brücken oder ein Grund, warum es nicht geht */
export function wegplan(st, land, d, a, b) {
  if (a.i === b.i) return { grund: 'Wähle eine zweite Stadt.' }; if (T.haupt?.zu && (a.haupt || b.haupt)) return { grund: T.haupt.zu }; if (st.wege.some(w => w.a === a.i && w.b === b.i || w.a === b.i && w.b === a.i)) return { grund: 'Diese Städte sind schon verbunden.' }; const weit = { grund: 'Das ist zu weit. Baue über eine Stadt dazwischen.' }; if (Math.hypot(a.x - b.x, a.y - b.y) > WEG_MAX - 2) return weit;
  const l = land.pfad(a.x, a.y, b.x, b.y); if (!l) return { grund: 'Hier findet sich kein Weg.' }; if (land.zuviel(l)) return { grund: land.zuviel(l) }; const L = laenge(l); if (L > WEG_MAX) return weit; const br = land.bruecken(l); return { l, laenge: L, bruecken: br.length, kosten: { geld: Math.ceil(L * 1.5), beton: Math.ceil(L) + br.reduce((s, x) => s + (x >= 5 ? 15 : 6), 0) } };
}
export function ausbau(st, land, d, o) { const a = AUSBAU[o.st + 1]; if (!a) return null; const j = d.je.get(o.i), n = st.orte.filter(p => !p.haupt && p.st > o.st).length - [3, 0, 0][o.st], m = 1 + 0.05 * Math.max(0, n) * (o.st + 1); return { ...a, kosten: Object.fromEntries(Object.entries(a.kosten).map(([g, k]) => [g, Math.round(k * m)])), grund: o.ew < a.ew ? `Dafür müssen hier ${a.ew.toLocaleString('de-DE')} Menschen leben.` : o.st && !j.wege ? 'Die Stadt braucht zuerst eine Fernstraße.' : o.st === 1 && !j.strom ? 'Dafür braucht es ein Kraftwerk in der Nähe.' : null }; }

/** Eine Handlung ausführen. Gibt { fehler } oder { ok, … } zurück. */
export function handle(st, land, h) {
  const d = rechne(st, land), nein = fehler => ({ fehler }), da = i => d.orte.find(o => o.i === i);
  if (h.t === 'bau') {
    const { art, f } = h; if (!ART[art] || art === 'weg' || !st.frei.includes(art)) return nein('Das geht noch nicht.'); const g = warumNicht(st, land, d, art, f); if (g) return nein(g); const k = kosten(st, art); if (!reicht(st, k)) return nein('Dafür fehlt noch etwas.'); const o = stadtBei(land, d, art, f); zahle(st, k);
    if (art === 'see') { const b = st.bauten.find(b => b.f === f); b.art = 'see'; b.neu = st.monat; notiz(st, 'Ein alter Tagebau läuft voll Wasser und wird Badesee.'); return { ok: true, bau: b, name: o?.name }; }
    const [x, y] = land.mitte(f), b = { i: st.nr++, art, f, x, y, neu: st.monat }; if (FABRIK[art] || art === 'neubau') b.o = o?.i; if (art === 'tagebau') st.stat.doerfer++; st.bauten.push(b);
    if (art === 'neubau' && !st.bauten.some(q => q !== b && q.o === b.o && q.art === art)) notiz(st, `${o.name} bekommt ein Neubaugebiet.`); if (/tagebau|kraftwerk|talsperre|kali|chemie|stahl|hafen/.test(art)) notiz(st, T.notiz?.[art]?.(o?.name) || { stahl: `Ein Stahlwerk geht in Betrieb${o ? `, in der Nähe von ${o.name}` : ''}.`, chemie: `Ein Chemiewerk geht in Betrieb${o ? `, in der Nähe von ${o.name}` : ''}.`, kali: `Ein Kalischacht geht in Betrieb${o ? `, in der Nähe von ${o.name}` : ''}.`, tagebau: `Ein neuer Tagebau reißt die Erde auf${o ? `, in der Nähe von ${o.name}` : ''}. Ein Dorf verschwindet.`, kraftwerk: `Ein Kraftwerk geht ans Netz${o ? `, in der Nähe von ${o.name}` : ''}.`, talsperre: T.wasser?.notiz || 'Eine Talsperre staut Trinkwasser.' }[art]); return { ok: true, bau: b, name: o?.name, k: o?.k };
  }
  if (h.t === 'weg') { const a = d.knoten.find(o => o.i === h.a), b = d.knoten.find(o => o.i === h.b); if (!a || !b || !st.frei.includes('weg')) return nein('Das geht noch nicht.'); const p = wegplan(st, land, d, a, b); if (p.grund) return nein(p.grund); if (!reicht(st, p.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, p.kosten); st.wege.push({ i: st.nr++, a: a.i, b: b.i, l: p.l, br: p.bruecken }); return { ok: true, plan: p }; }
  if (h.t === 'ausbau') { const o = da(h.i); if (!o) return nein('Das geht hier nicht.'); const a = ausbau(st, land, d, o); if (!a) return nein('Mehr geht nicht.'); if (a.grund) return nein(a.grund); if (!reicht(st, a.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, a.kosten); o.st++; st.stat.ausbau++; notiz(st, [, `${o.name} bekommt eine Kaufhalle und eine Poliklinik.`, `${o.name} wird mit Fernwärme geheizt.`, `${o.name} hat ein neues Stadtzentrum.`][o.st]); return { ok: true, ort: o }; }
  if (h.t === 'gebiet') { const p = gebietpreis(st), g = h.g; if (!GEBIETE[g] || st.gebiete.includes(g) || !p || !st.frei.includes('gebiet')) return nein('Das geht noch nicht.'); if (d.neubau < p.ew) return nein(`Dafür müssen ${p.ew.toLocaleString('de-DE')} Menschen in neuen Wohnungen leben.`); if (st.gut.geld < p.geld) return nein('Dafür fehlt noch Geld.'); st.gut.geld -= p.geld; st.gebiete.push(g); notiz(st, T.teil ? T.text.gebietda(GEBIETE[g].name) : `Du planst jetzt auch für den ${GEBIETE[g].name}.`); return { ok: true }; }
  if (h.t === 'abriss') { const i = st.bauten.findIndex(b => b.i === h.i); if (i < 0 || /tagebau|see/.test(st.bauten[i].art)) return nein('Das lässt sich nicht abreißen.'); zahle(st, Object.fromEntries(Object.entries(ART[st.bauten[i].art].kosten).map(([g, n]) => [g, Math.floor(n / 2)])), 1); st.bauten.splice(i, 1); return { ok: true }; }
  if (h.t === 'kauf') { const n = MENGEN.includes(h.n) ? h.n : 20, p = KAUF[h.g] * n / 20; if (!p || !st.frei.includes('kauf')) return nein('Das geht noch nicht.'); if (st.gut.geld < p) return nein('Dafür fehlt noch Geld.'); if (st.gut[h.g] + n > speicher(d)) return nein('Das Lager ist voll.'); st.gut.geld -= p; st.gut[h.g] += n; return { ok: true }; }
  if (h.t === 'wahl') return antworte(st, d, EREIGNISSE, h.w); return nein('Unbekannt.');
}
export const gebietpreis = st => GEBIET_PREIS[st.gebiete.length] || null;

/** So viel passt in die Lager; was darüber hinausgeht, wird verkauft */
export const speicher = d => 300 + 25 * d.staedte;
/** Ein Monat vergeht. Gibt Meldungen zurück: { art, text, f } */
export function monat(st, land) {
  if (st.offen) return []; let d = rechne(st, land); const M = [], sag = (art, text, mehr) => M.push({ art, text, ...mehr }), S = speicher(d), X = st.extra; st.monat++; for (const g of GUETER) st.gut[g] = Math.max(0, st.gut[g] + d.jahr[g] / 12); for (const g of ['kohle', 'beton', 'waren']) if (st.gut[g] > S) { st.gut.geld += (st.gut[g] - S) * VERKAUF[g]; st.gut[g] = S; }
  for (const [g, t] of [['kohle', 'Die Kohle ist aus, die Betriebe laufen nur halb. ' + (ART.tagebau ? 'Eröffne einen Tagebau.' : 'Baue einen Hafen oder kaufe welche.')], ['waren', 'Die Regale sind leer, die Menschen werden unzufrieden. Baue einen Betrieb.']]) if (st.fehlt.includes(g)) { if (st.gut[g] > 8) st.fehlt = st.fehlt.filter(x => x !== g); } else if (st.gut[g] <= 0 && d.jahr[g] < 0) { st.fehlt.push(g); sag('schlecht', t); }
  // Zufriedene bleiben und holen Verwandte nach, Unzufriedene gehen fort. Bis zum Mauerbau ist das leichter.
  for (const o of d.orte) { const j = d.je.get(o.i); if (j.laune >= 50) { if (o.ew < j.wohnen) o.ew = Math.min(j.wohnen, o.ew * (1 + (j.laune - 45) / 1e5) + (j.wohnen - o.ew) * 0.004); } else o.ew = Math.max(300, o.ew * (1 - (55 - j.laune) / 100 * 0.008 * (X.mauer && !X.herbst ? 0.3 : 1))); o.alt *= 1 - 0.006 / 12; }
  for (const o of d.haupt) o.ew = einwohnerUm(T.haupt.pop || land.k.orte.find(p => p.id === o.k).pop, jahrzahl(0) + (st.monat + AB) / 12);
  X.laune = Math.abs(X.laune) < 0.15 ? 0 : X.laune - Math.sign(X.laune) * 0.15;
  for (const b of d.bauten) if (b.art === 'tagebau' && st.monat - b.neu === DAUER) { sag('', 'Ein Tagebau ist leer. Zurück bleibt ein Loch, daraus kann ein Badesee werden.', { f: b.f }); notiz(st, 'Ein Tagebau ist leer.'); }
  for (const z of ZEITTAFEL) if (z.am === st.monat) { z.tu?.(st); notiz(st, z.text); sag('zeit', z.text); }
  d = rechne(st, land); pruefeAuftrag(st, d, land, AUFTRAEGE, sag); pruefeEreignis(st, d, land, EREIGNISSE, sag); return M;
}

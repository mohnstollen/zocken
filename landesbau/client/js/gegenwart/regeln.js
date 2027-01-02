// Spielregeln für die Gegenwart: neue Arbeit, sanierte Städte, Seen statt Tagebauen, Strom aus Wind und Sonne. Ohne Grafik und ohne Browser.
import { AB, AUFTRAEGE, EREIGNISSE, FLUTORTE, GEBIETE, HALDEN, KRAFTWERKE, PRODUKT, TAGEBAUE, TEXTE as T, ZEITTAFEL, am, jahrzahl } from './inhalt.js';
import { feld } from '../karte.js';
import { FERN, Revier, antworte, einwohnerUm, hauptstadt, jahreszeit, klemme, laenge, notiz, pruefeAuftrag, pruefeEreignis, reicht, wohntNah, zahle } from '../spiel/kern.js';
export { AB, am, jahrzahl, klemme, laenge, reicht };

export const GUETER = ['geld', 'strom', 'wissen'], KASSE = 'geld', MONAT = 3, datum = m => `${jahreszeit(m + AB)} ${jahrzahl(m)}`;
export const STUFEN = T.stufen || ['Stadt mit grauen Häusern', 'Sanierte Stadt', 'Stadt mit schnellem Internet', 'Moderne Großstadt'];
/** Baukosten je Werkzeug; Autobahnen rechnen je Feld */
export const ART = {
  gewerbe: { name: 'Gewerbepark', knopf: 'Gewerbe', kosten: { geld: 40 }, kurz: 'neue Arbeitsplätze', tipp: 'Tippe auf ein Feld vor einer Stadt, mit Abstand zu den Häusern.' },
  see: { name: 'Badesee', kosten: { geld: 50 }, kurz: 'aus einem leeren Tagebau', tipp: 'Tippe auf einen leeren Tagebau. Er läuft voll Wasser.' },
  weg: { name: 'Autobahn', kosten: { geld: 4 }, kurz: 'verbindet zwei Städte', tipp: 'Tippe auf die erste Stadt.' },
  institut: { name: 'Forschungsinstitut', knopf: 'Institut', kosten: { geld: 65 }, kurz: 'sammelt Wissen', tipp: 'Tippe auf ein Feld bei einer Stadt mit mindestens 12.000 Menschen. Der Kreis zeigt, welchen Fabriken es hilft.' },
  werk: { name: 'Moderne Fabrik', knopf: 'Fabrik', kosten: { geld: 110, wissen: 30 }, kurz: 'viel Arbeit, braucht Wissen', tipp: 'Tippe auf ein Feld vor einer Stadt, mit Abstand zu den Häusern.' },
  wind: { name: 'Windpark', knopf: 'Wind', kosten: { geld: 60, wissen: 5 }, kurz: 'sauberer Strom', tipp: 'Tippe auf ein freies Feld mit Abstand zu den Städten. Auf Bergen weht mehr Wind.' },
  kultur: { name: 'Museum', kosten: { geld: 50 }, kurz: 'Ausflüge und Kultur', tipp: 'Tippe auf ein Feld nah an einer Stadt. Der Kreis zeigt, wer hinkommt.' },
  deich: { name: 'Hochwasserschutz', knopf: 'Schutzmauer', kosten: { geld: 45 }, kurz: 'hält den Fluss draußen', tipp: 'Leuchtende Felder: Hier fließt ein Fluss an einer gefährdeten Stadt vorbei.' },
  sonne: { name: 'Solarpark', knopf: 'Sonne', kosten: { geld: 40, wissen: 15 }, kurz: 'Strom ohne Rauch', tipp: 'Tippe auf ein freies Feld. In leeren Tagebauen ist auch Platz.' },
};
/** Was dieses Land anders begründet oder benennt */
const W = T.grund || {}, N = T.posten || {};
// Ein Land kann Werkzeuge anders nennen oder eigene mitbringen
for (const [art, t] of Object.entries(T.art)) if (t) ART[art] = { ...ART[art], ...t }; else delete ART[art];
export const AUSBAU = [null,
  { kosten: { geld: 45 }, ew: 3000, name: 'Häuser sanieren' },
  { kosten: { geld: 150, wissen: 50 }, ew: 14000, name: 'Schnelles Internet und neue Bahnen' },
  { kosten: { geld: 400, wissen: 150 }, ew: 55000, name: `${T.bahn} und neue Mitte` }];
/** Weitere Regionen verdient man sich mit neuer Arbeit (ew: Menschen, die davon leben) */
export const GEBIET_PREIS = [null, ...T.gebietab.map((ew, i) => ({ geld: [120, 260, 420][i], ew }))];
/** Was eine Anlage im Jahr bringt und braucht */
export const FABRIK = { gewerbe: { geld: 5, strom: -2 }, werk: { geld: 14, strom: -7 }, institut: { wissen: 15, geld: -3 }, kraftwerk: { strom: T.kraft }, wind: { strom: 20 }, sonne: { strom: 15 }, seewind: { strom: 50 } };
/** Je Ausbaustufe: Ertrag und Menschen, die von einem Gewerbepark leben. Eine moderne Fabrik gibt doppelt so vielen Arbeit. */
export const STAERKE = [1, 1.2, 1.5, 1.9], ARBEIT = [5000, 9000, 15000, 24000], KRAFTWERKER = T.kraftwerker ?? 9000;
export const KAUF = { strom: 14, wissen: 30 }, MENGEN = [20, 100], OHNE_STRASSE = 0.75, UMBRUCH = 48, FLUTZEIT = 24;
const WEITE = { kultur: 3.5, see: 6, park: 6, institut: 7, deich: 3, aue: 8 }, NAH = 4.5, WEG_MAX = 21, STAEDTISCH = /gewerbe|werk/, VERKAUF = { strom: 0.3, wissen: 0.2 };
/** So weit reichen Staub und Rauch */
export const SCHMUTZ = { tagebau: 2.5, kraftwerk: 4.5, halde: 2.5 };
export const haeuser = ew => klemme(Math.round(Math.sqrt(ew) * 0.2), 4, 150), radius = o => Math.sqrt(haeuser(o.ew)) * 0.19, plaetze = o => Math.min(10, 1 + Math.floor(Math.sqrt(o.ew) / 85));
/** Wird in diesem Tagebau nicht mehr gefördert? */
export const leer = (st, b) => b.art === 'tagebau' && (b.kw ? !st.bauten.some(q => q.kw === b.kw && q.art === 'kraftwerk') : st.monat >= b.bis);

export class Land extends Revier {
  constructor(karte) {
    super(karte, GEBIETE, 'g', []); const nah = (o, L) => L.some(l => { for (let i = 0; i + 3 < l.length; i += 2) { const a = l[i + 2] - l[i], b = l[i + 3] - l[i + 1], t = klemme(((o.x - l[i]) * a + (o.y - l[i + 1]) * b) / (a * a + b * b || 1), 0, 1); if (Math.hypot(l[i] + a * t - o.x, l[i + 1] + b * t - o.y) < Math.max(1.5, radius({ ew: o.pop ? einwohnerUm(o.pop, 1990) : 0 }) + 0.7)) return true; } return false; });
    /** Städte, an denen 1990 schon eine Autobahn vorbeiführt */
    this.autobahn = new Set(T.anschluss || karte.orte.filter(o => nah(o, [...karte.d.autobahn.d, ...karte.d.autobahn.zu])).map(o => o.id));
    /** Lage der alten Tagebaue, Kraftwerke und Halden */
    this.erbe = [...KRAFTWERKE.map(e => ({ ...e, art: 'kraftwerk', kw: e.k })), ...TAGEBAUE.map(e => ({ ...e, art: 'tagebau' })), ...HALDEN.map(e => ({ ...e, art: 'halde' }))].map(e => { const s = e.see && karte.d.see.find(s => s.n === e.see), [x, y] = s ? [s.x, s.y] : feld(e.lon, e.lat); return { ...e, f: this.fest(x, y) }; }); if (T.haupt) this.nachbarland(GEBIETE);
  }
  /** Felder bis zur Ostsee, höchstens 12 */
  zurSee(f) {
    if (!this.ufernah) { const n = this.ufernah = new Uint8Array(this.drin.length).fill(12); let L = [...n.keys()].filter(g => this.meer?.[g] === 2); for (const g of L) n[g] = 0; for (let e = 1; e < 12 && L.length; e++) { const M = []; for (const g of L) for (const q of this.um(g, 1)) if (n[q] === 12) { n[q] = e; M.push(q); } L = M; } }
    return this.ufernah[f];
  }
}

// ---------- Spielstand ----------
export function neu(land, seed = Math.floor(Math.random() * 1e9)) {
  const st = { v: 1, id: Math.random().toString(36).slice(2, 10), seed, monat: 0, gut: { geld: 130, strom: 90, wissen: 0 }, gebiete: [0], frei: ['gewerbe'], orte: [], bauten: [], wege: [], gerodet: [], auftrag: 0, funde: [], sucher: [], chronik: [], offen: null, naechst: 26, nr: 1, extra: { laune: 0, filter: 0, rettung: 0, heute: 0 }, stat: { ausbau: 0, seen: 0, parks: 0 }, fehlt: [], gesehen: [], sieg: 0 };
  for (const o of land.k.orte) if (o.ep.includes('g') && !o.punkt && !T.ohne.includes(o.id)) { const ew = einwohnerUm(o.pop, 1990); st.orte.push({ i: st.nr++, k: o.id, name: o.name, f: land.fest(o.x, o.y), x: +o.x.toFixed(2), y: +o.y.toFixed(2), st: 0, ew, alt: Math.round(ew * 0.85), nass: -99 }); }
  for (const e of land.erbe) { const [x, y] = land.mitte(e.f), b = { i: st.nr++, art: e.art, f: e.f, x, y, neu: -200, name: e.art === 'tagebau' ? e.titel || `Tagebau ${e.name}` : e.name }; if (e.kw) b.kw = e.kw; else if (e.art === 'tagebau') b.bis = e.bis; else b.park = e.park; if (e.art === 'tagebau') b.see = e.see || `Badesee ${e.name}`; else if (e.art === 'kraftwerk') { const o = [...st.orte].sort((p, q) => land.weit(p.f, e.f) - land.weit(q.f, e.f))[0]; b.o = o.i; } st.bauten.push(b); }
  if (T.haupt) st.orte.push(hauptstadt(land, T.haupt.ort, 'g', st.nr++, 1990));
  notiz(st, T.beginn); return st;
}

/** Zufriedenheit einer Stadt von 0 bis 100: Arbeit 40, Häuser 20, Freizeit 15, saubere Luft 15, Autobahn 10 */
export function zufrieden(st, o, j) {
  const arbeit = 40 * klemme((j.arbeit / o.ew - 0.35) / 0.6, 0, 1) * (st.fehlt.includes('strom') ? 0.7 : 1), haus = 20 * [0.35, 0.85, 1, 1][o.st] * (nass(st, o) ? 0.3 : 1), luft = 15 * (j.dreck ? st.extra.filter ? 0.7 : 0.25 : 1);
  return klemme(arbeit + haus + (j.freizeit ? 15 : 0) + luft + (j.wege ? 10 : 0) + st.extra.laune, 5, 98);
}
/** Noch vom Hochwasser beschädigt? */
export const nass = (st, o) => st.monat - o.nass < FLUTZEIT;
/** Alles, was sich aus dem Spielstand ergibt: Autobahnen, Arbeit, Zufriedenheit, Erträge je Jahr */
export function rechne(st, land) {
  const mein = f => st.gebiete.includes(land.gebiet[f]) && !land.tabu?.[f], wald = f => land.wald0[f] === 1, orte = st.orte.filter(o => !o.haupt && mein(o.f)), haupt = st.orte.filter(o => o.haupt), knoten = haupt.length ? [...orte, ...haupt] : orte, bauten = st.bauten.filter(b => mein(b.f)), voll = new Map(), je = new Map(), finde = new Map(knoten.map(o => [o.i, o])), nah = (arten, f) => bauten.some(b => arten.includes(b.art) && land.weit(b.f, f) <= WEITE[b.art]);
  for (const o of st.orte) voll.set(o.f, o); for (const b of st.bauten) voll.set(b.f, b);
  for (const o of knoten) je.set(o.i, { wege: land.autobahn.has(o.k) ? 1 : 0, fabriken: 0, max: plaetze(o), neu: 0, kohle: 0, geld: 0, wissen: nah(['institut'], o.f), freizeit: nah(['kultur', 'see', 'park'], o.f), flut: FLUTORTE.includes(o.k), schutz: nah(['deich', 'aue'], o.f), dreck: bauten.some(b => SCHMUTZ[b.art] && !leer(st, b) && land.weit(b.f, o.f) <= SCHMUTZ[b.art]) });
  const wege = st.wege.filter(w => finde.has(w.a) && finde.has(w.b)), handel = new Map(), P = { steuern: 0, firmen: 0, gaeste: 0, forschung: 0, pflege: 0, strasse: 0, kohle: 0, sauber: 0, haushalt: 0, betrieb: 0, wissen: 0 }, mangel = st.fehlt.includes('strom') ? 0.5 : 1; for (const w of wege) { for (const i of [w.a, w.b]) je.get(i).wege++; handel.set(w.i, Math.sqrt(finde.get(w.a).ew) + Math.sqrt(finde.get(w.b).ew)); P.strasse -= 0.06 * laenge(w.l); }
  let ew = 0, arbeit = 0; for (const o of orte) { ew += o.ew; P.steuern += o.ew / 9000; P.haushalt -= o.ew / 36000; }
  const ertrag = new Map(); for (const b of bauten) {
    const o = finde.get(b.o), j = o && je.get(o.i), F = FABRIK[b.art], e = {}; ertrag.set(b.i, e);
    if (!F) { const v = { kultur: -1, deich: -1, see: 5, park: 5, aue: 2 }[b.art]; if (v) { e.geld = v; P[v > 0 ? 'gaeste' : 'pflege'] += v; } continue; }
    if (b.art === 'kraftwerk') { e.strom = F.strom; P.kohle += F.strom; e.arbeit = KRAFTWERKER; if (j) j.kohle += KRAFTWERKER; continue; }
    if (/wind|sonne/.test(b.art)) { e.strom = F.strom * (b.art === 'wind' ? windig(land, b.f) : 1); P.sauber += e.strom; continue; }
    if (b.art === 'institut') { e.wissen = F.wissen; e.geld = F.geld; P.wissen += F.wissen; P.forschung += F.geld; continue; } if (!o) continue;
    const kraft = (j.wege ? 1 : OHNE_STRASSE) * STAERKE[o.st] * mangel * (b.art === 'werk' && j.wissen ? 1.3 : 1); e.arbeit = ARBEIT[o.st] * (b.art === 'werk' ? 2 : 1); e.geld = F.geld * kraft; e.strom = F.strom * STAERKE[o.st] * mangel; j.neu += e.arbeit; if (b.art === 'werk') j.fabriken++; j.geld += e.geld; P.firmen += e.geld; P.betrieb += e.strom;
  }
  let laune = 0; for (const o of orte) { const j = je.get(o.i); j.pendler = j.wege && haupt[0] && land.weit(o.f, haupt[0].f) <= T.haupt.weit ? Math.round(o.ew * T.haupt.pendler) : 0; j.arbeit = o.alt + j.neu + j.kohle + j.pendler; j.laune = zufrieden(st, o, j); laune += j.laune * o.ew; arbeit += Math.min(j.neu, o.ew); }
  const posten = { geld: [['Steuern', P.steuern], ['Firmen und Fabriken', P.firmen], [T.gaeste, P.gaeste], ['Forschung', P.forschung], [N.pflege || 'Museen und Schutzmauern', P.pflege], [N.strasse || 'Autobahnen erhalten', P.strasse]], strom: [[N.kohle || 'Kohlekraftwerke', P.kohle], ['Wind und Sonne', P.sauber], ['Häuser und Bahnen', P.haushalt], ['Firmen und Fabriken', P.betrieb]], wissen: [['Institute', P.wissen]] }, jahr = {}; for (const g of GUETER) { posten[g] = posten[g].filter(p => Math.round(p[1])); jahr[g] = posten[g].reduce((s, p) => s + p[1], 0); }
  return { mein, wald, orte, haupt, knoten, bauten, voll, acker: { has: f => !wald(f) }, je, wege, handel, ertrag, posten, jahr, ew: Math.round(ew), arbeit: Math.round(arbeit), laune: ew ? laune / ew : 0, sauber: Math.round(100 * P.sauber / (P.sauber + P.kohle || 1)), staedte: orte.filter(o => o.st).length, angebunden: orte.filter(o => je.get(o.i).wege).length };
}
export const ort = (st, k) => st.orte.find(o => o.k === k);
/** Auf den Bergen weht mehr Wind, und am Meer auch */
export const windig = (land, f) => 0.8 + Math.max(klemme(land.hoch[f] / (T.windhoch || 1000), 0, 0.8), T.kueste ? 0.8 * klemme(1.1 - land.zurSee(f) / 9, 0, 1) : 0);

// ---------- Bauen ----------
/** Jede weitere Anlage derselben Art kostet etwas mehr */
export function kosten(st, art) { const n = st.bauten.filter(b => b.art === art).length, m = 1 + ({ gewerbe: 0.03, werk: 0.05, institut: 0.14, wind: 0.05, sonne: 0.05, seewind: 0.1 }[art] || 0.07) * n; return Object.fromEntries(Object.entries(ART[art].kosten).map(([g, k]) => [g, Math.round(k * m)])); }
const rand = o => radius(o) + FERN;
/** Die Stadt, zu der ein Bau auf diesem Feld gehört. Ein Gewerbepark kommt zuerst der Stadt zugute, die Arbeit braucht. */
export function stadtBei(land, d, art, f) {
  const [x, y] = land.mitte(f), innen = STAEDTISCH.test(art); let b = null, bd = 1e9; for (const o of d.orte) { const e = Math.hypot(o.x - x, o.y - y), j = d.je.get(o.i); if (e > (innen ? rand(o) : NAH) || art === 'werk' && j.fabriken >= j.max || art === 'institut' && o.ew < 12000) continue; const w = innen ? e - radius(o) + 2 * Math.min(1, j.arbeit / o.ew) : e - radius(o) / 2; if (w < bd) { bd = w; b = o; } } return b;
}
const zuNah = (st, land, art, f, r) => st.bauten.some(b => b.art === art && land.weit(b.f, f) < r);
/** Darf hier gebaut werden? null = ja, sonst der Grund */
export function warumNicht(st, land, d, art, f) {
  if (!land.drin[f]) return 'Das liegt außerhalb.'; if (land.tabu?.[f]) return T.haupt.tabu; if (!d.mein(f)) return 'Hier planst du noch nicht.'; if (art === 'seewind') return land.meer?.[f] !== 2 ? 'Diese Windräder stehen im Meer. Tippe auf die Ostsee.' : d.voll.get(f) ? 'Hier steht schon etwas.' : land.um(f, 2).some(g => land.drin[g] && land.meer[g] !== 2) ? 'Zu nah am Strand. Baue weiter draußen im Meer.' : zuNah(st, land, 'seewind', f, 2) ? 'Zu nah am nächsten Windpark.' : null; if (land.see[f] === 2) return land.nass0(f); const da = d.voll.get(f), loch = da?.art === 'tagebau';
  if (art === 'park') return da?.art === 'halde' ? null : T.halde?.nur || 'Ein Landschaftspark entsteht nur auf einer alten Halde.';
  if (art === 'see' || art === 'sonne' && loch) return !loch ? T.loch.nur : leer(st, da) ? null : da.kw ? 'Hier wird Kohle gefördert, solange das Kraftwerk läuft.' : T.loch.noch(jahrzahl(da.bis)); if (da) return 'Hier steht schon etwas.'; const [x, y] = land.mitte(f), dicht = r => d.orte.some(o => Math.hypot(o.x - x, o.y - y) < radius(o) + r);
  if (art === 'deich') return !T.ueberall && !land.fluss[f] && !(T.kueste && land.meer[f]) ? W.deich || 'Eine Schutzmauer gehört an einen Fluss.' : zuNah(st, land, 'deich', f, 1.5) ? W.deichda || 'Hier steht schon eine Schutzmauer.' : d.orte.some(o => FLUTORTE.includes(o.k) && land.weit(o.f, f) <= 2.5) ? null : 'Hier liegt keine gefährdete Stadt.';
  if (art === 'aue') return land.fluss[f] < 3 ? 'Ein Auwald braucht einen großen Fluss.' : dicht(1) ? 'Hier wohnen Menschen. Im Auwald steht manchmal das Wasser.' : zuNah(st, land, 'aue', f, 5) ? 'Zu nah am nächsten Auwald.' : null;
  if (d.wald(f) && !STAEDTISCH.test(art)) return 'Hier steht Wald.'; if (art === 'wind') return dicht(1.3) ? 'Zu nah an einer Stadt. Windräder brauchen Abstand.' : zuNah(st, land, 'wind', f, 1.5) ? 'Zu nah am nächsten Windpark.' : null; if (art === 'sonne') return dicht(0.3) ? 'Hier stehen Häuser.' : null;
  if (art === 'kultur') return d.orte.some(o => land.weit(o.f, f) <= WEITE.kultur) ? null : 'Zu weit weg von der nächsten Stadt.'; if (art === 'institut' && zuNah(st, land, 'institut', f, 3)) return 'Zu nah am nächsten Institut.'; if (STAEDTISCH.test(art)) { const n = wohntNah(land, st.orte, radius, f); if (n) return n; } if (stadtBei(land, d, art, f)) return null;
  if (art === 'institut') return 'Ein Institut braucht eine Stadt mit 12.000 Menschen in der Nähe.'; const o = d.orte.find(o => Math.hypot(o.x - x, o.y - y) <= rand(o)); return o ? `${o.name} ist zu klein für noch eine Fabrik.` : 'Zu weit weg von der nächsten Stadt.';
}
const tsd = n => (Math.round(n / 100) * 100).toLocaleString('de-DE');
/** Kurze Vorschau, was ein Bau hier bringt */
export function vorschau(st, land, d, art, f) {
  const o = stadtBei(land, d, art, f), j = o && d.je.get(o.i), orte = r => d.orte.filter(o => land.weit(o.f, f) <= r), namen = l => l.length > 2 ? `${l[0].name}, ${l[1].name} und ${l.length - 2} weitere` : l.map(o => o.name).join(' und '), nach = l => [...l].sort((a, b) => b.ew - a.ew);
  if (STAEDTISCH.test(art)) { const n = ARBEIT[o.st] * (art === 'werk' ? 2 : 1), fehlt = o.ew - j.arbeit; return `Arbeit für ${tsd(n)} Menschen in ${o.name}, Familien mitgezählt. ${fehlt > 0 ? `Dort fehlt sie für ${tsd(fehlt)}.` : 'Dort ist schon genug da.'}${art === 'werk' && PRODUKT[o.k] ? ` Aus ${o.name} kommt: ${PRODUKT[o.k]}.` : ''}${j.wege ? '' : ' Mit einer Autobahn käme mehr Geld herein.'}`; }
  if (art === 'park') { const n = nach(orte(WEITE.park).filter(o => !d.je.get(o.i).freizeit)); return `Hier entsteht: ${d.voll.get(f).park}. Die Luft wird sauber.${n.length ? ` Freizeit für ${namen(n)}.` : ' Der Park lockt Gäste an.'}`; }
  if (art === 'see') { const n = nach(orte(WEITE.see).filter(o => !d.je.get(o.i).freizeit)); return `Hier entsteht: ${d.voll.get(f).see}. ${n.length ? `Freizeit für ${namen(n)}.` : 'Er lockt Gäste an.'}`; }
  if (art === 'institut') { const n = nach(orte(WEITE.institut)); return `${FABRIK.institut.wissen} Wissen im Jahr. Moderne Fabriken in ${namen(n)} verdienen ein Drittel mehr.`; }
  if (art === 'seewind') return `${FABRIK.seewind.strom} Strom im Jahr. Hier draußen weht der Wind fast immer.`;
  if (art === 'wind') { const s = Math.round(FABRIK.wind.strom * windig(land, f)); return `${s} Strom im Jahr. ${s >= 24 ? W.wind || 'Hier oben weht kräftiger Wind.' : s >= 20 ? 'Hier weht ordentlich Wind.' : T.windtipp || 'Weiter oben im Bergland wäre es mehr.'}`; } if (art === 'sonne') return `${FABRIK.sonne.strom} Strom im Jahr.${d.voll.get(f) ? ` ${T.loch.keinsee}` : ''}`;
  if (art === 'aue') { const n = nach(orte(WEITE.aue).filter(o => d.je.get(o.i).flut && !d.je.get(o.i).schutz)); return `Steigt der Fluss, breitet er sich hier aus.${n.length ? ` Das schützt ${namen(n)}.` : ' Alle Städte in der Nähe sind schon geschützt.'}`; }
  if (art === 'deich') { const n = nach(orte(WEITE.deich).filter(o => d.je.get(o.i).flut && !d.je.get(o.i).schutz)); return n.length ? `Schützt ${namen(n)}, wenn ${W.steigt || 'der Fluss steigt'}.` : 'Die Stadt ist schon geschützt.'; }
  const n = nach(orte(WEITE[art]).filter(o => !d.je.get(o.i).freizeit)); return n.length ? `Freizeit für ${namen(n)}: Dort werden die Menschen zufriedener.` : 'Hier haben schon alle Städte etwas für die Freizeit.';
}
export const reichweite = art => WEITE[art] || 0;
/** Plan für eine Autobahn zwischen zwei Städten: Linie, Kosten, Brücken oder ein Grund, warum es nicht geht */
export function wegplan(st, land, d, a, b) {
  if (a.i === b.i) return { grund: 'Wähle eine zweite Stadt.' }; if (st.wege.some(w => w.a === a.i && w.b === b.i || w.a === b.i && w.b === a.i)) return { grund: 'Diese Städte sind schon verbunden.' }; const weit = { grund: 'Das ist zu weit. Baue über eine Stadt dazwischen.' }; if (Math.hypot(a.x - b.x, a.y - b.y) > WEG_MAX - 2) return weit;
  const l = land.pfad(a.x, a.y, b.x, b.y); if (!l) return { grund: 'Hier findet sich kein Weg.' }; if (land.zuviel(l)) return { grund: land.zuviel(l) }; const L = laenge(l); if (L > WEG_MAX) return weit; const br = land.bruecken(l); return { l, laenge: L, bruecken: br.length, kosten: { geld: Math.ceil(L * ART.weg.kosten.geld) + br.reduce((s, x) => s + (x >= 5 ? 20 : 8), 0) } };
}
export function ausbau(st, land, d, o) { const a = AUSBAU[o.st + 1]; if (!a) return null; const j = d.je.get(o.i), n = st.orte.filter(p => !p.haupt && p.st > o.st).length, m = 1 + 0.04 * n * (o.st + 1); return { ...a, kosten: Object.fromEntries(Object.entries(a.kosten).map(([g, k]) => [g, Math.round(k * m)])), grund: o.ew < a.ew ? `Dafür müssen hier ${a.ew.toLocaleString('de-DE')} Menschen leben.` : o.st && !j.wege ? 'Die Stadt braucht zuerst eine Autobahn.' : o.st === 2 && !j.wissen ? 'Dafür braucht es ein Forschungsinstitut in der Nähe.' : null }; }

/** Eine Handlung ausführen. Gibt { fehler } oder { ok, … } zurück. */
export function handle(st, land, h) {
  const d = rechne(st, land), nein = fehler => ({ fehler }), da = i => d.orte.find(o => o.i === i);
  if (h.t === 'bau') {
    const { art, f } = h; if (!ART[art] || art === 'weg' || !st.frei.includes(art)) return nein('Das geht noch nicht.'); const g = warumNicht(st, land, d, art, f); if (g) return nein(g); const k = kosten(st, art); if (!reicht(st, k)) return nein('Dafür fehlt noch etwas.'); const o = stadtBei(land, d, art, f); zahle(st, k);
    const loch = d.voll.get(f); if (loch?.art === 'halde') { const n = loch.name; Object.assign(loch, { art, neu: st.monat, name: loch.park }); st.stat.parks++; notiz(st, `${n}: ${T.halde?.notiz || 'Alles wird zugedeckt und begrünt. Hier entsteht ein Park.'}`); return { ok: true, bau: loch, name: loch.name }; }
    if (loch) { const n = loch.name; loch.art = art; loch.neu = st.monat; delete loch.kw; delete loch.bis; if (art === 'see') { loch.name = loch.see; st.stat.seen++; notiz(st, T.loch.see(n)); } else { loch.name = undefined; notiz(st, T.loch.sonne(n)); } return { ok: true, bau: loch, name: loch.name }; }
    const [x, y] = land.mitte(f), b = { i: st.nr++, art, f, x, y, neu: st.monat }; if (STAEDTISCH.test(art) || art === 'institut') b.o = o.i; st.bauten.push(b);
    if (/werk|institut/.test(art)) notiz(st, art === 'werk' ? `In ${o.name} öffnet eine moderne Fabrik.` : `In ${o.name} öffnet ein Forschungsinstitut.`); if (/wind|sonne/.test(art) && st.bauten.filter(b => b.art === art).length === 1) notiz(st, { wind: 'Der erste Windpark dreht sich.', sonne: 'Der erste Solarpark liefert Strom.', seewind: 'Draußen in der Ostsee dreht sich der erste Windpark.' }[art]); if (art === 'aue') notiz(st, 'Ein Deich rückt ins Land zurück. Der Fluss bekommt wieder einen Auwald.'); return { ok: true, bau: b, name: o?.name, k: o?.k };
  }
  if (h.t === 'weg') { const [a, b] = [h.a, h.b].map(i => d.knoten.find(o => o.i === i)); if (!a || !b || !st.frei.includes('weg')) return nein('Das geht noch nicht.'); const p = wegplan(st, land, d, a, b); if (p.grund) return nein(p.grund); if (!reicht(st, p.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, p.kosten); st.wege.push({ i: st.nr++, a: a.i, b: b.i, l: p.l, br: p.bruecken }); return { ok: true, plan: p }; }
  if (h.t === 'ausbau') { const o = da(h.i); if (!o || !st.frei.includes('stadt')) return nein('Das geht hier nicht.'); const a = ausbau(st, land, d, o); if (!a) return nein('Mehr geht nicht.'); if (a.grund) return nein(a.grund); if (!reicht(st, a.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, a.kosten); o.st++; o.nass = -99; st.stat.ausbau++; notiz(st, [, `${o.name} streicht seine grauen Häuser bunt.`, `${o.name} bekommt schnelles Internet und neue Bahnen.`, `${o.name} hat eine ${T.bahn} und eine neue Mitte.`][o.st]); return { ok: true, ort: o }; }
  if (h.t === 'gebiet') { const p = gebietpreis(st), g = h.g; if (!GEBIETE[g] || st.gebiete.includes(g) || !p || !st.frei.includes('gebiet')) return nein('Das geht noch nicht.'); if (d.arbeit < p.ew) return nein(`Dafür müssen ${p.ew.toLocaleString('de-DE')} Menschen von neuer Arbeit leben.`); if (st.gut.geld < p.geld) return nein('Dafür fehlt noch Geld.'); st.gut.geld -= p.geld; st.gebiete.push(g); notiz(st, `Du planst jetzt auch hier: ${GEBIETE[g].name}.`); return { ok: true }; }
  if (h.t === 'abriss') { const i = st.bauten.findIndex(b => b.i === h.i && d.mein(b.f)), b = st.bauten[i]; if (!b || /tagebau|see|halde|park/.test(b.art)) return nein('Das lässt sich nicht abreißen.'); st.bauten.splice(i, 1); if (b.art === 'kraftwerk') { notiz(st, `Das ${b.name} geht vom Netz.`); return { ok: true, aus: b.name }; } zahle(st, Object.fromEntries(Object.entries(ART[b.art].kosten).map(([g, n]) => [g, Math.floor(n / 2)])), 1); return { ok: true }; }
  if (h.t === 'kauf') { const n = MENGEN.includes(h.n) ? h.n : 20, p = KAUF[h.g] * n / 20; if (!p || !st.frei.includes('kauf')) return nein('Das geht noch nicht.'); if (st.gut.geld < p) return nein('Dafür fehlt noch Geld.'); if (st.gut[h.g] + n > speicher(d)) return nein('Der Speicher ist voll.'); st.gut.geld -= p; st.gut[h.g] += n; return { ok: true }; }
  if (h.t === 'wahl') return antworte(st, d, EREIGNISSE, h.w); return nein('Unbekannt.');
}
export const gebietpreis = st => GEBIET_PREIS[st.gebiete.length] || null;

/** So viel passt in die Speicher; was darüber hinausgeht, wird verkauft */
export const speicher = d => 300 + 20 * d.staedte;
/** Ein Monat vergeht. Gibt Meldungen zurück: { art, text, f } */
export function monat(st, land) {
  if (st.offen) return []; let d = rechne(st, land); const M = [], sag = (art, text, mehr) => M.push({ art, text, ...mehr }), S = speicher(d), X = st.extra; st.monat++; for (const g of GUETER) st.gut[g] = Math.max(0, st.gut[g] + d.jahr[g] / 12); for (const g of ['strom', 'wissen']) if (st.gut[g] > S) { st.gut.geld += (st.gut[g] - S) * VERKAUF[g]; st.gut[g] = S; }
  if (st.fehlt.includes('strom')) { if (st.gut.strom > 8) st.fehlt = []; } else if (st.gut.strom <= 0 && d.jahr.strom < 0) { st.fehlt.push('strom'); sag('schlecht', 'Der Strom reicht nicht, die Fabriken laufen nur halb. Baue Windparks oder kaufe Strom.'); }
  // Die alten Betriebe schließen in den ersten vier Jahren schnell, danach langsam. Wer Arbeit findet, bleibt oder kommt zurück.
  for (const o of st.orte) if (!o.haupt) o.alt *= 1 - (st.monat <= UMBRUCH ? X.rettung ? 0.0105 : 0.0125 : 0.0004);
  for (const o of d.orte) { const j = d.je.get(o.i); if (j.laune >= 50) { if (o.ew < j.arbeit) o.ew = Math.min(j.arbeit, o.ew * (1 + (j.laune - 45) / 1e5) + (j.arbeit - o.ew) * 0.002); } else o.ew = Math.max(300, o.ew * (1 - (55 - j.laune) / 100 * 0.006)); }
  // Wo noch niemand plant, ziehen die Menschen langsam fort
  for (const o of st.orte) if (!o.haupt && !d.mein(o.f)) o.ew = Math.max(300, o.ew * (1 - (st.monat <= 240 ? 0.0009 : 0.0002)));
  for (const o of d.haupt) o.ew = einwohnerUm(land.k.orte.find(p => p.id === o.k).pop, 1990 + (st.monat + AB) / 12);
  X.laune = Math.abs(X.laune) < 0.15 ? 0 : X.laune - Math.sign(X.laune) * 0.15;
  for (const b of d.bauten) if (b.art === 'tagebau' && b.bis === st.monat) { sag('', T.loch.leer(b.name), { f: b.f }); notiz(st, `${b.name} wird stillgelegt.`); }
  for (const z of ZEITTAFEL) if (z.am === st.monat) { z.tu?.(st); notiz(st, z.text); sag('zeit', z.text); }
  d = rechne(st, land); pruefeAuftrag(st, d, land, AUFTRAEGE, sag); pruefeEreignis(st, d, land, EREIGNISSE, sag); return M;
}

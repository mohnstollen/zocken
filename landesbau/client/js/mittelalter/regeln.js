// Spielregeln fürs Mittelalter: Land, Wirtschaft, Bauen, Zeit. Ohne Grafik und ohne Browser,
// damit Tests (und später ein Server für mehrere Leute) dieselben Regeln benutzen können.
import { feld } from '../karte.js';
import { AUFTRAEGE, EREIGNISSE, ERZ, GEBIETE, NAMEN, START, TEXTE as T } from './inhalt.js';
import { Grund, antworte, jahreszeit, klemme, laenge, notiz, pruefeAuftrag, pruefeEreignis, reicht, zahle, zufall } from '../spiel/kern.js';
export { klemme, laenge, reicht };

export const GUETER = ['nahrung', 'holz', 'stein', 'silber'];
export const STUFEN = ['Dorf', 'Stadt', 'Stadt mit Mauer', 'Große Stadt'];
/** Baukosten je Werkzeug; Wege rechnen je Feld */
export const ART = {
  dorf: { name: 'Dorf', kosten: { nahrung: 30, holz: 25, silber: 8 }, kurz: 'Menschen und Äcker', tipp: 'Tippe auf ein helles Feld. Viele Äcker ringsum sind gut.' },
  roden: { name: 'Roden', kosten: { nahrung: 8 }, gibt: { holz: 15 }, kurz: 'Wald wird Acker, bringt Holz', tipp: 'Tippe auf ein Waldfeld am Waldrand.' },
  forst: { name: 'Holzfäller', kosten: { holz: 10, silber: 15 }, kurz: 'jedes Jahr Holz', tipp: 'Tippe auf ein Feld mit viel Wald ringsum.' },
  weg: { name: 'Weg', kosten: { holz: 2, silber: 1 }, kurz: 'verbindet zwei Orte', tipp: 'Tippe auf den ersten Ort.' },
  erz: { name: 'Erzsucher', kosten: { silber: 15 }, kurz: 'findet Silber und Zinn', tipp: 'Schicke den Sucher ins Bergland. Er meldet auch Spuren.' },
  mine: { name: 'Bergwerk', kosten: { holz: 40, stein: 10, silber: 30 }, kurz: 'nur auf einem Fund', tipp: 'Tippe auf einen Erzfund.' },
  stein: { name: 'Steinbruch', kosten: { holz: 25, silber: 20 }, kurz: 'jedes Jahr Stein', tipp: 'Stein gibt es im Hügelland und Gebirge.' },
  burg: { name: 'Burg', kosten: { holz: 30, stein: 50, silber: 45 }, kurz: 'schützt Orte und Wege', tipp: 'Tippe auf ein Feld. Der Kreis zeigt den Schutz.' },
  kloster: { name: 'Kloster', kosten: { holz: 40, stein: 45, silber: 50 }, kurz: 'bessere Ernte, rodet Wald', tipp: 'Klöster brauchen Abstand voneinander.' },
  muehle: { name: 'Mühle', kosten: { holz: 25, stein: 10, silber: 15 }, kurz: 'mehr Nahrung am Fluss', tipp: 'Tippe auf ein Feld am Fluss in der Nähe von Äckern.' },
};
// Ein Land kann Werkzeuge anders nennen, weglassen (null) oder eigene mitbringen
for (const [art, t] of Object.entries(T.art)) if (t) ART[art] = { ...ART[art], ...t }; else delete ART[art];
export const AUSBAU = [null,
  { kosten: { holz: 50, stein: 30, silber: 40 }, ew: 300, name: 'Stadtrecht verleihen' },
  { kosten: { holz: 40, stein: 100, silber: 60 }, ew: 1400, name: 'Stadtmauer bauen' },
  { kosten: { holz: 80, stein: 160, silber: 150 }, ew: 3500, name: 'Zur großen Stadt ausbauen' }];
export const GEBIET_PREIS = [null, ...T.gebietab.map((ew, i) => ({ silber: 160 * (i + 1), ew }))];
export const ERNTE = 4.6, HAENDLER = [0, 2, 3, 4];
export const SALZHOLZ = 8, LADUNG = 14;
/** Beim Händler: 20 Stück kosten so viel Silber */
export const MENGEN = [20], KAUF = { nahrung: 12, holz: 18, stein: 28 };
/** Ein Siedehaus gibt es nur bei Solquellen; es bringt viel Silber und verbrennt jedes Jahr Holz */
const WAID = 9, SALZ = 15, FISCH = 12, KORN = 16, FERN = T.fern ?? 6, WEITE = { burg: 7, mauer: 5, muehle: 2.6, kloster: 3.6 }, PLATZ = [0, 2000, 5000, 12000], WEG_MAX = 17;

/** Das Land mit allem, was im Mittelalter zählt: Boden, Stein, Erz, alte Straßen */
export class Land extends Grund {
  constructor(karte, epoche) {
    super(karte, GEBIETE, 'm'); const k = karte, { W, H } = this, n = W * H; this.gut = new Float32Array(n); this.steinig = new Uint8Array(n); this.nass = new Uint8Array(n);
    const reich = T.gutboden.map(([a, b, u, v, r]) => [...feld(a, b), u, v, r]), steine = T.steinorte.map(([a, b, r]) => [...feld(a, b), r]);
    for (let f = 0; f < n; f++) if (this.drin[f]) { const [cx, cy] = this.mitte(f), m = this.hoch[f]; this.nass[f] = this.fluss[f] || this.see[f] || this.um(f, 1).some(t => this.fluss[t] || this.see[t]) ? 1 : 0; this.gut[f] = klemme((T.grundboden ?? 1.2) - (m - 130) / 720 - (T.sand?.(cx, cy) ? 0.2 : 0) + (reich.some(([x, y, u, v, r]) => Math.hypot((cx - x) * u, (cy - y) * v) < r) ? 0.25 : 0) - (this.wald0[f] && m < 180 ? 0.3 : 0), 0.3, 1.3); this.steinig[f] = m >= T.steinhoehe || T.lehm && this.nass[f] || steine.some(([x, y, r]) => Math.hypot(cx - x, cy - y) < r) ? 1 : 0; }
    this.erz = ERZ.map(e => { const [x, y] = feld(e.lon, e.lat); return { ...e, f: Math.floor(y) * W + Math.floor(x) }; });
    this.alt = this.altwege(epoche, id => !k.orte.find(o => o.id === id).ep.includes('m')); this.stadtnamen = k.orte.filter(o => !o.ep.includes('m') && !o.punkt && o.erst && !T.ohne.includes(o.id));
  }
  boden(f) { const g = this.gut[f]; return g >= 1.1 ? 'sehr gut' : g >= 0.85 ? 'gut' : g >= 0.6 ? 'mittel' : 'karg'; }
}

// ---------- Spielstand ----------
export function neu(land, seed = Math.floor(Math.random() * 1e9)) {
  const st = { v: 1, id: Math.random().toString(36).slice(2, 10), seed, monat: 0, gut: { nahrung: 110, holz: 70, stein: 15, silber: 80 }, gebiete: [0], frei: ['dorf', 'roden'], orte: [], bauten: [], wege: [], gerodet: [], auftrag: 0, funde: [], sucher: [], chronik: [], offen: null, naechst: 20, nr: 1, extra: { mine: 0 }, stat: { roden: 0, dorf: 0, weg: 0, erz: 0 }, gesehen: [], sieg: 0 };
  for (const [id, stufe, ew] of START.orte) { const o = land.k.orte.find(o => o.id === id); st.orte.push({ i: st.nr++, k: id, name: o.namen?.m || o.name, f: land.fest(o.x, o.y), x: +o.x.toFixed(2), y: +o.y.toFixed(2), st: stufe, ew }); }
  for (const [name, lon, lat, ew] of START.doerfer) { const [x, y] = feld(lon, lat); st.orte.push({ i: st.nr++, name, f: Math.floor(y) * land.W + Math.floor(x), x: +x.toFixed(2), y: +y.toFixed(2), st: 0, ew }); }
  for (const id of START.kloester) { const o = land.k.orte.find(o => o.id === id); st.bauten.push({ i: st.nr++, k: id, art: 'kloster', name: o.namen?.m || o.name, f: Math.floor(o.y) * land.W + Math.floor(o.x), x: +o.x.toFixed(2), y: +o.y.toFixed(2) }); }
  for (const id of START.burgen || []) { const o = land.k.orte.find(o => o.id === id), g = Math.floor(o.y) * land.W + Math.floor(o.x); st.bauten.push({ i: st.nr++, k: id, art: 'burg', name: o.name, f: land.drin[g] ? g : land.um(g, 1).find(f => land.drin[f]), x: +o.x.toFixed(2), y: +o.y.toFixed(2) }); }
  const nr = id => id ? st.orte.find(o => o.k === id)?.i : 0; for (const w of land.alt) st.wege.push({ i: st.nr++, n: w.n, a: nr(w.a) ?? 0, b: nr(w.b) ?? 0, l: w.l.map(v => +v.toFixed(2)) });
  notiz(st, T.beginn); return st;
}
export const datum = m => `${jahreszeit(m)} ${jahrzahl(m)}`, jahrzahl = m => (T.jahr ?? 1200) + Math.floor(m / 12), KASSE = 'silber', AB = 0;

/** Alles, was sich aus dem Spielstand ergibt: Äcker, Schutz, Handel, Erträge je Jahr */
export function rechne(st, land) {
  const mein = f => st.gebiete.includes(land.gebiet[f]), gerodet = new Set(st.gerodet), wald = f => land.wald0[f] === 1 && !gerodet.has(f), orte = st.orte.filter(o => mein(o.f)), bauten = st.bauten.filter(b => mein(b.f)), voll = new Map(), acker = new Map(), je = new Map();
  for (const o of st.orte) voll.set(o.f, o); for (const b of st.bauten) voll.set(b.f, b);
  for (const o of orte) for (const f of land.um(o.f, 1)) { if (wald(f) || voll.has(f) || !mein(f) || land.see[f] === 2) continue; const v = acker.get(f); if (!v || land.weit(o.f, f) < land.weit(v.f, f) - 0.01) acker.set(f, o); }
  const kl = bauten.filter(b => b.art === 'kloster'), mu = bauten.filter(b => b.art === 'muehle'), nah = (l, f, r) => l.some(b => land.weit(b.f, f) <= r), wehr = [...bauten.filter(b => b.art === 'burg').map(b => [b.f, WEITE.burg]), ...orte.filter(o => o.st >= 2 || /burg|dom/.test(bau(land, o))).map(o => [o.f, WEITE.mauer])], sicher = f => wehr.some(([w, r]) => land.weit(w, f) <= r);
  const wege = st.wege.filter(w => [w.a, w.b].every(i => !i || orte.some(o => o.i === i)) && (w.a || w.b)), P = { nahrung: [0, 0], holz: 0, stein: 0, steuer: 0, handel: 0, mine: 0, fern: 0, burg: 0, waid: 0, salz: 0, sud: 0, fisch: 0, korn: 0, schiff: 0 }, finde = new Map(st.orte.map(o => [o.i, o]));
  for (const o of orte) je.set(o.i, { acker: 0, ernte: 0, wege: 0, handel: 0, sicher: sicher(o.f), muehle: nah(mu, o.f, WEITE.muehle), kloster: nah(kl, o.f, WEITE.kloster), platz: 0 });
  for (const [f, o] of acker) { const j = je.get(o.i); j.acker++; j.ernte += land.gut[f] * ERNTE; }
  const handel = new Map(), nutzt = new Map(), L = []; for (const w of wege) { const a = finde.get(w.a), b = finde.get(w.b), lang = laenge(w.l); for (const o of [a, b]) if (o) je.get(o.i).wege++; if (!a || !b) { handel.set(w.i, FERN); P.fern += FERN; continue; } if (!a.st || !b.st) { handel.set(w.i, 0); continue; } const s = sicher(a.f) && sicher(b.f), v = (2 + 0.11 * Math.sqrt(Math.min(a.ew, b.ew)) * Math.min(lang, 14) / 7) * (s ? 1 : 0.6); L.push([v, w, a, b]); }
  // Jede Stadt kann nur begrenzt viele Handelswege nutzen: die besten zählen
  for (const [v, w, a, b] of L.sort((p, q) => q[0] - p[0])) { const na = nutzt.get(a) || 0, nb = nutzt.get(b) || 0; if (na >= HAENDLER[a.st] || nb >= HAENDLER[b.st]) { handel.set(w.i, 0); continue; } nutzt.set(a, na + 1); nutzt.set(b, nb + 1); handel.set(w.i, v); P.handel += v; for (const o of [a, b]) { const j = je.get(o.i); j.handel += v / 2; j.nutzt = (j.nutzt || 0) + 1; } }
  let ew = 0; for (const o of orte) { const j = je.get(o.i); j.ernte *= (j.muehle ? 1.25 : 1) * (j.kloster ? 1.15 : 1) * Math.min(1, o.ew / Math.max(1, 45 * j.acker)); j.isst = o.ew / 40; P.nahrung[0] += j.ernte; P.nahrung[1] -= j.isst; P.steuer += o.ew * (o.st ? 0.005 : 0.0025); j.platz = o.st ? PLATZ[o.st] : 160 + 55 * j.acker; ew += o.ew; if (bau(land, o).includes('silber')) P.mine += 28; }
  const ertrag = new Map(); for (const b of bauten) { let v = 0; if (b.art === 'forst') P.holz += v = 2 * land.um(b.f, 1).filter(wald).length; else if (b.art === 'stein') P.stein += v = 14; else if (b.art === 'mine') P.mine += v = land.erz.find(e => e.id === b.erz).ertrag + 4 * st.extra.mine; else if (b.art === 'burg') P.burg -= v = 3; else if (b.art === 'waid') P.waid += v = WAID * land.gut[b.f]; else if (b.art === 'saline') { P.salz += v = SALZ; P.sud -= SALZHOLZ; } else if (b.art === 'kietz') P.fisch += v = FISCH; else if (b.art === 'hafen') { P.korn += v = KORN; P.schiff -= LADUNG; } ertrag.set(b.i, v); }
  const posten = { nahrung: [['Ernte', P.nahrung[0]], ['Fische', P.fisch], ['Essen', P.nahrung[1]], ['Korn für die Schiffe', P.schiff]], holz: [['Holzfäller', P.holz], ['Feuer der Salzsieder', P.sud]], stein: [[T.brueche || 'Steinbrüche', P.stein]], silber: [['Steuern', P.steuer], ['Handel auf den Wegen', P.handel], ['Fernhandel', P.fern], ['Bergwerke', P.mine], ['Waid', P.waid], ['Salz', P.salz], [T.schiffe || 'Kornhandel', P.korn], ['Burgen erhalten', P.burg]] }, jahr = {}; for (const g of GUETER) { posten[g] = posten[g].filter(p => Math.round(p[1])); jahr[g] = posten[g].reduce((s, p) => s + p[1], 0); }
  return { mein, wald, orte, bauten, voll, acker, je, wege, handel, sicher, ertrag, posten, jahr, ew: Math.round(ew), staedte: orte.filter(o => o.st).length };
}
/** Überlieferte Bauwerke eines Ortes, z. B. 'dom mauer' */
export const bau = (land, o) => o.k ? (land.kb ||= new Map(land.k.orte.map(q => [q.id, q.bau?.m || '']))).get(o.k) : '';

// ---------- Bauen ----------
export function kosten(st, art) { const k = { ...ART[art].kosten }; if (art === 'dorf') k.silber += 2 * st.stat.dorf; return k; }
/** Darf hier gebaut werden? null = ja, sonst der Grund */
export function warumNicht(st, land, d, art, f) {
  if (!land.drin[f]) return 'Das liegt außerhalb.'; if (!d.mein(f)) return 'Dieses Gebiet gehört noch nicht dazu.'; if (d.voll.has(f)) return 'Hier steht schon etwas.'; if (land.see[f] === 2) return land.nass0(f); const um = land.um(f, 1), hafen = () => st.bauten.some(b => b.art === 'hafen' && land.weit(b.f, f) < 6) ? `Zu nah am nächsten ${ART.hafen.name}.` : d.orte.some(o => o.st && d.je.get(o.i).wege && land.weit(o.f, f) <= 3.2) ? null : 'In der Nähe fehlt eine Stadt mit einem Weg.';
  if (art === 'roden') return !d.wald(f) ? 'Hier ist kein Wald.' : um.some(t => !d.wald(t)) ? null : 'Rode vom Waldrand aus.';
  if (art === 'dorf') { if (d.wald(f)) return 'Hier steht Wald. Rode ihn zuerst.'; if (st.orte.some(o => Math.max(Math.abs(o.f % land.W - f % land.W), Math.abs(Math.floor(o.f / land.W) - Math.floor(f / land.W))) < 2)) return 'Zu nah am nächsten Ort.'; return aecker(land, d, f).length < 2 ? 'Zu wenig freies Ackerland ringsum.' : null; }
  if (art === 'forst') return um.filter(d.wald).length < 3 ? 'Zu wenig Wald ringsum.' : null; if (art === 'stein') return land.steinig[f] ? null : T.keinstein || 'Hier liegt kein guter Stein.';
  if (art === 'muehle') return !land.fluss[f] ? 'Eine Mühle braucht einen Fluss.' : d.orte.some(o => land.weit(o.f, f) <= WEITE.muehle && !d.je.get(o.i).muehle) ? null : 'Kein Ort in der Nähe, der eine Mühle braucht.';
  if (art === 'kloster') return st.bauten.some(b => b.art === 'kloster' && land.weit(b.f, f) < 6) ? 'Zu nah am nächsten Kloster.' : null; if (art === 'erz') return land.hoch[f] < T.erzhoehe ? 'Suche weiter oben im Bergland.' : st.sucher.length ? 'Der Sucher ist noch unterwegs.' : null;
  if (art === 'waid') return d.wald(f) ? 'Hier steht Wald. Rode ihn zuerst.' : land.gut[f] < 0.85 ? 'Waid braucht besseren Boden.' : st.bauten.some(b => b.art === 'waid' && land.weit(b.f, f) < 3) ? 'Zu nah am nächsten Waidfeld.' : d.orte.some(o => o.st && land.weit(o.f, f) <= 4.3) ? null : 'In der Nähe fehlt eine Stadt, die den Waid verkauft.';
  if (art === 'saline') return d.wald(f) ? 'Hier steht Wald. Rode ihn zuerst.' : !(T.solquellen || []).some(([a, b]) => { const [x, y] = feld(a, b), [p, q] = land.mitte(f); return Math.hypot(p - x, q - y) < 1.5; }) ? 'Hier gibt es kein salziges Wasser.' : st.bauten.some(b => b.art === 'saline' && land.weit(b.f, f) < 1.5) ? 'Zu nah am nächsten Siedehaus.' : null;
  if (art === 'kietz') return !land.fluss[f] && !land.see[f] ? 'Fischer brauchen einen See oder Fluss.' : st.bauten.some(b => b.art === 'kietz' && land.weit(b.f, f) < 3) ? `Zu nah am nächsten ${ART.kietz.name}.` : d.bauten.some(b => b.art === 'burg' && land.weit(b.f, f) <= 3.2) || d.orte.some(o => (o.st || /burg|dom/.test(bau(land, o))) && land.weit(o.f, f) <= 3.2) ? null : 'In der Nähe fehlt eine Burg oder Stadt.';
  if (art === 'hafen') return T.kueste ? land.meer?.[f] !== 1 ? 'Koggen brauchen das Meer.' : hafen() : land.fluss[f] < 2 ? 'Kähne brauchen einen großen Fluss.' : hafen();
  if (art === 'mine') return st.funde.some(id => land.erz.find(e => e.id === id).f === f) ? null : 'Hier wurde kein Erz gefunden.'; return null;
}
export const aecker = (land, d, f) => land.um(f, 1).filter(t => !d.wald(t) && !d.voll.has(t) && d.mein(t) && land.see[t] !== 2 && (!d.acker.has(t) || land.weit(d.acker.get(t).f, t) > land.weit(f, t)));
/** Kurze Vorschau, was ein Bau hier bringt */
export function vorschau(st, land, d, art, f) {
  if (art === 'dorf') { const a = aecker(land, d, f), e = a.reduce((s, t) => s + land.gut[t] * ERNTE, 0); return `Boden: ${land.boden(f)}. ${a.length} Äcker geben später bis zu ${Math.round(e)} Nahrung im Jahr.`; } if (art === 'roden') return `Boden: ${land.boden(f)}. Bringt sofort 15 Holz.`;
  if (art === 'forst') return `${2 * land.um(f, 1).filter(d.wald).length} Holz im Jahr.`; if (art === 'stein') return `14 ${T.gutname?.stein || 'Stein'} im Jahr.`; if (art === 'kietz') return `${FISCH} Nahrung im Jahr, bei jedem Wetter.`; if (art === 'hafen') return `${KORN} Silber im Jahr. Verschifft ${LADUNG} Nahrung.`; if (art === 'mine') return `${land.erz.find(e => e.f === f)?.ertrag} Silber im Jahr.`;
  if (art === 'burg') { const n = d.orte.filter(o => !d.je.get(o.i).sicher && land.weit(o.f, f) <= WEITE.burg).length; return `Schützt ${n} ${n === 1 ? 'Ort' : 'Orte'} neu. Kostet 3 Silber im Jahr.`; } if (art === 'muehle') return `${d.orte.filter(o => land.weit(o.f, f) <= WEITE.muehle).map(o => o.name).join(', ')}: ein Viertel mehr Ernte.`;
  if (art === 'kloster') { const n = d.orte.filter(o => land.weit(o.f, f) <= WEITE.kloster).length; return `Bessere Ernte für ${n} ${n === 1 ? 'Ort' : 'Orte'}. Die Mönche roden jedes Jahr ein Feld.`; } if (art === 'erz') return 'Dauert zwei Monate.'; if (art === 'waid') return `${Math.round(WAID * land.gut[f])} Silber im Jahr.`; if (art === 'saline') return `${SALZ} Silber im Jahr. Verbrennt ${SALZHOLZ} Holz.`; return '';
}
export const reichweite = art => WEITE[art] || 0;
/** Plan für einen Weg zwischen zwei Orten: Linie, Kosten, Brücken oder ein Grund, warum es nicht geht */
export function wegplan(st, land, d, a, b) {
  if (a.i === b.i) return { grund: 'Wähle einen zweiten Ort.' }; if (st.wege.some(w => w.a === a.i && w.b === b.i || w.a === b.i && w.b === a.i)) return { grund: 'Diese Orte sind schon verbunden.' }; if (Math.hypot(a.x - b.x, a.y - b.y) > WEG_MAX - 2) return { grund: 'Das ist zu weit. Baue über einen Ort dazwischen.' };
  const l = land.pfad(a.x, a.y, b.x, b.y); if (!l) return { grund: 'Hier findet sich kein Weg.' }; if (land.zuviel(l)) return { grund: land.zuviel(l) }; const L = laenge(l), br = land.bruecken(l), stein = br.reduce((s, x) => s + (x >= 5 ? 14 : 6), 0); if (L > WEG_MAX) return { grund: 'Das ist zu weit. Baue über einen Ort dazwischen.' };
  return { l, laenge: L, bruecken: br.length, kosten: { holz: Math.ceil(L * 2), ...(stein ? { stein } : {}), silber: Math.ceil(L) } };
}
export function ausbau(st, land, d, o) { const a = AUSBAU[o.st + 1]; if (!a) return null; const j = d.je.get(o.i); return { ...a, grund: o.ew < a.ew ? `Dafür müssen hier ${a.ew.toLocaleString('de-DE')} Menschen leben.` : !j.wege ? 'Der Ort braucht zuerst einen Weg.' : null }; }

/** Name für ein neues Dorf: ein echter späterer Ort in der Nähe oder ein typischer Dorfname */
export function dorfname(st, land, f) {
  const [x, y] = land.mitte(f), da = new Set(st.orte.map(o => o.name)); let b = null, bd = 1.7; for (const o of land.stadtnamen) { const e = Math.hypot(o.x - x, o.y - y); if (e < bd && !da.has(o.name)) { bd = e; b = o; } } if (b) return { name: b.name, echt: b.erst[0], id: b.id };
  const [A, B] = land.wald0[f] ? NAMEN.wald : NAMEN.offen; for (let i = 0; i < 200; i++) { const n = A[Math.floor(zufall(st) * A.length)] + B[Math.floor(zufall(st) * B.length)]; if (!da.has(n)) return { name: n }; } return { name: 'Neudorf ' + st.nr };
}

/** Wie viele Häuschen ein Ort zeigt, und wie weit er reicht (in Feldern) */
export const haeuser = ew => Math.round(ew ** 0.42 * 0.55), radius = o => Math.sqrt(haeuser(o.ew)) * 0.19;

/** Eine Handlung ausführen. Gibt { fehler } oder { ok, … } zurück. */
export function handle(st, land, h) {
  const d = rechne(st, land), nein = fehler => ({ fehler }), ort = i => d.orte.find(o => o.i === i);
  if (h.t === 'bau') {
    const { art, f } = h; if (!ART[art] || art === 'weg' || !st.frei.includes(art)) return nein('Das geht noch nicht.'); const g = warumNicht(st, land, d, art, f); if (g) return nein(g); const k = kosten(st, art); if (!reicht(st, k)) return nein('Dafür fehlt noch etwas.'); zahle(st, k); const [x, y] = land.mitte(f);
    if (art === 'roden') { st.gerodet.push(f); zahle(st, ART.roden.gibt, 1); st.stat.roden++; return { ok: true }; } if (art === 'erz') { st.sucher.push({ f, bis: st.monat + 2 }); st.stat.erz++; return { ok: true }; }
    if (art === 'dorf') { const n = dorfname(st, land, f), o = { i: st.nr++, name: n.name, f, x, y, st: 0, ew: 90, neu: st.monat, ...(n.echt ? { echt: n.echt } : {}) }; st.orte.push(o); st.stat.dorf++; notiz(st, `${o.name} wird gegründet.`); return { ok: true, ort: o }; }
    const b = { i: st.nr++, art, f, x, y, neu: st.monat }; if (art === 'mine') { b.erz = land.erz.find(e => e.f === f).id; st.funde = st.funde.filter(i => i !== b.erz); b.name = land.erz.find(e => e.id === b.erz).name; notiz(st, `Das Bergwerk ${b.name} nimmt die Arbeit auf.`); } st.bauten.push(b); if (art === 'burg' || art === 'kloster') notiz(st, `Eine neue ${art === 'burg' ? 'Burg' : 'Klosteranlage'} entsteht.`); return { ok: true, bau: b };
  }
  if (h.t === 'weg') { const a = ort(h.a), b = ort(h.b); if (!a || !b || !st.frei.includes('weg')) return nein('Das geht noch nicht.'); const p = wegplan(st, land, d, a, b); if (p.grund) return nein(p.grund); if (!reicht(st, p.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, p.kosten); st.wege.push({ i: st.nr++, a: a.i, b: b.i, l: p.l, br: p.bruecken }); st.stat.weg++; notiz(st, `Ein Weg verbindet ${a.name} und ${b.name}.`); return { ok: true }; }
  if (h.t === 'ausbau') { const o = ort(h.i); if (!o) return nein('Das geht hier nicht.'); const a = ausbau(st, land, d, o); if (!a) return nein('Mehr geht nicht.'); if (a.grund) return nein(a.grund); if (!reicht(st, a.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, a.kosten); o.st++; notiz(st, o.st === 1 ? `${o.name} wird Stadt.` : o.st === 2 ? `${o.name} bekommt eine Mauer.` : `${o.name} ist jetzt eine große Stadt.`); return { ok: true, ort: o }; }
  if (h.t === 'gebiet') { const p = gebietpreis(st), g = h.g; if (!GEBIETE[g] || st.gebiete.includes(g) || !p || !st.frei.includes('gebiet')) return nein('Das geht noch nicht.'); if (d.ew < p.ew) return nein(`Dafür müssen ${p.ew.toLocaleString('de-DE')} Menschen in deinem Land leben.`); if (st.gut.silber < p.silber) return nein('Dafür fehlt noch Silber.'); st.gut.silber -= p.silber; st.gebiete.push(g); notiz(st, `${GEBIETE[g].name} gehört nun dazu.`); return { ok: true }; }
  if (h.t === 'abriss') { const i = st.bauten.findIndex(b => b.i === h.i && !b.k && b.art !== 'mine'), w = st.wege.findIndex(w => w.i === h.i && !w.n); if (i >= 0) { zahle(st, Object.fromEntries(Object.entries(ART[st.bauten[i].art].kosten).map(([g, n]) => [g, Math.floor(n / 2)])), 1); st.bauten.splice(i, 1); return { ok: true }; } if (w >= 0) { st.wege.splice(w, 1); return { ok: true }; } return nein('Das bleibt stehen.'); }
  if (h.t === 'kauf') { const p = KAUF[h.g]; if (!p || !st.frei.includes('kauf')) return nein('Das geht noch nicht.'); if (st.gut.silber < p) return nein('Dafür fehlt noch Silber.'); if (st.gut[h.g] + 20 > speicher(d)) return nein('Der Speicher ist voll.'); st.gut.silber -= p; st.gut[h.g] += 20; return { ok: true }; }
  if (h.t === 'wahl') return antworte(st, d, EREIGNISSE, h.w);
  return nein('Unbekannt.');
}
export const gebietpreis = st => GEBIET_PREIS[st.gebiete.length] || null;

/** So viel passt in die Speicher; was darüber hinausgeht, kaufen Händler auf (15 für 1 Silber) */
export const speicher = d => 300 + 40 * d.staedte;
/** Ein Monat vergeht. Gibt Meldungen zurück: { art, text, f } */
export function monat(st, land) {
  if (st.offen) return []; let d = rechne(st, land); const M = [], sag = (art, text, mehr) => M.push({ art, text, ...mehr }); st.monat++; for (const g of GUETER) st.gut[g] = Math.max(0, st.gut[g] + d.jahr[g] / 12); const S = speicher(d); for (const g of ['nahrung', 'holz', 'stein']) if (st.gut[g] > S) { st.gut.silber += (st.gut[g] - S) / 15; st.gut[g] = S; } const hunger = st.gut.nahrung <= 0 && d.jahr.nahrung < 0; if (hunger && !st.hunger) sag('schlecht', 'Die Vorräte sind leer. Gründe Dörfer oder baue Mühlen.'); st.hunger = hunger;
  for (const o of d.orte) { const j = d.je.get(o.i); if (hunger) { o.ew = Math.max(60, o.ew * (o.st ? 0.994 : 0.998)); continue; } if (o.ew >= j.platz) { o.ew = Math.max(j.platz, o.ew * 0.997); continue; } o.ew = Math.min(j.platz, o.ew + (o.ew * (o.st ? 0.05 : 0.15) * (1 - o.ew / j.platz) + 12) / 12 * (j.sicher ? 1 : 0.6) * (o.st && !j.wege ? 0.4 : 1)); }
  for (const s of st.sucher.filter(s => s.bis <= st.monat)) sag(...suche(st, land, s.f)); st.sucher = st.sucher.filter(s => s.bis > st.monat);
  if (st.monat % 12 === 3) for (const b of d.bauten) if (b.art === 'kloster') { const z = land.um(b.f, 2).filter(f => d.mein(f) && d.wald(f) && !d.voll.has(f) && land.um(f, 1).some(t => !d.wald(t) || t === b.f)); if (z.length) { const f = z.sort((p, q) => land.weit(p, b.f) - land.weit(q, b.f) || land.gut[q] - land.gut[p])[0]; st.gerodet.push(f); st.gut.holz += 8; } }
  d = rechne(st, land); pruefeAuftrag(st, d, land, AUFTRAEGE, sag); pruefeEreignis(st, d, land, EREIGNISSE, sag);
  return M;
}
const RICHT = ['Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten', 'Norden', 'Nordosten'];
function suche(st, land, f) {
  let b = null, bd = 1e9; for (const e of land.erz) { if (st.funde.includes(e.id) || st.bauten.some(x => x.erz === e.id)) continue; const w = land.weit(e.f, f); if (w < bd) { bd = w; b = e; } }
  if (b && bd <= 2.3 && st.gebiete.includes(land.gebiet[b.f])) { st.funde.push(b.id); notiz(st, `${b.was} gefunden: ${b.name}.`); return ['fund', b.text, { f: b.f, titel: `${b.was} bei ${b.name}!` }]; }
  if (b && bd <= 11) { const w = Math.round(Math.atan2(Math.floor(b.f / land.W) - Math.floor(f / land.W), b.f % land.W - f % land.W) / Math.PI * 4 + 8) % 8, fremd = !st.gebiete.includes(land.gebiet[b.f]); return ['info', `Glitzernde Steine im Bach! Die Spur führt ${bd < 5 ? 'ein kurzes Stück' : 'weiter'} nach ${RICHT[w]}${fremd ? ', aus deinem Gebiet hinaus' : ''}.`, { f }]; }
  return ['info', 'Der Sucher hat hier kein Erz gefunden.', { f }];
}

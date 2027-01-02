// Spielregeln für die Industriezeit: Eisenbahn, Kohle, Fabriken und wachsende Städte. Ohne Grafik und ohne Browser.
import { feld } from '../karte.js';
import { AUFTRAEGE, EREIGNISSE, GEBIETE, KOHLE, SCHAETZUNG, TEXTE as T } from './inhalt.js';
import { FERN, Revier, antworte, einwohnerUm, hauptstadt, jahreszeit, klemme, laenge, notiz, pruefeAuftrag, pruefeEreignis, reicht, wohntNah, zahle } from '../spiel/kern.js';
export { klemme, laenge, reicht };

export const GUETER = ['geld', 'kohle', 'eisen', 'ziegel'], KASSE = 'geld';
export const STUFEN = T.stufen || ['Kleinstadt', 'Industriestadt', 'Stadt mit Gaslicht', 'Großstadt'];
/** Baukosten je Werkzeug; Strecken rechnen je Feld */
export const ART = {
  weg: { name: 'Eisenbahn', kosten: { geld: 2, eisen: 1.5 }, kurz: 'verbindet zwei Städte', tipp: 'Tippe auf die erste Stadt.' },
  weberei: { name: 'Weberei', kosten: { geld: 40, ziegel: 15 }, kurz: 'Arbeit und Geld', tipp: 'Tippe auf ein Feld vor einer Stadt, mit Abstand zu den Häusern. Am Fluss läuft sie mit Wasserkraft.' },
  zeche: { name: 'Zeche', kosten: { geld: 45, eisen: 10, ziegel: 10 }, kurz: 'fördert Kohle', tipp: 'Leuchtende Felder: Hier liegt Kohle im Boden.' },
  ziegelei: { name: 'Ziegelei', kosten: { geld: 35 }, kurz: 'brennt Ziegel', tipp: 'Ziegel brennt man aus Lehm, in der Nähe einer Stadt.' },
  eisenwerk: { name: 'Eisenwerk', kosten: { geld: 70, ziegel: 40 }, kurz: 'Schienen und Träger', tipp: 'Tippe auf ein Feld vor einer Stadt, mit Abstand zu den Häusern. Ein Eisenwerk braucht viel Kohle.' },
  maschinen: { name: 'Maschinenfabrik', knopf: 'Maschinenbau', kosten: { geld: 80, eisen: 30, ziegel: 40 }, kurz: 'viel Arbeit, viel Geld', tipp: 'Tippe auf ein Feld vor einer Stadt mit 8.000 Menschen, mit Abstand zu den Häusern.' },
  garten: { name: 'Schrebergärten', kosten: { geld: 30, ziegel: 5 }, kurz: 'Erholung für große Städte', tipp: 'Tippe auf ein Feld nah an einer großen Stadt.' },
  talsperre: { name: 'Talsperre', kosten: { geld: 110, eisen: 20, ziegel: 60 }, kurz: 'sauberes Wasser', tipp: 'Tippe auf ein Flussfeld im Bergland. Der Kreis zeigt, wie weit das Wasser reicht.' },
  ewerk: { name: 'E-Werk', kosten: { geld: 140, eisen: 50, ziegel: 50 }, kurz: 'Strom für die Fabriken', tipp: 'Tippe auf ein Feld. Der Kreis zeigt, wie weit der Strom reicht.' },
};
// Ein Land kann Werkzeuge anders nennen, weglassen (null) oder eigene mitbringen
for (const [art, t] of Object.entries(T.art)) if (t) ART[art] = { ...ART[art], ...t }; else delete ART[art];
const W = T.grund || {};
export const AUSBAU = [null,
  { kosten: { geld: 45, ziegel: 50 }, ew: T.klein ?? 6000, name: 'Arbeiterviertel bauen' },
  { kosten: { geld: 150, eisen: 50, ziegel: 90 }, ew: T.mittel ?? 40000, name: 'Gaslicht und Wasserleitung' },
  { kosten: { geld: 450, eisen: 160, ziegel: 200 }, ew: 100000, name: 'Straßenbahn und Strom' }];
export const GEBIET_PREIS = [null, ...T.gebietab.map((ew, i) => ({ geld: [160, 320, 550, 850][i], ew }))];
/** Was eine Fabrik im Jahr bringt und braucht, und für wie viele Menschen sie Arbeit schafft */
export const FABRIK = { weberei: { geld: 10, kohle: -3, leute: 4000 }, eisenwerk: { eisen: 18, kohle: -7, leute: 6000 }, maschinen: { geld: 22, kohle: -5, eisen: -4, leute: 12000 }, porzellan: { geld: 15, kohle: -4, leute: 4000 }, zucker: { geld: 15, kohle: -4, leute: 4000 }, zeche: { kohle: 26, leute: 4500 }, ziegelei: { ziegel: 18, kohle: -2, leute: 800 }, hafen: { geld: 17, ziegel: -12, leute: 1000 }, ...T.fabrik };
/** Bringt der Hafen Kohle übers Meer, statt Ziegel zu verkaufen? */
export const KOHLENHAFEN = FABRIK.hafen.kohle > 0;
/** Größere Städte haben größere Fabriken: Ertrag und Arbeitsplätze je Stufe */
export const STAERKE = [1, 1.15, 1.4, 1.8], GROSS = [1, 1.6, 3, 6], WOHNEN = T.wohnen || [9000, 60000, 220000, 900000], TEMPO = [1, 1.1, 1.3, 1.6];
/** Beim Händler: 20 Stück kosten so viel Geld */
export const KAUF = { kohle: 14, eisen: 24, ziegel: 16 }, MENGEN = [20, 100];
export const OHNE_BAHN = 0.4;
const WEITE = { garten: 3, talsperre: 8, ewerk: 6, ...T.weite }, NAH = 4.5, WEG_MAX = 21, ENG = 25000;
/** Das Spiel beginnt in Sachsen im Juni 1835, in Thüringen im August 1844 */
export const AB = T.ab, jahrzahl = m => T.jahr + Math.floor((m + AB) / 12), datum = m => `${jahreszeit(m + AB)} ${jahrzahl(m)}`;
/** Wie viele Häuschen eine Stadt zeigt, wie weit sie reicht (in Feldern), wie viele Fabriken sie mit Arbeitern versorgen kann */
export const haeuser = ew => klemme(Math.round(Math.sqrt(ew) * 0.21), 4, 170), radius = o => Math.sqrt(haeuser(o.ew)) * 0.19, plaetze = o => Math.min(10, 1 + Math.floor(Math.sqrt(o.ew) / 70));
const IN_STADT = /weberei|eisenwerk|maschinen|porzellan|zucker|werft/;
/** Was Lärm und Rauch macht, braucht Abstand zu Wohnhäusern */
export const INDUSTRIE = /weberei|zeche|ziegelei|eisenwerk|maschinen|porzellan|zucker|ewerk|werft/;
/** Dafür muss die Stadt groß sein */
const GROSSE = /maschinen|werft/;
/** Bis ans Meer darf es ein Stück weiter sein */
const AM_MEER = /hafen|werft|bad/;
const rand = (o, art) => T.kueste && AM_MEER.test(art) ? radius(o) + FERN + 1.8 : IN_STADT.test(art) ? radius(o) + FERN : Math.max(NAH, radius(o) + FERN);

/** Das Land mit allem, was in der Industriezeit zählt: Kohle, Lehm, Flüsse */
export class Land extends Revier {
  constructor(karte) {
    super(karte, GEBIETE, 'i', KOHLE); this.kanaljahre(); const gut = (T.ruebenland || []).map(([a, b, u, v, r]) => [...feld(a, b), u, v, r]); this.rueben = new Uint8Array(this.W * this.H);
    for (let f = 0; f < this.rueben.length; f++) if (this.drin[f] && !this.wald0[f]) { const [x, y] = this.mitte(f); this.rueben[f] = gut.some(([a, b, u, v, r]) => Math.hypot((x - a) * u, (y - b) * v) < r) ? 1 : 0; }
  }
}

/** Einwohner zu Beginn: die älteste Zählung aus der Zeit, sonst eine Schätzung */
export const damals = o => SCHAETZUNG[o.id] ?? o.pop[Object.keys(o.pop).find(j => j >= 1824 && j <= 1848)];

// ---------- Spielstand ----------
export function neu(land, seed = Math.floor(Math.random() * 1e9)) {
  const st = { v: 1, id: Math.random().toString(36).slice(2, 10), seed, monat: 0, gut: { geld: 150, kohle: 30, eisen: 60, ziegel: 50 }, gebiete: [0], frei: ['weg'], orte: [], bauten: [], wege: [], gerodet: [], auftrag: 0, funde: [], sucher: [], chronik: [], offen: null, naechst: 26, nr: 1, extra: { sozial: 0, messe: 0, luft: 0 }, stat: { ausbau: 0 }, fehlt: [], gesehen: [], sieg: 0 };
  for (const o of land.k.orte) if (o.ep.includes('i') && !o.punkt && !T.ohne.includes(o.id)) { const ew = damals(o); st.orte.push({ i: st.nr++, k: o.id, name: o.namen?.i || o.name, f: land.fest(o.x, o.y), x: +o.x.toFixed(2), y: +o.y.toFixed(2), st: ew > 60000 ? 2 : ew > 8500 ? 1 : 0, ew, ew0: ew }); }
  if (T.haupt) st.orte.push(hauptstadt(land, T.haupt.ort, 'i', st.nr++, T.jahr)); notiz(st, T.beginn); return st;
}

/** Alles, was sich aus dem Spielstand ergibt: Bahnnetz, Arbeit, Wohnungen, Erträge je Jahr */
export function rechne(st, land) {
  const mein = f => st.gebiete.includes(land.gebiet[f]), wald = f => land.wald0[f] === 1, orte = st.orte.filter(o => !o.haupt && mein(o.f)), haupt = st.orte.filter(o => o.haupt), knoten = haupt.length ? [...orte, ...haupt] : orte, bauten = st.bauten.filter(b => mein(b.f)), voll = new Map(), je = new Map(), finde = new Map(knoten.map(o => [o.i, o])), nah = (art, f) => bauten.some(b => b.art === art && land.weit(b.f, f) <= WEITE[art]);
  for (const o of st.orte) voll.set(o.f, o); for (const b of st.bauten) voll.set(b.f, b); for (const o of knoten) je.set(o.i, { wege: 0, fabriken: 0, max: plaetze(o), leute: 0, geld: 0, fahrt: 0, strom: nah('ewerk', o.f), sauber: nah('garten', o.f) || nah('talsperre', o.f) || nah('zucker', o.f), netz: o.i });
  // Bahnnetz: Städte, die miteinander verbunden sind, bekommen dieselbe Nummer
  const wege = st.wege.filter(w => finde.has(w.a) && finde.has(w.b)); for (let neu = true; neu;) { neu = false; for (const w of wege) { const a = je.get(w.a), b = je.get(w.b), n = Math.min(a.netz, b.netz); if (a.netz !== b.netz) { a.netz = b.netz = n; neu = true; } } }
  const handel = new Map(), netz = new Map(), P = { steuer: 0, fahrt: 0, fabrik: 0, messe: 0, strecke: 0, pflege: 0, zeche: 0, verbrauch: 0, ofen: 0, werk: 0, maschine: 0, ziegel: 0, kahn: 0, haupt: 0 }; for (const w of wege) { for (const [p, q] of [[w.a, w.b], [w.b, w.a]]) if (finde.get(p).haupt) { const g = T.haupt.zug * Math.sqrt(finde.get(q).ew); P.haupt += g; je.get(p).geld += g; } for (const i of [w.a, w.b]) je.get(i).wege++; handel.set(w.i, Math.sqrt(finde.get(w.a).ew) + Math.sqrt(finde.get(w.b).ew)); P.strecke -= 0.1 * laenge(w.l); }
  let ew = 0; for (const o of orte) { const j = je.get(o.i); ew += o.ew; P.steuer += o.ew / 5000; if (!j.wege) continue; netz.set(j.netz, (netz.get(j.netz) || 0) + o.ew); P.ofen -= o.ew / 24000; }
  for (const o of haupt) { const j = je.get(o.i); if (j.wege) netz.set(j.netz, (netz.get(j.netz) || 0) + o.ew); }
  for (const o of orte) { const j = je.get(o.i); if (j.wege) P.fahrt += j.fahrt = 0.034 * Math.sqrt(o.ew) * Math.min(1.6, Math.sqrt(netz.get(j.netz) / 5e5)); }
  const ertrag = new Map(), mangel = g => st.fehlt.includes(g) ? 0.5 : 1; for (const b of bauten) {
    const F = FABRIK[b.art]; if (!F) { const v = { garten: -1, talsperre: -4, ewerk: 0 }[b.art]; P.pflege += v; if (b.art === 'ewerk') P.verbrauch -= 8; ertrag.set(b.i, {}); continue; }
    const o = finde.get(b.o); if (!o) continue; const j = je.get(o.i), stadt = IN_STADT.test(b.art), bahn = j.wege ? 1 : OHNE_BAHN, wasser = b.art === 'weberei' && land.fluss[b.f] > 0, voll = bahn * (stadt ? STAERKE[o.st] : 1) * (j.strom ? 1.25 : 1) * (wasser || !(F.kohle < 0) && (b.art === 'zeche' || b.art === 'bad' || KOHLENHAFEN && b.art === 'hafen') ? 1 : mangel('kohle')) * (F.eisen < 0 ? mangel('eisen') : 1) * (F.ziegel < 0 && st.fehlt.includes('ziegel') ? 0 : 1), e = {};
    if (stadt) j.fabriken++; j.leute += F.leute * GROSS[o.st] * bahn; for (const g of GUETER) if (F[g] && !(wasser && g === 'kohle')) e[g] = F[g] * voll; if (e.geld) { e.geld *= 1 + 0.1 * st.extra.messe; j.geld += e.geld; } ertrag.set(b.i, e);
    P.fabrik += e.geld || 0; P.zeche += Math.max(0, e.kohle || 0); P.verbrauch += Math.min(0, e.kohle || 0); P.werk += Math.max(0, e.eisen || 0); P.maschine += Math.min(0, e.eisen || 0); P.ziegel += Math.max(0, e.ziegel || 0); P.kahn += Math.min(0, e.ziegel || 0);
  }
  for (const o of orte) { const j = je.get(o.i); j.arbeit = (o.ew0 * (j.wege ? 1.6 : 1.15) + j.leute) * (j.wege >= 3 ? 1.15 : 1); j.wohnen = WOHNEN[o.st]; j.platz = Math.min(j.arbeit, j.wohnen); j.gesund = o.ew < ENG || j.sauber; }
  const posten = { geld: [['Steuern', P.steuer], ['Fahrkarten und Fracht', P.fahrt], [T.posten?.fabrik || 'Fabriken', P.fabrik], [T.haupt?.posten, P.haupt], ['Strecken erhalten', P.strecke], [T.wasser?.posten || 'Gärten und Talsperren', P.pflege]], kohle: [[T.posten?.zeche || 'Zechen', P.zeche], ['Fabriken', P.verbrauch], ['Züge und Öfen', P.ofen]], eisen: [['Eisenwerke', P.werk], [T.posten?.eisen || 'Maschinenfabriken', P.maschine]], ziegel: [['Ziegeleien', P.ziegel], ['Mit dem Kahn verkauft', P.kahn]] }, jahr = {}; for (const g of GUETER) { posten[g] = posten[g].filter(p => Math.round(p[1])); jahr[g] = posten[g].reduce((s, p) => s + p[1], 0); }
  return { mein, wald, orte, haupt, knoten, bauten, voll, acker: { has: f => !wald(f) }, je, wege, handel, ertrag, posten, jahr, ew: Math.round(ew), staedte: orte.filter(o => o.st).length, bahnhoefe: orte.filter(o => je.get(o.i).wege).length };
}
export const ort = (st, k) => st.orte.find(o => o.k === k);
/** Sind zwei Städte über die Schiene verbunden? */
export const verbunden = (st, d, a, b) => { const p = d.je.get(ort(st, a).i), q = d.je.get(ort(st, b).i); return !!(p && q && p.wege && q.wege && p.netz === q.netz); };

// ---------- Bauen ----------
/** Jede weitere Anlage derselben Art kostet etwas mehr */
export function kosten(st, art) { const n = st.bauten.filter(b => b.art === art).length, m = 1 + (FABRIK[art] ? 0.14 : 0.1) * n; return Object.fromEntries(Object.entries(ART[art].kosten).map(([g, k]) => [g, Math.round(k * m)])); }
/** Die Stadt, zu der ein Bau auf diesem Feld gehört: Fabriken brauchen eine Stadt mit freien Arbeitern am Feld, anderes nur eine in der Nähe */
export function stadtBei(land, d, art, f) {
  const [x, y] = land.mitte(f), fabrik = IN_STADT.test(art); let b = null, bd = 1e9; for (const o of d.orte) { const e = Math.hypot(o.x - x, o.y - y), j = d.je.get(o.i); if (e > rand(o, art) || fabrik && (j.fabriken >= j.max || GROSSE.test(art) && o.ew < 8000)) continue; const w = e - radius(o) - (j.wege ? 0.8 : 0) + (fabrik ? 1.5 * j.fabriken / j.max : 0); if (w < bd) { bd = w; b = o; } } return b;
}
/** Tiefes Wasser für Schiffe: ein großer Fluss. In Ländern an der Küste das Meer, ein Strom oder ein Fluss kurz vor der Mündung. */
export const tief = (land, f) => T.kueste ? land.schiffbar(f) : land.fluss[f] >= 2;
/** Darf hier gebaut werden? null = ja, sonst der Grund */
export function warumNicht(st, land, d, art, f) {
  if (!land.drin[f]) return 'Das liegt außerhalb.'; if (!d.mein(f)) return 'Hier darfst du noch nicht bauen.'; if (d.voll.has(f)) return 'Hier steht schon etwas.'; if (land.see[f] === 2) return land.nass0(f);
  if (art === 'zeche' && land.kohle[f] < 0) return W.zeche || 'Hier liegt keine Kohle.'; if (art === 'ziegelei') { if (d.wald(f)) return 'Hier steht Wald.'; if (land.hoch[f] > 420) return 'Im Gebirge gibt es kaum Lehm.'; }
  if (INDUSTRIE.test(art)) { const n = wohntNah(land, st.orte, radius, f); if (n) return n; }
  if (art === 'talsperre') return !land.fluss[f] && !(T.wasser && land.see[f]) || land.hoch[f] < T.sperrhoehe ? T.wasser?.grund || 'Eine Talsperre braucht einen Fluss im Bergland.' : st.bauten.some(b => b.art === 'talsperre' && land.weit(b.f, f) < 5) ? T.wasser?.nah || 'Zu nah an der nächsten Talsperre.' : null;
  const kanal = !T.kueste && land.kanal[f] && land.kanal[f] <= jahrzahl(st.monat); if (art === 'werft' && !tief(land, f) && !kanal) return W.werft; if (art === 'bad') { if (land.meer?.[f] !== 1) return W.bad; if (st.bauten.some(b => b.art === 'hafen' && land.weit(b.f, f) < 3)) return W.badhafen; if (st.bauten.some(b => b.art === 'bad' && land.weit(b.f, f) < 3)) return W.badnah; }
  if (art === 'hafen') { if (!tief(land, f) && !kanal) return W.hafen || 'Kähne brauchen einen großen Fluss oder einen Kanal.'; if (st.bauten.some(b => b.art === 'hafen' && land.weit(b.f, f) < 4)) return 'Zu nah am nächsten Hafen.'; }
  if (art === 'zucker' && !land.rueben[f]) return W.zucker || 'Hier wachsen Zuckerrüben nicht gut genug. Sie brauchen fette, dunkle Erde.';
  if (art === 'porzellan' && (T.keller ? land.hoch[f] < T.keller : land.um(f, 1).filter(d.wald).length < 2)) return W.porzellan || 'Für die Öfen braucht es Wald ringsum.';
  if (art === 'ewerk' && st.bauten.some(b => b.art === 'ewerk' && land.weit(b.f, f) < 5)) return 'Zu nah am nächsten E-Werk.';
  if (art === 'garten') return d.orte.some(o => land.weit(o.f, f) <= WEITE.garten) ? d.wald(f) ? 'Hier steht Wald.' : null : 'Zu weit weg von der nächsten Stadt.'; if (stadtBei(land, d, art, f)) return null; if (!IN_STADT.test(art)) return 'Zu weit weg von der nächsten Stadt.';
  const [x, y] = land.mitte(f), o = d.orte.filter(o => Math.hypot(o.x - x, o.y - y) <= rand(o, art)).sort((a, b) => b.ew - a.ew)[0]; if (!o) return 'Zu weit weg von der nächsten Stadt.'; return GROSSE.test(art) && o.ew < 8000 ? `Dafür ist ${o.name} noch zu klein. Es braucht 8.000 Menschen.` : `${o.name} hat nicht genug Arbeiter für noch eine Fabrik.`;
}
/** Kurze Vorschau, was ein Bau hier bringt */
export function vorschau(st, land, d, art, f) {
  const o = stadtBei(land, d, art, f), F = FABRIK[art], j = o && d.je.get(o.i), n = v => Math.round(v);
  if (F) { const v = (IN_STADT.test(art) ? STAERKE[o.st] : 1) * (j.wege ? 1 : OHNE_BAHN) * (j.strom ? 1.25 : 1), wasser = art === 'weberei' && land.fluss[f], g = { weberei: 'geld', maschinen: 'geld', porzellan: 'geld', zucker: 'geld', eisenwerk: 'eisen', zeche: 'kohle', ziegelei: 'ziegel', hafen: KOHLENHAFEN ? 'kohle' : 'geld', werft: 'geld', bad: 'geld' }[art]; return `${n(F[g] * v)} ${{ geld: 'Geld', eisen: 'Eisen', kohle: 'Kohle', ziegel: 'Ziegel' }[g]} im Jahr${wasser ? ', mit Wasserkraft' : F.kohle < 0 ? `, braucht ${n(-F.kohle * v)} Kohle` : F.ziegel < 0 ? `, braucht ${n(-F.ziegel * v)} Ziegel` : ''}. ${j.wege ? `Arbeit für ${o.name}.` : `${o.name} hat noch keine Bahn, darum ${{ bad: 'kommen nur wenige Gäste', hafen: 'kommt nur wenig an' }[art] || 'läuft sie langsam'}.`}${WEITE[art] ? ' In allen Orten im Kreis bleibt das Wasser sauber.' : ''}`; }
  const orte = d.orte.filter(o => land.weit(o.f, f) <= WEITE[art]); if (art === 'garten' || art === 'talsperre') { const k = orte.filter(o => o.ew >= ENG && !d.je.get(o.i).sauber).map(o => o.name); return k.length ? `${k.slice(0, 3).join(', ')}: Hier leben alle gesünder, die Stadt wächst schneller.` : `Hilft Städten ab 25.000 Menschen. In der Nähe braucht das gerade keine.`; }
  const k = orte.filter(o => !d.je.get(o.i).strom); return `Strom für ${k.length} ${k.length === 1 ? 'Stadt' : 'Städte'}: Dort schaffen Fabriken und Zechen ein Viertel mehr. Braucht 8 Kohle im Jahr.`;
}
export const reichweite = art => WEITE[art] || 0;
/** Strecke über die große Brücke oder durch den langen Tunnel: vor und hinter ihr ein gerades Stück */
const ueber = (land, a, m, b) => { const L = Math.hypot(b.x - a.x, b.y - a.y), g = T.sonder.tunnel ? 1.15 : 0.7, u = (b.x - a.x) / L * g, v = (b.y - a.y) / L * g; return [...land.pfad(a.x, a.y, m.x - u, m.y - v), ...land.pfad(m.x + u, m.y + v, b.x, b.y)]; };
/** Plan für eine Strecke zwischen zwei Städten: Linie, Kosten, Brücken oder ein Grund, warum es nicht geht */
export function wegplan(st, land, d, a, b) {
  if (a.i === b.i) return { grund: 'Wähle eine zweite Stadt.' }; if (st.wege.some(w => w.a === a.i && w.b === b.i || w.a === b.i && w.b === a.i)) return { grund: 'Diese Städte sind schon verbunden.' }; const weit = { grund: 'Das ist zu weit. Baue über eine Stadt dazwischen.' }; if (Math.hypot(a.x - b.x, a.y - b.y) > WEG_MAX - 2) return weit;
  const tal = [a.k, b.k].sort().join() === T.sonder.paar && land.k.orte.find(o => o.id === T.sonder.ort); if (T.insel && !tal && T.insel.orte.includes(a.k) !== T.insel.orte.includes(b.k)) return { grund: T.insel.grund }; const l = tal ? ueber(land, a, tal, b) : land.pfad(a.x, a.y, b.x, b.y); if (!l) return { grund: 'Hier findet sich kein Weg.' }; if (land.zuviel(l)) return { grund: land.zuviel(l) }; const L = laenge(l); if (L > WEG_MAX) return weit;
  const br = land.bruecken(l); let hub = 0; for (let i = 0; i + 3 < l.length; i += 2) hub += Math.abs(land.k.meter(l[i + 2], l[i + 3]) - land.k.meter(l[i], l[i + 1])); const ziegel = br.reduce((s, x) => s + (x >= 5 ? 20 : 8), 0) + Math.round(Math.max(0, hub - 150) / 40) + (tal ? T.sonder.ziegel : 0);
  return { l, laenge: L, bruecken: br.length, tal: !!tal, kosten: { geld: Math.ceil(L * 2), eisen: Math.ceil(L * 1.5), ...(ziegel ? { ziegel } : {}) } };
}
export function ausbau(st, land, d, o) { const a = AUSBAU[o.st + 1]; if (!a) return null; const j = d.je.get(o.i), n = st.orte.filter(p => !p.haupt && p.st > o.st).length - [6, 1, 0][o.st], m = 1 + 0.08 * Math.max(0, n) * (o.st + 1); return { ...a, kosten: Object.fromEntries(Object.entries(a.kosten).map(([g, k]) => [g, Math.round(k * m)])), grund: o.ew < a.ew ? `Dafür müssen hier ${a.ew.toLocaleString('de-DE')} Menschen leben.` : !j.wege ? 'Die Stadt braucht zuerst eine Eisenbahn.' : o.st === 2 && !j.strom ? 'Dafür braucht es ein E-Werk in der Nähe.' : null }; }

/** Eine Handlung ausführen. Gibt { fehler } oder { ok, … } zurück. */
export function handle(st, land, h) {
  const d = rechne(st, land), nein = fehler => ({ fehler }), da = i => d.orte.find(o => o.i === i);
  if (h.t === 'bau') {
    const { art, f } = h; if (!ART[art] || art === 'weg' || !st.frei.includes(art)) return nein('Das geht noch nicht.'); const g = warumNicht(st, land, d, art, f); if (g) return nein(g); const k = kosten(st, art); if (!reicht(st, k)) return nein('Dafür fehlt noch etwas.'); zahle(st, k); const [x, y] = land.mitte(f), b = { i: st.nr++, art, f, x, y, neu: st.monat };
    if (FABRIK[art]) b.o = stadtBei(land, d, art, f).i; st.bauten.push(b); const name = b.o && da(b.o).name; if (/zeche|eisenwerk|maschinen|porzellan|zucker|werft|bad/.test(art)) notiz(st, `${ART[art].name} bei ${name} eröffnet.`); if (art === 'talsperre' || art === 'ewerk') notiz(st, art === 'ewerk' ? 'Ein E-Werk liefert den ersten Strom.' : T.wasser?.notiz || 'Eine Talsperre staut sauberes Wasser.'); return { ok: true, bau: b, name };
  }
  if (h.t === 'weg') { const [a, b] = [h.a, h.b].map(i => d.knoten.find(o => o.i === i)); if (!a || !b || !st.frei.includes('weg')) return nein('Das geht noch nicht.'); const p = wegplan(st, land, d, a, b); if (p.grund) return nein(p.grund); if (!reicht(st, p.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, p.kosten); st.wege.push({ i: st.nr++, a: a.i, b: b.i, l: p.l, br: p.bruecken, ...(p.tal ? { tal: 1 } : {}) }); notiz(st, `Die Bahn fährt von ${a.name} nach ${b.name}.`); return { ok: true, plan: p }; }
  if (h.t === 'ausbau') { const o = da(h.i); if (!o) return nein('Das geht hier nicht.'); const a = ausbau(st, land, d, o); if (!a) return nein('Mehr geht nicht.'); if (a.grund) return nein(a.grund); if (!reicht(st, a.kosten)) return nein('Dafür fehlt noch etwas.'); zahle(st, a.kosten); o.st++; st.stat.ausbau++; notiz(st, [, `${o.name} bekommt ein Arbeiterviertel.`, `In ${o.name} brennt Gaslicht.`, `${o.name} ist Großstadt. Die Straßenbahn fährt.`][o.st]); return { ok: true, ort: o }; }
  if (h.t === 'gebiet') { const p = gebietpreis(st), g = h.g; if (!GEBIETE[g] || st.gebiete.includes(g) || !p || !st.frei.includes('gebiet')) return nein('Das geht noch nicht.'); if (d.ew < p.ew) return nein(`Dafür müssen ${p.ew.toLocaleString('de-DE')} Menschen in deinen Städten leben.`); if (st.gut.geld < p.geld) return nein('Dafür fehlt noch Geld.'); st.gut.geld -= p.geld; st.gebiete.push(g); notiz(st, `${GEBIETE[g].name}: Die Bahn ist genehmigt.`); return { ok: true }; }
  if (h.t === 'abriss') { const i = st.bauten.findIndex(b => b.i === h.i); if (i < 0) return nein('Das bleibt stehen.'); zahle(st, Object.fromEntries(Object.entries(ART[st.bauten[i].art].kosten).map(([g, n]) => [g, Math.floor(n / 2)])), 1); st.bauten.splice(i, 1); return { ok: true }; }
  if (h.t === 'kauf') { const n = MENGEN.includes(h.n) ? h.n : 20, p = KAUF[h.g] * n / 20; if (!p || !st.frei.includes('kauf')) return nein('Das geht noch nicht.'); if (st.gut.geld < p) return nein('Dafür fehlt noch Geld.'); if (st.gut[h.g] + n > speicher(d)) return nein('Das Lager ist voll.'); st.gut.geld -= p; st.gut[h.g] += n; return { ok: true }; }
  if (h.t === 'wahl') return antworte(st, d, EREIGNISSE, h.w); return nein('Unbekannt.');
}
export const gebietpreis = st => GEBIET_PREIS[st.gebiete.length] || null;

/** So viel passt in die Lager; was darüber hinausgeht, wird verkauft (10 für 1 Geld) */
export const speicher = d => 300 + 25 * d.staedte;
/** Ein Monat vergeht. Gibt Meldungen zurück: { art, text, f } */
export function monat(st, land) {
  if (st.offen) return []; let d = rechne(st, land); const M = [], sag = (art, text, mehr) => M.push({ art, text, ...mehr }), S = speicher(d); st.monat++; for (const g of GUETER) st.gut[g] = Math.max(0, st.gut[g] + d.jahr[g] / 12); for (const g of ['kohle', 'eisen', 'ziegel']) if (st.gut[g] > S) { st.gut.geld += (st.gut[g] - S) / 10; st.gut[g] = S; }
  // Fehlt Kohle oder Eisen, arbeiten die Fabriken nur halb, bis wieder etwas im Lager liegt
  for (const [g, t] of [['kohle', W.kohleaus || 'Die Kohle ist aus, die Fabriken laufen nur halb. Baue eine Zeche.'], ['eisen', W.eisenaus || 'Das Eisen ist aus, die Maschinenfabriken laufen nur halb. Baue ein Eisenwerk.'], ['ziegel', 'Die Ziegel sind aus, die Kähne liegen still. Baue eine Ziegelei.']]) if (st.fehlt.includes(g)) { if (st.gut[g] > 12) st.fehlt = st.fehlt.filter(x => x !== g); } else if (st.gut[g] <= 0 && d.jahr[g] < 0) { st.fehlt.push(g); sag('schlecht', t); }
  for (const o of d.haupt) o.ew = einwohnerUm(land.k.orte.find(p => p.id === o.k).pop, T.jahr + (st.monat + AB) / 12);
  for (const o of d.orte) { const j = d.je.get(o.i); if (o.ew >= j.platz) { o.ew = Math.max(j.platz, o.ew * 0.9985); continue; } o.ew = Math.min(j.platz, o.ew + (o.ew * 0.058 * (1 - o.ew / j.platz) + 60) / 12 * (j.wege ? TEMPO[o.st] : 0.5) * (j.gesund ? 1 : 0.55) * (1 + 0.08 * st.extra.sozial)); }
  d = rechne(st, land); pruefeAuftrag(st, d, land, AUFTRAEGE, sag); pruefeEreignis(st, d, land, EREIGNISSE, sag); return M;
}

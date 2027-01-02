// Spielregeln für die Frühzeit: Weiler am Wasser, Burgbezirke, Tausch statt Geld. Ohne Grafik und ohne Browser,
// damit Tests (und später ein Server für mehrere Leute) dieselben Regeln benutzen können.
import { feld } from '../karte.js';
import { LAND } from '../land.js';
import { AB, AUFTRAEGE, EREIGNISSE, FELSEN, GEBIETE, NAMEN, ORTSNAMEN, QUELLE, STAEDTE, START, TEXTE as T, jahrzahl } from './inhalt.js';
import { Grund, antworte, jahreszeit, klemme, laenge, notiz, pruefeAuftrag, pruefeEreignis, reicht, zahle, zufall } from '../spiel/kern.js';
export { AB, jahrzahl, klemme, laenge, reicht };

export const GUETER = ['nahrung', 'holz', 'eisen', 'ware'], KASSE = 'ware', datum = m => `${jahreszeit(m + AB)} ${jahrzahl(m)}`;
export const STUFEN = T.stufen;
/** Baukosten je Werkzeug; Pfade rechnen je Feld */
export const ART = {
  dorf: { name: 'Weiler', kosten: { nahrung: 25, holz: 20 }, kurz: 'Menschen und Felder', tipp: 'Tippe auf ein helles Feld am Wasser. Viele freie Felder ringsum sind gut.' },
  roden: { name: 'Roden', kosten: { nahrung: 6 }, gibt: { holz: 14 }, kurz: 'Wald wird Acker, bringt Holz', tipp: 'Tippe auf ein Waldfeld am Waldrand.' },
  weg: { name: 'Pfad', kosten: { holz: 1.5 }, kurz: 'verbindet zwei Orte', tipp: 'Tippe auf den ersten Ort.' },
  fischer: { name: 'Fischer', kosten: { holz: 15 }, kurz: 'jedes Jahr Fisch', tipp: 'Tippe auf ein Flussfeld nah bei einem Ort. Breite Flüsse geben mehr.' },
  zeidler: { name: 'Zeidler', kosten: { holz: 8, eisen: 2 }, kurz: 'Honig und Wachs zum Tauschen', tipp: 'Zeidler ernten Honig in alten Bäumen. Tippe mitten in den Wald.' },
  ofen: { name: 'Rennofen', kosten: { nahrung: 15, holz: 25 }, kurz: 'jedes Jahr Eisen', tipp: 'Erz liegt in feuchten Niederungen am Fluss. Für die Holzkohle muss Wald in der Nähe sein.' },
  wall: { name: 'Burgwall', kosten: { nahrung: 35, holz: 60, eisen: 12, ware: 15 }, kurz: 'schützt die Orte ringsum', tipp: 'Drei Orte im Kreis müssen mitbauen. Zusammen sind sie ein Burgbezirk.' },
  hain: { name: 'Heiliger Hain', kosten: { nahrung: 35, ware: 25 }, kurz: 'Feste, Tausch und Hochzeiten', tipp: 'Tippe auf ein Stück Wald zwischen mehreren Orten.' },
  markt: { name: 'Tauschplatz', kosten: { nahrung: 25, holz: 40, ware: 20 }, kurz: 'Händler aus der Ferne', tipp: 'Händler kommen mit Kähnen. Tippe auf ein Feld an einem größeren Fluss, nah bei einem Dorf.' },
};
// Ein Land kann Werkzeuge anders nennen oder eigene mitbringen
for (const [art, t] of Object.entries(T.art)) ART[art] = { ...ART[art], ...t };
/** Wörter, die nicht in jede Zeit passen: In Sachsen-Anhalt spielt die Frühzeit in der Bronzezeit */
export const WORT = { metall: 'Eisen', oefen: 'Rennöfen', ofennah: 'Zu nah am nächsten Rennofen.', keinerz: 'Hier gibt es kein Erz. Suche in den Niederungen am Fluss.', burg: 'Burg', eigene: 'eigene Burg', burgnah: 'Zu nah an der nächsten Burg.', bezirk: 'Burgbezirk', bezirke: 'Burgbezirke', hain: 'Heiliger Hain', feste: 'Feste im Hain', hinter: 'Fremde Krieger ziehen durchs Land. Aber alle sitzen sicher hinter den Wällen.', beiburg: 'Im Herbst droht ein Überfall. Nur Orte bei einer Burg sind sicher.', burgbau: 'wall', siedeplatz: 'Hier quillt kein salziges Wasser.', siedenah: 'Zu nah an den nächsten Salzsiedern.', siedegut: 'Salz', siedeholz: 'zum Sieden', wasser: 'Hier fließt kein größeres Wasser.', handelsplatz: 'Händler brauchen einen größeren Fluss.', ...T.worte };
export const AUSBAU = [null,
  { kosten: { holz: 35, eisen: 8, ware: 25 }, ew: 90, name: T.ausbau[0] },
  { kosten: { nahrung: 60, holz: 80, eisen: 25, ware: 90 }, ew: 220, name: T.ausbau[1] }];
/** ew: So viele Burgbezirke braucht es, damit die Nachbarn sich verbünden */
export const GEBIET_PREIS = [null, ...[120, 240, 380, 550].map((ware, i) => ({ ware, ew: T.bezirke[i] }))];
export const ERNTE = 3, HAENDLER = [0, 2, 4], BEZIRK = 3;
/** Beim Händler: 20 Stück kosten so viel Tauschware */
export const MENGEN = [20], KAUF = { nahrung: 13, holz: 16, eisen: 36 };
const HOLZ = T.holz, HONIG = 0.6, GABEN = 14, WEITE = { wall: 3.2, hain: 3.6 }, PLATZ = [0, 260, 520], HANDWERK = [0, 1.5, 5], WEG_MAX = 17, WASSER = 'Zu weit weg vom Wasser. Ein Weiler braucht einen Fluss oder Bach gleich nebenan.', WEIDE = 1.1, SIEDE = 9, SIEDEHOLZ = T.siedeverbrauch ?? 5;

/** Das Land mit allem, was in der Frühzeit zählt: Boden, Wasser, Sumpferz, der alte Weg */
export class Land extends Grund {
  constructor(karte, epoche) {
    super(karte, GEBIETE, 'f'); const k = karte, { W, H } = this, n = W * H; this.gut = new Float32Array(n); this.nass = new Uint8Array(n); this.sumpf = new Uint8Array(n); this.sole = new Uint8Array(n); const quellen = (T.solquellen || []).map(q => feld(...q)), reich = T.gutboden.map(([a, b, u, v, r]) => [...feld(a, b), u, v, r]), arm = f => k.decke.m[Math.floor(f / W) * 2 * k.gw + f % W * 2] === 'w';
    for (let f = 0; f < n; f++) if (this.drin[f]) { const [cx, cy] = this.mitte(f), m = this.hoch[f]; this.nass[f] = this.fluss[f] || this.see[f] || this.um(f, 1).some(t => this.fluss[t] || this.see[t]) ? 1 : 0; this.sumpf[f] = this.nass[f] && m < T.niederung ? 1 : 0; this.sole[f] = (T.ufer ? this.see[f] === 1 || this.fluss[f] >= 3 : T.strand ? this.meer?.[f] === 1 : quellen.some(([x, y]) => Math.hypot(cx - x, cy - y) < 1.5)) ? 1 : 0; this.gut[f] = klemme((T.grundboden ?? 1.2) - (m - 130) / 720 - (T.sand?.(cx, cy) ? 0.2 : 0) + (reich.some(([x, y, u, v, r]) => Math.hypot((cx - x) * u, (cy - y) * v) < r) ? 0.25 : 0) - (arm(f) && m < 180 ? 0.3 : 0), 0.3, 1.3); }
    const ort = id => k.orte.find(o => o.id === id), auf = (x, y) => Math.floor(y) * W + Math.floor(x), [qx, qy] = feld(QUELLE.lon, QUELLE.lat), m = T.felsort ? (([x, y]) => ({ x, y }))(feld(...T.felsort)) : ort(FELSEN); this.quelle = { x: +qx.toFixed(2), y: +qy.toFixed(2), f: auf(qx, qy) }; this.felsen = { x: +m.x.toFixed(2), y: +m.y.toFixed(2), f: auf(m.x, m.y) };
    this.alt = this.altwege(epoche, id => ort(id).punkt && !START.burgen.some(b => b[0] === id)); this.erz = []; this.namen = [...ORTSNAMEN, ...STAEDTE.map(ort).map(o => ({ name: o.name, x: o.x, y: o.y, echt: o.erst?.[0] }))];
  }
  boden(f) { const g = this.gut[f]; return g >= 1.1 ? 'sehr gut' : g >= 0.85 ? 'gut' : g >= 0.6 ? 'mittel' : 'karg'; }
}

// ---------- Spielstand ----------
export function neu(land, seed = Math.floor(Math.random() * 1e9)) {
  const st = { v: 1, id: Math.random().toString(36).slice(2, 10), seed, monat: 0, gut: { nahrung: 100, holz: 60, eisen: 12, ware: 25 }, gebiete: [0], frei: ['dorf', 'roden'], orte: [], bauten: [], wege: [], gerodet: [], auftrag: 0, funde: [], sucher: [], chronik: [], offen: null, naechst: 20, nr: 1, zeichen: 'still', extra: {}, stat: { roden: 0, dorf: 0, weg: 0 }, gesehen: [], sieg: 0 };
  const dazu = (name, x, y, stufe, ew, k) => st.orte.push({ i: st.nr++, ...(k ? { k } : {}), name, f: Math.floor(y) * land.W + Math.floor(x), x: +x.toFixed(2), y: +y.toFixed(2), st: stufe, ew }); for (const [id, stufe, ew] of START.burgen) { const o = land.k.orte.find(o => o.id === id); dazu(START.namen?.[id] || o.name, o.x, o.y, stufe, ew, id); }
  for (const [name, ew] of START.doerfer) { const o = land.namen.find(o => o.name === name); dazu(name, o.x, o.y, 0, ew); } st.bauten.push({ i: st.nr++, k: 'quelle', art: 'quelle', name: QUELLE.name, ...land.quelle });
  // Jeder Ort hat schon seine Lichtung: das eigene Feld und mindestens drei Äcker
  for (const o of st.orte) { const um = land.um(o.f, 1).filter(f => !st.orte.some(p => p.f === f) && f !== land.felsen.f && land.see[f] !== 2), zu = f => land.wald0[f] && !st.gerodet.includes(f); if (zu(o.f)) st.gerodet.push(o.f); const W = um.filter(zu).sort((a, b) => land.gut[b] - land.gut[a] || a - b); st.gerodet.push(...W.slice(0, Math.max(0, (T.lichtung ?? 3) - um.length + W.length))); }
  const nr = id => id && st.orte.find(o => o.k === id)?.i || 0; for (const w of land.alt) st.wege.push({ i: st.nr++, n: w.n, a: nr(w.a), b: nr(w.b), l: w.l.map(v => +v.toFixed(2)) });
  if (T.ende.tribut) st.extra.reich = 1; notiz(st, T.beginn); return st;
}

/** Alles, was sich aus dem Spielstand ergibt: Äcker, Burgbezirke, Tausch, Erträge je Jahr */
export function rechne(st, land) {
  const mein = f => st.gebiete.includes(land.gebiet[f]), gerodet = new Set(st.gerodet), wald = f => land.wald0[f] === 1 && !gerodet.has(f), orte = st.orte.filter(o => mein(o.f)), bauten = st.bauten.filter(b => mein(b.f)), voll = new Map(), acker = new Map(), je = new Map(), art = a => bauten.filter(b => b.art === a);
  for (const o of st.orte) voll.set(o.f, o); for (const b of st.bauten) voll.set(b.f, b); for (const o of orte) for (const f of land.um(o.f, 1)) { if (wald(f) || voll.has(f) || !mein(f) || land.see[f] === 2) continue; const v = acker.get(f); if (!v || land.weit(o.f, f) < land.weit(v.f, f) - 0.01) acker.set(f, o); }
  // Jeder Ort gehört zur nächsten Burg im Umkreis; ab drei Orten ist es ein Burgbezirk
  const burgen = [...orte.filter(o => bau(land, o).includes(WORT.burgbau)), ...bauten.filter(b => b.art === 'wall' || b.art === 'koenig')].map(b => ({ b, f: b.f, n: 0 })), burg = f => { let n = null, e = WEITE.wall + 0.01; for (const b of burgen) { const w = land.weit(b.f, f); if (w < e) { e = w; n = b; } } return n; }, haine = art('hain');
  const P = { ernte: 0, fisch: 0, essen: 0, holz: 0, kohle: 0, eisen: 0, honig: 0, weide: 0, salz: 0, handwerk: 0, tausch: 0, markt: 0, feste: 0, fern: 0, gaben: 0 }; let ew = 0;
  for (const o of orte) { const b = burg(o.f); if (b) b.n++; je.set(o.i, { acker: 0, ernte: 0, wege: 0, handel: 0, burg: b?.b, sicher: !!b, hain: haine.some(h => land.weit(h.f, o.f) <= WEITE.hain), holz: HOLZ * land.um(o.f, 1).filter(wald).length, platz: 0 }); }
  for (const [f, o] of acker) { const j = je.get(o.i); j.acker++; j.ernte += land.gut[f] * ERNTE; }
  const finde = new Map(orte.map(o => [o.i, o])), wege = st.wege.filter(w => finde.has(w.a) && finde.has(w.b)), handel = new Map(), nutzt = new Map(), L = []; for (const w of wege) { const a = finde.get(w.a), b = finde.get(w.b); for (const o of [a, b]) je.get(o.i).wege++; handel.set(w.i, 0); if (a.st && b.st) L.push([(1 + 0.1 * Math.sqrt(Math.min(a.ew, b.ew)) * Math.min(laenge(w.l), 14) / 7) * (je.get(a.i).sicher && je.get(b.i).sicher ? 1 : 0.6), w, a, b]); }
  for (const [v, w, a, b] of L.sort((p, q) => q[0] - p[0])) { const na = nutzt.get(a) || 0, nb = nutzt.get(b) || 0; if (na >= HAENDLER[a.st] || nb >= HAENDLER[b.st]) continue; nutzt.set(a, na + 1); nutzt.set(b, nb + 1); handel.set(w.i, v); P.tausch += v; for (const o of [a, b]) { const j = je.get(o.i); j.handel += v / 2; j.nutzt = (j.nutzt || 0) + 1; } }
  const jahrgut = st.zeichen === 'voll' ? 1.25 : 1; for (const o of orte) { const j = je.get(o.i); j.ernte *= jahrgut * Math.min(1, o.ew / Math.max(1, 10 * j.acker)); j.isst = o.ew / 9; j.platz = o.st ? PLATZ[o.st] : 34 + 13 * j.acker; j.werk = HANDWERK[o.st]; P.ernte += j.ernte; P.essen -= j.isst; P.holz += j.holz; P.handwerk += j.werk; if (j.hain) P.feste += 0.8; ew += o.ew; }
  const ertrag = new Map(); for (const b of bauten) { let v = 0; if (b.art === 'fischer') P.fisch += v = fisch(land, b.f); else if (b.art === 'zeidler') P.honig += v = HONIG * land.um(b.f, 1).filter(wald).length; else if (b.art === 'ofen') { P.eisen += v = 7; P.kohle -= 6; } else if (b.art === 'markt') P.markt += v = 7; else if (b.art === 'koppel') P.weide += v = WEIDE * koppelgras(land, { wald, voll, acker }, b.f); else if (b.art === 'siede') { P.salz += v = SIEDE; P.kohle -= SIEDEHOLZ; } else if (b.art === 'hain') v = orte.filter(o => land.weit(o.f, b.f) <= WEITE.hain).length; ertrag.set(b.i, v); }
  if (st.gebiete.includes(4)) P.fern = 12; P.gaben = -GABEN * st.gebiete.filter(g => g && g < 4).length; const ware = P.honig + P.weide + P.handwerk + P.tausch + P.markt + P.feste + P.fern, posten = { nahrung: [[jahrgut > 1 ? 'Gute Ernte' : 'Ernte', P.ernte], ['Fisch', P.fisch], ['Essen', P.essen]], holz: [['Wald bei den Orten', P.holz], [T.brennholz || 'Holzkohle für die Öfen', P.kohle]], eisen: [[WORT.oefen, P.eisen]], ware: [['Honig und Wachs', P.honig], ['Pferde', P.weide], [WORT.siedegut, P.salz], ['Handwerk', P.handwerk], ['Tausch auf den Pfaden', P.tausch], ['Tauschplätze', P.markt], [WORT.feste, P.feste], [T.fern, P.fern], [T.gaben, P.gaben], [T.abgaben, st.extra.reich ? -0.2 * ware : 0]] }, jahr = {}; for (const g of GUETER) { posten[g] = posten[g].filter(p => Math.round(p[1])); jahr[g] = posten[g].reduce((s, p) => s + p[1], 0); }
  return { mein, wald, orte, bauten, voll, acker, je, wege, handel, burgen, ertrag, posten, jahr, ew: Math.round(ew), bezirke: burgen.filter(b => b.n >= BEZIRK).length, doerfer: orte.filter(o => o.st).length };
}
/** Überlieferte Befestigung eines Ortes; die Wälle der Startburgen gehören zum Ort */
export const bau = (land, o) => o.k ? (land.kb ||= new Map(land.k.orte.map(q => [q.id, (q.bau?.f || '') + (T.burgen?.[q.id] ? ' ' + WORT.burgbau : '')]))).get(o.k) : '';
const fisch = (land, f) => Math.round(Math.max(land.see[f] ? 8 : 0, 4 + 1.6 * land.fluss[f]));
/** Kiefern ringsum: Aus ihrem Holz brennt man Teer */
export const kiefern = (land, d, f) => land.um(f, 1).filter(t => d.wald(t) && LAND.kiefern(...land.mitte(t))).length;

// ---------- Bauen ----------
export function kosten(st, art) { const k = { ...ART[art].kosten }; if (art === 'dorf') k.nahrung += Math.min(35, st.stat.dorf); return k; }
/** Darf hier gebaut werden? null = ja, sonst der Grund */
export function warumNicht(st, land, d, art, f) {
  if (!land.drin[f]) return 'Das liegt außerhalb.'; if (!d.mein(f)) return 'Hier leben eure Nachbarn.'; if (d.voll.has(f)) return 'Hier ist schon etwas.'; if (land.see[f] === 2) return land.nass0(f); const um = land.um(f, 1), wild = land.gebiet[f] === 4, nah = (l, r) => l.some(b => land.weit(b.f, f) <= r), gleich = r => st.bauten.some(b => b.art === art && land.weit(b.f, f) < r);
  if (art === 'roden') return !d.wald(f) ? 'Hier ist kein Wald.' : wild ? T.wildroden : um.some(t => !d.wald(t)) ? null : 'Rode vom Waldrand aus.'; if (f === land.felsen.f) return T.felsen;
  if (art === 'dorf') { if (wild) return T.urwald; if (d.wald(f)) return 'Hier steht Wald. Rode ihn zuerst.'; if (st.orte.some(o => Math.max(Math.abs(o.f % land.W - f % land.W), Math.abs(Math.floor(o.f / land.W) - Math.floor(f / land.W))) < 2)) return 'Zu nah am nächsten Ort.'; if (!land.nass[f]) return WASSER; return aecker(land, d, f).length < 2 ? 'Zu wenig freies Land ringsum.' : null; }
  if (art === 'fischer') return !land.fluss[f] && !land.see[f] ? WORT.wasser : gleich(2) ? 'Zu nah am nächsten Fischer.' : nah(d.orte, 3) ? null : 'Zu weit weg vom nächsten Ort.'; if (art === 'zeidler') return !d.wald(f) || um.filter(d.wald).length < 5 ? 'Bienen brauchen mehr Wald ringsum.' : gleich(2) ? 'Zu nah an den nächsten Bienenbäumen.' : null;
  if (art === 'koppel') return d.wald(f) ? 'Im Wald ist keine Weide.' : koppelgras(land, d, f) < 4 ? 'Pferde brauchen mehr freies Grasland, das niemand beackert.' : gleich(3) ? 'Zu nah an der nächsten Koppel.' : nah(d.orte, 3.2) ? null : 'Zu weit weg vom nächsten Ort.';
  if (art === 'siede') return (T.teer ? d.wald(f) || kiefern(land, d, f) < T.teer : !land.sole[f]) ? WORT.siedeplatz : gleich(2) ? WORT.siedenah : nah(d.orte, 3.2) ? null : 'Zu weit weg vom nächsten Ort.';
  if (art === 'ofen') return !land.sumpf[f] ? WORT.keinerz : kohlholz(land, d, f) < 2 ? 'Für die Holzkohle fehlt Wald ringsum.' : gleich(3) ? WORT.ofennah : null;
  if (art === 'wall') { if (wild) return T.urwald; if (d.burgen.some(b => land.weit(b.f, f) < 3.5)) return WORT.burgnah; return d.orte.filter(o => land.weit(o.f, f) <= WEITE.wall).length < BEZIRK ? 'Zu wenige Orte im Kreis. Drei müssen mitbauen.' : null; }
  if (art === 'hain') return T.hainfrei && d.wald(f) ? 'Hier steht Wald. Rode ihn zuerst.' : !T.hainfrei && !d.wald(f) ? 'Ein Hain ist ein Stück Wald.' : gleich(6) || land.weit(land.quelle.f, f) < 3 ? 'Zu nah am nächsten Heiligtum.' : d.orte.filter(o => land.weit(o.f, f) <= WEITE.hain).length < 2 ? 'Zu wenige Orte in der Nähe.' : null;
  if (art === 'markt') return land.fluss[f] < 2 && !(T.strand && land.meer?.[f] === 1) ? WORT.handelsplatz : gleich(8) ? 'Zu nah am nächsten Tauschplatz.' : nah(d.orte.filter(o => o.st && d.je.get(o.i).wege), 3) ? null : 'In der Nähe fehlt ein großes Dorf mit einem Pfad.'; return null;
}
export const aecker = (land, d, f) => land.um(f, 1).filter(t => !d.wald(t) && !d.voll.has(t) && d.mein(t) && land.see[t] !== 2 && (!d.acker.has(t) || land.weit(d.acker.get(t).f, t) > land.weit(f, t)));
/** Freies Grasland ringsum, das niemand beackert: Futter für eine Koppel */
export const gras = (land, d, f) => land.um(f, 1).filter(t => !d.wald(t) && !d.voll.has(t) && !d.acker.has(t) && land.see[t] !== 2), koppelgras = (land, d, f) => gras(land, d, f).length;
/** Wald, aus dem die Holzkohle für einen Ofen kommt: gleich nebenan oder, in einem waldarmen Land, auch von weiter weg */
export const kohlholz = (land, d, f) => land.um(f, T.kohlweit || 1).filter(d.wald).length;
const viele = (n, a, b) => `${n} ${n === 1 ? a : b}`;
/** Kurze Vorschau, was ein Bau hier bringt */
export function vorschau(st, land, d, art, f) {
  const um = r => d.orte.filter(o => land.weit(o.f, f) <= r), wald = () => land.um(f, 1).filter(d.wald).length;
  if (art === 'dorf') { const a = aecker(land, d, f), e = a.reduce((s, t) => s + land.gut[t] * ERNTE, 0); return `Boden: ${land.boden(f)}. ${a.length} Felder geben später bis zu ${Math.round(e)} Nahrung im Jahr. Dazu ${Math.round(HOLZ * wald())} Holz aus dem Wald nebenan.`; } if (art === 'roden') return `Boden: ${land.boden(f)}. Bringt sofort ${ART.roden.gibt.holz} Holz.`;
  if (art === 'fischer') return `${fisch(land, f)} Nahrung im Jahr.`; if (art === 'zeidler') return `${Math.round(HONIG * wald())} Tauschwaren im Jahr, solange der Wald steht.`; if (art === 'koppel') return `${Math.round(WEIDE * koppelgras(land, d, f))} Tauschwaren im Jahr, solange ringsum Gras wächst.`; if (art === 'ofen') return `7 ${WORT.metall} im Jahr. Verbraucht 6 Holz für Holzkohle.`; if (art === 'siede') return `${SIEDE} Tauschwaren im Jahr.${SIEDEHOLZ ? ` Verbraucht ${SIEDEHOLZ} Holz ${WORT.siedeholz}.` : ''}`;
  if (art === 'wall') { const L = um(WEITE.wall), n = L.filter(o => !d.je.get(o.i).sicher).length; return `Schützt ${viele(L.length, 'Ort', 'Orte')}, ${n} davon ${n === 1 ? 'war' : 'waren'} noch ohne Schutz.`; } if (art === 'hain') return `${viele(um(WEITE.hain).length, 'Ort feiert', 'Orte feiern')} hier. Sie wachsen schneller und tauschen Waren.`; if (art === 'markt') return '7 Tauschwaren im Jahr.'; return '';
}
/** Wo ein weiterer Weiler einen Burgbezirk voll macht: { f, art } mit art „dorf“, „roden“ (erst Platz schaffen) oder null */
export function luecke(st, land, d) {
  let b = null, bw = -1e9; const am = f => { let n = null, e = WEITE.wall + 0.01; for (const g of d.burgen) { const w = land.weit(g.f, f); if (w < e) { e = w; n = g; } } return n; }, wild = f => d.mein(f) && d.wald(f) && land.see[f] !== 2 && !d.voll.has(f) && land.um(f, 1).some(t => !d.wald(t));
  for (const g of d.burgen) if (g.n < BEZIRK) for (const f of land.um(g.f, 4)) {
    if (!land.nass[f] || land.see[f] === 2 || !d.mein(f) || d.voll.has(f) || f === land.felsen.f || am(f) !== g || d.orte.some(o => Math.max(Math.abs(o.f % land.W - f % land.W), Math.abs(Math.floor(o.f / land.W) - Math.floor(f / land.W))) < 2)) continue; const frei = aecker(land, d, f).length, r = d.wald(f) ? wild(f) ? f : -1 : frei < 2 ? land.um(f, 1).find(wild) ?? -1 : -1, geht = !d.wald(f) && frei >= 2;
    if (!geht && r < 0) continue; const w = (geht ? 20 : 0) + Math.min(frei, 5) * 2 + g.n * 4 + land.gut[f]; if (w > bw) { bw = w; b = geht ? { f, art: 'dorf' } : { f: r, art: 'roden' }; }
  }
  return b;
}
export const SALZHOLZ = SIEDEHOLZ, reichweite = art => WEITE[art] || (art === 'koenig' ? WEITE.wall : 0);
/** Plan für einen Pfad zwischen zwei Orten: Linie, Kosten, Furten oder ein Grund, warum es nicht geht */
export function wegplan(st, land, d, a, b) {
  if (a.i === b.i) return { grund: 'Wähle einen zweiten Ort.' }; if (st.wege.some(w => w.a === a.i && w.b === b.i || w.a === b.i && w.b === a.i)) return { grund: 'Diese Orte sind schon verbunden.' }; if (Math.hypot(a.x - b.x, a.y - b.y) > WEG_MAX - 2) return { grund: 'Das ist zu weit. Gehe über einen Ort dazwischen.' };
  const l = land.pfad(a.x, a.y, b.x, b.y); if (!l) return { grund: 'Hier findet sich kein Weg.' }; if (land.zuviel(l)) return { grund: land.zuviel(l) }; const L = laenge(l), n = land.bruecken(l).length; if (L > WEG_MAX) return { grund: 'Das ist zu weit. Gehe über einen Ort dazwischen.' }; return { l, laenge: L, bruecken: n, kosten: { holz: Math.ceil(L * ART.weg.kosten.holz) + 5 * n } };
}
/** Steht eine Burg gleich nebenan (oder im Ort selbst)? */
export const anBurg = (land, d, o) => d.burgen.some(b => b.b === o || land.weit(b.f, o.f) <= 2.3);
export function ausbau(st, land, d, o) { const a = AUSBAU[o.st + 1]; if (!a) return null; return { ...a, grund: o.ew < a.ew ? `Dafür müssen hier ${a.ew} Menschen leben.` : !d.je.get(o.i).wege ? 'Der Ort braucht zuerst einen Pfad.' : o.st === 1 && !anBurg(land, d, o) ? T.wallfehlt : null }; }

/** Name für einen neuen Weiler: ein heutiger Ort mit sehr altem Namen in der Nähe oder ein erfundener */
export function dorfname(st, land, f) {
  const [x, y] = land.mitte(f), da = new Set(st.orte.map(o => o.name)); let b = null, bd = 2.6; for (const o of land.namen) { const e = Math.hypot(o.x - x, o.y - y); if (e < bd && !da.has(o.name)) { bd = e; b = o; } } if (b) return { name: b.name, heute: 1, echt: b.echt };
  const [A, B] = NAMEN; for (let i = 0; i < 200; i++) { const n = A[Math.floor(zufall(st) * A.length)] + B[Math.floor(zufall(st) * B.length)]; if (!da.has(n)) return { name: n }; } return { name: 'Weiler ' + st.nr };
}
/** Wie viele Häuser ein Ort zeigt, und wie weit er reicht (in Feldern) */
export const haeuser = ew => Math.round(ew ** 0.45 * 0.78), radius = o => Math.sqrt(haeuser(o.ew)) * 0.19;

/** Eine Handlung ausführen. Gibt { fehler } oder { ok, … } zurück. */
export function handle(st, land, h) {
  const d = rechne(st, land), nein = fehler => ({ fehler }), ort = i => d.orte.find(o => o.i === i), knapp = 'Dafür fehlt noch etwas.', spaeter = 'Das geht noch nicht.';
  if (h.t === 'bau') {
    const { art, f } = h; if (!ART[art] || art === 'weg' || !st.frei.includes(art)) return nein(spaeter); const g = warumNicht(st, land, d, art, f); if (g) return nein(g); const k = kosten(st, art); if (!reicht(st, k)) return nein(knapp); zahle(st, k); const [x, y] = land.mitte(f); if (art === 'roden') { st.gerodet.push(f); zahle(st, ART.roden.gibt, 1); st.stat.roden++; return { ok: true }; }
    if (art === 'dorf') { const n = dorfname(st, land, f), o = { i: st.nr++, name: n.name, f, x, y, st: 0, ew: 34, neu: st.monat, ...(n.heute ? { heute: 1 } : {}), ...(n.echt ? { echt: n.echt } : {}) }; st.orte.push(o); st.stat.dorf++; notiz(st, `${o.name} wird gegründet.`); return { ok: true, ort: o }; }
    const b = { i: st.nr++, art, f, x, y, neu: st.monat }; st.bauten.push(b); if (T.notiz[art]) notiz(st, T.notiz[art]); return { ok: true, bau: b };
  }
  if (h.t === 'weg') { const a = ort(h.a), b = ort(h.b); if (!a || !b || !st.frei.includes('weg')) return nein(spaeter); const p = wegplan(st, land, d, a, b); if (p.grund) return nein(p.grund); if (!reicht(st, p.kosten)) return nein(knapp); zahle(st, p.kosten); st.wege.push({ i: st.nr++, a: a.i, b: b.i, l: p.l, br: p.bruecken }); st.stat.weg++; notiz(st, `Ein Pfad verbindet ${a.name} und ${b.name}.`); return { ok: true }; }
  if (h.t === 'ausbau') { const o = ort(h.i); if (!o || !st.frei.includes('stadt')) return nein(spaeter); const a = ausbau(st, land, d, o); if (!a) return nein('Mehr geht nicht.'); if (a.grund) return nein(a.grund); if (!reicht(st, a.kosten)) return nein(knapp); zahle(st, a.kosten); o.st++; notiz(st, o.st === 1 ? `In ${o.name} siedeln sich Handwerker an.` : T.notiz.stufe(o.name)); return { ok: true, ort: o }; }
  if (h.t === 'gebiet') { const p = gebietpreis(st), g = h.g; if (!GEBIETE[g] || st.gebiete.includes(g) || !p || !st.frei.includes('gebiet')) return nein(spaeter); if (d.bezirke < p.ew) return nein(`Dafür braucht ihr ${p.ew} ${WORT.bezirke}.`); if (st.gut.ware < p.ware) return nein('Dafür fehlen noch Tauschwaren.'); st.gut.ware -= p.ware; st.gebiete.push(g); notiz(st, g === 4 ? T.notiz.wild : T.notiz.bund(GEBIETE[g].name)); return { ok: true }; }
  if (h.t === 'abriss') { const i = st.bauten.findIndex(b => b.i === h.i && !b.k), w = st.wege.findIndex(w => w.i === h.i && !w.n); if (i >= 0) { zahle(st, Object.fromEntries(Object.entries(ART[st.bauten[i].art].kosten).map(([g, n]) => [g, Math.floor(n / 2)])), 1); st.bauten.splice(i, 1); return { ok: true }; } if (w >= 0) { st.wege.splice(w, 1); return { ok: true }; } return nein('Das bleibt stehen.'); }
  if (h.t === 'kauf') { const p = KAUF[h.g]; if (!p || !st.frei.includes('kauf')) return nein(spaeter); if (st.gut.ware < p) return nein('Dafür fehlen noch Tauschwaren.'); if (st.gut[h.g] + 20 > speicher(d)) return nein('Der Speicher ist voll.'); st.gut.ware -= p; st.gut[h.g] += 20; return { ok: true }; }
  if (h.t === 'wahl') { const r = antworte(st, d, EREIGNISSE, h.w); if (st.extra.kirche === 1) { st.extra.kirche = 2; st.bauten.push({ i: st.nr++, k: FELSEN, art: 'bischof', name: T.ende.kirche[0], ...land.felsen, neu: st.monat }); } if (st.extra.fall) { (T.ende.tribut ? befreit : faellt)(st, land, d); delete st.extra.fall; } return r; }
  return nein('Unbekannt.');
}
export const gebietpreis = st => GEBIET_PREIS[st.gebiete.length] || null;
/** Das Ende der Epoche: Der Hauptort hört auf zu bestehen, die Sieger bauen am Platz FELSEN (Sachsen: Gana und Meißen). fall: Anteil der Menschen, die ringsum bleiben */
function faellt(st, land, d) {
  const E = T.ende, g = st.orte.find(o => o.k === E.sitz); if (g) { for (const o of d.orte) if (o !== g && land.weit(o.f, g.f) < 5) o.ew = Math.max(30, o.ew * st.extra.fall); st.orte = st.orte.filter(o => o !== g); st.wege = st.wege.filter(w => w.a !== g.i && w.b !== g.i); st.bauten.push({ i: st.nr++, k: E.sitz, art: 'brand', name: E.sitzname, f: g.f, x: g.x, y: g.y }); }
  st.bauten.push({ i: st.nr++, k: FELSEN, art: 'koenig', name: E.burgname, ...land.felsen }); st.extra.reich = 1; notiz(st, E.notiz);
}
/** Das andere Ende (Brandenburg 983): Die Fremden werden vertrieben, ihre Kirche brennt, und niemand zahlt mehr Tribut */
function befreit(st, land, d) {
  const E = T.ende, g = st.orte.find(o => o.k === E.sitz); for (const o of d.orte) if (land.weit(o.f, g.f) < 5) o.ew = Math.max(30, o.ew * st.extra.fall); st.bauten = st.bauten.filter(b => b.k !== FELSEN); st.bauten.push({ i: st.nr++, k: FELSEN, art: 'brand', name: E.sitzname, ...land.felsen, neu: st.monat }); delete st.extra.reich; st.extra.frei = 1; notiz(st, E.notiz);
}

/** So viel passt in die Speicher; was darüber hinausgeht, wird eingetauscht (40 für 1 Tauschware) */
export const speicher = d => 220 + 25 * d.burgen.length;
/** Ein Monat vergeht. Gibt Meldungen zurück: { art, text, f } */
export function monat(st, land) {
  if (st.offen) return []; let d = rechne(st, land); const M = [], sag = (art, text, mehr) => M.push({ art, text, ...mehr }); st.monat++; const kal = (st.monat + AB) % 12; for (const g of GUETER) st.gut[g] = Math.max(0, st.gut[g] + d.jahr[g] / 12); const S = speicher(d); for (const g of ['nahrung', 'holz', 'eisen']) if (st.gut[g] > S) { st.gut.ware += (st.gut[g] - S) / 40; st.gut[g] = S; } const hunger = st.gut.nahrung <= 0 && d.jahr.nahrung < 0; if (hunger && !st.hunger) sag('schlecht', 'Die Vorräte sind leer. Gründe Weiler oder schicke Fischer an den Fluss.'); st.hunger = hunger;
  for (const o of d.orte) { const j = d.je.get(o.i); if (hunger) { o.ew = Math.max(28, o.ew * (o.st ? 0.992 : 0.997)); continue; } if (o.ew >= j.platz) { o.ew = Math.max(j.platz, o.ew * 0.997); continue; } o.ew = Math.min(j.platz, o.ew + (o.ew * (o.st ? 0.08 : 0.16) * (1 - o.ew / j.platz) + (o.st ? 7 : 4)) / 12 * (j.sicher ? 1 : 0.6) * (j.hain ? 1.35 : 1) * (o.st && !j.wege ? 0.4 : 1)); }
  if (kal === 2) sag(...orakel(st, land)); if (kal === 9 && st.zeichen === 'blut') { const n = d.orte.filter(o => !d.je.get(o.i).sicher).length; if (n) { st.offen = { id: 'ueberfall', n }; st.gesehen.push('ueberfall'); sag('ereignis', ''); } else sag('gut', WORT.hinter); }
  d = rechne(st, land); pruefeAuftrag(st, d, land, AUFTRAEGE, sag); pruefeEreignis(st, d, land, EREIGNISSE, sag);
  return M;
}
/** Jeden März zeigt sich am heiligen Ort, was das Jahr bringt */
function orakel(st, land) {
  const z = zufall(st), f = land.quelle.f; st.zeichen = z < 0.42 ? 'voll' : z < 0.68 && st.monat > 30 && st.monat - (st.extra.blut || 0) > 40 ? 'blut' : 'still'; if (st.zeichen === 'blut') st.extra.blut = st.monat;
  return [{ voll: 'gut', blut: 'schlecht', still: '' }[st.zeichen], T.orakel[st.zeichen], { f }];
}

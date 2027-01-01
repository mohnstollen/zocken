// Spielt die Industriezeit nach einfachen Regeln durch: Damit prüfen die Tests, ob alle Aufträge zu schaffen sind.
import * as R from '../client/js/industrie/regeln.js';
import { AUFTRAEGE, EREIGNISSE, TEXTE as T } from '../client/js/industrie/inhalt.js';

/** fleiss: Handlungen je Monat. Gibt { st, d } zurück. */
export function spiele(L, seed, { fleiss = 0.6, jahre = 120, strecke: S, nach } = {}) {
  const st = R.neu(L, seed), alle = [...L.drin.keys()].filter(f => L.drin[f]), plaene = new Map(); let d = R.rechne(st, L), kraft = 0;
  const tu = h => { const klein = h.t === 'wahl' || h.t === 'kauf'; if (kraft < 1 && !klein) return { fehler: 'Zeit' }; const r = R.handle(st, L, h); if (!r.fehler && h.t !== 'wahl') kraft -= h.t === 'kauf' ? 0.2 : 1; d = R.rechne(st, L); return r; };
  const zahl = art => st.bauten.filter(b => b.art === art).length, ort = k => st.orte.find(o => o.k === k), auftrag = () => AUFTRAEGE[st.auftrag], weit = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const plan = (a, b) => { const k = Math.min(a.i, b.i) + '-' + Math.max(a.i, b.i); if (!plaene.has(k)) plaene.set(k, R.wegplan({ wege: [] }, L, d, a, b)); return plaene.get(k); };
  /** Was fehlt, beim Händler holen, wenn genug Geld da ist */
  const hole = (k, rest = 0) => { if (R.reicht(st, k)) return true; if (!st.frei.includes('kauf')) return false; let geld = k.geld || 0; for (const g of ['kohle', 'eisen', 'ziegel']) geld += Math.max(0, Math.ceil(((k[g] || 0) - st.gut[g]) / 20)) * R.KAUF[g]; if (st.gut.geld < geld + rest) return false; for (const g of ['kohle', 'eisen', 'ziegel']) while (st.gut[g] < (k[g] || 0)) if (tu({ t: 'kauf', g, n: k[g] - st.gut[g] > 60 && st.gut[g] + 100 <= R.speicher(d) ? 100 : 20 }).fehler) return false; return R.reicht(st, k); };
  const setz = (art, wert, rest = 0, min = -1e9) => { if (kraft < 1 || !st.frei.includes(art) || !hole(R.kosten(st, art), rest)) return false; let b = null, bw = min; for (const f of alle) { if (R.warumNicht(st, L, d, art, f)) continue; const w = wert(f); if (w > bw) { bw = w; b = f; } } return b !== null && !tu({ t: 'bau', art, f: b }).fehler; };
  const strecke = (a, b, rest = 0) => { const p = plan(a, b); return !p.grund && hole(p.kosten, rest) && !tu({ t: 'weg', a: a.i, b: b.i }).fehler; }, stadt = art => f => { const o = R.stadtBei(L, d, art, f); return (d.je.get(o.i).wege ? 5 : 0) + o.st * 3 + (d.je.get(o.i).arbeit < d.je.get(o.i).wohnen ? 2 : 0) + (art === 'weberei' && L.fluss[f] ? 1 : 0); };
  /** Die billigste Strecke, die eine Stadt ohne Bahn ans Netz bringt */
  const naechste = (rest = 0) => { const netz = d.knoten.filter(o => d.je.get(o.i).wege), frei = d.orte.filter(o => !d.je.get(o.i).wege); let b = null, bw = 1e9; for (const o of frei) for (const n of [...netz].sort((p, q) => weit(p, o) - weit(q, o)).slice(0, 2)) { const p = plan(n, o); if (p.grund) continue; const w = (p.kosten.geld + p.kosten.eisen) / Math.sqrt(o.ew); if (w < bw) { bw = w; b = [n, o]; } } return b && strecke(...b, rest); };
  for (let m = 0; m < 12 * jahre && !st.sieg; m++) {
    R.monat(st, L); d = R.rechne(st, L); nach?.(st, d); if (st.offen) { const w = EREIGNISSE.find(e => e.id === st.offen.id).wahl(st.offen); tu({ t: 'wahl', w: w.findIndex(x => !x.kosten || R.reicht(st, x.kosten)) }); }
    kraft = Math.min(3, kraft + fleiss); const a = auftrag(); if (kraft < 1 || !a) continue; let spar = 0;
    if (st.auftrag === 0) strecke(ort(S[0]), ort(S[1])); else if (a.hin[0] === 'spitze') { const w = S.slice(1); for (let i = 0; i + 1 < w.length; i++) if (!R.verbunden(st, d, w[i], w[i + 1])) { strecke(ort(w[i]), ort(w[i + 1])); break; } }
    else if (a.hin[0] === 'sonder' && st.gebiete.includes(T.sonder.gebiet ?? 2)) { spar = 60; strecke(...T.sonder.paar.split(',').map(ort)); }
    if (a.werkzeug && !['weg', 'zeche'].includes(a.werkzeug)) { const k = R.kosten(st, a.werkzeug); spar = k.geld; setz(a.werkzeug, a.werkzeug === 'garten' || a.werkzeug === 'talsperre' ? f => d.orte.filter(o => L.weit(o.f, f) <= R.reichweite(a.werkzeug)).reduce((s, o) => s + o.ew, 0) : a.werkzeug === 'ewerk' ? f => d.orte.filter(o => L.weit(o.f, f) <= 6).reduce((s, o) => s + o.ew, 0) : stadt(a.werkzeug)); }
    const p = R.gebietpreis(st), g = [1, 2, 3, 4].find(g => !st.gebiete.includes(g)); if (p && g && st.frei.includes('gebiet') && d.ew >= p.ew) { spar = Math.max(spar, p.geld); tu({ t: 'gebiet', g }); }
    if (d.jahr.kohle < 4 && st.frei.includes('zeche')) setz('zeche', stadt('zeche')); if (d.jahr.ziegel < 14 + zahl('eisenwerk') * 6) setz('ziegelei', stadt('ziegelei'), spar); if (st.frei.includes('eisenwerk') && d.jahr.eisen < 14) setz('eisenwerk', stadt('eisenwerk'), spar);
    if (st.frei.includes('stadt')) for (const o of [...d.orte].sort((p, q) => q.st - p.st || q.ew - p.ew)) { const x = R.ausbau(st, L, d, o); if (x && !x.grund && hole(x.kosten, a.bild === 'stadt' || a.bild === 'tram' ? 0 : spar)) { tu({ t: 'ausbau', i: o.i }); break; } }
    for (const art of ['garten', 'talsperre']) if (st.frei.includes(art)) setz(art, f => d.orte.filter(o => o.ew > 25000 && !d.je.get(o.i).sauber && L.weit(o.f, f) <= R.reichweite(art)).length, spar, 0); if (st.frei.includes('ewerk')) setz('ewerk', f => d.orte.filter(o => !d.je.get(o.i).strom && L.weit(o.f, f) <= 6).reduce((s, o) => s + d.je.get(o.i).fabriken + o.st, 0), spar, 5);
    if (st.auftrag > 2) naechste(spar + 20); if (st.frei.includes('porzellan') && zahl('porzellan') * 2 < zahl('weberei')) setz('porzellan', stadt('porzellan'), spar + 40); if (st.frei.includes('zucker') && zahl('zucker') * 2 < zahl('weberei')) setz('zucker', stadt('zucker'), spar + 40); if (st.frei.includes('hafen') && d.jahr.ziegel > 30) setz('hafen', f => 1, spar + 40); if (st.frei.includes('maschinen') && d.jahr.kohle > -20) setz('maschinen', f => stadt('maschinen')(f), spar + 30); if (st.auftrag > 0) setz('weberei', f => stadt('weberei')(f), spar + 40);
  }
  return { st, d };
}

// Spielt die DDR-Zeit nach einfachen Regeln durch: Damit prüfen die Tests, ob alle Aufträge zu schaffen sind.
import * as R from '../client/js/ddr/regeln.js';
import { AUFTRAEGE, EREIGNISSE, TEXTE as T } from '../client/js/ddr/inhalt.js';

/** fleiss: Handlungen je Monat. Gibt { st, d } zurück. */
export function spiele(L, seed, { fleiss = 0.6, jahre = 45, nach } = {}) {
  const st = R.neu(L, seed), alle = [...L.drin.keys()].filter(f => L.drin[f]), plaene = new Map(); let d = R.rechne(st, L), kraft = 0;
  const tu = h => { const klein = h.t === 'wahl' || h.t === 'kauf'; if (kraft < 1 && !klein) return { fehler: 'Zeit' }; const r = R.handle(st, L, h); if (!r.fehler && h.t !== 'wahl') kraft -= h.t === 'kauf' ? 0.2 : 1; d = R.rechne(st, L); return r; };
  const zahl = art => st.bauten.filter(b => b.art === art && !R.leer(st, b)).length, weit = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), J = o => d.je.get(o.i), dreck = (f, r) => d.orte.filter(o => L.weit(o.f, f) <= r).reduce((s, o) => s + o.ew, 0);
  const plan = (a, b) => { const k = Math.min(a.i, b.i) + '-' + Math.max(a.i, b.i); if (!plaene.has(k)) plaene.set(k, R.wegplan({ wege: [] }, L, d, a, b)); return plaene.get(k); };
  /** Was fehlt, zukaufen, wenn genug Geld da ist */
  const hole = (k, rest = 0) => { if (R.reicht(st, k)) return st.gut.geld >= (k.geld || 0) + rest; if (!st.frei.includes('kauf')) return false; let geld = k.geld || 0; for (const g of ['kohle', 'beton', 'waren']) geld += Math.max(0, Math.ceil(((k[g] || 0) - st.gut[g]) / 20)) * R.KAUF[g]; if (st.gut.geld < geld + rest) return false; for (const g of ['kohle', 'beton', 'waren']) while (st.gut[g] < (k[g] || 0)) if (tu({ t: 'kauf', g, n: k[g] - st.gut[g] > 60 && st.gut[g] + 100 <= R.speicher(d) ? 100 : 20 }).fehler) return false; return R.reicht(st, k); };
  const setz = (art, wert, rest = 0, min = -1e9) => { if (kraft < 1 || !st.frei.includes(art) || !hole(R.kosten(st, art), rest)) return false; let b = null, bw = min; for (const f of alle) { if (R.warumNicht(st, L, d, art, f)) continue; const w = wert(f); if (w > bw) { bw = w; b = f; } } return b !== null && !tu({ t: 'bau', art, f: b }).fehler; };
  const strecke = (a, b, rest = 0) => { const p = plan(a, b); return !p.grund && hole(p.kosten, rest) && !tu({ t: 'weg', a: a.i, b: b.i }).fehler; };
  const naechste = (rest = 0) => { const netz = d.orte.filter(o => J(o).wege), frei = d.orte.filter(o => !J(o).wege); let b = null, bw = 1e9; for (const o of frei) for (const n of [...(netz.length ? netz : frei)].filter(n => n !== o).sort((p, q) => weit(p, o) - weit(q, o)).slice(0, 2)) { const p = plan(n, o); if (p.grund) continue; const w = (p.kosten.geld + p.kosten.beton) / Math.sqrt(o.ew); if (w < bw) { bw = w; b = [n, o]; } } return b && strecke(...b, rest); };
  // Was der Bau an einer Stelle wert ist
  const W = {
    neubau: f => { const o = R.stadtBei(L, d, 'neubau', f), j = J(o), n = R.WOHNEN[o.st], fehlt = o.ew - j.wohnen; return fehlt > 0 ? Math.min(1, fehlt / n) * n : -1; }, betonwerk: f => { const o = R.stadtBei(L, d, 'betonwerk', f), j = J(o); return (j.wege ? 5 : 0) + (j.strom ? 3 : 0) + o.st; }, betrieb: f => { const o = R.stadtBei(L, d, 'betrieb', f), j = J(o); return (j.wege ? 5 : 0) + (j.strom ? 3 : 0) + o.st * 4; }, tagebau: f => -dreck(f, R.SCHMUTZ.tagebau),
    kraftwerk: f => d.orte.filter(o => !J(o).strom && L.weit(o.f, f) <= 8).reduce((s, o) => s + Math.sqrt(o.ew) + J(o).fabriken * 60, 0) - dreck(f, R.SCHMUTZ.kraftwerk) / 400, see: () => 1, kali: f => { const o = R.stadtBei(L, d, 'kali', f), j = J(o); return (j.wege ? 5 : 0) + (j.strom ? 3 : 0); }, chemie: f => { const o = R.stadtBei(L, d, 'chemie', f), j = J(o); return (j.wege ? 5 : 0) + (j.strom ? 3 : 0) - dreck(f, R.SCHMUTZ.chemie) / 30000; },
  }; for (const art of ['kultur', 'talsperre']) W[art] = f => d.orte.filter(o => !J(o).freizeit && L.weit(o.f, f) <= R.reichweite(art)).reduce((s, o) => s + o.ew, 0);
  const in_ = (art, k) => { const o = st.orte.find(o => o.k === k); return f => R.stadtBei(L, d, art, f) === o ? 1 : -1; };
  for (let m = 0; m < 12 * jahre && !st.sieg; m++) {
    R.monat(st, L); d = R.rechne(st, L); nach?.(st, d); if (st.offen) { const w = EREIGNISSE.find(e => e.id === st.offen.id).wahl(st.offen); tu({ t: 'wahl', w: w.findIndex(x => !x.kosten || R.reicht(st, x.kosten)) }); }
    kraft = Math.min(3, kraft + fleiss); const a = AUFTRAEGE[st.auftrag]; if (kraft < 1 || !a) continue; let spar = 0;
    if (a.werkzeug && a.hin[0] === 'stadt' && st.gebiete.includes(a.hin[2])) { spar = { kali: 90, chemie: 130 }[a.werkzeug] || 60; setz(a.werkzeug, /kali|chemie/.test(a.werkzeug) ? W[a.werkzeug] : in_(a.werkzeug, a.hin[1]), 0, /kali|chemie/.test(a.werkzeug) ? -1e9 : 0); }
    else if (a.werkzeug && a.werkzeug !== 'weg' && a.hin[0] !== 'stadt') { spar = R.kosten(st, a.werkzeug).geld; setz(a.werkzeug, W[a.werkzeug], 0, a.werkzeug === 'neubau' ? 0 : -1e9); }
    const froh = a.titel === 'Zufriedene Städte'; if (froh) { setz('kultur', W.kultur, 0, 3000); setz('neubau', W.neubau, 0, 1500); }
    if (a.bild === 'tram') setz('kraftwerk', W.kraftwerk, 0, 60); if (a.bild === 'zentrum') spar = 420; if (a.bild === 'tram') spar = 160;
    const p = R.gebietpreis(st), g = T.reihe.find(g => !st.gebiete.includes(g)); if (p && g && st.frei.includes('gebiet') && d.neubau >= p.ew) { spar = Math.max(spar, p.geld); tu({ t: 'gebiet', g }); } else if (p && g && (a.hin[0] === 'grenzen' || /Baukasten/.test(a.titel)) || p && g && a.hin[0] === 'stadt' && !st.gebiete.includes(a.hin[2])) { spar = Math.max(spar, 60); setz('neubau', W.neubau, 0, 1500); }
    if (d.jahr.kohle < 6) setz('tagebau', W.tagebau); if (d.jahr.waren < 5 || st.auftrag > 6 && d.jahr.geld < 150 * st.gebiete.length) setz('betrieb', W.betrieb, d.jahr.waren < 5 ? 0 : spar / 2); if (d.jahr.beton < 40 + st.gebiete.length * 40) setz('betonwerk', W.betonwerk, spar);
    if (st.frei.includes('stadt')) for (const o of [...d.orte].sort((p, q) => froh ? p.st - q.st || q.ew - p.ew : q.st - p.st || q.ew - p.ew)) { const x = R.ausbau(st, L, d, o); if (a.bild === 'tram' && !o.st && (o.ew < 18000 || d.orte.filter(o => o.st && o.ew >= 18000).length >= 3) || a.bild === 'zentrum' && o.st < 2) continue; if (x && !x.grund && hole(x.kosten, /stadt|tram|zentrum/.test(a.bild) ? 0 : spar)) { tu({ t: 'ausbau', i: o.i }); break; } }
    if (st.frei.includes('weg') && d.jahr.beton > 0) naechste(spar); setz('neubau', W.neubau, spar, 1500); setz('kraftwerk', W.kraftwerk, spar + 20, 60); if (T.art.kali && zahl('kali') < 4 && st.auftrag > 10) setz('kali', W.kali, spar); if (T.art.chemie && zahl('chemie') < 3 && st.auftrag > 10) setz('chemie', W.chemie, spar); for (const art of ['kultur', 'talsperre']) setz(art, W[art], spar, 20000); if (st.frei.includes('see')) setz('see', W.see, spar); setz('betrieb', W.betrieb, spar + 40);
  }
  return { st, d };
}

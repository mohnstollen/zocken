// Spielt das Mittelalter nach einfachen Regeln durch: Damit prüfen die Tests, ob alle Aufträge zu schaffen sind.
import * as R from '../client/js/mittelalter/regeln.js';
import { AUFTRAEGE } from '../client/js/laender/sachsen/mittelalter/auftraege.js';
import { EREIGNISSE } from '../client/js/laender/sachsen/mittelalter/ereignisse.js';

/** fleiss: Handlungen je Monat. Gibt { st, d, funde } zurück. */
export function spiele(L, seed, { fleiss = 0.6, jahre = 120, nach } = {}) {
  const st = R.neu(L, seed), alle = [...L.drin.keys()].filter(f => L.drin[f]); let d = R.rechne(st, L), kraft = 0;
  const tu = h => { const klein = h.t === 'wahl' || h.t === 'kauf'; if (kraft < 1 && !klein) return { fehler: 'Zeit' }; const r = R.handle(st, L, h); if (!r.fehler && h.t !== 'wahl') kraft -= h.t === 'kauf' ? 0.2 : 1; d = R.rechne(st, L); return r; };
  const spar = () => { const a = AUFTRAEGE[st.auftrag], w = a?.werkzeug; return w && !['dorf', 'roden', 'weg'].includes(w) ? R.kosten(st, w) : a?.titel === 'Eine große Stadt' ? { stein: 160, holz: 80, silber: 150 } : st.auftrag === 6 || st.auftrag === 7 ? { stein: 30, holz: 50, silber: 40 } : {}; };
  const drin = (k, s) => Object.entries(k).every(([g, n]) => st.gut[g] - n >= (s[g] || 0)), kann = art => kraft >= 1 && st.frei.includes(art) && drin(R.kosten(st, art), AUFTRAEGE[st.auftrag]?.werkzeug === art ? {} : spar());
  const beste = (art, wert, min = -1e9) => { let b = null, bw = min; for (const f of alle) { if (R.warumNicht(st, L, d, art, f)) continue; const w = wert(f); if (w > bw) { bw = w; b = f; } } return b; }, setz = (art, wert, min) => { if (!kann(art)) return false; const f = beste(art, wert, min); return f !== null && !tu({ t: 'bau', art, f }).fehler; };
  const nah = (f, r, frei) => d.orte.filter(o => L.weit(o.f, f) <= r && frei(d.je.get(o.i))).length, ernte = f => R.aecker(L, d, f).reduce((s, t) => s + L.gut[t], 0);
  for (let m = 0; m < 12 * jahre && !st.sieg; m++) {
    R.monat(st, L); d = R.rechne(st, L); nach?.(st, d); if (st.offen) { const w = EREIGNISSE.find(e => e.id === st.offen.id).wahl(st.offen); tu({ t: 'wahl', w: w.findIndex(x => !x.kosten || R.reicht(st, x.kosten)) }); }
    kraft = Math.min(3, kraft + fleiss); const a = AUFTRAEGE[st.auftrag]; if (kraft < 1 || !a) continue; if (st.frei.includes('kauf')) for (const g of ['holz', 'stein']) while (st.gut[g] < 140 && st.gut.silber > 200 + R.KAUF[g] && kraft >= 1 && !tu({ t: 'kauf', g }).fehler);
    if (kann('mine') && st.funde.length) tu({ t: 'bau', art: 'mine', f: L.erz.find(e => e.id === st.funde[0]).f }); if (kann('erz') && !st.funde.length && (a.werkzeug === 'erz' || m % 24 === 0)) { const z = L.erz.find(e => st.gebiete.includes(L.gebiet[e.f]) && !st.bauten.some(b => b.erz === e.id)); if (z) setz('erz', f => -Math.abs(L.weit(f, z.f) - (st.stat.erz ? 1 : 4))); }
    if (d.jahr.holz < 20 + d.orte.length * 1.2) setz('forst', f => L.um(f, 1).filter(d.wald).length); if (d.jahr.stein < 20 + 8 * st.gebiete.length) setz('stein', () => 1); setz('muehle', f => nah(f, 2.6, j => !j.muehle)); if (kann('burg')) setz('burg', f => nah(f, 7, j => !j.sicher), a.werkzeug === 'burg' ? -1 : 1); if (a.werkzeug === 'kloster' || d.jahr.nahrung < 60) setz('kloster', f => nah(f, 3.6, j => !j.kloster), 1);
    if (st.frei.includes('stadt')) for (const o of [...d.orte].sort((p, q) => q.st - p.st)) { const x = R.ausbau(st, L, d, o); if (x && !x.grund && drin(x.kosten, a.werkzeug || a.titel === 'Eine große Stadt' && o.st !== 2 ? spar() : {}) && (d.jahr.nahrung > 0 || o.st)) { tu({ t: 'ausbau', i: o.i }); break; } }
    if (st.frei.includes('weg')) { const weit = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), o = d.orte.filter(o => !d.je.get(o.i).wege).sort((p, q) => q.ew - p.ew)[0]; if (o) tu({ t: 'weg', a: o.i, b: d.orte.filter(p => p !== o).sort((p, q) => weit(p, o) - weit(q, o))[0].i }); else { const s = d.orte.filter(o => o.st), frei = o => (d.je.get(o.i).nutzt || 0) < R.HAENDLER[o.st]; for (let i = 0; i < 8; i++) { const p = s[(m * 7 + i * 3) % s.length], q = s[(m * 5 + i * 11 + 1) % s.length]; if (p !== q && weit(p, q) > 5 && weit(p, q) < 13 && frei(p) && frei(q) && !tu({ t: 'weg', a: p.i, b: q.i }).fehler) break; } } }
    const p = R.gebietpreis(st), g = [1, 2, 3, 4].find(g => !st.gebiete.includes(g)); if (p && g && st.frei.includes('gebiet') && d.ew >= p.ew) tu({ t: 'gebiet', g }); if (d.orte.length > 30 + 14 * st.gebiete.length || !setz('dorf', ernte, 3.2)) if (st.gut.nahrung > 60) setz('roden', f => L.gut[f] + d.orte.reduce((s, o) => s + (L.weit(o.f, f) < 1.5 ? 2 : L.weit(o.f, f) < 3.2 ? 0.5 : 0), 0));
  }
  return { st, d };
}

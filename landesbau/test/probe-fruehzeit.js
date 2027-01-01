// Spielt die Frühzeit nach einfachen Regeln durch: Damit prüfen die Tests, ob alle Aufträge zu schaffen sind.
import * as R from '../client/js/fruehzeit/regeln.js';
import { AUFTRAEGE, EREIGNISSE, TEXTE as T } from '../client/js/fruehzeit/inhalt.js';

/** fleiss: Handlungen je Monat. Gibt { st, d } zurück. */
export function spiele(L, seed, { fleiss = 0.6, jahre = 130, nach, abseits = 'zschaitz' } = {}) {
  const st = R.neu(L, seed), alle = [...L.drin.keys()].filter(f => L.drin[f]); let d = R.rechne(st, L), kraft = 0;
  const tu = h => { const klein = h.t === 'wahl' || h.t === 'kauf'; if (kraft < 1 && !klein) return { fehler: 'Zeit' }; const r = R.handle(st, L, h); if (!r.fehler && h.t !== 'wahl') kraft -= h.t === 'kauf' ? 0.2 : 1; d = R.rechne(st, L); return r; };
  const drin = k => R.reicht(st, k), n = art => st.bauten.filter(b => b.art === art).length;
  const beste = (art, wert, min = -1e9) => { let b = null, bw = min; for (const f of alle) { if (R.warumNicht(st, L, d, art, f)) continue; const w = wert(f); if (w > bw) { bw = w; b = f; } } return b; };
  const setz = (art, wert, min, rest = {}) => { if (kraft < 1 || !st.frei.includes(art)) return false; const k = { ...R.kosten(st, art) }; for (const g in rest) k[g] = (k[g] || 0) + rest[g]; if (!drin(k)) return false; const f = beste(art, wert, min); return f !== null && !tu({ t: 'bau', art, f }).fehler; };
  const um = (f, r, frei = () => true) => d.orte.filter(o => L.weit(o.f, f) <= r && frei(o, d.je.get(o.i))).length, ernte = f => R.aecker(L, d, f).reduce((s, t) => s + L.gut[t], 0), wald = f => L.um(f, 1).filter(d.wald).length;
  for (let m = 0; m < 12 * jahre && !st.sieg; m++) {
    R.monat(st, L); d = R.rechne(st, L); nach?.(st, d); if (st.offen) { const w = EREIGNISSE.find(e => e.id === st.offen.id).wahl(st.offen); tu({ t: 'wahl', w: w.findIndex(x => !x.kosten || drin(x.kosten)) }); }
    kraft = Math.min(3, kraft + fleiss); const a = AUFTRAEGE[st.auftrag], w = a?.werkzeug; if (kraft < 1 || !a) continue; if (st.frei.includes('kauf')) for (const g of ['holz', 'eisen']) while (st.gut[g] < 60 && st.gut.ware > 130 + R.KAUF[g] && kraft >= 1 && !tu({ t: 'kauf', g }).fehler);
    if (w === 'ofen' || n('ofen') < Math.min(3, d.doerfer / 5)) setz('ofen', wald); if (w === 'koppel' || n('koppel') < 2 * st.gebiete.length) setz('koppel', f => R.koppelgras(L, d, f), 4); if (w === 'siede' || n('siede') < 2 * st.gebiete.length) setz('siede', wald); if (w === 'zeidler' || n('zeidler') < 4 + 4 * st.gebiete.length) setz('zeidler', wald, 6); if (w === 'fischer' || d.jahr.nahrung < 90) setz('fischer', f => L.fluss[f]); if (w === 'hain' || d.orte.length > 14) setz('hain', f => um(f, 3.6), w === 'hain' ? 1 : 3); if (w === 'markt' || st.frei.includes('kauf')) setz('markt', f => L.fluss[f]);
    if (w === 'wall' && !drin(R.kosten(st, 'wall'))) { if (st.gut.holz < 60 && st.gut.nahrung > 45) setz('roden', f => L.gut[f]); continue; } if (w === 'wall') setz('wall', f => um(f, 3.2, (o, j) => !j.sicher), 0);
    if (st.frei.includes('weg')) { const weit = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), z = w === 'weg' ? d.orte.find(o => o.k === abseits) : d.orte.filter(o => !o.st && d.je.get(o.i).wege).length > 8 ? null : d.orte.filter(o => !d.je.get(o.i).wege && o.ew > 70).sort((p, q) => q.ew - p.ew)[0]; if (z) tu({ t: 'weg', a: z.i, b: d.orte.filter(p => p !== z).sort((p, q) => weit(p, z) - weit(q, z))[0].i }); else { const s = d.orte.filter(o => o.st), frei = o => (d.je.get(o.i).nutzt || 0) < R.HAENDLER[o.st]; for (let i = 0; i < 6; i++) { const p = s[(m * 7 + i * 3) % s.length], q = s[(m * 5 + i * 11 + 1) % s.length]; if (p && p !== q && weit(p, q) > 4 && weit(p, q) < 13 && frei(p) && frei(q) && !tu({ t: 'weg', a: p.i, b: q.i }).fehler) break; } } }
    if (st.frei.includes('stadt')) for (const o of [...d.orte].sort((p, q) => q.st - p.st || q.ew - p.ew)) { const x = R.ausbau(st, L, d, o); if (x && !x.grund && drin(x.kosten) && d.jahr.nahrung > 20) { tu({ t: 'ausbau', i: o.i }); break; } }
    setz('wall', f => um(f, 3.2, (o, j) => !j.sicher), w === 'wall' ? 0 : 2); const p = R.gebietpreis(st), g = T.reihe.find(g => !st.gebiete.includes(g)); if (p && g && st.frei.includes('gebiet') && d.bezirke >= p.ew) tu({ t: 'gebiet', g });
    const l = R.luecke(st, L, d); if (l && kraft >= 1) { if (drin(R.kosten(st, l.art))) tu({ t: 'bau', art: l.art, f: l.f }); else if (a.hin?.[0] === 'bezirk' || a.hin?.[0] === 'bund' && d.bezirke < (R.gebietpreis(st)?.ew || 0)) continue; }
    if (!setz('dorf', f => ernte(f) + (ernte(f) > 2.5 ? (w === 'wall' ? 4 : 1.5) * Math.min(3, um(f, 3.2, (o, j) => !j.sicher)) : 0), 2.5)) if (st.gut.nahrung > 45) setz('roden', f => L.nass[f] * 0.6 + L.gut[f] + d.orte.reduce((s, o) => s + (L.weit(o.f, f) < 1.5 ? (wald(o.f) > 3 ? 1.5 : -1) : L.weit(o.f, f) < 3.2 ? 0.4 : 0), 0));
  }
  return { st, d };
}

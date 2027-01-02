// Spielt die Gegenwart nach einfachen Regeln durch: Damit prüfen die Tests, ob alle Aufträge zu schaffen sind.
import * as R from '../client/js/gegenwart/regeln.js';
import { AUFTRAEGE, EREIGNISSE, TEXTE as T } from '../client/js/gegenwart/inhalt.js';

/** fleiss: Handlungen je Monat. Gibt { st, d } zurück. */
export function spiele(L, seed, { fleiss = 0.6, jahre = 45, nach } = {}) {
  const st = R.neu(L, seed), alle = [...L.drin.keys()].filter(f => L.drin[f]), plaene = new Map(); let d = R.rechne(st, L), kraft = 0;
  const tu = h => { const klein = h.t === 'wahl' || h.t === 'kauf'; if (kraft < 1 && !klein) return { fehler: 'Zeit' }; const r = R.handle(st, L, h); if (!r.fehler && h.t !== 'wahl') kraft -= h.t === 'kauf' ? 0.2 : 1; d = R.rechne(st, L); return r; };
  const J = o => d.je.get(o.i), weit = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), zahl = art => st.bauten.filter(b => b.art === art).length;
  const plan = (a, b) => { const k = Math.min(a.i, b.i) + '-' + Math.max(a.i, b.i); if (!plaene.has(k)) plaene.set(k, R.wegplan({ wege: [] }, L, d, a, b)); return plaene.get(k); };
  const setz = (art, wert, rest = 0, min = -1e9) => { if (!R.ART[art]) return false; const k = R.kosten(st, art); if (kraft < 1 || !st.frei.includes(art) || !R.reicht(st, k) || st.gut.geld < (k.geld || 0) + rest) return false; let b = null, bw = min; for (const f of alle) { if (R.warumNicht(st, L, d, art, f)) continue; const w = wert(f); if (w > bw) { bw = w; b = f; } } return b !== null && !tu({ t: 'bau', art, f: b }).fehler; };
  let ziele; const naechste = rest => { const netz = d.orte.filter(o => J(o).wege), frei = d.orte.filter(o => !J(o).wege); const Z = frei.filter(o => ziele?.includes(o.k)), nah = o => Z.some(z => weit(o, z) < Math.min(...netz.map(n => weit(n, z))) - 1); let b = null, bw = 1e9; for (const o of frei) for (const n of netz.sort((p, q) => weit(p, o) - weit(q, o)).slice(0, 2)) { const p = plan(n, o); if (p.grund) continue; const w = p.kosten.geld / Math.sqrt(o.ew) / (nah(o) ? 9 : 1); if (w < bw) { bw = w; b = [n, o, p]; } } return b && st.gut.geld >= b[2].kosten.geld + rest && !tu({ t: 'weg', a: b[0].i, b: b[1].i }).fehler; };
  const fuer = (art, frage) => f => d.orte.filter(o => frage(J(o), o) && L.weit(o.f, f) <= R.reichweite(art)).reduce((s, o) => s + o.ew, 0);
  const W = { gewerbe: f => { const o = R.stadtBei(L, d, 'gewerbe', f); return Math.min(R.ARBEIT[o.st], o.ew - J(o).arbeit); }, werk: f => { const o = R.stadtBei(L, d, 'werk', f), j = J(o); return (j.wege ? 5 : 0) + (j.wissen ? 4 : 0) + o.st * 4 + Math.min(4, (o.ew - j.arbeit) / 2e4); }, wind: f => R.windig(L, f), sonne: f => d.voll.has(f) ? 0 : 1, see: fuer('see', j => !j.freizeit), park: fuer('park', j => !j.freizeit), kultur: fuer('kultur', j => !j.freizeit), deich: fuer('deich', j => j.flut && !j.schutz), institut: fuer('institut', j => !j.wissen), aue: fuer('aue', j => j.flut && !j.schutz), seewind: () => 1 };
  const in_ = (art, k) => { const o = st.orte.find(o => o.k === k); return f => R.stadtBei(L, d, art, f) === o ? 1 : -1; };
  for (let m = 0; m < 12 * jahre && !st.sieg; m++) {
    R.monat(st, L); d = R.rechne(st, L); nach?.(st, d); if (st.offen) { const w = EREIGNISSE.find(e => e.id === st.offen.id).wahl(st.offen); tu({ t: 'wahl', w: w.findIndex(x => !x.kosten || R.reicht(st, x.kosten)) }); }
    kraft = Math.min(3, kraft + fleiss); const a = AUFTRAEGE[st.auftrag]; if (kraft < 1 || !a) continue; let spar = 0; ziele = a.hin[0] === 'ohnestrasse' ? a.hin[1] : null;
    if (a.werkzeug && a.hin[0] === 'stadt' && st.gebiete.includes(a.hin[2])) { spar = R.kosten(st, a.werkzeug).geld; setz(a.werkzeug, in_(a.werkzeug, a.hin[1]), 0, 0); }
    else if (a.werkzeug && a.werkzeug !== 'weg' && a.hin[0] !== 'stadt') { spar = R.kosten(st, a.werkzeug).geld; setz(a.werkzeug, W[a.werkzeug], 0, a.werkzeug === 'gewerbe' ? 0 : -1e9); }
    const p = R.gebietpreis(st), g = T.reihe.find(g => !st.gebiete.includes(g)); if (p && g && st.frei.includes('gebiet') && d.arbeit >= p.ew) { spar = Math.max(spar, p.geld); tu({ t: 'gebiet', g }); }
    if (a.bild === 'zentrum') spar = 420; if (a.bild === 'tram') spar = 170; if (d.jahr.strom < 10) { setz('wind', W.wind); setz('sonne', W.sonne); if (st.gut.strom < 10 && st.frei.includes('kauf')) tu({ t: 'kauf', g: 'strom', n: 20 }); }
    if (a.bild === 'kraftwerk') { const k = d.bauten.find(b => b.art === 'kraftwerk'); if (k && d.jahr.strom > 70) tu({ t: 'abriss', i: k.i }); else { spar = 200; setz('wind', W.wind); setz('sonne', W.sonne); } }
    if (st.frei.includes('stadt')) for (const o of [...d.orte].sort((p, q) => q.st - p.st || q.ew - p.ew)) { const x = R.ausbau(st, L, d, o); if (a.bild === 'tram' && !o.st && (o.ew <= 14000 || d.orte.filter(p => p.st && p.ew > 14000 && J(p).wege).length >= 3) || a.bild === 'zentrum' && o.st < 2) continue; if (x && !x.grund && R.reicht(st, x.kosten) && st.gut.geld >= x.kosten.geld + (/stadt|tram|zentrum/.test(a.bild) ? 0 : spar)) { tu({ t: 'ausbau', i: o.i }); break; } }
    if (d.jahr.wissen < 15 * st.gebiete.length || a.bild === 'zentrum' && d.jahr.wissen < 90) setz('institut', W.institut, 0, 0); const eng = p && g && d.arbeit < p.ew || a.titel.startsWith('Arbeit') || m % 3 === 0; if (eng) { if (st.gut.wissen < R.kosten(st, 'werk').wissen || !setz('werk', W.werk, spar)) setz('gewerbe', W.gewerbe, spar, 1500); } else if (st.frei.includes('weg')) naechste(spar); if (!eng) setz('gewerbe', W.gewerbe, spar + 60, 1500); for (const [art, min] of [['kultur', 9000], ['see', -1], ['park', -1], ['deich', 1], ['aue', 20000]]) setz(art, W[art], spar, min);
  }
  return { st, d };
}

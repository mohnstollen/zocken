// Ein guter nächster Schritt für Aufträge ohne festen Ort („180 Tauschwaren im Jahr“): Das Spiel probiert
// mögliche Handlungen an einer Kopie des Spielstands aus und nennt die, die am meisten bringt.
const VIEL = 1e6, OHNE = new Set(['weg', 'roden', 'erz']);

/** ziel: ein Gut (Ertrag im Jahr), 'menschen' (Platz zum Leben) oder 'bezirke' (Frühzeit). guete(art) ordnet wie beim Bauen die Felder, reihe: Folge der Gebiete.
    Gibt { t, …, plus, ziel, kosten, geht, dann } zurück (wie eine Handlung), { t: 'gebiet', g }, { t: 'warte', i, grund } oder null */
export function rat(R, st, land, ziel, { guete, reihe } = {}) {
  const d = R.rechne(st, land), W = d => ziel === 'menschen' ? d.orte.reduce((s, o) => s + d.je.get(o.i).platz, 0) : ziel === 'bezirke' ? d.burgen.reduce((s, b) => s + Math.min(b.n, R.BEZIRK), 0) + d.bezirke : d.jahr[ziel], jetzt = W(d), zu = new Set(d.orte.filter(o => R.ausbau(st, land, d, o)?.grund).map(o => o.i)), alle = [];
  const probe = (h, mehr) => {
    const k = JSON.parse(JSON.stringify(st)); k.offen = null; for (const g in k.gut) k.gut[g] = VIEL; if (R.handle(k, land, h).fehler) return; const kosten = Object.fromEntries(Object.entries(k.gut).map(([g, n]) => [g, Math.ceil(VIEL - n - 1e-6)]).filter(e => e[1] > 0)); let e = R.rechne(k, land), plus = W(e) - jetzt, dann = null;
    // Macht der Schritt erst einen Ausbau möglich? Dann zählt der Ausbau mit.
    if (h.t !== 'ausbau' && ziel !== 'bezirke') for (const o of e.orte) if (zu.has(o.i) && !R.ausbau(k, land, e, o)?.grund) { if (R.handle(k, land, { t: 'ausbau', i: o.i }).fehler) continue; e = R.rechne(k, land); const p = (W(e) - jetzt) * 0.9; if (p > plus + 0.5) { plus = p; dann = o.i; } break; }
    alle.push({ ...h, ...mehr, plus, dann, kosten, geht: R.reicht(st, kosten), ziel });
  };
  for (const o of d.orte) { const a = R.ausbau(st, land, d, o); if (a && !a.grund) probe({ t: 'ausbau', i: o.i }); }
  for (const art of st.frei) if (R.ART[art] && !OHNE.has(art)) { const L = []; for (let f = 0; f < land.drin.length; f++) if (land.drin[f] && !R.warumNicht(st, land, d, art, f)) L.push(f); const g = guete?.(art), l = g ? g(L).sort((a, b) => b[1] - a[1]).map(e => e[0]) : L.filter((f, i) => i % Math.ceil(L.length / 8) === 0); for (const f of l.slice(0, g ? 3 : 8)) probe({ t: 'bau', art, f }); }
  if (st.frei.includes('weg') && ziel !== 'bezirke') {
    const P = [], da = new Set(st.wege.map(w => Math.min(w.a, w.b) + '-' + Math.max(w.a, w.b))); d.orte.forEach((a, i) => { for (const b of d.orte.slice(i + 1)) { const weit = Math.hypot(a.x - b.x, a.y - b.y); if (weit > 14 || da.has(Math.min(a.i, b.i) + '-' + Math.max(a.i, b.i))) continue; const ohne = [a, b].filter(o => !d.je.get(o.i).wege && (o.st || zu.has(o.i) && o.ew >= R.ausbau(st, land, d, o).ew)); if (!ohne.length && !(a.st && b.st && ziel !== 'menschen')) continue; P.push([ohne.length ? 1e6 + Math.max(...ohne.map(o => o.ew)) - weit * 20 : Math.sqrt(Math.min(a.ew, b.ew)) * weit, a, b]); } });
    P.sort((p, q) => q[0] - p[0]); for (const [, a, b] of [...P.filter(p => p[0] >= 1e6).slice(0, 4), ...P.filter(p => p[0] < 1e6).slice(0, 6)]) probe({ t: 'weg', a: a.i, b: b.i });
  }
  const min = ziel === 'menschen' ? jetzt * 0.002 : ziel === 'bezirke' ? 0.5 : 1.5, L = alle.filter(a => a.plus >= min).sort((a, b) => b.geht - a.geht || b.plus - a.plus); if (L[0]?.geht || ziel === 'bezirke') return L[0] || null;
  // Hier bringt nichts mehr viel: Neues Land hilft weiter, in der Frühzeit braucht es dafür Burgbezirke
  const g = (reihe || [1, 2, 3, 4]).find(g => !st.gebiete.includes(g)); if (g !== undefined && st.frei.includes('gebiet')) { const k = JSON.parse(JSON.stringify(st)); for (const q in k.gut) k.gut[q] = VIEL; if (!R.handle(k, land, { t: 'gebiet', g }).fehler) return { t: 'gebiet', g }; if (R.luecke && !L[0]) { const l = R.luecke(st, land, d); const b = l ? { t: 'bau', ...l, ziel: 'bezirke' } : rat(R, st, land, 'bezirke', { guete, reihe }); if (b) return b; } }
  if (L[0]) return L[0]; const o = d.orte.filter(o => zu.has(o.i)).sort((a, b) => (b.ew / R.ausbau(st, land, d, b).ew) - (a.ew / R.ausbau(st, land, d, a).ew))[0]; return o ? { t: 'warte', i: o.i, grund: R.ausbau(st, land, d, o).grund } : null;
}

// In Berlin ist ein Ort keine eigene Stadt, sondern ein Ort oder ein Stadtteil. Die Sätze der Regeln sprechen von Städten.
// Hier bekommen sie das andere Wort. Was ein Land selbst schreibt, bleibt, wie es ist.

/** Sätze umschreiben. T: TEXTE der Epoche mit teil (männlich, also „der Ort“) und worte { alt: neu }. Ohne teil bleibt jeder Satz gleich. */
export function wortlaut(T) {
  const X = T.teil; if (!X) return s => s; const M = X + 'e', N = M + 'n', G = X === 'Ort' ? 'Ortes' : X + 's';
  const P = [[/\b([Ee])ine zweite Stadt\b/g, `$1inen zweiten ${X}`], [/\b(vor|bei|an|von|in|mit) einer Stadt\b/g, `$1 einem ${X}`], [/\beiner (\p{L}+)en Stadt\b/gu, `einem $1en ${X}`], [/\beiner Stadt\b/g, `eines ${G}`], [/\bvon der nächsten Stadt\b/g, `vom nächsten ${X}`], [/\b([Kk])eine (\p{L}+)e Stadt\b/gu, `$1ein $2er ${X}`], [/\bdie erste Stadt\b/g, `den ersten ${X}`], [/\bin der Stadt\b/g, `im ${X}`], [/\bBaue die Stadt\b/g, `Baue den ${X}`], [/\beine Stadt\b/g, `einen ${X}`], [/\bDie Stadt\b/g, `Der ${X}`], [/\bdie Stadt\b/g, `der ${X}`], [/\bStädten\b/g, N], [/\bStädte\b/g, M], [/\bStadt\b/g, X], ...Object.entries(T.worte || {}).map(([a, b]) => [new RegExp(`\\b${a}`, 'g'), b])];
  return s => typeof s === 'string' ? P.reduce((s, [a, b]) => s.replace(a, b), s) : s;
}

/** Dieselben Regeln, aber jeder Satz im Wortlaut des Landes */
export function inWorten(R, W, T) {
  if (!T.teil) return R; const um = (r, ...k) => { if (!r) return r; const n = { ...r }; for (const q of k) if (n[q]) n[q] = W(n[q]); return n; };
  return { ...R, ART: Object.fromEntries(Object.entries(R.ART).map(([k, a]) => [k, um(a, 'name', 'kurz', 'tipp')])), STUFEN: R.STUFEN.map(W), warumNicht: (...p) => W(R.warumNicht(...p)), vorschau: (...p) => W(R.vorschau(...p)), wegplan: (...p) => um(R.wegplan(...p), 'grund'), ausbau: (...p) => um(R.ausbau(...p), 'grund'), handle: (...p) => um(R.handle(...p), 'fehler') };
}

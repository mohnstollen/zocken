// Beschriftung über der Karte: Namen, die sich nicht überdecken und den Bedienfeldern ausweichen
export class Schilder {
  constructor(box, welt) { this.box = box; this.w = welt; this.L = []; }
  leer() { this.box.textContent = ''; this.L = []; }
  /** art: CSS-Klassen, t: Text, o: { x, y, dy, w (Rang), nah, ab (Abstand der Kamera), frei } */
  neu(art, t, o) { const e = document.createElement(/^(ort|schloss)/.test(art) ? 'button' : 'span'); e.className = art; e.textContent = t; this.box.append(e); const l = { e, art: art.split(' ')[0], ...o }; this.L.push(l); return l; }
  fertig() { for (const l of this.L) { l.bw = l.e.offsetWidth; l.bh = l.e.offsetHeight; } this.L.sort((a, b) => b.w - a.w); this.w.neu = true; }
  stelle(ids, darf, aktiv) {
    const { w } = this, d = w.jetzt.d, zu = [], tafel = [], f = w.w < 700 ? 0.42 : 1; // auf schmalen Schirmen steht die Kamera weiter weg
    for (const q of ids) { const r = document.getElementById(q)?.getBoundingClientRect(); if (r?.width) tafel.push([r.left - 4, r.top - 4, r.right + 4, r.bottom + 4]); }
    const stoert = (r, L) => L.some(z => z[0] < r[2] && z[2] > r[0] && z[1] < r[3] && z[3] > r[1]);
    for (const l of this.L) {
      const da = aktiv(l); let ok = darf(l) && (da || d * f < l.nah && d * f >= (l.ab || 0)), x, y;
      if (ok) { [x, y] = l.frei ? w.bildFrei(l.x, l.y) : w.bild(l.x, l.y, l.dy); const drin = x > 0 && x < w.w; x -= l.bw / 2; if (drin) x = Math.max(6, Math.min(w.w - l.bw - 6, x)); y -= l.o ? l.bh : l.bh / 2; if (l.frei) { const e = tafel[0]; if (e && x < e[2] && y < e[3] && w.w > 700) x = e[2] + 6; x = Math.max(8, Math.min(w.w - l.bw - 70, x)); }
        let r; for (const v of /gebiet|schloss/.test(l.art) ? [0, 30, -30, 58, -58] : [0]) { r = [x - 4, y + v - 3, x + l.bw + 4, y + v + l.bh + 3]; ok = !stoert(r, zu) && !(da ? false : stoert(r, tafel)); if (ok) { y += v; break; } } ok &&= x > -l.bw && y > -20 && x < w.w && y < w.h; if (ok) { zu.push(r); l.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }
      if (ok !== l.an) { l.an = ok; l.e.classList.toggle('an', ok); }
    }
  }
}

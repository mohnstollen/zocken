// Das Mittelalter auf der Landkarte: Fachwerk, Kirchen, Mauern, Ochsenkarren
import * as THREE from 'three';
import { rng } from '../kit.js';
import { Spielwelt } from '../spiel/spielwelt.js';
import { TEXTE as T } from './inhalt.js';
import { bau, haeuser, jahrzahl, radius } from './regeln.js';

const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
export class Mittelwelt extends Spielwelt {
  F = { tisch: '#d9c9a0', fern: '#efe3c2', wald: '#4b8440', hoch: '#7d9a6a', wiese: ['#a5c263', '#9cbc5c', '#adc86a'], acker: ['#dcc55c', '#c3b84c', '#a9ba4b', '#e2cf74', '#b9a94a'], stadt: '#b7ad98', stein: 0.45, papier: ['#e2d7b6', '#ddd1ad', '#e6dcbf'], papierwald: '#cfc59d' };
  BILD = { forst: 'forst', stein: 'steinbruch', muehle: 'muehle', burg: 'burg', kloster: 'kloster', mine: 'silber', dorf: 'haus:m', erz: 'sucher', waid: 'waid', saline: 'saline', kietz: 'kietz', hafen: 'kornhafen', ...T.werkbild };
  get jahr() { return jahrzahl(this.st.monat); }
  AB = 0;
  radius(o) { return radius(o); }
  mehr() { this.mauern = new Map(); }
  ende() { super.ende(); for (const [, m] of this.mauern) { m.m.geometry.dispose(); m.m.material.dispose(); } }

  /** Häuser, Bauwerke und Rauch: setz(Schlüssel, Modell, Variante, x, y, Drehung, Größe) */
  besetze(setz, rauch, Y) {
    const { w, k, l, d } = this;
    const mauern = new Set(); for (const o of d.orte) {
      const R = rng(o.i * 97 + 13), n = haeuser(o.ew), r = radius(o), belegt = [], art = bau(l, o).split(' ').filter(b => b && b !== 'dorf' && b !== 'mauer');
      if (!art.some(a => /kirche|dom|marien|nikolai|doberan|havelmark/.test(a)) && (o.st || o.ew > 330)) art.unshift('kirche'); if (o.st >= 3) art.push('kirche');
      art.forEach((b, i) => { const aussen = b === 'silber', a = 2.4 + i * 1.9 + o.x, e = aussen ? r * 0.86 + 0.32 : i ? 0.5 : 0; let x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (!k.innen(x, y)) { x = o.x * 2 - x; y = o.y * 2 - y; } const s = b === 'kirche' ? o.st >= 3 ? 1.4 : o.st ? 1 : 0.7 : 1; belegt.push([x, y, /burg|dom|wall/.test(b) ? 0.6 : b === 'kirche' ? 0.3 * s : 0.45]); setz(`${o.i}b${i}${b}${s}`, b, 0, x, y, aussen ? a * 3 % 6.28 : 0.2, s); });
      for (let i = 0, m = 0; m < n && i < n * 3; i++) { const e = Math.sqrt(i + 0.6) * 0.19 * (0.94 + R() * 0.12), a = i * 2.39996 + o.x, v = Math.floor(R() * 3), g = 0.9 + R() * 0.2, x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (belegt.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2]) || !k.innen(x, y)) continue; m++; setz(`${o.i}h${i}`, 'haus:m', v, x, y, a + 1.57, g); }
      if (o.st >= 2) { mauern.add(o.i); const alt = this.mauern.get(o.i); if (!alt || Math.abs(alt.r - r) > 0.06) { if (alt) { this.G.remove(alt.m); alt.m.geometry.dispose(); alt.m.material.dispose(); } const m = w.mauer({ x: o.x, y: o.y, r: Math.max(r, 0.55) }); this.G.add(m); this.mauern.set(o.i, { r, m }); } }
    }
    for (const [i, m] of this.mauern) if (!mauern.has(i)) { this.G.remove(m.m); m.m.geometry.dispose(); m.m.material.dispose(); this.mauern.delete(i); }
    for (const b of d.bauten) { const [x, y, rot] = this.platz(b.art, b.f, b), s = { mine: 1.05, stein: 1.15, muehle: 1.25, forst: 1.2 }[b.art] || 1; setz('b' + b.i, T.bild[b.k] || this.BILD[b.art], 0, x, y, rot, s); if (b.art === 'mine') rauch.push([x + 0.1, Y(x, y) + 0.3, y - 0.05, 0.6, 0.5]); }
  }
  /** Genaue Stelle im Feld; Mühlen rücken ans Ufer */
  platz(art, f, b) {
    if (b?.k) return [b.x, b.y, 0.35]; const [x, y] = this.l.mitte(f); if (/kietz|hafen/.test(art) && (!this.l.fluss[f] || T.kueste && this.l.meer?.[f] === 1)) return this.seeufer(f) || [x, y, 0]; if (!/muehle|kietz|hafen/.test(art)) return [x, y, f * 1.7 % 0.8 - 0.4]; let n = [x, y, 0], d = 9; for (const s of this.k.d.fluss) for (let i = 0; i + 3 < s.l.length; i += 2) { const [p, q, r, u] = [s.l[i], s.l[i + 1], s.l[i + 2], s.l[i + 3]], L = (r - p) ** 2 + (u - q) ** 2 || 1, t = klemme(((x - p) * (r - p) + (y - q) * (u - q)) / L, 0, 1), a = p + (r - p) * t, c = q + (u - q) * t, e = Math.hypot(a - x, c - y); if (e < d) { d = e; const w = Math.atan2(u - q, r - p), o = 0.13 + s.b * 0.026; n = [a - Math.sin(w) * o, c + Math.cos(w) * o, -w]; } } return this.k.innen(n[0], n[1]) ? n : [x, y, 0];
  }
  strassen() {
    const { w, d, st } = this, mein = { p: [], c: [] }, hell = { p: [], c: [] }, fremd = { p: [], c: [] }; this.raeum(this.flach); for (const s of st.wege) if (d.handel.has(s.i)) { w.band(mein, s.l, 0.21, 0.018, '#8a6234'); w.band(hell, s.l, 0.12, 0.02, '#ecd49a'); } else w.band(fremd, s.l, 0.1, 0.018, '#a8926a', 3);
    for (const [o, n] of [[fremd, 3], [mein, 4], [hell, 5]]) if (o.p.length) this.flach.add(w.netz(o, n)); const L = d.wege.filter(s => d.handel.get(s.i) > 0).sort((a, b) => d.handel.get(b.i) - d.handel.get(a.i)).slice(0, 12); this.fahre([...L.map(s => ({ id: s.i, art: 'ochse', l: s.l, v: 0.35, s: Math.random() })), ...(L.length ? this.schiffe(['kahn', 'kahn', 'kahn'], 0.3) : [])]);
  }
}

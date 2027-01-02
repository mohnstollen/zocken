// Die Frühzeit auf der Landkarte: Hütten, Burgwälle, schmale Pfade durch dichten Wald, Einbäume auf dem Fluss
import { rng } from '../kit.js';
import { Spielwelt } from '../spiel/spielwelt.js';
import { TEXTE as T } from './inhalt.js';
import { AB, WORT, bau, haeuser, radius } from './regeln.js';

export class Fruehwelt extends Spielwelt {
  F = { tisch: '#c9c19a', fern: '#dfe0c0', wald: '#3c7236', hoch: '#5f8256', wiese: ['#9ab95a', '#90b253', '#a3c062'], acker: ['#cdb04e', '#b7a848', '#9dab4a', '#d6bf63', '#aaa047'], stadt: '#b39b6c', stein: 0.5, papier: ['#d9d1ac', '#d2caa4', '#ded6b3'], papierwald: '#bcb88c' };
  BILD = { fischer: 'fischer', zeidler: 'zeidler', ofen: 'rennofen', wall: 'wall', hain: 'hain', markt: 'tausch', dorf: 'haus:f', koppel: 'koppel', quelle: T.quelle.bild, koenig: 'koenig', brand: 'brand', siede: 'sieder', bischof: 'holzkirche', ...T.bild };
  AB = AB;
  radius(o) { return radius(o); }

  /** Häuser, Bauwerke und Rauch: setz(Schlüssel, Modell, Variante, x, y, Drehung, Größe) */
  besetze(setz, rauch, Y) {
    const { k, l, d } = this; for (const o of d.orte) {
      const R = rng(o.i * 97 + 13), n = haeuser(o.ew), burg = bau(l, o).includes(WORT.burgbau), belegt = []; if (burg) { setz(o.i + 'wall', T.burgen?.[o.k] || this.BILD.wall, 0, o.x, o.y, 0.3 + o.x % 1, o.st > 1 ? 1.15 : 1); belegt.push([o.x, o.y, o.st > 1 ? 0.68 : 0.6]); }
      if (o.st) { const a = 2.2 + o.x % 1, e = burg ? 0.82 : 0.1, x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (k.innen(x, y)) { setz(o.i + 'schmied', 'schmied', 0, x, y, 0.3, 1.25); belegt.push([x, y, 0.28]); rauch.push([x - 0.04, Y(x, y) + 0.14, y, 0.45, 0.35]); } }
      for (let i = 0, m = 0; m < n && i < n * 4 + 12; i++) { const e = Math.sqrt(i + 0.6) * 0.215 * (0.9 + R() * 0.2), a = i * 2.39996 + o.x, v = Math.floor(R() * 3), g = 0.95 + R() * 0.2, x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (belegt.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2]) || !k.innen(x, y)) continue; m++; setz(`${o.i}h${i}`, 'haus:f', v, x, y, a + R(), g); }
    }
    for (const b of d.bauten) { const [x, y, rot] = this.platz(b.art, b.f, b), s = { fischer: 1.2, zeidler: 1.2, ofen: 1.2, markt: 1.2, koppel: 1.2, siede: 1.2, hain: 1.1, koenig: 1.25 }[b.art] || 1; setz('b' + b.i, this.BILD[b.art], 0, x, y, rot, s); if (b.art === 'ofen' || b.art === 'siede' && !T.strand && !T.ufer) rauch.push([x - 0.02, Y(x, y) + 0.2, y, 0.7, 0.6]); if (b.art === 'brand' && this.st.monat - (b.neu || 0) < 24) rauch.push([x, Y(x, y) + 0.1, y, 0.9, 0.8]); }
  }
  /** Genaue Stelle im Feld; Fischer und Händler rücken ans Ufer */
  platz(art, f, b) { const [x, y] = b?.k ? [b.x, b.y] : this.l.mitte(f); if ((art === 'fischer' || art === 'markt' || art === 'siede' && (T.strand || T.ufer)) && !this.l.fluss[f]) return this.seeufer(f) || [x, y, 0]; if (art === 'fischer' || art === 'markt' || art === 'siede' && T.ufer) { const u = this.ufer(x, y); return this.k.innen(u[0], u[1]) ? u : [x, y, 0]; } return [x, y, b?.k ? 0.35 : f * 1.7 % 0.8 - 0.4]; }
  strassen() {
    const { w, d, st } = this, mein = { p: [], c: [] }, fremd = { p: [], c: [] }; this.raeum(this.flach); for (const s of st.wege) if (d.handel.has(s.i)) w.band(mein, s.l, 0.13, 0.018, '#c9ae78'); else w.band(fremd, s.l, 0.09, 0.018, '#a39a6c', 3);
    for (const [o, n] of [[fremd, 3], [mein, 4]]) if (o.p.length) this.flach.add(w.netz(o, n)); const L = d.wege.filter(s => d.handel.get(s.i) > 0).sort((a, b) => d.handel.get(b.i) - d.handel.get(a.i)).slice(0, 14); this.fahre([...(L.length ? L : d.wege.slice(0, 3)).map(s => ({ id: s.i, art: 'traeger', l: s.l, v: 0.22, s: Math.random() })), ...this.schiffe(['einbaum', 'einbaum', 'einbaum'], 0.25)]);
  }
}

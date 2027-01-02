// Die Industriezeit auf der Landkarte: Mietshäuser, Fabriken, Bahnhöfe, Schienen und Dampfzüge
import { rng } from '../kit.js';
import { Spielwelt } from '../spiel/spielwelt.js';
import { TEXTE as T, WAHRZEICHEN } from './inhalt.js';
import { AB, INDUSTRIE, haeuser, jahrzahl, radius } from './regeln.js';

const klemme = (v, a, b) => Math.max(a, Math.min(b, v)), STADT = /weberei|eisenwerk|maschinen|porzellan|zucker/, UFER = /hafen|werft|bad/, DOM = /frauenkirche|dom/;
export class Industriewelt extends Spielwelt {
  F = { tisch: '#cfc5ac', fern: '#ece4d0', wald: '#5b8747', hoch: '#7f9870', wiese: ['#a9b865', '#a1b15f', '#b1bd6d'], leer: '#fffbe6', voll: '#ff9d1e', acker: ['#c9c070', '#b7b562', '#a5ae5c', '#d2c883', '#b4a962'], stadt: '#a59c8e', stein: 0.5, papier: ['#ded6c0', '#d8d0b9', '#e2dbc8'], papierwald: '#c9c6ab' };
  BILD = { weberei: 'weberei', zeche: 'zeche', ziegelei: 'ziegelei', eisenwerk: 'eisenwerk', maschinen: 'fabrik', porzellan: 'porzellan', zucker: 'zucker', garten: 'garten', talsperre: 'talsperre', ewerk: 'ewerk', hafen: 'hafen', ...T.werkbild };
  get jahr() { return jahrzahl(this.st.monat); }
  AB = AB;
  radius(o) { return radius(o); }

  /** Häuser, Bauwerke und Rauch: setz(Schlüssel, Modell, Variante, x, y, Drehung, Größe) */
  besetze(setz, rauch, Y) {
    const { k, d, l } = this, bau = d.bauten.map(b => { const [x, y, rot] = this.platz(b.art, b.f, b); return { b, x, y, rot }; }), wasser = this.nass ||= k.d.fluss.filter(f => f.b >= 3), fluss = (x, y, r) => wasser.some(f => { for (let i = 0; i + 1 < f.l.length; i += 2) if (Math.abs(f.l[i] - x) < r && Math.hypot(f.l[i] - x, f.l[i + 1] - y) < r) return true; return false; });
    for (const o of d.knoten) {
      const R = rng(o.i * 97 + 13), n = haeuser(o.ew), r = radius(o), belegt = [], j = d.je.get(o.i); for (const b of bau) if (Math.hypot(b.x - o.x, b.y - o.y) < r + 1.5) belegt.push([b.x, b.y, INDUSTRIE.test(b.b.art) ? 0.95 : 0.4, 1]);
      const mitte = T.bauten[o.k] || 'kirche', fest = [[mitte, o.ew > 30000 && !DOM.test(mitte) ? 1.3 : 0.85]]; if (o.st >= 3) fest.push(['rathaus', 1.1]); if (o.st >= 2) fest.push(['gasometer', 1.1]); if (o.ew > 120000) fest.push(['kirche', 1.1]);
      fest.forEach(([b, s], i) => { const a = o.x + i * 2.3, e = b === 'gasometer' ? r * 0.85 : i ? Math.min(0.75, r * 0.6) : 0; let x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (!k.innen(x, y)) { x = o.x * 2 - x; y = o.y * 2 - y; } belegt.push([x, y, b === 'kirche' ? 0.24 * s : DOM.test(b) || b === 'schloss' ? 0.4 : 0.3]); setz(`${o.i}b${b}${i}`, b, 0, x, y, 0.35 + i, b === 'frauenkirche' ? 0.9 : s); });
      // Der Bahnhof steht am Stadtrand, dort wo die erste Strecke ankommt
      if (j.wege) { const [bx, by, bw] = this.bahnhof(o, d.wege.find(w => w.a === o.i || w.b === o.i)); belegt.push([bx, by, 0.26]); setz(o.i + 'bf', 'bahnhof', 0, bx, by, bw, o.st >= 2 ? 1.35 : 1); }
      const innen = o.ew > 25000 ? klemme(Math.sqrt(o.ew / 9e5), 0.25, 0.8) * r : 0; for (let i = 0, m = 0; m < n && i < n * 3; i++) { const e = Math.sqrt(i + 0.6) * 0.19 * (0.94 + R() * 0.12), a = i * 2.39996 + o.x, v = Math.floor(R() * 3), g = 0.9 + R() * 0.2, gross = e < innen, x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (belegt.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2]) || !k.innen(x, y) || fluss(x, y, 0.13)) continue; m++; if (gross && i % 3 === 2) continue; setz(`${o.i}h${i}${gross ? 'j' : ''}`, gross ? 'haus:j' : 'haus:i', v, x, y, gross ? 0.35 + o.x : a + 1.57, gross ? g * 0.98 : g * 0.92); }
    }
    for (const { b, x, y, rot } of bau) { const s = { maschinen: 1.05, talsperre: 1.1 }[b.art] || 1; setz('b' + b.i, this.BILD[b.art], 0, x, y, rot, s); const c = Math.cos(rot), t = Math.sin(rot), an = (u, h, v, ton = 0.45, gr = 0.8) => rauch.push([x + (u * c + v * t) * 0.36 * s, Y(x, y) + h * 0.36 * s, y + (-u * t + v * c) * 0.36 * s, ton, gr * 0.75, 7]); ({ weberei: () => { if (!l.fluss[b.f]) an(0.68, 1.9, -0.55); }, eisenwerk: () => { an(0.85, 1.9, -0.45, 0.32, 1); an(-0.55, 1.15, -0.1, 0.5, 0.8); }, ziegelei: () => an(-0.1, 1.5, 0, 0.6, 0.7), maschinen: () => { an(0.62, 1.95, -0.62, 0.38, 0.95); }, zucker: () => an(0.55, 2.05, -0.68, 0.45, 0.9), porzellan: () => { an(-0.45, 1.5, 0.05, 0.6, 0.8); an(0.2, 1.5, 0.05, 0.6, 0.8); }, zeche: () => an(-0.85, 1.5, -0.3, 0.35, 0.85), ...T.rauch?.(an), ewerk: () => an(0.72, 2.1, -0.3, 0.42, 1) })[b.art]?.(); }
    for (const [id, art, ab = 0, vorher] of WAHRZEICHEN) { const o = k.orte.find(o => o.id === id); if (d.mein(Math.floor(o.y) * l.W + Math.floor(o.x))) if (jahrzahl(this.st.monat) >= ab) setz('w' + id, art, 0, o.x, o.y, 0.35, 0.9); else if (vorher) setz('v' + id, vorher, 0, o.x, o.y, 0.35, 0.9); }
    if (T.sonder.modell) { const w = d.wege.find(w => w.tal), o = w && k.orte.find(o => o.id === T.sonder.ort); if (o) setz('tal', T.sonder.modell, 0, o.x + 0.3, o.y, T.sonder.dreh || 0, 1); }
    const s = this.w.steg; if (s && !s.tunnel) setz('tal', 'bruecke', 0, s.x, s.y, -Math.atan2(s.v, s.u), 0.62);
    if (s?.tunnel) for (const z of [-1, 1]) setz('tal' + z, 'portal', 0, s.x + s.u * s.l * z, s.y + s.v * s.l * z, Math.atan2(s.u * z, s.v * z), 1);
  }
  zeichne(st, d, erst) { this.steg(d.wege.find(w => w.tal)); super.zeichne(st, d, erst); }
  get sonder() { return T.sonder.ort; }
  /** Die große Brücke: Gleise und Züge fahren oben darüber. Oder der Tunnel: Sie verschwinden im Berg. */
  steg(w) { const { k } = this, o = k.orte.find(o => o.id === T.sonder.ort); if (!w || T.sonder.modell) { this.w.steg = null; return; } let i = 0, e = 9; for (let q = 0; q + 3 < w.l.length; q += 2) { const g = Math.hypot((w.l[q] + w.l[q + 2]) / 2 - o.x, (w.l[q + 1] + w.l[q + 3]) / 2 - o.y); if (g < e) { e = g; i = q; } } const a = w.l[i + 2] - w.l[i], b = w.l[i + 3] - w.l[i + 1], L = Math.hypot(a, b) || 1; const u = a / L, v = b / L; if (!T.sonder.tunnel) { this.w.steg = { x: o.x, y: o.y, u, v, l: 0.45, h: k.hoehe(o.x, o.y) + 0.33 }; return; } const l = 0.66; this.w.steg = { x: o.x, y: o.y, u, v, l, tunnel: [k.hoehe(o.x - u * l, o.y - v * l), k.hoehe(o.x + u * l, o.y + v * l)] }; }
  /** Mit der Eisenbahnfähre endet das Gleis am Ufer und geht drüben weiter: [Gleis, Seeweg, Gleis] */
  ufers(l) { let a = -1, b = 0; for (let i = 0; i + 3 < l.length; i += 2) if (this.k.imMeer((l[i] + l[i + 2]) / 2, (l[i + 1] + l[i + 3]) / 2)) { if (a < 0) a = i; b = i + 2; } return a < 0 ? [l, [], []] : [l.slice(0, a + 2), l.slice(a, b + 2), l.slice(b)]; }
  /** Platz des Bahnhofs neben dem Gleis: [x, y, Drehung] */
  bahnhof(o, w) { const n = w.l.length / 2, p = i => w.a === o.i ? [w.l[i * 2], w.l[i * 2 + 1]] : [w.l[(n - 1 - i) * 2], w.l[(n - 1 - i) * 2 + 1]], r = Math.max(0.42, radius(o) * 0.72); let i = 1; while (i < n - 1 && Math.hypot(p(i)[0] - o.x, p(i)[1] - o.y) < r) i++; const [a, b] = p(i - 1), [c, e] = p(i), L = Math.hypot(c - a, e - b) || 1, t = klemme((r - Math.hypot(a - o.x, b - o.y)) / L, 0, 1), x = a + (c - a) * t, y = b + (e - b) * t, nx = -(e - b) / L, ny = (c - a) / L; return [x + nx * 0.17, y + ny * 0.17, Math.atan2(-nx, -ny)]; }
  /** Genaue Stelle im Feld: Talsperren und Webereien rücken ans Wasser */
  platz(art, f) {
    const [x, y] = this.l.mitte(f); if (UFER.test(art) || art === 'talsperre' && T.wasser) return this.kai(f); if (art !== 'talsperre' && !(art === 'weberei' && this.l.fluss[f])) return [x, y, STADT.test(art) ? 0.35 : f * 1.7 % 0.8 - 0.4]; return this.ufer(x, y, art === 'talsperre');
  }
  strassen() {
    const { w, d, k } = this, alt = { p: [], c: [] }, damm = { p: [], c: [] }, gl = { p: [], c: [] }, see = []; this.raeum(this.flach); for (const s of k.d.wege.m || []) w.band(alt, s.l, 0.09, 0.016, '#d9c79a'); for (const s of d.wege) { let T3 = [s.l]; if (s.tal && T.sonder.faehre) { const [a, m, b] = this.ufers(s.l); T3 = [a, b]; see.push({ id: 'trajekt', art: 'dampfer', l: m, v: 0.12, s: 0.3, hoch: 0.02 }); } for (const l of T3) if (l.length > 3) { w.band(damm, l, 0.17, 0.02, '#8d8272'); w.band(gl, l, 0.115, 0.03, ['#33383a', '#f2eee2']); } }
    for (const [o, n] of [[alt, 3], [damm, 4], [gl, 5]]) if (o.p.length) this.flach.add(w.netz(o, n)); const L = d.wege.filter(s => !(s.tal && T.sonder.faehre)).sort((a, b) => d.handel.get(b.i) - d.handel.get(a.i)).slice(0, w.klein ? 9 : 14); this.fahre([...see, ...L.map(s => ({ id: s.i, art: 'dampf', l: s.l, v: 0.7, s: (s.i * 0.37) % 1 })), ...this.schiffe(this.st.monat < 24 ? ['kahn', 'kahn', 'kahn'] : ['dampfer', 'kahn', 'dampfer'], 0.33)]);
  }
}

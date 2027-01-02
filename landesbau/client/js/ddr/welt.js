// Die DDR-Zeit auf der Landkarte: Altbauten, Neubaugebiete, Tagebaue, Schornsteine, Autobahn und Trabis
import { rng } from '../kit.js';
import { feld } from '../karte.js';
import { Spielwelt } from '../spiel/spielwelt.js';
import { TEXTE as T, WAHRZEICHEN, WOHNRAUM } from './inhalt.js';
import { AB, INDUSTRIE, am, haeuser, jahrzahl, leer, radius } from './regeln.js';

const klemme = (v, a, b) => Math.max(a, Math.min(b, v)), STADT = /betrieb|neubau/, TRABI = am(1957, 11), DIESEL = am(1967, 1), DOM = /ruine|dom/;
export class DDRwelt extends Spielwelt {
  F = { tisch: '#c4bfae', fern: '#e6e2d6', wald: '#567f48', hoch: '#7a9069', wiese: ['#a4ae66', '#9ca75f', '#abb46d'], leer: '#fffbe6', voll: '#ff9d1e', acker: ['#c6bb72', '#b3ad66', '#a2a85f', '#cfc084', '#b0a266'], stadt: '#a7a297', stein: 0.55, papier: ['#dad5c5', '#d4cfbf', '#dedaca'], papierwald: '#c4c4ac' };
  BILD = { neubau: 'neubau', betonwerk: 'betonwerk', betrieb: 'werk', tagebau: 'tagebau', kraftwerk: 'kraftwerk', kultur: 'kultur', talsperre: 'talsperre', see: 'see', kali: 'kali', chemie: 'chemie', stahl: 'stahlwerk', ...T.werkbild };
  get jahr() { return jahrzahl(this.st.monat); }
  TEILE = T.haupt?.teile;
  get HAUS() { return 'd'; }
  /** Die großen Neubaugebiete der Achtziger sind am Anfang noch Felder */
  spaeter(x, y) { return !!T.spaet && (this.spaet ||= T.spaet.map(([a, b, r]) => [...feld(a, b), r])).some(([a, b, r]) => Math.hypot(a - x, b - y) < r); }
  AB = AB;
  radius(o) { return radius(o); }

  /** Häuser, Bauwerke und Rauch: setz(Schlüssel, Modell, Variante, x, y, Drehung, Größe) */
  besetze(setz, rauch, Y) {
    const { k, d, l, st } = this, bau = d.bauten.map(b => { const [x, y, rot] = this.platz(b.art, b.f, b); return { b, x, y, rot }; }), wasser = this.nass ||= k.d.fluss.filter(f => f.b >= 3), fluss = (x, y, r) => wasser.some(f => { for (let i = 0; i + 1 < f.l.length; i += 2) if (Math.abs(f.l[i] - x) < r && Math.hypot(f.l[i] - x, f.l[i + 1] - y) < r) return true; return false; });
    const an = (x, y, rot, m, u, h, v, ton, gr) => { const c = Math.cos(rot), t = Math.sin(rot); rauch.push([x + (u * c + v * t) * m, Y(x, y) + h * m, y + (-u * t + v * c) * m, ton, gr * 0.75, 7]); };
    this.stadtteile(setz, 'haus:j'); for (const o of d.knoten) {
      const R = rng(o.i * 97 + 13), n = haeuser(o.ew), r = radius(o), belegt = [], mitte = T.bauten[o.k] || 'kirche', fest = [[mitte, o.ew > 30000 && !DOM.test(mitte) ? 1.25 : 0.85]]; for (const b of bau) if (Math.hypot(b.x - o.x, b.y - o.y) < r + 1.5) belegt.push([b.x, b.y, INDUSTRIE.test(b.b.art) && !leer(st, b.b) ? 0.95 : 0.42, 1]);
      for (const [k, b, s, ab] of T.vorn) if (o.k === k && st.monat >= ab) fest.push([b, s]); if (o.st >= 1) fest.push(['kaufhalle', 1]); if (o.st >= 2) fest.push(['heizwerk', 1.1]); if (o.st >= 3) fest.push(T.zentrum[o.k] || ['kulturpalast', 0.85]); for (const [k, b, s] of T.hinten) if (o.k === k) fest.push([b, s]);
      if (st.monat < 60 && WOHNRAUM[o.k] <= 0.7 && o.ew > T.truemmer) for (let i = 0; i < 2 + (o.ew > 2e5); i++) fest.push(['ruine', 0.62]);
      fest.forEach(([b, s], i) => { const a = o.x + i * 2.3, e = b === 'heizwerk' || b === 'voelki' ? r * 0.92 : b === 'ruine' && i ? r * 0.66 : i ? Math.min(0.7, r * 0.62) : 0; let x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (!k.innen(x, y)) { x = o.x * 2 - x; y = o.y * 2 - y; } belegt.push([x, y, { kirche: 0.24 * s, kaufhalle: 0.25, heizwerk: 0.24, uniriese: 0.2, jentower: 0.2, marx: 0.24, voelki: 0.26 }[b] || 0.4 * s]); setz(`${o.i}b${b}${i}`, b, 0, x, y, b === 'marx' ? 0.35 : 0.35 + i, s); if (b === 'heizwerk') an(x, y, 0.35 + i, 0.33, 0.48, 1.95, -0.12, 0.55, 0.6); });
      const innen = o.ew > 25000 ? klemme(Math.sqrt(o.ew / 9e5), 0.25, 0.7) * r : 0; for (let i = 0, m = 0; m < n && i < n * 3; i++) { const e = Math.sqrt(i + 0.6) * 0.19 * (0.94 + R() * 0.12), a = i * 2.39996 + o.x, v = Math.floor(R() * 3), g = 0.9 + R() * 0.2, gross = e < innen, x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (belegt.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2]) || !k.innen(x, y) || fluss(x, y, 0.13)) continue; m++; if (gross && i % 3 === 2) continue; setz(`${o.i}h${i}${gross ? 'j' : ''}`, gross ? 'haus:j' : 'haus:d', gross ? v : 1 + v % 2, x, y, gross ? 0.35 + o.x : a + 1.57, gross ? g * 0.98 : g * 0.92); }
    }
    for (const { b, x, y, rot } of bau) {
      const alt = b.art === 'tagebau' && leer(st, b), art = alt ? 'tagebauleer' : b.art === 'neubau' ? b.neu < am(1958, 1) ? 'altneu' : b.neu < am(1972, 1) ? 'neubau' : 'neubauhoch' : this.BILD[b.art], s = { kraftwerk: 1.05, talsperre: 1.1, stahl: 1.05 }[b.art] || 1; setz(`b${b.i}${art}`, art, 0, x, y, rot, s); if (b.art === 'betrieb') an(x, y, rot, 0.36, -0.65, 1.95, -0.65, 0.5, 0.7); if (b.art === 'kali') an(x, y, rot, 0.36, 0.75, 1.5, -0.6, 0.6, 0.6); if (b.art === 'chemie' && !T.kueste) { const ton = st.extra.filter ? 0.75 : 0.42; an(x, y, rot, 0.5, -0.72, 2.1, -0.5, ton, 1); an(x, y, rot, 0.5, -0.3, 2.1, -0.5, ton, 0.9); an(x, y, rot, 0.5, 0.75, 1.75, -0.45, 0.62, 0.8); } if (b.art === 'stahl' && !T.kueste) { const ton = st.extra.filter ? 0.7 : 0.4; an(x, y, rot, 0.45, -0.62, 1.85, -0.3, ton, 1); an(x, y, rot, 0.45, 0.68, 2.05, -0.5, ton, 1.1); } if (b.art === 'kraftwerk') { const ton = st.extra.filter ? 0.75 : 0.3; an(x, y, rot, 0.52, -0.8, 1.35, -0.35, 0.95, 1.5); an(x, y, rot, 0.52, -0.15, 1.35, -0.55, 0.95, 1.4); an(x, y, rot, 0.52, 0.95, 2.45, -0.5, ton, st.extra.filter ? 0.8 : 1.4); }
    }
    for (const [id, art, ab = 0] of WAHRZEICHEN) { const o = k.orte.find(o => o.id === id); const f = Math.floor(o.y) * l.W + Math.floor(o.x); if (st.monat < ab || !d.mein(f) && !(T.haupt?.zu && l.tabu[f])) continue; const [x, y, r = 0.35] = this.w.stelle(o, art); setz('w' + id, art, 0, x, y, r, art === 'bruecke' ? 0.62 : 0.85); }
  }
  /** Genaue Stelle im Feld: Talsperren rücken ans Wasser, Neubauten stehen mal längs, mal quer */
  platz(art, f) { const [x, y] = this.l.mitte(f); if (art === 'talsperre') return T.wasser ? this.kai(f) : this.ufer(x, y, true); if (art === 'stahl' || T.kueste && /hafen|chemie/.test(art)) return this.kai(f); return [x, y, STADT.test(art) ? 0.35 + (art === 'neubau' && f % 2 ? Math.PI / 2 : 0) : art === 'tagebau' || art === 'see' ? f * 1.3 % 6 : f * 1.7 % 0.8 - 0.4]; }
  /** Eisenbahn und Autobahn gibt es schon: einmal je Stand der Bezirke bauen und behalten */
  alt() {
    const { w, k, d, l, st } = this, steht = st.extra.mauer && st.monat < am(1990, 7) ? 1 : 0, offen = i => st.monat >= (T.neubahn?.[i] ?? (i ? 0 : T.autobahn)), key = st.gebiete.join() + k.d.autobahn.d.map((s, i) => +offen(i)).join('') + steht; if (key === this.altkey) return this.altnetz; this.altkey = key; this.altweg(); const mein = L => { const n = L.length, m = [0, Math.floor(n / 4) * 2, n - 2]; return m.some(i => d.mein(Math.floor(L[i + 1]) * l.W + Math.floor(L[i]))); }, neu = () => ({ p: [], c: [] }), [pfad, gl, bahn, mitte] = [neu(), neu(), neu(), neu()];
    for (const s of k.d.wege.m || []) if (mein(s.l)) w.band(pfad, s.l, 0.08, 0.014, '#cfc6a8'); this.gleise = k.d.bahn.i.filter(mein); for (const s of this.gleise) w.band(gl, s, 0.078, 0.024, ['#4c4f4e', '#d9d5c6']); for (const s of k.d.autobahn.zu) if (mein(s)) w.band(bahn, s, 0.26, 0.026, '#a7a596'); k.d.autobahn.d.forEach((s, i) => { if (!mein(s) || !offen(i)) return; w.band(bahn, s, 0.26, 0.026, '#8f8f86'); w.band(mitte, s, 0.155, 0.028, '#d6d2c4'); });
    const zaun = neu(); if (k.mauer()) if (steht) w.mitte0(zaun, 'mauer'); else if (st.monat < am(1990, 10)) w.band(zaun, k.mauer(), 0.1, 0.03, '#a3493c', 3);
    return this.altnetz = [[zaun, 6], [pfad, 2], [gl, 3], [bahn, 4], [mitte, 5]].filter(e => e[0].p.length).map(([o, n]) => { const m = w.netz(o, n); m.userData.geteilt = 1; return m; }).concat(k.mauer() && steht ? [Object.assign(w.mitteMauer(), { userData: { geteilt: 1 } })] : []);
  }
  altweg() { for (const m of this.altnetz || []) { m.geometry.dispose(); m.material.dispose(); } this.altnetz = []; }
  ende() { super.ende(); this.altweg(); this.altkey = ''; }
  strassen() {
    const { w, d, st } = this, rand = { p: [], c: [] }, bahn = { p: [], c: [] }; this.raeum(this.flach); for (const m of this.alt()) this.flach.add(m); for (const s of d.wege) { w.band(rand, s.l, 0.2, 0.03, '#8b887c'); w.band(bahn, s.l, 0.145, 0.033, '#d9d5c6'); }
    for (const [o, n] of [[rand, 6], [bahn, 7]]) if (o.p.length) this.flach.add(w.netz(o, n)); const lang = l => { let s = 0; for (let i = 0; i + 3 < l.length; i += 2) s += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); return s; }, auto = st.monat < TRABI ? 'laster' : 'trabi', zug = st.monat < DIESEL ? 'dampf' : 'zug';
    this.fahre([...[...d.wege].sort((a, b) => d.handel.get(b.i) - d.handel.get(a.i)).slice(0, w.klein ? 8 : 13).map((s, i) => { const art = i % 3 === 2 ? 'laster' : auto; return { id: art + s.i, art, l: s.l, v: 0.8, s: (s.i * 0.37) % 1, hoch: 0.036 }; }), ...[...this.gleise].sort((a, b) => lang(b) - lang(a)).slice(0, w.klein ? 4 : 6).map((l, i) => ({ id: zug + Math.round(l[0] * 9) + '.' + Math.round(l[1] * 9), art: zug, l, v: 0.8, s: i * 0.29 % 1 })), ...this.schiffe(['dampfer', 'kahn', 'dampfer'], 0.33)]);
  }
}

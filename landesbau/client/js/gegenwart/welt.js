// Die Gegenwart auf der Landkarte: sanierte Häuser, Gewerbeparks, Seen, Windräder, Autobahnen und schnelle Züge
import * as THREE from 'three';
import { rng } from '../kit.js';
import { imSee } from '../karte.js';
import { modell } from '../modelle.js';
import { Spielwelt } from '../spiel/spielwelt.js';
import { PLATTE, TEXTE as T, WAHRZEICHEN } from './inhalt.js';
import { AB, am, haeuser, jahrzahl, leer, radius } from './regeln.js';

const klemme = (v, a, b) => Math.max(a, Math.min(b, v)), STADT = /gewerbe|werk|institut/, DOM = /ruine|dom|frauenkirche/, TRABI = am(1994, 1), ICE = am(2000, 1);
/** Drei Windräder je Windpark */
const RAD = [[-0.34, 0.16], [0.04, -0.24], [0.34, 0.2]], SEERAD = [[-0.36, -0.3], [0.3, -0.36], [-0.3, 0.34], [0.36, 0.28]];
export class GegenwartWelt extends Spielwelt {
  F = { tisch: '#c8d3d2', fern: '#e9edea', wald: '#4f8a45', hoch: '#7d9a6a', wiese: ['#a3bf62', '#98b55a', '#adc66c'], leer: '#fffbe6', voll: '#ff9d1e', acker: ['#dcc968', '#c5c360', '#a5bd58', '#e3d58a', '#b8c264'], stadt: '#b9b3a4', stein: 0.55, papier: ['#dfe0d4', '#d8dacd', '#e4e5da'], papierwald: '#c6cfb6' };
  BILD = { gewerbe: 'gewerbe', see: 'see', institut: 'institut', werk: 'chipwerk', wind: 'wind', kultur: 'museum', deich: 'deich', sonne: 'solar', park: 'park', halde: 'kegel', aue: 'aue', ...T.werkbild };
  get jahr() { return jahrzahl(this.st.monat); }
  TEILE = T.haupt?.teile;
  get HAUS() { return 'g'; }
  AB = AB;
  radius(o) { return radius(o); }
  /** Stauseen und Badeseen, die es 1990 schon gab */
  get seen() { return this.gewaesser ||= this.k.d.see.filter(s => s.j <= 1990 && s.a > 0.8); }
  wasser(x, y) { return this.k.imMeer(x, y) || this.seen.some(s => imSee(s, x, y)); }

  /** Häuser, Bauwerke und Rauch: setz(Schlüssel, Modell, Variante, x, y, Drehung, Größe) */
  besetze(setz, rauch, Y) {
    const { k, d, l, st } = this, bau = d.bauten.map(b => { const [x, y, rot] = this.platz(b.art, b.f, b); return { b, x, y, rot }; }), gross = this.breit ||= k.d.fluss.filter(f => f.b >= 3), fluss = (x, y, r) => gross.some(f => { for (let i = 0; i + 1 < f.l.length; i += 2) if (Math.abs(f.l[i] - x) < r && Math.hypot(f.l[i] - x, f.l[i + 1] - y) < r) return true; return false; }) || this.wasser(x, y);
    const an = (x, y, rot, m, u, h, v, ton, gr) => { const c = Math.cos(rot), t = Math.sin(rot); rauch.push([x + (u * c + v * t) * m, Y(x, y) + h * m, y + (-u * t + v * c) * m, ton, gr * 0.75, 7]); };
    this.stadtteile(setz, 'haus:j'); for (const o of d.knoten) {
      const R = rng(o.i * 97 + 13), n = haeuser(o.ew), r = radius(o), neu = o.st > 0, belegt = [], m0 = T.bauten[o.k] || 'kirche', mitte = Array.isArray(m0) ? m0[st.monat >= T.wechsel ? 1 : 0] : m0, fest = [[mitte, o.ew > 30000 && !DOM.test(mitte) ? 1.25 : 0.85]]; for (const b of bau) if (Math.hypot(b.x - o.x, b.y - o.y) < r + 1.5) belegt.push([b.x, b.y, STADT.test(b.b.art) && b.b.art !== 'institut' ? 0.95 : 0.42, 1]);
      for (const [k, b, s, ab = 0] of T.vorn) if (o.k === k && st.monat >= ab) fest.push([b, s]); if (o.st >= 2) fest.push(['mast', 1]); if (o.st >= 3) fest.push(['hoch', 0.95]);
      if (PLATTE.includes(o.k)) for (let i = 0; i < 1 + (o.ew > 9e4) + (o.ew > 2.5e5); i++) fest.push([neu ? 'plattebunt' : 'platte', 0.8]);
      fest.forEach(([b, s], i) => { const block = b.startsWith('platte'), a = o.x + i * 2.3, e = /mast|voelki/.test(b) || block ? r * 0.88 : i ? Math.min(0.7, r * 0.62) : 0; let x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (!k.innen(x, y)) { x = o.x * 2 - x; y = o.y * 2 - y; } if (belegt.some(q => q[3] && Math.hypot(q[0] - x, q[1] - y) < 0.35)) return; belegt.push([x, y, { kirche: 0.24 * s, mast: 0.1, uniriese: 0.2, jentower: 0.2, marx: 0.24, voelki: 0.26, hoch: 0.24 }[b] || 0.36 * s]); setz(`${o.i}b${b}${i}`, b, 0, x, y, b === 'marx' ? 0.35 : 0.35 + i, s); });
      const innen = o.ew > 25000 ? klemme(Math.sqrt(o.ew / 9e5), 0.25, 0.7) * r : 0; for (let i = 0, m = 0; m < n && i < n * 3; i++) { const e = Math.sqrt(i + 0.6) * 0.19 * (0.94 + R() * 0.12), a = i * 2.39996 + o.x, v = Math.floor(R() * 3), g = 0.9 + R() * 0.2, eng = e < innen, x = o.x + Math.cos(a) * e, y = o.y + Math.sin(a) * e; if (belegt.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2]) || !k.innen(x, y) || fluss(x, y, 0.13)) continue; m++; if (eng && i % 3 === 2) continue; setz(`${o.i}h${i}${eng ? 'j' : ''}${neu ? 'n' : ''}`, eng ? 'haus:j' : neu ? 'haus:g' : 'haus:d', eng ? v : neu ? v % 2 : 1 + v % 2, x, y, eng ? 0.35 + o.x : a + 1.57, eng ? g * 0.98 : g * (neu ? 0.86 : 0.92)); }
    }
    this.raeder = []; for (const { b, x, y, rot } of bau) {
      if (b.art === 'wind') { RAD.forEach(([u, v], i) => { const a = x + u, c = y + v; if (!k.innen(a, c)) return; setz(`b${b.i}w${i}`, 'wind', 0, a, c, 0.7, 1); this.raeder.push([a, Y(a, c) + 0.585, c]); }); continue; }
      if (b.art === 'seewind') { SEERAD.forEach(([u, v], i) => { const a = x + u, c = y + v; setz(`b${b.i}w${i}`, 'wind', 0, a, c, 0.7, 1.1); this.raeder.push([a, Y(a, c) + 0.64, c]); }); continue; }
      const loch = leer(st, b) ? 'tagebauleer' : 'tagebau', art = T.bild?.[b.name] || (b.art === 'tagebau' ? this.BILD[loch] || loch : b.art === 'kraftwerk' ? 'kraftwerk' : this.BILD[b.art]); setz(`b${b.i}${art}`, art, 0, x, y, rot, b.art === 'kraftwerk' ? 1.05 : 1);
      if (b.art === 'kraftwerk') { const f = st.extra.filter; an(x, y, rot, 0.52, -0.8, 1.35, -0.35, 0.95, 1.5); an(x, y, rot, 0.52, -0.15, 1.35, -0.55, 0.95, 1.4); an(x, y, rot, 0.52, 0.95, 2.45, -0.5, f ? 0.8 : 0.35, f ? 0.7 : 1.4); }
    }
    for (const [id, art, ab = 0, bis = 1e9] of WAHRZEICHEN) { const o = k.orte.find(o => o.id === id); if (st.monat < ab || st.monat >= bis || !d.mein(Math.floor(o.y) * l.W + Math.floor(o.x))) continue; const [x, y, r = 0.35] = this.w.stelle(o, art); setz('w' + id, art, 0, x, y, r, art === 'bruecke' ? 0.62 : 0.85); }
    this.drehe();
  }
  /** Die Flügel der Windräder; gedreht werden sie in Welt.schritt */
  drehe() { const { G, w, raeder: L } = this; if (G.fluegel && G.fluegel.count !== L.length) { G.remove(G.fluegel); G.fluegel.dispose(); G.fluegel = null; } w.fluegel = L; if (!L.length || G.fluegel) return; const f = G.fluegel = new THREE.InstancedMesh(modell('fluegel'), this.mat, L.length); f.frustumCulled = false; G.add(f); }
  zeig() { super.zeig(); this.w.fluegel = this.raeder || []; }
  /** Genaue Stelle im Feld: Schutzmauern stehen am Ufer entlang */
  platz(art, f) { const [x, y] = this.l.mitte(f); if (art === 'deich' && !T.ueberall) { const [a, b] = this.ufer(x, y), r = this.ufer(x, y, true)[2]; return [a, b, r + Math.PI / 2]; } return [x, y, STADT.test(art) ? 0.35 : art === 'tagebau' || art === 'see' ? f * 1.3 % 6 : art === 'sonne' ? 0.2 : art === 'wind' ? 0.7 : f * 1.7 % 0.8 - 0.4]; }
  /** Seen, Landstraßen, Eisenbahn und alte Autobahnen: einmal je Stand der Regionen bauen und behalten */
  alt() {
    const { w, k, d, l, st } = this, key = st.gebiete.join(); if (key === this.altkey) return this.altnetz; this.altkey = key; this.altweg(); const mein = L => { const n = L.length, m = [0, Math.floor(n / 4) * 2, n - 2]; return m.some(i => d.mein(Math.floor(L[i + 1]) * l.W + Math.floor(L[i]))); }, neu = () => ({ p: [], c: [] }), [see, pfad, gl, rand, bahn, grenze] = [neu(), neu(), neu(), neu(), neu(), neu()]; w.seeflaeche(see, this.seen); w.mitte0(grenze, 'stadt');
    for (const s of k.d.strasse) if (mein(s)) w.band(pfad, s, 0.065, 0.016, '#efe6cd'); this.gleise = k.d.bahn.g.filter(mein); for (const s of this.gleise) w.band(gl, s, 0.078, 0.024, ['#4c4f4e', '#eceae0']); this.auto = [...k.d.autobahn.d, ...k.d.autobahn.zu].filter(mein); for (const s of this.auto) { w.band(rand, s, 0.25, 0.026, '#84888a'); w.band(bahn, s, 0.03, 0.03, '#f4f1e6'); }
    return this.altnetz = [[see, 2], [grenze, 2], [pfad, 3], [gl, 4], [rand, 5], [bahn, 6]].filter(e => e[0].p.length).map(([o, n]) => { const m = w.netz(o, n); m.userData.geteilt = 1; return m; });
  }
  altweg() { for (const m of this.altnetz || []) { m.geometry.dispose(); m.material.dispose(); } this.altnetz = []; }
  ende() { super.ende(); this.altweg(); this.altkey = ''; }
  strassen() {
    const { w, d, st } = this, rand = { p: [], c: [] }, mitte = { p: [], c: [] }; this.raeum(this.flach); for (const m of this.alt()) this.flach.add(m); for (const s of d.wege) if (T.schiene) { w.band(rand, s.l, 0.17, 0.034, '#9c8f7c'); w.band(mitte, s.l, 0.085, 0.038, ['#3d4042', '#efeadb']); } else { w.band(rand, s.l, 0.25, 0.034, '#84888a'); w.band(mitte, s.l, 0.03, 0.038, '#f4f1e6'); }
    for (const [o, n] of [[rand, 7], [mitte, 8]]) if (o.p.length) this.flach.add(w.netz(o, n)); const lang = l => { let s = 0; for (let i = 0; i + 3 < l.length; i += 2) s += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); return s; }, zug = st.monat < ICE ? 'zug' : 'ice', kfz = i => i % 3 === 2 ? 'laster' : i % 3 === 1 && st.monat < TRABI ? 'trabi' : 'auto';
    const wege = [...[...d.wege].sort((a, b) => d.handel.get(b.i) - d.handel.get(a.i)).map(s => [s.i, s.l, T.schiene]), ...[...this.auto].sort((a, b) => lang(b) - lang(a)).slice(0, 4).map(l => ['a' + Math.round(l[0] * 9), l])].slice(0, w.klein ? 8 : 14);
    this.fahre([...wege.map(([id, l, schiene], i) => { const art = schiene ? 'sbahn' : kfz(i); return { id: art + id, art, l, v: 1, s: i * 0.37 % 1, hoch: 0.04 }; }), ...[...this.gleise].sort((a, b) => lang(b) - lang(a)).slice(0, w.klein ? 4 : 6).map((l, i) => ({ id: zug + Math.round(l[0] * 9) + '.' + Math.round(l[1] * 9), art: zug, l, v: 1.1, s: i * 0.29 % 1 })), ...this.schiffe(['dampfer', 'kahn', 'dampfer'], 0.33)]);
  }
}

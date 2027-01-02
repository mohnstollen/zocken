// Das Spiel in der Industriezeit: was die gemeinsame Oberfläche über diese Epoche wissen muss
import * as Regeln from './regeln.js';
import { AUFTRAEGE, EREIGNISSE, GEBIETE, TEXTE as T } from './inhalt.js';
import { Industriewelt } from './welt.js';
import { Spiel, h, plus, svg, zahl, zeile } from '../spiel/spiel.js';
import { Stand } from '../spiel/stand.js';
import { inWorten, wortlaut } from '../spiel/wortlaut.js';

/** Sätze im Wortlaut des Landes: In Berlin heißt eine Stadt hier Stadtteil */
const W = wortlaut(T), R = inWorten(Regeln, W, T);

const GUT = { geld: 'Geld', kohle: 'Kohle', eisen: 'Eisen', ziegel: 'Ziegel' }, IK = {
  geld: svg('<circle cx="12" cy="12" r="8.500" fill="#e8b93c" stroke="#8a6414"/><circle cx="12" cy="12" r="5.500" fill="none" stroke="#8a6414" stroke-width="1.300"/><path d="M12 9.300v5.400M10.500 10.300h2.800M10.500 13.700h2.800" stroke="#8a6414" stroke-width="1.400"/>', 'g'),
  kohle: svg('<path d="M3.500 16.500 6 11l4.500-1.500L13 13l-1.500 5.500H5.500z" fill="#3d4246" stroke="#191c1e"/><path d="M11.500 13.500 14 7.500l4.500.5 2.500 5-2 5.500h-6.500z" fill="#565d62" stroke="#191c1e"/><path d="m14.500 10 2.500.3" stroke="#aab4ba" stroke-width="1.400"/>', 'g'),
  eisen: svg('<path d="M4 6h16v3.500h-5.200v5H20V18H4v-3.500h5.200v-5H4z" fill="#93a6b1" stroke="#3a4a54"/><path d="M6 7.700h9" stroke="#dfe8ec" stroke-width="1.200"/>', 'g'),
  ziegel: svg('<path d="M3 13h8.500v6H3zM12.500 13H21v6h-8.500zM7.500 6H16v6H7.500z" fill="#c8603d" stroke="#6f2d1a"/><path d="M9 7.700h4" stroke="#eba284" stroke-width="1.200"/>', 'g'),
};
const viele = n => W(`${n} ${n === 1 ? 'Stadt' : 'Städte'}`), strecken = n => `${n} ${n === 1 ? 'Strecke' : 'Strecken'}`;

export class Industriezeit extends Spiel {
  constructor(m) { super({ ...m, R, AUFTRAEGE, EREIGNISSE, GEBIETE, GUT, IK, Welt: Industriewelt, ablage: new Stand('industriezeit', 'industriezeit', 'geld') }); }
  ANFANG = T.start;
  TEXT = T.text;
  GUTTEXT = T.gut;
  HAUPT = T.haupt;
  hauptwerte(o, j) { return zeile('Eisenbahn', j.wege ? strecken(j.wege) : 'keine', j.wege ? '' : 'warn') + zeile('Geld im Jahr', this.IK.geld + plus(j.geld)); }

  // ---------- Bauen ----------
  guete(w) {
    const { land, d } = this, gross = o => Math.min(1, Math.sqrt(o.ew / 1e5)), bahn = o => d.je.get(o.i).wege ? 1 : 0.25, bei = (r, f) => d.orte.filter(o => land.weit(o.f, f) <= r), staedte = f => { const o = R.stadtBei(land, d, w, f); return bahn(o) * (0.4 + 0.6 * gross(o)); };
    const gut = { weberei: f => land.fluss[f] ? 1.2 * staedte(f) : 0.7 * staedte(f), eisenwerk: staedte, maschinen: staedte, porzellan: staedte, zucker: staedte, werft: staedte, bad: f => bahn(R.stadtBei(land, d, w, f)), zeche: f => bahn(R.stadtBei(land, d, w, f)), ziegelei: f => bahn(R.stadtBei(land, d, w, f)), hafen: f => bahn(R.stadtBei(land, d, w, f)) * (land.kanal[f] || land.meer?.[f] === 1 ? 1 : land.fluss[f] / 5), garten: f => bei(R.reichweite(w), f).filter(o => o.ew >= 25000 && !d.je.get(o.i).sauber).length, talsperre: f => 0.05 + bei(R.reichweite(w), f).filter(o => o.ew >= 25000 && !d.je.get(o.i).sauber).length, ewerk: f => bei(R.reichweite(w), f).filter(o => !d.je.get(o.i).strom).reduce((s, o) => s + d.je.get(o.i).fabriken * R.STAERKE[o.st] + o.st, 0) }[w];
    return L => { let l = L.map(f => [f, gut(f)]); const m = Math.max(0.01, ...l.map(e => e[1])); l = l.map(([f, g]) => [f, (g / m) ** 1.6]); if (w === 'garten' || w === 'ewerk') { const n = l.filter(e => e[1] > 0.02); if (n.length) l = n; } return l; };
  }
  umkreis(w) {
    if (w === 'weg' && this.von && !this.plan?.l) { const { von, sw, st } = this; for (const o of this.knoten) if (o !== von && Math.hypot(o.x - von.x, o.y - von.y) < 15 && !st.wege.some(w => w.a === o.i && w.b === von.i || w.b === o.i && w.a === von.i)) sw.kreis(o.x, o.y, R.radius(o) + 0.35, '#c93a2b'); }
    const r = R.reichweite(w); if (r > 3) for (const b of this.d.bauten) if (b.art === w) this.sw.kreis(b.x, b.y, r, '#1c3a4a', 3);
  }
  nirgends(w) { return T.nirgends?.[w] || { zeche: 'Alle Kohlefelder in deinen Gebieten sind belegt.', maschinen: 'Dafür braucht es eine Stadt mit 8.000 Menschen und freien Arbeitern.', talsperre: 'Dafür fehlt ein Fluss im Bergland. Lass dir ein Gebiet im Süden genehmigen.', porzellan: 'Dafür braucht es Wald ringsum und eine Stadt mit freien Arbeitern.', hafen: 'Dafür braucht es einen großen Fluss oder Kanal nah bei einer Stadt.' }[w] || W('Alle Arbeiter sind beschäftigt. Größere Städte haben Platz für mehr Fabriken.'); }
  wegtext(p) { return p.tal ? T.sonder.plan : W('Beide Städte wachsen schneller, ihre Fabriken laufen mit voller Kraft.'); }
  fertig(w, r) { return { weberei: `Die Webstühle in ${r.name} rattern los.`, zeche: 'Glück auf! Die ersten Bergleute fahren ein.', ziegelei: 'Der Ofen brennt, die ersten Ziegel kommen heraus.', eisenwerk: 'Der Hochofen glüht. Das erste Eisen fließt.', maschinen: `In ${r.name} werden jetzt Maschinen gebaut.`, zucker: `In ${r.name} dampfen die Kessel. Die ersten Säcke Zucker sind voll.`, porzellan: `Die ersten Teller aus ${r.name} sind gebrannt.`, garten: 'Die ersten Lauben stehen, die Kinder spielen draußen.', talsperre: 'Das Wasser steigt. Bald kommt es aus jedem Hahn.', ewerk: 'Die Lampen gehen an!', hafen: 'Der erste Kahn legt ab, bis oben voll mit Ziegeln.', ...T.fertig }[w]; }
  ausgebaut(o) { return [, `${o.name} hat ein Arbeiterviertel. Jetzt ist Platz für 60.000 Menschen.`, `In ${o.name} brennt Gaslicht, und Wasser kommt aus der Leitung.`, `Durch ${o.name} fährt die Straßenbahn.`][o.st]; }
  sichtweit(o) { return o.st >= 2 || o.ew > 30000 ? 999 : o.ew > 8000 ? 130 : 62; }
  nennenswert(o) { return o.ew > 8000; }
  hin(w, ...p) {
    const { st, d, land } = this, frei = o => !d.je.get(o.i).wege, ort = k => d.knoten.find(o => o.k === k), blatt = o => o && { ...o, blatt: true }, ew = (a, b) => b.ew - a.ew, je = o => d.je.get(o.i);
    if (w === 'spitze') { const z = ort(T.strecke[1]), o = [...d.orte].filter(o => je(o).netz === je(ort(T.strecke[0])).netz).sort((a, b) => Math.hypot(a.x - z.x, a.y - z.y) - Math.hypot(b.x - z.x, b.y - z.y))[0], t = Math.min(0.5, 5 / Math.max(1, Math.hypot(z.x - o.x, z.y - o.y))); return { x: o.x + (z.x - o.x) * t, y: o.y + (z.y - o.y) * t }; }
    if (w === 'ausbau') return blatt(d.orte.filter(o => R.ausbau(st, land, d, o) && !R.ausbau(st, land, d, o).grund).sort(ew)[0] || d.orte.filter(o => !o.st).sort(ew)[0]);
    if (w === 'blatt') return blatt(ort(p[0])); if (w === 'ortoder') return ort(p[0]) || ort(p[1]); if (w === 'eng') return d.orte.filter(o => !je(o).gesund).sort(ew)[0] || [...d.orte].sort(ew)[0];
    if (w === 'groesste') { const o = [...d.orte].filter(o => p[0] !== 'blatt' || o.st < 3).sort((a, b) => p[0] === 'blatt' ? b.st - a.st || b.ew - a.ew : b.ew - a.ew)[0]; return p[0] === 'blatt' ? blatt(o) : o; }
    const zu = GEBIETE.findIndex((g, i) => !st.gebiete.includes(i)); if (w === 'ohnebahn') return d.orte.filter(frei).sort(ew)[0] || (zu > 0 ? { gebiet: zu } : null); if (w === 'grenzen') return zu > 0 ? { gebiet: zu } : null;
    if (w === 'sonder') { const g = T.sonder.gebiet ?? 2; if (!st.gebiete.includes(g)) return { gebiet: g }; const o = land.k.orte.find(o => o.id === T.sonder.ort); return { x: o.x, y: o.y }; }
    if (w === 'wasser') { const eng = d.orte.filter(o => o.ew >= 25000 && !je(o).sauber), z = eng.sort(ew)[0] || ort(T.strecke[1]); let b = null, bw = -1e9; for (let f = 0; f < land.drin.length; f++) if ((land.fluss[f] || land.see[f]) && land.drin[f] && !R.warumNicht(st, land, d, 'talsperre', f)) { const v = eng.filter(o => land.weit(o.f, f) <= R.reichweite('talsperre')).length * 100 - land.weit(z.f, f); if (v > bw) { bw = v; b = f; } } if (b === null) return null; const [x, y] = land.mitte(b); return { x, y }; }
    return null;
  }

  // ---------- Infoblätter ----------
  ortblatt(o, j) {
    const { st, land, d, IK } = this, a = R.ausbau(st, land, d, o), q = land.k.orte.find(q => q.id === o.k), voll = o.ew >= j.platz * 0.97, arbeit = j.arbeit < j.wohnen;
    let t = `<h2>${h(o.name)}</h2><p class="sub">${R.STUFEN[o.st]}</p><p class="zahl">${zahl(o.ew)} <span>Menschen</span></p>`;
    t += `<p class="rat">${W(!j.wege ? 'Mit einer Eisenbahn wächst die Stadt doppelt so schnell.' : voll ? arbeit ? R.ART.zeche ? 'Es fehlt Arbeit. Baue hier eine Fabrik oder eine Zeche in der Nähe.' : 'Es fehlt Arbeit. Baue hier eine Fabrik.' : 'Es fehlen Wohnungen. Baue die Stadt aus.' : arbeit ? 'Die Stadt wächst. Mehr Arbeit lockt noch mehr Menschen an.' : 'Die Stadt wächst.')}</p>`;
    const werte = `<ul class="werte">${zeile('Arbeit für', zahl(j.arbeit), arbeit && voll ? 'warn' : '')}${zeile('Wohnungen für', zahl(j.wohnen), !arbeit && voll ? 'warn' : '')}${zeile('Eisenbahn', j.wege ? strecken(j.wege) : 'keine', j.wege ? '' : 'warn')}${zeile('Fabriken', `${j.fabriken} von ${j.max}`)}${zeile('Geld im Jahr', `${IK.geld}${plus(o.ew / 5000 + j.fahrt + j.geld)}`)}${o.ew >= 20000 ? zeile('Gärten und sauberes Wasser', j.sauber ? 'ja' : 'nein, wächst langsamer', j.sauber ? '' : 'warn') : ''}${j.strom ? zeile('Strom', 'ja') : ''}</ul>`, kauf = a && st.frei.includes('stadt') ? `<div class="kauf"><h3>${h(a.name)}</h3><p class="fein">Danach ist Platz für ${zahl(R.WOHNEN[o.st + 1])} Menschen, und die Fabriken schaffen mehr.</p><span class="preis">${this.preis(a.kosten, st)}</span>${a.grund ? `<p class="fein">${h(a.grund)}</p>` : ''}<button class="knopf rot" data-t="ausbau" ${!a.grund && R.reicht(st, a.kosten) ? '' : 'disabled'}>Ausbauen</button></div>` : ''; t += a && !a.grund ? kauf + werte : werte + kauf; // was gerade geht, steht oben
    t += `<div class="rows"><button class="knopf" data-t="wegvon">Eisenbahn von hier bauen</button></div>`; if (q?.text?.i) t += `<p class="fein">${h(q.text.i)}</p>`; const p = q?.pop; if (p?.[1910]) t += `<p class="fein">1910 lebten hier in Wirklichkeit ${zahl(p[1910])} Menschen.</p>`; return t;
  }
  baublatt(o) {
    const { land, d, IK } = this, e = d.ertrag.get(o.i) || {}, stadt = d.orte.find(p => p.i === o.o), K = o.art === 'zeche' && land.felder[land.kohle[o.f]], r = R.reichweite(o.art), n = r ? d.orte.filter(p => land.weit(p.f, o.f) <= r).length : 0, F = R.FABRIK[o.art];
    const z = Object.entries(e).filter(([, v]) => Math.round(v)).map(([g, v]) => zeile(`${this.GUT[g]} im Jahr`, IK[g] + plus(v))).join('') + (stadt && !d.je.get(stadt.i).wege ? zeile('Eisenbahn', 'fehlt, läuft langsam', 'warn') : '') + (stadt && d.je.get(stadt.i).strom ? zeile('Strom', 'ja, schafft mehr') : '') + (F ? zeile('Arbeit für', zahl(F.leute * R.GROSS[stadt?.st || 0] * (stadt && d.je.get(stadt.i).wege ? 1 : R.OHNE_BAHN))) : '') + ({ ...(r && F ? { [o.art]: zeile('Sauberes Wasser für', viele(n)) } : {}), garten: zeile('Erholung für', viele(n)), talsperre: zeile('Trinkwasser für', viele(n)), ewerk: zeile('Strom für', viele(n)) + zeile('Kohle im Jahr', IK.kohle + plus(-8)) }[o.art] || '') + ({ garten: zeile('Pflege im Jahr', IK.geld + plus(-1)), talsperre: zeile('Pflege im Jahr', IK.geld + plus(-4)) }[o.art] || '');
    return `<h2>${R.ART[o.art].name}</h2><p class="sub">${K ? `${K.was}, ${h(K.name)}` : stadt ? h(stadt.name) : R.ART[o.art].kurz}</p><ul class="werte">${z}</ul>${K ? `<p class="fein">${h(K.text)}</p>` : o.art === 'weberei' && land.fluss[o.f] ? '<p class="fein">Hier treibt der Fluss die Maschinen an.</p>' : ''}<div class="rows"><button class="knopf" data-t="abriss">Abreißen</button></div>`;
  }
  siegtext() { const { st, d } = this; return T.sieg(R.jahrzahl(st.sieg), d.orte.length, zahl(d.ew), d.bahnhoefe); }
}

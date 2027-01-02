// Das Mittelalter-Spiel: was die gemeinsame Oberfläche über diese Epoche wissen muss
import * as R from './regeln.js';
import { AUFTRAEGE, EREIGNISSE, GEBIETE, TEXTE as T } from './inhalt.js';
import { Mittelwelt } from './welt.js';
import { Spiel, h, plus, svg, zahl, zeile } from '../spiel/spiel.js';
import { Stand } from '../spiel/stand.js';

const GUT = { nahrung: 'Nahrung', holz: 'Holz', stein: 'Stein', silber: 'Silber' };
const IK = {
  nahrung: svg('<path d="M12 22V9" stroke="#8a6a1c" stroke-width="2"/><g fill="#e0b23a" stroke="#8a6a1c" stroke-width="1"><path d="M12 2c2 2 2 4.500 0 6.500C10 6.500 10 4 12 2z"/><path d="M12.500 11c.2-2.800 2-4.300 4.700-4.500.2 2.800-1.700 4.500-4.700 4.500zM11.500 11c-.2-2.800-2-4.300-4.700-4.500-.2 2.800 1.700 4.500 4.700 4.500zM12.500 16c.2-2.800 2-4.300 4.700-4.500.2 2.800-1.700 4.500-4.700 4.500zM11.500 16c-.2-2.800-2-4.300-4.700-4.500-.2 2.800 1.700 4.500 4.700 4.500z"/></g>', 'g'),
  holz: svg('<g stroke="#5f3f22" stroke-width="1.200"><path fill="#a8733f" d="M6 13h13v7H6z"/><circle cx="6" cy="16.500" r="3.500" fill="#e3bd85"/><circle cx="6" cy="16.500" r="1.300" fill="#c4935a"/><path fill="#b98249" d="M9 5h12v7H9z"/><circle cx="9" cy="8.500" r="3.500" fill="#e3bd85"/><circle cx="9" cy="8.500" r="1.300" fill="#c4935a"/></g>', 'g'),
  stein: svg('<g stroke="#5c6266" stroke-width="1.200" stroke-linejoin="round"><path fill="#b9bfc2" d="M3 19l2-8 6-3 5 3 1 8z"/><path fill="#d9dddf" d="M5 11l6-3 5 3-6 2.500z"/><path fill="#a3aaae" d="M14 19l2-5 4-1 2 6z"/></g>', 'g'),
  silber: svg('<circle cx="12" cy="12" r="9" fill="#dfe6ea" stroke="#5f727c" stroke-width="1.500"/><circle cx="12" cy="12" r="6.300" fill="none" stroke="#93a4ad"/><path d="M12 7.500v9M8.500 12h7" stroke="#5f727c" stroke-width="2"/>', 'g'),
  leute: svg('<g fill="#7c5a44" stroke="#4e382a" stroke-width="1"><circle cx="8.500" cy="8" r="3.300"/><path d="M2.500 20c0-5 2.500-7.500 6-7.500s6 2.500 6 7.500z"/><circle cx="16.500" cy="9" r="2.700" fill="#a57e5f"/><path d="M15 20c.300-3-.200-5-1.200-6.300 3.700-1.700 7.700.300 7.700 6.300z" fill="#a57e5f"/></g>', 'g'),
};
const ZIEGEL = svg('<g fill="#c8553a" stroke="#7c2f1e" stroke-width="1.200" stroke-linejoin="round"><path d="M2.500 14h9.500v5.500H2.500zM12 14h9.500v5.500H12z"/><path fill="#d96a4c" d="M7.200 8.500h9.600V14H7.200z"/></g>', 'g');

export class Mittelalter extends Spiel {
  constructor(m) { super({ ...m, R, AUFTRAEGE, EREIGNISSE, GEBIETE, GUT: { ...GUT, ...T.gutname }, IK: T.lehm ? { ...IK, stein: ZIEGEL } : IK, Welt: Mittelwelt, ablage: new Stand('mittelalter', 'spiel', 'silber') }); }
  ANFANG = T.start;
  TEXT = T.text;
  GUTTEXT = T.gut;

  // ---------- Bauen ----------
  guete(w) {
    const { st, land, d } = this, gut = { dorf: f => R.aecker(land, d, f).reduce((s, t) => s + land.gut[t], 0) / 8, forst: f => land.um(f, 1).filter(d.wald).length / 8, roden: f => land.gut[f] / 1.2, waid: f => land.gut[f] / 1.3, hafen: f => T.kueste ? 1 : land.fluss[f] / 5, burg: f => Math.min(1, d.orte.filter(o => !d.je.get(o.i).sicher && land.weit(o.f, f) <= 7).length / 3), kloster: f => Math.min(1, d.orte.filter(o => !d.je.get(o.i).kloster && land.weit(o.f, f) <= 3.6).length / 4) }[w]; if (!gut) return null;
    return L => { let l = L.map(f => [f, R.klemme(gut(f), 0, 1)]); if (w === 'roden') return l; const m = Math.max(0.01, ...l.map(e => e[1])); l = l.map(([f, g]) => [f, (g / m) ** 2.2]); if (w === 'burg' || w === 'kloster') { const n = l.filter(e => e[1] > 0); if (n.length) l = n; } return l; };
  }
  umkreis(w) { if (w === 'burg') for (const b of this.d.bauten) if (b.art === 'burg') { const [x, y] = this.land.mitte(b.f); this.sw.kreis(x, y, 7, '#1c3a4a', 3); } }
  einzug(w, f) { const { land, d } = this; return w === 'dorf' ? R.aecker(land, d, f) : w === 'forst' ? land.um(f, 1).filter(d.wald) : w === 'ort' ? [...d.acker].filter(([, p]) => p === f).map(([f]) => f) : null; }
  nirgends(w) { return T.nirgends?.[w] || { kietz: 'Dafür braucht es freies Ufer nah bei einer Burg oder Stadt.', hafen: 'Dafür braucht es einen großen Fluss nah bei einer Stadt mit einem Weg.', waid: 'Waid braucht guten, freien Boden nah bei einer Stadt.', saline: 'Im eigenen Land ist gerade keine Solquelle frei.', mine: 'Dafür braucht es einen Erzfund. Schicke zuerst Erzsucher los.', erz: 'Der Sucher ist noch unterwegs.' }[w]; }
  wegtext() { return this.von.st && this.nach.st ? 'Bringt jedes Jahr Silber.' : 'Handel lohnt sich erst zwischen zwei Städten.'; }
  fertig(w, r) { return r.ort ? `${r.ort.name} ist gegründet.${r.ort.echt ? ` In Wirklichkeit wurde es zuerst ${r.ort.echt} erwähnt.` : ''}` : { erz: 'Der Sucher macht sich auf den Weg.', mine: 'Glück auf! Das Bergwerk nimmt die Arbeit auf.', burg: 'Die Burg wacht über das Land.', kloster: 'Die Mönche ziehen ein.', muehle: 'Das Mühlrad dreht sich.', forst: 'Die Holzfäller schärfen ihre Äxte.', stein: 'Die ersten Steine werden gebrochen.', waid: 'Bald blüht hier alles gelb. Blau wird die Farbe erst später.', saline: 'In den Pfannen brodelt es, weißer Dampf steigt auf.', kietz: 'Die ersten Netze hängen zum Trocknen.', hafen: 'Die ersten Säcke rutschen in den Kahn.', ...T.fertig }[w]; }
  ausgebaut(o) { return [, `${o.name} ist jetzt eine Stadt.`, `${o.name} hat eine Mauer.`, `${o.name} ist jetzt eine große Stadt.`][o.st]; }
  hin(w) {
    const { d } = this; if (w === 'unsicher') return d.orte.filter(o => !d.je.get(o.i).sicher).sort((a, b) => b.ew - a.ew)[0];
    if (w === 'dorf') { const o = d.orte.filter(o => !o.st).sort((a, b) => (d.je.get(b.i).wege > 0) - (d.je.get(a.i).wege > 0) || b.ew - a.ew)[0]; return o && { ...o, blatt: true }; } return null;
  }

  // ---------- Infoblätter ----------
  ortblatt(o, j) {
    const { st, land, d } = this, a = R.ausbau(st, land, d, o), q = o.k && land.k.orte.find(q => q.id === o.k), voll = o.ew >= j.platz * 0.97, HN = R.HAENDLER[o.st];
    let t = `<h2>${h(o.name)}</h2><p class="sub">${R.STUFEN[o.st]}</p><div class="balken"><i style="width:${Math.min(100, o.ew / j.platz * 100)}%"></i><span>${zahl(o.ew)} von ${zahl(j.platz)} Menschen</span></div><ul class="werte">${zeile('Ernte', `${IK.nahrung}${plus(j.ernte)}`)}${zeile('Essen', `${IK.nahrung}${plus(-j.isst)}`)}${zeile('Steuern', `${IK.silber}${plus(o.ew * (o.st ? 0.005 : 0.0025))}`)}${o.st ? zeile(`Handel (${j.nutzt || 0} von ${HN} Wegen genutzt)`, `${IK.silber}${plus(j.handel)}`) : ''}${zeile('Schutz', j.sicher ? 'ja' : 'nein, wächst langsamer', j.sicher ? '' : 'warn')}${zeile('Straße', j.wege ? 'ja' : o.st ? 'fehlt, wächst langsamer' : 'fehlt', j.wege ? '' : 'warn')}</ul>${voll ? `<p>${o.st ? 'Die Stadt ist voll.' : 'Das Dorf ist voll.'}${a ? ' Baue es aus, damit mehr Menschen Platz haben.' : ''}</p>` : ''}`.replace('Die Stadt ist voll. Baue es aus', 'Die Stadt ist voll. Baue sie aus');
    if (a && st.frei.includes('stadt')) t += `<div class="kauf"><h3>${h(a.name)}</h3><span class="preis">${this.preis(a.kosten, st)}</span>${a.grund ? `<p class="fein">${h(a.grund)}</p>` : ''}<button class="knopf rot" data-t="ausbau" ${!a.grund && R.reicht(st, a.kosten) ? '' : 'disabled'}>${['', 'Stadtrecht verleihen', 'Mauer bauen', 'Ausbauen'][o.st + 1]}</button></div>`; if (st.frei.includes('weg')) t += `<div class="rows"><button class="knopf" data-t="wegvon">Weg von hier bauen</button></div>`; if (q?.text?.m) t += `<p class="fein">${h(q.text.m)}</p>`; else if (o.echt) t += `<p class="fein">In Wirklichkeit wurde ${h(o.name)} zuerst ${o.echt} erwähnt.</p>`;
    return t;
  }
  baublatt(o) {
    const { land, d } = this, v = d.ertrag.get(o.i), erz = o.erz && land.erz.find(e => e.id === o.erz), n = o.art === 'burg' ? d.orte.filter(p => land.weit(p.f, o.f) <= 7).length : d.orte.filter(p => land.weit(p.f, o.f) <= R.reichweite(o.art)).length, orte = `${n} ${n === 1 ? 'Ort' : 'Orte'}`;
    return `<h2>${h(o.name || R.ART[o.art].name)}</h2><p class="sub">${o.art === 'mine' ? erz.was + 'bergwerk' : o.name ? R.ART[o.art].name : R.ART[o.art].kurz}</p><ul class="werte">${{ forst: () => zeile('Holz im Jahr', IK.holz + plus(v)), kietz: () => zeile('Nahrung im Jahr', IK.nahrung + plus(v)), hafen: () => zeile('Silber im Jahr', IK.silber + plus(v)) + zeile('Korn im Jahr', IK.nahrung + plus(-R.LADUNG)), stein: () => zeile(`${this.GUT.stein} im Jahr`, this.IK.stein + plus(v)), mine: () => zeile('Silber im Jahr', IK.silber + plus(v)), burg: () => zeile('Schützt', orte) + zeile('Unterhalt im Jahr', IK.silber + plus(-v)), kloster: () => zeile('Ein Siebtel mehr Ernte für', orte), muehle: () => zeile('Ein Viertel mehr Ernte für', orte), waid: () => zeile('Silber im Jahr', IK.silber + plus(v)), saline: () => zeile('Silber im Jahr', IK.silber + plus(v)) + zeile('Brennholz im Jahr', IK.holz + plus(-R.SALZHOLZ)) }[o.art]()}</ul>${erz ? `<p class="fein">${h(erz.text)}</p>` : ''}${o.k ? `<p class="fein">${h(land.k.orte.find(q => q.id === o.k).text?.m || '')}</p>` : ''}${o.k || o.art === 'mine' ? '' : '<div class="rows"><button class="knopf" data-t="abriss">Abreißen</button></div><p class="fein">Du bekommst die Hälfte der Baukosten zurück.</p>'}`;
  }
  siegtext() { const { st, d } = this; return T.sieg(Math.max(1, Math.round(st.sieg / 12)), zahl(d.ew), d.staedte, d.orte.length - d.staedte); }
}

// Das Frühzeit-Spiel: was die gemeinsame Oberfläche über diese Epoche wissen muss
import * as R from './regeln.js';
import { AUFTRAEGE, EREIGNISSE, GEBIETE, TEXTE as T } from './inhalt.js';
import { Fruehwelt } from './welt.js';
import { Spiel, h, plus, svg, zahl, zeile } from '../spiel/spiel.js';
import { Stand } from '../spiel/stand.js';

const GUT = { nahrung: 'Nahrung', holz: 'Holz', eisen: R.WORT.metall, ware: 'Tauschwaren' };
const IK = {
  nahrung: svg('<path d="M12 22V9" stroke="#8a6a1c" stroke-width="2"/><g fill="#e0b23a" stroke="#8a6a1c" stroke-width="1"><path d="M12 2c2 2 2 4.500 0 6.500C10 6.500 10 4 12 2z"/><path d="M12.500 11c.2-2.800 2-4.300 4.700-4.500.2 2.800-1.700 4.500-4.700 4.500zM11.500 11c-.2-2.800-2-4.300-4.700-4.500-.2 2.800 1.700 4.500 4.700 4.500zM12.500 16c.2-2.800 2-4.300 4.700-4.500.2 2.800-1.700 4.500-4.700 4.500zM11.500 16c-.2-2.800-2-4.300-4.700-4.500-.2 2.800 1.700 4.500 4.700 4.500z"/></g>', 'g'),
  holz: svg('<g stroke="#5f3f22" stroke-width="1.200"><path fill="#a8733f" d="M6 13h13v7H6z"/><circle cx="6" cy="16.500" r="3.500" fill="#e3bd85"/><circle cx="6" cy="16.500" r="1.300" fill="#c4935a"/><path fill="#b98249" d="M9 5h12v7H9z"/><circle cx="9" cy="8.500" r="3.500" fill="#e3bd85"/><circle cx="9" cy="8.500" r="1.300" fill="#c4935a"/></g>', 'g'),
  eisen: svg('<path d="M5 21 15 9" stroke="#8a5a34" stroke-width="3" stroke-linecap="round"/><path d="M10.500 6.500 14 3c3.500.500 6 2.500 7.500 6.500-2 .200-3.800 1-5 2.500l-2-.500z" fill="#a9b4ba" stroke="#4c585f" stroke-width="1.200" stroke-linejoin="round"/>', 'g'),
  ware: svg('<path d="M6 9h12l1.500 5c0 5-3 7.500-7.500 7.500S4.500 19 4.500 14z" fill="#b8763f" stroke="#6d421f" stroke-width="1.200" stroke-linejoin="round"/><path d="M5.500 5.500h13V9h-13z" fill="#f2c13c" stroke="#8a6a1c" stroke-width="1.200" stroke-linejoin="round"/><path d="M8 9v4.500a1.500 1.500 0 0 0 3 0V9z" fill="#f2c13c" stroke="#8a6a1c" stroke-width="1"/><path d="M6 15.500l2 1.500 2-1.500 2 1.500 2-1.500 2 1.500 2-1.500" fill="none" stroke="#6d421f" stroke-width="1"/>', 'g'),
};
const NR = ['keiner', 'einer', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];

export class Fruehzeit extends Spiel {
  constructor(m) { super({ ...m, R, AUFTRAEGE, EREIGNISSE, GEBIETE, GUT, IK, Welt: Fruehwelt, ablage: new Stand('fruehzeit', 'spielfrueh', 'ware') }); }
  ANFANG = T.start;
  TEXT = T.text;
  REIHE = T.reihe;
  GUTTEXT = T.gut;
  kurzstand() { const n = this.d.bezirke; return `${zahl(this.d.ew)} Menschen${innerWidth < 400 ? '' : `, ${n} ${T.bezirk[n === 1 ? 0 : 1]}`}`; }
  mass() { return this.d.bezirke; }
  /** Rote Namen: Orte ohne Schutz */
  klasse(o) { return this.st.frei.includes('wall') && !this.d.je.get(o.i).sicher ? ' sorge' : ''; }

  // ---------- Bauen ----------
  guete(w) {
    const { st, land, d } = this, wald = f => land.um(f, 1).filter(d.wald).length / 8, lk = R.luecke(st, land, d), nah = f => lk && lk.f === f ? 1 : 0, gut = { dorf: f => R.aecker(land, d, f).reduce((s, t) => s + land.gut[t], 0) / 8 + nah(f), roden: f => Math.max(nah(f), land.gut[f] / 1.5), zeidler: wald, ofen: f => Math.min(8, R.kohlholz(land, d, f)) / 8, siede: f => 1 + wald(f), fischer: f => Math.max(land.fluss[f] / 6, land.see[f] ? 0.5 : 0), koppel: f => R.koppelgras(land, d, f) / 8, wall: f => d.orte.filter(o => !d.je.get(o.i).sicher && land.weit(o.f, f) <= R.reichweite('wall')).length / 4, hain: f => d.orte.filter(o => !d.je.get(o.i).hain && land.weit(o.f, f) <= R.reichweite('hain')).length / 5 }[w]; if (!gut) return null;
    return L => { let l = L.map(f => [f, R.klemme(gut(f), 0, 1)]); if (w === 'roden') return l; const m = Math.max(0.01, ...l.map(e => e[1])); l = l.map(([f, g]) => [f, (g / m) ** 2.2]); if (w === 'wall' || w === 'hain') { const n = l.filter(e => e[1] > 0); if (n.length) l = n; } return l; };
  }
  /** Beim Bauen von Weilern und Wällen zeigen, wie weit jede Burg reicht */
  umkreis(w) { const { d, land } = this; if (w === 'wall' || w === 'dorf' && this.st.frei.includes('wall')) for (const b of d.burgen) if (w === 'wall' || b.n < R.BEZIRK) { const [x, y] = land.mitte(b.f); this.sw.kreis(x, y, R.reichweite('wall'), '#1c3a4a', 3); } }
  einzug(w, f) { const { land, d } = this; return w === 'dorf' ? R.aecker(land, d, f) : w === 'zeidler' ? land.um(f, 1).filter(d.wald) : w === 'koppel' ? R.gras(land, d, f) : w === 'ort' ? [...d.acker].filter(([, p]) => p === f).map(([f]) => f) : null; }
  nirgends(w) { return { koppel: 'Pferde brauchen freies Grasland nah bei einem Ort. Rode etwas Wald oder nimm Felder, die niemand beackert.', wall: 'Dafür müssen drei Orte nah beieinander liegen. Gründe zuerst noch einen Weiler.', hain: 'Dafür braucht es Wald zwischen mehreren Orten.', markt: 'Mache zuerst ein Dorf an einem größeren Fluss groß und verbinde es mit einem Pfad.', siede: 'Salziges Wasser gibt es nur an wenigen Stellen. Hier sind alle Quellen schon besetzt oder zu weit weg vom nächsten Ort.', ...T.nirgends }[w]; }
  wegtext() { return this.von.st && this.nach.st ? 'Bringt jedes Jahr Tauschwaren.' : 'Tauschen lohnt sich erst zwischen zwei großen Dörfern.'; }
  fertig(w, r) { return r.ort ? `${r.ort.name} ist gegründet.${r.ort.heute ? ` ${T.heute}` : ''}` : { fischer: 'Die ersten Netze sind ausgelegt.', zeidler: 'Die Zeidler klettern zu den Bienen hinauf.', ofen: 'Der Rennofen glüht.', koppel: 'Die ersten Fohlen springen über die Weide.', wall: T.wallda, hain: 'Der Hain ist geweiht. Am Abend brennt dort ein Feuer.', markt: 'Die ersten Händler legen an.', siede: 'In kleinen Bechern dampft das erste Salzwasser.', ...T.fertig }[w]; }
  ausgebaut(o) { return [, `In ${o.name} arbeiten jetzt Töpfer und Schmiede.`, T.ausgebaut(o.name)][o.st]; }
  hin(w) {
    const { st, land, d } = this, blatt = o => o && { ...o, blatt: true }, ew = (a, b) => b.ew - a.ew, feldziel = l => { if (!l) return null; const [x, y] = land.mitte(l.f); return { x, y, werk: l.art }; };
    /** Bester Platz für ein Werkzeug nach einer Bewertung über null */
    const bester = (art, wert) => { let b = null, bw = 0; for (let f = 0; f < land.drin.length; f++) if (land.drin[f] && !R.warumNicht(st, land, d, art, f)) { const v = wert(f); if (v > bw) { bw = v; b = { f, art }; } } return feldziel(b); }, wall = () => bester('wall', f => d.orte.filter(o => !d.je.get(o.i).sicher && land.weit(o.f, f) <= R.reichweite('wall')).length);
    if (w === 'unsicher') return wall() || d.orte.filter(o => !d.je.get(o.i).sicher).sort(ew)[0];
    if (w === 'dorf') return blatt(d.orte.filter(o => !o.st).sort((a, b) => (d.je.get(b.i).wege > 0) - (d.je.get(a.i).wege > 0) || b.ew - a.ew)[0]); if (w === 'burgort') { const L = d.orte.filter(o => o.st === 1 && R.anBurg(land, d, o)).sort(ew); return blatt(L.find(o => !R.ausbau(st, land, d, o).grund) || L[0]); }
    const p = R.gebietpreis(st), zu = T.reihe.find(i => !st.gebiete.includes(i)); if (w === 'bund' && zu && (!p || d.bezirke >= p.ew)) return { gebiet: zu }; if (w === 'bezirk' || w === 'bund') return feldziel(R.luecke(st, land, d)) || wall() || bester('dorf', f => R.aecker(land, d, f).length); return null;
  }

  // ---------- Infoblätter ----------
  ortblatt(o, j) {
    const { st, land, d } = this, a = R.ausbau(st, land, d, o), q = o.k && land.k.orte.find(q => q.id === o.k), voll = o.ew >= j.platz * 0.97, HN = R.HAENDLER[o.st], B = d.burgen.find(b => b.b === j.burg), n = B?.n || 0, name = j.burg && (j.burg === o ? R.WORT.eigene : j.burg.name ? `${R.WORT.burg} ${j.burg.name}`.replace('Burg Burg', 'Burg') : T.wallnah);
    let t = `<h2>${h(o.name)}</h2><p class="sub">${R.STUFEN[o.st]}</p><div class="balken"><i style="width:${Math.min(100, o.ew / j.platz * 100)}%"></i><span>${zahl(o.ew)} von ${zahl(j.platz)} Menschen</span></div><ul class="werte">${zeile('Ernte', `${IK.nahrung}${plus(j.ernte)}`)}${zeile('Essen', `${IK.nahrung}${plus(-j.isst)}`)}${zeile('Holz aus dem Wald', `${IK.holz}${plus(j.holz)}`)}${o.st ? zeile('Handwerk', `${IK.ware}${plus(j.werk)}`) + zeile(`Tausch (${j.nutzt || 0} von ${HN} Pfaden genutzt)`, `${IK.ware}${plus(j.handel)}`) : ''}${zeile('Schutz', j.sicher ? h(name) : 'keiner, wächst langsamer', j.sicher ? '' : 'warn')}${j.sicher ? zeile(R.WORT.bezirk, n >= R.BEZIRK ? `vollständig, ${n} Orte` : `erst ${NR[n] || n} von drei Orten`, n >= R.BEZIRK ? '' : 'warn') : ''}${zeile(R.WORT.hain, j.hain ? 'ja, wächst schneller' : 'keiner in der Nähe')}${zeile('Pfad', j.wege ? 'ja' : o.st ? 'fehlt, wächst langsamer' : 'fehlt', j.wege ? '' : 'warn')}</ul>${voll ? `<p>${o.st ? 'Das Dorf ist voll.' : 'Der Weiler ist voll.'}${a && st.frei.includes('stadt') ? ` Baue ${o.st ? 'es' : 'ihn'} aus, damit mehr Menschen Platz haben.` : !o.st ? ' Mehr Acker ringsum schafft Platz.' : ''}</p>` : ''}`;
    if (a && st.frei.includes('stadt')) t += `<div class="kauf"><h3>${h(a.name)}</h3><span class="preis">${this.preis(a.kosten, st)}</span>${a.grund ? `<p class="fein">${h(a.grund)}</p>` : ''}<button class="knopf rot" data-t="ausbau" ${!a.grund && R.reicht(st, a.kosten) ? '' : 'disabled'}>${['', 'Ansiedeln', 'Ausbauen'][o.st + 1]}</button></div>`; if (st.frei.includes('weg')) t += `<div class="rows"><button class="knopf" data-t="wegvon">Pfad von hier bauen</button></div>`;
    if (q?.text?.f) t += `<p class="fein">${h(q.text.f)}</p>`; else if (o.echt) t += `<p class="fein">${T.echt(o.echt)}</p>`; else if (land.namen.some(n => n.name === o.name)) t += `<p class="fein">${T.alt}</p>`; return t;
  }
  baublatt(o) {
    const { st, land, d } = this, v = d.ertrag.get(o.i), viele = n => `${n} ${n === 1 ? 'Ort' : 'Orte'}`, B = d.burgen.find(b => b.b === o); if (o.art === 'quelle') return `<h2>${h(o.name)}</h2><p class="sub">${T.quelle.sub}</p><ul class="werte">${zeile('Zeichen in diesem Jahr', T.quelle[st.zeichen], st.zeichen === 'blut' ? 'warn' : '')}</ul><p>${{ voll: 'Alle Felder tragen in diesem Jahr ein Viertel mehr.', blut: R.WORT.beiburg, still: 'Ein gewöhnliches Jahr. Im nächsten März zeigt sich ein neues Zeichen.' }[st.zeichen]}</p><p class="fein">${T.quelle.text}</p>`;
    if (o.art === 'bischof') return `<h2>${h(o.name)}</h2><p class="sub">${T.ende.kirche[1]}</p><p class="fein">${T.ende.kirche[2]}</p>`; if (o.art === 'brand') return `<h2>${h(o.name)}</h2><p class="sub">${T.ende.brand[0]}</p><p class="fein">${T.ende.brand[1]}</p>`; if (o.art === 'koenig') return `<h2>${h(o.name)}</h2><p class="sub">${T.ende.burg[0]}</p><ul class="werte">${zeile('Schützt', viele(B.n))}</ul><p class="fein">${T.ende.burg[1]}</p>`;
    return `<h2>${h(R.ART[o.art].name)}</h2><p class="sub">${R.ART[o.art].kurz}</p><ul class="werte">${{ fischer: () => zeile('Nahrung im Jahr', IK.nahrung + plus(v)), zeidler: () => zeile('Tauschwaren im Jahr', IK.ware + plus(v)), ofen: () => zeile(`${R.WORT.metall} im Jahr`, IK.eisen + plus(v)) + zeile('Holzkohle', IK.holz + plus(-6)), wall: () => zeile('Schützt', viele(B.n)) + zeile(R.WORT.bezirk, B.n >= R.BEZIRK ? 'vollständig' : `noch ${viele(R.BEZIRK - B.n)} nötig`, B.n >= R.BEZIRK ? '' : 'warn'), hain: () => zeile('Hier feiern', viele(v)), markt: () => zeile('Tauschwaren im Jahr', IK.ware + plus(v)), koppel: () => zeile('Tauschwaren im Jahr', IK.ware + plus(v)), siede: () => zeile('Tauschwaren im Jahr', IK.ware + plus(v)) + (R.SALZHOLZ ? zeile('Brennholz', IK.holz + plus(-R.SALZHOLZ)) : '') }[o.art]()}</ul><div class="rows"><button class="knopf" data-t="abriss">Aufgeben</button></div><p class="fein">Du bekommst die Hälfte der Baukosten zurück.</p>`;
  }
  siegtext() { return T.sieg(zahl(this.d.ew), this.d.orte.length); }
}

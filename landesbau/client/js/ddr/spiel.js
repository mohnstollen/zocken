// Das Spiel in der DDR-Zeit: was die gemeinsame Oberfläche über diese Epoche wissen muss
import * as Regeln from './regeln.js';
import { AUFTRAEGE, EREIGNISSE, GEBIETE, PRODUKT, TEXTE as T } from './inhalt.js';
import { DDRwelt } from './welt.js';
import { Spiel, h, plus, svg, zahl, zeile } from '../spiel/spiel.js';
import { Stand } from '../spiel/stand.js';
import { inWorten, wortlaut } from '../spiel/wortlaut.js';

/** Sätze im Wortlaut des Landes: In Berlin heißt eine Stadt hier Stadtteil */
const W = wortlaut(T), R = inWorten(Regeln, W, T);

const GUT = { geld: 'Geld', kohle: 'Kohle', beton: 'Beton', waren: 'Waren' }, IK = {
  geld: svg('<circle cx="12" cy="12" r="8.500" fill="#cfd3d1" stroke="#5a6264"/><circle cx="12" cy="12" r="5.500" fill="none" stroke="#5a6264" stroke-width="1.300"/><path d="M9.700 14.700V9.300l2.300 3 2.300-3v5.400" stroke="#3c4345" stroke-width="1.500"/>', 'g'),
  kohle: svg('<path d="M3.500 16.500 6 11l4.500-1.500L13 13l-1.500 5.500H5.500z" fill="#6b4a33" stroke="#2f2018"/><path d="M11.500 13.500 14 7.500l4.500.5 2.500 5-2 5.500h-6.500z" fill="#7d583d" stroke="#2f2018"/><path d="m14.500 10 2.500.3" stroke="#c49a78" stroke-width="1.400"/>', 'g'),
  beton: svg('<path d="M4 5h16v14H4z" fill="#c9c6ba" stroke="#5c5a52"/><path d="M7 8.500h4v4H7zM13.500 8.500h3.500v8h-3.500z" fill="#8fa9ae" stroke="#5c5a52" stroke-width="1.300"/>', 'g'),
  waren: svg('<path d="M4.500 9h15L18 20H6z" fill="#d9693f" stroke="#7a2f17"/><path d="M8.500 11V7.500a3.500 3.500 0 0 1 7 0V11" fill="none" stroke="#7a2f17" stroke-width="1.700"/>', 'g'),
};
const viele = n => W(`${n} ${n === 1 ? 'Stadt' : 'Städte'}`), proz = v => Math.round(v) + ' %';

export class DDR extends Spiel {
  constructor(m) { super({ ...m, R, AUFTRAEGE, EREIGNISSE, GEBIETE, GUT, IK, Welt: DDRwelt, ablage: new Stand('ddr', 'ddr', 'beton') }); }
  ANFANG = T.start;
  TEXT = T.text;
  GUTTEXT = T.gut;
  SIEGBILD = 'kerzen';
  HAUPT = T.haupt;
  hauptwerte(o, j) { return (T.haupt.zu ? '' : zeile('Fernstraßen', j.wege || 'keine', j.wege ? '' : 'warn') + zeile('Waren im Jahr', this.IK.waren + plus(j.wege * (T.haupt?.waren || 0)))) + zeile('Mauer', this.st.extra.herbst ? 'offen' : this.st.extra.mauer ? 'zu' : 'noch keine', this.st.extra.mauer && !this.st.extra.herbst ? 'warn' : ''); }

  kurzstand() { return `${proz(this.d.laune)} zufrieden`; }
  klasse(o) { return this.d.je.get(o.i).laune < 50 ? ' sorge' : ''; }
  mass() { return this.d.neubau; }
  /** Auch leere Tagebaue, neue Namen und unzufriedene Städte sieht man auf der Karte */
  fass() { const { st, d } = this; return super.fass() + '|' + d.bauten.filter(b => R.leer(st, b)).length + d.orte.filter(o => d.je.get(o.i).laune < 50).length + st.orte.map(o => o.name).join().length + '.' + (R.jahrzahl(st.monat) >> 2) + st.extra.mauer + st.extra.herbst; }

  // ---------- Bauen ----------
  guete(w) {
    const { land, d } = this, bei = (r, f) => d.orte.filter(o => land.weit(o.f, f) <= r), je = o => d.je.get(o.i), ew = L => L.reduce((s, o) => s + o.ew, 0), stadt = f => R.stadtBei(land, d, w, f), dreck = f => ew(bei(R.SCHMUTZ[w], f));
    const gut = { neubau: f => { const o = stadt(f), n = R.WOHNEN[o.st]; return 0.05 * n + Math.max(0, Math.min(n, o.ew - je(o).wohnen)); }, betonwerk: f => { const j = je(stadt(f)); return (j.wege ? 1 : 0.7) * (j.strom ? 1.3 : 1); }, betrieb: f => { const o = stadt(f), j = je(o); return (j.wege ? 1 : 0.7) * (j.strom ? 1.3 : 1) * R.STAERKE[o.st]; }, tagebau: f => 1 / (1 + dreck(f) / 9000), kraftwerk: f => Math.max(0.01, bei(R.reichweite(w), f).filter(o => !je(o).strom).reduce((s, o) => s + Math.sqrt(o.ew) + je(o).fabriken * 60, 0) - dreck(f) / 150), kultur: f => ew(bei(R.reichweite(w), f).filter(o => !je(o).freizeit)), hafen: f => { const o = stadt(f), j = je(o); return ((j.wege ? 1 : 0.7) * (j.strom ? 1.3 : 1)) * (0.6 + Math.min(0.4, o.ew / 3e5)); }, kali: f => { const j = je(stadt(f)); return (j.wege ? 1 : 0.7) * (j.strom ? 1.3 : 1); }, chemie: f => { const j = je(stadt(f)); return (j.wege ? 1 : 0.7) * (j.strom ? 1.3 : 1) / (1 + dreck(f) / 60000); }, stahl: f => { const j = je(stadt(f)); return (j.wege ? 1 : 0.7) * (j.strom ? 1.3 : 1) / (1 + dreck(f) / 60000); }, talsperre: f => 500 + ew(bei(R.reichweite(w), f).filter(o => !je(o).freizeit)) }[w];
    return gut && (L => { let l = L.map(f => [f, gut(f)]); const m = Math.max(0.01, ...l.map(e => e[1])); l = l.map(([f, g]) => [f, (g / m) ** 1.6]); if (w === 'kultur') { const n = l.filter(e => e[1] > 0.004); if (n.length) l = n; } return l; });
  }
  umkreis(w) {
    if (w === 'weg' && this.von && !this.plan?.l) { const { von, sw, st } = this; for (const o of this.d.knoten) if (o !== von && Math.hypot(o.x - von.x, o.y - von.y) < 15 && !st.wege.some(w => w.a === o.i && w.b === von.i || w.b === o.i && w.a === von.i)) sw.kreis(o.x, o.y, R.radius(o) + 0.35, '#c93a2b'); }
    const r = R.reichweite(w); if (r > 3) for (const b of this.d.bauten) if (b.art === w) this.sw.kreis(b.x, b.y, r, '#1c3a4a', 3);
  }
  /** So weit zieht der Rauch */
  einzug(w, f) { return R.SCHMUTZ[w] ? this.land.um(f, Math.ceil(R.SCHMUTZ[w])).filter(g => this.land.weit(f, g) <= R.SCHMUTZ[w] && this.d.mein(g)) : null; }
  nirgends(w) { return T.nirgends?.[w] || { tagebau: 'In deinen Bezirken ist jedes Kohlefeld belegt.', see: 'Noch ist kein Tagebau leer. Das dauert 18 Jahre. Tippe auf einen Tagebau, um zu sehen, wie lange er noch läuft.', talsperre: T.ohnesperre, kali: 'In deinen Bezirken ist hier kein Platz für noch einen Schacht.', chemie: 'In deinen Bezirken ist am Fluss kein Platz mehr für ein Chemiewerk.', stahl: 'In deinen Bezirken ist am Wasser kein Platz mehr für ein Stahlwerk.', betrieb: W('Alle Arbeiter sind beschäftigt. In größeren Städten ist Platz für mehr Betriebe.') }[w]; }
  wegtext() { return W('Die Betriebe in beiden Städten schaffen mehr, und in den Läden kommt mehr an.'); }
  fertig(w, r) { return T.fertig?.[w] || { stahl: 'Der Ofen brennt. In der Nacht glüht der Himmel rot.', neubau: `In ${r.name} ziehen die ersten Familien ein. Endlich ein eigenes Bad!`, betonwerk: 'Die ersten Wände sind trocken. Der Kran kann kommen.', betrieb: PRODUKT[r.k] ? `Aus ${r.name} kommt jetzt: ${PRODUKT[r.k]}.` : `In ${r.name} beginnt die erste Schicht.`, tagebau: 'Der Bagger gräbt. Wo er steht, lag gestern noch ein Dorf.', kali: 'Der Förderkorb fährt ein. Unten ist alles weiß vom Salz.', chemie: 'Die Anlage läuft, Tag und Nacht. Der Wind riecht jetzt anders.', kraftwerk: 'Das Kraftwerk läuft. Hängt die Wäsche lieber drinnen auf.', kultur: 'Heute Abend ist Tanz! Alle Karten sind weg.', talsperre: 'Das Wasser steigt. Im Sommer wird hier gebadet.', see: 'Das Wasser kommt. Bald liegen hier Handtücher statt Kohle.' }[w]; }
  ausgebaut(o) { return [, `${o.name} hat jetzt eine Kaufhalle und eine Poliklinik.`, `In ${o.name} werden die Heizungen von selbst warm, und die Straßenbahn fährt.`, `${o.name} hat eine neue Mitte.`][o.st]; }
  sichtweit(o) { return o.st >= 2 || o.ew > 45000 ? 999 : o.ew > 14000 ? 130 : 62; }
  nennenswert(o) { return o.ew > 14000; }
  hin(w, ...p) {
    const { st, d, land } = this, je = o => d.je.get(o.i), ew = (a, b) => b.ew - a.ew, blatt = o => o && { ...o, blatt: true }, ort = k => d.orte.find(o => o.k === k), zu = T.reihe.find(i => !st.gebiete.includes(i)), stufe = (s, min) => { const L = d.orte.filter(o => o.st === s).sort(ew); return L.find(o => o.ew >= min && !R.ausbau(st, land, d, o)?.grund) || L.find(o => o.ew >= min) || L[0]; };
    if (w === 'grenzen') return zu !== undefined ? { gebiet: zu } : null; if (w === 'stadt') return ort(p[0]) || { gebiet: p[1] }; if (w === 'strecke') return ort(p[0]) && ort(p[1]) ? ort(p[0]) : { gebiet: p[2] }; if (w === 'ohnestrasse') return d.orte.filter(o => !je(o).wege).sort(ew)[0];
    if (w === 'ausbau') return blatt(stufe(0, 5000)); if (w === 'waerme') return blatt(stufe(1, 18000) || stufe(0, 5000)); if (w === 'zentrum') return blatt(stufe(2, R.AUSBAU[3].ew) || stufe(1, R.AUSBAU[3].ew) || stufe(0, 5000));
    if (w === 'freizeit') return d.orte.filter(o => !je(o).freizeit).sort(ew)[0]; if (w === 'wohnungen') return [...d.orte].sort((a, b) => b.ew - je(b).wohnen - a.ew + je(a).wohnen)[0]; if (w === 'sorge') return blatt([...d.orte].sort((a, b) => (100 - je(b).laune) * b.ew - (100 - je(a).laune) * a.ew)[0]);
    if (w === 'leer') return d.bauten.filter(b => b.art === 'tagebau').sort((a, b) => a.neu - b.neu)[0];
    if (w === 'wasser') { const ohne = d.orte.filter(o => !je(o).freizeit); let b = null, bw = -1; for (let f = 0; f < land.drin.length; f++) if ((T.wasser ? land.see[f] : land.fluss[f]) && !R.warumNicht(st, land, d, 'talsperre', f)) { const v = ohne.filter(o => land.weit(o.f, f) <= R.reichweite('talsperre')).reduce((s, o) => s + o.ew, 0); if (v > bw) { bw = v; b = f; } } if (b === null) return { gebiet: T.berge.find(g => !st.gebiete.includes(g)) ?? 0 }; const [x, y] = land.mitte(b); return { x, y }; }
    return null;
  }

  // ---------- Infoblätter ----------
  ortblatt(o, j) {
    const { st, land, d, IK } = this, a = R.ausbau(st, land, d, o), q = land.k.orte.find(q => q.id === o.k), fehlt = o.ew - j.wohnen, X = st.extra, waren = st.fehlt.includes('waren');
    let t = `<h2>${h(o.name)}</h2><p class="sub">${R.STUFEN[o.st]}, ${zahl(o.ew)} Menschen</p><p class="zahl">${proz(j.laune)} <span>zufrieden</span></p>`;
    const rat = waren ? 'Die Regale sind leer. Baue Betriebe oder kaufe Waren.' : fehlt > o.ew * 0.1 ? 'Viele wohnen zu eng. Baue hier ein Neubaugebiet.' : j.dreck && !X.filter ? 'Rauch und Staub machen die Luft schlecht.' : !j.freizeit ? T.text.langweilig || 'Abends ist nichts los. Ein Kulturhaus oder ein Badesee hilft.' : fehlt > 0 ? 'Noch ein paar Wohnungen, dann reicht es für alle.' : !o.st ? 'Es fehlt eine Kaufhalle.' : !j.wege ? 'Mit einer Fernstraße kommt mehr in den Läden an.' : X.herbst ? 'Hier lässt es sich gut leben.' : 'Viel mehr geht nicht, solange niemand frei reisen und wählen darf.'; t += `<p class="rat">${W(rat)}</p>`;
    const werte = `<ul class="werte">${zeile('Wohnungen für', zahl(j.wohnen), fehlt > 0 ? 'warn' : '')}${zeile('Läden', waren ? 'leer' : o.st && j.wege ? 'gut gefüllt' : 'halb voll', waren || !o.st || !j.wege ? 'warn' : '')}${zeile('Freizeit', j.freizeit ? 'viel los' : 'nichts los', j.freizeit ? '' : 'warn')}${zeile('Luft', j.dreck ? X.filter ? 'etwas Rauch' : 'schmutzig' : 'sauber', j.dreck ? 'warn' : '')}${zeile('Frei reisen und wählen', X.herbst ? 'ja' : 'nein', X.herbst ? '' : 'warn')}${zeile('Betriebe', `${j.fabriken} von ${j.max}`)}${zeile(W('Fernstraßen'), j.wege || 'keine', j.wege ? '' : 'warn')}${zeile('Strom vom Kraftwerk', j.strom ? 'ja' : 'nein')}</ul>`, kauf = a && st.frei.includes('stadt') ? `<div class="kauf"><h3>${h(a.name)}</h3><p class="fein">Danach passen ${zahl(R.WOHNEN[o.st + 1])} Menschen in jedes Neubaugebiet hier, und die Betriebe schaffen mehr.</p><span class="preis">${this.preis(a.kosten, st)}</span>${a.grund ? `<p class="fein">${h(a.grund)}</p>` : ''}<button class="knopf rot" data-t="ausbau" ${!a.grund && R.reicht(st, a.kosten) ? '' : 'disabled'}>Ausbauen</button></div>` : ''; t += a && !a.grund ? kauf + werte : werte + kauf; // was gerade geht, steht oben
    if (st.frei.includes('weg')) t += `<div class="rows"><button class="knopf" data-t="wegvon">Straße von hier bauen</button></div>`; if (PRODUKT[o.k]) t += `<p class="fein">Hier hergestellt: ${h(PRODUKT[o.k])}.</p>`; if (q?.text?.d) t += `<p class="fein">Um 1980: ${h(q.text.d)}</p>`; const p = q?.pop; if (p?.[1990]) t += `<p class="fein">In Wirklichkeit lebten hier 1950 ${zahl(p[1950])} und 1990 ${zahl(p[1990])} Menschen.</p>`; return t;
  }
  baublatt(o) {
    const { st, land, d, IK } = this, e = d.ertrag.get(o.i) || {}, stadt = d.orte.find(p => p.i === o.o), j = stadt && d.je.get(stadt.i), K = /tagebau|see|kali/.test(o.art) && land.felder[land.kohle[o.f]], r = R.reichweite(o.art), n = r ? d.orte.filter(p => land.weit(p.f, o.f) <= r).length : 0, leer = R.leer(st, o), rauch = R.SCHMUTZ[o.art] && !leer ? d.orte.filter(p => land.weit(p.f, o.f) <= R.SCHMUTZ[o.art]).sort((a, b) => b.ew - a.ew) : null, rest = Math.ceil((R.DAUER - st.monat + o.neu) / 12);
    const z = (e.wohnen ? zeile('Wohnungen für', zahl(e.wohnen)) : '') + R.GUETER.filter(g => Math.round(e[g] || 0)).map(g => zeile(`${this.GUT[g]} im Jahr`, IK[g] + plus(e[g]))).join('') + (/betrieb|betonwerk|kali|chemie|stahl|hafen/.test(o.art) && j ? (j.wege ? '' : zeile('Straße', 'fehlt, schafft weniger', 'warn')) + zeile('Strom', j.strom ? 'ja, schafft mehr' : 'kein Kraftwerk in der Nähe') : '') + (o.art === 'tagebau' ? leer ? zeile('Kohle', 'alle') : zeile('Reicht noch', rest === 1 ? 'ein Jahr' : `${rest} Jahre`) : '') + (r ? zeile(o.art === 'kraftwerk' ? 'Strom für' : 'Freizeit für', viele(n)) : '') + (rauch ? zeile({ kraftwerk: 'Rauch zieht nach', chemie: T.text.geruch || 'Gestank zieht nach' }[o.art] || 'Staub zieht nach', rauch.length ? h(rauch.length > 1 ? `${rauch[0].name} und ${rauch.length - 1} mehr` : rauch[0].name) : 'niemandem', rauch.length ? 'warn' : '') : '');
    return `<h2>${leer ? 'Leerer Tagebau' : R.ART[o.art].name}</h2><p class="sub">${K ? `${K.was}, ${h(K.name)}` : stadt ? h(stadt.name) : R.ART[o.art].kurz}</p><ul class="werte">${z}</ul>${leer ? `<p>Hier ist die Kohle weg. ${st.frei.includes('see') ? 'Läuft das Loch voll Wasser, wird ein Badesee daraus.' : 'Später kann hier ein Badesee entstehen.'}</p>` : ''}${K ? `<p class="fein">${h(K.text)}</p>` : ''}<div class="rows">${leer && st.frei.includes('see') ? '<button class="knopf rot" data-werk="see">Badesee anlegen</button>' : ''}${/tagebau|see/.test(o.art) ? '' : '<button class="knopf" data-t="abriss">Abreißen</button>'}</div>`;
  }
  siegtext() { const { st, d } = this, n = st.stat.doerfer; return T.sieg(R.datum(st.sieg), d.orte.length, zahl(d.ew), zahl(d.neubau), `${n} ${n === 1 ? 'Dorf' : 'Dörfer'}`); }
}

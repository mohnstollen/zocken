// Das Spiel in der Gegenwart: was die gemeinsame Oberfläche über diese Epoche wissen muss
import * as Regeln from './regeln.js';
import { AUFTRAEGE, EREIGNISSE, GEBIETE, HALDEN, KRAFTWERKE, PRODUKT, TEXTE as T, WAHRZEICHEN } from './inhalt.js';
import { GegenwartWelt } from './welt.js';
import { Spiel, h, plus, svg, zahl, zeile } from '../spiel/spiel.js';
import { Stand } from '../spiel/stand.js';
import { inWorten, wortlaut } from '../spiel/wortlaut.js';

/** Sätze im Wortlaut des Landes: In Berlin heißt eine Stadt hier Stadtteil */
const W = wortlaut(T), R = inWorten(Regeln, W, T);

const GUT = { geld: 'Geld', strom: 'Strom', wissen: 'Wissen' }, IK = {
  geld: svg('<circle cx="12" cy="12" r="8.500" fill="#f0c04a" stroke="#8a6212"/><path d="M15.500 8.700a4.300 4.300 0 1 0 0 6.600M6.800 11h6M6.800 13.200h6" fill="none" stroke="#6d4c0c" stroke-width="1.500"/>', 'g'),
  strom: svg('<path d="M13.500 2.500 5 13.500h5.500L9.500 21.500 19 9.800h-6z" fill="#ffcf3a" stroke="#8a6212"/>', 'g'),
  wissen: svg('<path d="M12 3a6.500 6.500 0 0 0-3.500 12v2.500h7V15A6.500 6.500 0 0 0 12 3z" fill="#bfe3ee" stroke="#2f6478"/><path d="M9.500 20.300h5M12 14v-3.500l-2-1.500M12 10.500 14 9" fill="none" stroke="#2f6478" stroke-width="1.400"/>', 'g'),
};
const viele = n => W(`${n} ${n === 1 ? 'Stadt' : 'Städte'}`), proz = v => Math.round(v) + ' %';

export class Gegenwart extends Spiel {
  constructor(m) { super({ ...m, R, AUFTRAEGE, EREIGNISSE, GEBIETE, GUT, IK, Welt: GegenwartWelt, ablage: new Stand('gegenwart', 'gegenwart', 'wissen') }); }
  ANFANG = T.start;
  TEXT = T.text;
  GUTTEXT = T.gut;
  SIEGBILD = 'fest';
  HAUPT = T.haupt;
  hauptwerte(o, j) { const n = this.d.orte.reduce((s, o) => s + this.d.je.get(o.i).pendler, 0); return zeile('Autobahnen', j.wege || 'keine', j.wege ? '' : 'warn') + zeile('Arbeit für', `${zahl(n)} in deinen Städten`); }

  kurzstand() { return `${proz(this.d.laune)} zufrieden`; }
  klasse(o) { return this.d.je.get(o.i).laune < 50 ? ' sorge' : ''; }
  mass() { return this.d.arbeit; }
  /** Auch leere Tagebaue, unzufriedene Städte und neue Bauwerke sieht man auf der Karte */
  fass() { const { st, d } = this; return super.fass() + '|' + d.bauten.filter(b => R.leer(st, b)).length + d.orte.filter(o => d.je.get(o.i).laune < 50).length + st.extra.filter + (R.jahrzahl(st.monat) >> 2) + (st.monat >= T.wechsel) + '.' + [...T.vorn, ...WAHRZEICHEN].filter(e => st.monat >= (e[e.length - 1] > 1 ? e[e.length - 1] : 0)).length; }

  // ---------- Bauen ----------
  guete(w) {
    const { land, d } = this, bei = (r, f) => d.orte.filter(o => land.weit(o.f, f) <= r), je = o => d.je.get(o.i), ew = L => L.reduce((s, o) => s + o.ew, 0), stadt = f => R.stadtBei(land, d, w, f), ohne = (f, frage) => ew(bei(R.reichweite(w), f).filter(o => frage(je(o))));
    const gut = { gewerbe: f => { const o = stadt(f), n = R.ARBEIT[o.st]; return 0.05 * n + Math.max(0, Math.min(n, o.ew - je(o).arbeit)); }, werk: f => { const o = stadt(f), j = je(o); return (j.wege ? 1 : 0.75) * (j.wissen ? 1.3 : 1) * R.STAERKE[o.st]; }, institut: f => ohne(f, j => !j.wissen) + ew(bei(R.reichweite(w), f)) * 0.1, wind: f => R.windig(land, f), seewind: () => 1, kultur: f => ohne(f, j => !j.freizeit), deich: f => ohne(f, j => j.flut && !j.schutz), aue: f => ohne(f, j => j.flut && !j.schutz), see: f => 1000 + ohne(f, j => !j.freizeit), park: f => 1000 + ohne(f, j => !j.freizeit) }[w];
    return gut && (L => { let l = L.map(f => [f, gut(f)]); const m = Math.max(0.01, ...l.map(e => e[1])); l = l.map(([f, g]) => [f, (g / m) ** (w === 'wind' ? 4 : 1.6)]); if (/kultur|deich|aue/.test(w)) { const n = l.filter(e => e[1] > 0.004); if (n.length) l = n; } return l; });
  }
  umkreis(w) {
    if (w === 'weg' && this.von && !this.plan?.l) { const { von, sw, st } = this; for (const o of this.d.knoten) if (o !== von && Math.hypot(o.x - von.x, o.y - von.y) < 15 && !st.wege.some(w => w.a === o.i && w.b === von.i || w.b === o.i && w.a === von.i)) sw.kreis(o.x, o.y, R.radius(o) + 0.35, '#c93a2b'); }
    const r = R.reichweite(w); if (r > 3) for (const b of this.d.bauten) if (b.art === w) this.sw.kreis(b.x, b.y, r, '#1c3a4a', 3);
  }
  nirgends(w) { return T.nirgends?.[w] || { see: T.loch.keins, park: T.halde?.keine || 'In deinen Regionen ist keine alte Halde mehr übrig.', werk: W('Für noch eine moderne Fabrik sind die Städte zu klein. In größeren Städten ist mehr Platz.'), deich: 'Hier sind alle gefährdeten Städte geschützt.', aue: 'An den großen Flüssen ist hier kein Platz mehr für einen Auwald.' }[w]; }
  wegtext() { return W('Die Firmen in beiden Städten verdienen mehr, und die Menschen kommen schneller ans Ziel.'); }
  fertig(w, r) { return T.fertig?.[w]?.(r) || { gewerbe: `In ${r.name} fangen die ersten Leute an. Endlich wieder ein Lohnzettel!`, see: `${r.name || 'Badesee'}: Das Wasser steigt. Badehose einpacken!`, park: `${r.name || 'Park'}: ${T.halde?.fertig || 'Wo nur Geröll lag, wächst bald Gras. Der Zaun kommt weg.'}`, institut: `In ${r.name} qualmen jetzt die Köpfe statt der Schornsteine.`, werk: PRODUKT[r.k] ? `Aus ${r.name} kommt jetzt: ${PRODUKT[r.k]}.` : `In ${r.name} laufen die ersten Roboter.`, wind: 'Die Flügel drehen sich. Der erste Strom ist da.', kultur: 'Heute ist Eröffnung! Die Schlange reicht bis zur Straße.', deich: 'Die Mauer steht. Bei Hochwasser wird das Tor geschlossen.', aue: 'Der alte Deich ist offen. Der Biber ist schon eingezogen.', sonne: 'Die Sonne scheint, der Zähler läuft.' }[w]; }
  ausgebaut(o) { return [, `${o.name} leuchtet wieder bunt.`, `In ${o.name} geht es jetzt schnell: im Internet und auf den Schienen.`, `${o.name} hat eine ${T.bahn} und eine neue Mitte.`][o.st]; }
  sichtweit(o) { return o.st >= 2 || o.ew > 45000 ? 999 : o.ew > 14000 ? 130 : 62; }
  nennenswert(o) { return o.ew > 14000; }
  hin(w, ...p) {
    const { st, d, land } = this, je = o => d.je.get(o.i), ew = (a, b) => b.ew - a.ew, blatt = o => o && { ...o, blatt: true }, ort = k => d.orte.find(o => o.k === k), zu = T.reihe.find(i => !st.gebiete.includes(i)), stufe = (s, min) => { const L = d.orte.filter(o => o.st === s).sort(ew); return L.find(o => o.ew >= min && !R.ausbau(st, land, d, o)?.grund) || L.find(o => o.ew >= min) || L[0]; }, best = art => { let b = null, bw = -1; const g = this.guete(art), L = []; for (let f = 0; f < land.drin.length; f++) if (land.drin[f] && !R.warumNicht(st, land, d, art, f)) L.push(f); for (const [f, v] of g ? g(L) : L.map(f => [f, 1])) if (v > bw) { bw = v; b = f; } if (b === null) return null; const [x, y] = land.mitte(b); return { x, y }; };
    if (w === 'grenzen') return zu !== undefined ? { gebiet: zu } : null; if (w === 'stadt') return ort(p[0]) || { gebiet: p[1] }; if (w === 'ohnestrasse') return (o => p[0] && o.find(o => p[0].includes(o.k)) || o[0])(d.orte.filter(o => !je(o).wege).sort(ew));
    if (w === 'ausbau') return blatt(stufe(0, 3000)); if (w === 'netz') return blatt(stufe(1, 14000) || stufe(0, 14000)); if (w === 'mitte') return blatt(stufe(2, 55000) || stufe(1, 55000) || stufe(0, 55000));
    if (w === 'freizeit') return d.orte.filter(o => !je(o).freizeit).sort(ew)[0] || d.orte[0]; if (w === 'arbeit') return [...d.orte].sort((a, b) => b.ew - je(b).arbeit - a.ew + je(a).arbeit)[0]; if (w === 'sorge') return blatt([...d.orte].sort((a, b) => (100 - je(b).laune) * b.ew - (100 - je(a).laune) * a.ew)[0]);
    if (w === 'leer') return d.bauten.find(b => R.leer(st, b)) || (zu !== undefined ? { gebiet: st.gebiete.includes(T.seen) ? zu : T.seen } : d.bauten.filter(b => b.art === 'tagebau').sort((a, b) => (a.bis ?? 1e9) - (b.bis ?? 1e9))[0]); if (w === 'kraftwerk') { const b = d.bauten.find(b => b.art === 'kraftwerk'); return blatt(b); }
    if (w === 'halde') return blatt(d.bauten.find(b => b.art === 'halde')) || { gebiet: HALDEN.map(e => land.gebiet[land.erbe.find(q => q.name === e.name).f]).find(g => !st.gebiete.includes(g)) ?? 0 };
    if (w === 'klug') return best('institut'); if (w === 'flut') return best('deich') || { gebiet: zu }; if (w === 'aue') return best('aue') || { gebiet: zu }; if (w === 'wind' || w === 'seewind') return best(w) || { gebiet: zu }; if (w === 'sonne') { const b = d.bauten.find(b => R.leer(st, b)); return b || best('sonne'); } return null;
  }

  // ---------- Infoblätter ----------
  ortblatt(o, j) {
    const { st, land, d } = this, a = R.ausbau(st, land, d, o), q = land.k.orte.find(q => q.id === o.k), fehlt = o.ew - j.arbeit, X = st.extra, flut = R.nass(st, o);
    let t = `<h2>${h(o.name)}</h2><p class="sub">${R.STUFEN[o.st]}, ${zahl(o.ew)} Menschen</p><p class="zahl">${proz(j.laune)} <span>zufrieden</span></p>`;
    const rat = flut ? T.text.nass || 'Das Hochwasser hat viele Häuser beschädigt. Der Aufbau läuft.' : st.fehlt.includes('strom') ? 'Der Strom reicht nicht. Baue Windparks oder kaufe Strom.' : fehlt > o.ew * 0.15 ? 'Vielen fehlt Arbeit. Baue hier einen Gewerbepark oder eine Fabrik.' : !o.st ? 'Die Häuser sind grau und undicht. Saniere sie.' : j.dreck ? 'Rauch und Staub machen die Luft schlecht.' : !j.freizeit ? T.text.langweilig || 'Am Wochenende ist nichts los. Ein Museum oder ein Badesee hilft.' : !j.wege ? 'Mit einer Autobahn kämen mehr Firmen und Besucher.' : fehlt > 0 ? 'Noch etwas Arbeit, dann reicht es für alle.' : j.flut && !j.schutz ? T.text.flut || 'Der Fluss kann gefährlich werden. Eine Schutzmauer hilft.' : 'Hier lässt es sich gut leben.'; t += `<p class="rat">${W(rat)}</p>`;
    const werte = `<ul class="werte">${zeile('Arbeit für', zahl(j.arbeit), fehlt > 0 ? 'warn' : '')}${j.pendler ? zeile(`Davon in ${T.haupt.name}`, zahl(j.pendler)) : ''}${zeile('Häuser', flut ? T.text.vomwasser || 'vom Wasser beschädigt' : o.st ? 'saniert' : 'grau und undicht', flut || !o.st ? 'warn' : '')}${zeile('Freizeit', j.freizeit ? 'viel los' : 'nichts los', j.freizeit ? '' : 'warn')}${zeile('Luft', j.dreck ? X.filter ? 'etwas Rauch' : 'schmutzig' : 'sauber', j.dreck ? 'warn' : '')}${zeile(W('Autobahn'), j.wege ? 'ja' : 'keine', j.wege ? '' : 'warn')}${j.flut ? zeile(T.text.flutname || 'Hochwasser', j.schutz ? 'geschützt' : 'ohne Schutz', j.schutz ? '' : 'warn') : ''}${zeile('Moderne Fabriken', `${j.fabriken} von ${j.max}`)}${zeile('Institut in der Nähe', j.wissen ? 'ja' : 'nein')}</ul>`, kauf = a && st.frei.includes('stadt') ? `<div class="kauf"><h3>${h(a.name)}</h3><p class="fein">${o.st ? '' : 'Die Menschen werden zufriedener. '}Danach gibt jeder Gewerbepark hier ${zahl(R.ARBEIT[o.st + 1])} Menschen Arbeit.</p><span class="preis">${this.preis(a.kosten, st)}</span>${a.grund ? `<p class="fein">${h(a.grund)}</p>` : ''}<button class="knopf rot" data-t="ausbau" ${!a.grund && R.reicht(st, a.kosten) ? '' : 'disabled'}>${o.st ? 'Ausbauen' : 'Sanieren'}</button></div>` : ''; t += a && !a.grund ? kauf + werte : werte + kauf;
    if (st.frei.includes('weg')) t += `<div class="rows"><button class="knopf" data-t="wegvon">${W('Autobahn')} von hier bauen</button></div>`; if (PRODUKT[o.k]) t += `<p class="fein">Von hier kommt heute: ${h(PRODUKT[o.k])}.</p>`; if (q?.text?.g) t += `<p class="fein">Heute: ${h(q.text.g)}</p>`; const p = q?.pop, n = p && Math.max(...Object.keys(p).map(Number)); if (n > 2000) t += `<p class="fein">In Wirklichkeit lebten hier 1990 ${zahl(p[1990])} Menschen, heute sind es ${zahl(p[n])}.</p>`; return t;
  }
  baublatt(o) {
    const { st, land, d, IK } = this, e = d.ertrag.get(o.i) || {}, stadt = d.orte.find(p => p.i === o.o), j = stadt && d.je.get(stadt.i), r = R.reichweite(o.art), n = r ? d.orte.filter(p => land.weit(p.f, o.f) <= r && (!/deich|aue/.test(o.art) || d.je.get(p.i).flut)).length : 0, leer = R.leer(st, o), werk = o.art === 'kraftwerk', loch = o.art === 'tagebau', halde = o.art === 'halde', H = /halde|park/.test(o.art) && HALDEN.find(e => e.park === o.park), rauch = R.SCHMUTZ[o.art] && !leer ? d.orte.filter(p => land.weit(p.f, o.f) <= R.SCHMUTZ[o.art]).sort((a, b) => b.ew - a.ew) : null, K = werk && KRAFTWERKE.find(k => k.k === o.kw);
    const z = (e.arbeit ? zeile('Arbeit für', zahl(e.arbeit)) : '') + R.GUETER.filter(g => Math.round(e[g] || 0)).map(g => zeile(`${this.GUT[g]} im Jahr`, IK[g] + plus(e[g]))).join('') + (/gewerbe|werk$/.test(o.art) && !werk && j && !j.wege ? zeile(W('Autobahn'), 'fehlt, bringt weniger', 'warn') : '') + (o.art === 'werk' && j ? zeile('Institut', j.wissen ? 'in der Nähe, bringt mehr' : 'keines in der Nähe') : '') + (loch ? zeile(T.loch.was, leer ? T.loch.alle : o.kw ? 'solange das Kraftwerk läuft' : `etwa bis ${R.jahrzahl(o.bis)}`) : '') + (r ? zeile({ deich: 'Schützt', aue: 'Schützt', institut: 'Hilft Fabriken in' }[o.art] || 'Freizeit für', viele(n)) : '') + (rauch ? zeile(werk ? 'Rauch zieht nach' : T.text.staub || 'Staub zieht nach', rauch.length ? h(rauch.length > 1 ? `${rauch[0].name} und ${rauch.length - 1} mehr` : rauch[0].name) : 'niemandem', rauch.length ? 'warn' : '') : '');
    const knopf = loch ? leer ? (st.frei.includes('see') ? '<button class="knopf rot" data-werk="see">' + (T.loch.knopf || 'Badesee anlegen') + '</button>' : '') + (st.frei.includes('sonne') ? '<button class="knopf" data-werk="sonne">Solarpark bauen</button>' : '') : '' : werk ? '<button class="knopf rot" data-t="abriss">Abschalten</button>' : halde ? st.frei.includes('park') ? '<button class="knopf rot" data-werk="park">' + (T.text.park || 'Park anlegen') + '</button>' : '' : /see|park/.test(o.art) ? '' : '<button class="knopf" data-t="abriss">Abreißen</button>', danach = d.jahr.strom - (e.strom || 0);
    return `<h2>${h(o.name || R.ART[o.art].name)}</h2><p class="sub">${werk ? T.text.brennt || 'verbrennt Braunkohle' : loch ? leer ? T.loch.still : T.loch.offen : halde ? h(H?.was || 'Reste vom Bergbau') : stadt ? h(stadt.name) : R.ART[o.art].kurz}</p><ul class="werte">${z}</ul>${werk ? `<p>${danach < 0 ? `Ohne dieses Kraftwerk fehlen dir im Jahr ${zahl(-danach)} Strom. Baue vorher Wind und Sonne.` : 'Du hast genug anderen Strom und kannst es abschalten.'} Die Arbeit hier fällt dann weg.</p>` : ''}${loch && leer ? `<p>${T.loch.danach || 'Läuft das Loch voll Wasser, wird ein Badesee daraus.'}</p>` : ''}${K || H ? `<p class="fein">In Wirklichkeit: ${h((K || H).text)}</p>` : ''}<div class="rows">${knopf}</div>`;
  }
  siegtext() { const { st, d } = this; return T.sieg(R.datum(st.sieg), d.orte.length, zahl(d.ew), zahl(d.arbeit), st.stat, !st.bauten.some(b => b.art === 'kraftwerk')); }
}

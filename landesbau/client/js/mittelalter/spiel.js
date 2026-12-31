// Das Mittelalter-Spiel: Leiste, Aufträge, Werkzeuge, Infoblatt, Ereignisse und Zeit
import * as R from './regeln.js';
import { AUFTRAEGE } from './auftraege.js';
import { EREIGNISSE } from './ereignisse.js';
import { GEBIETE } from './inhalt.js';
import { Spielwelt, haeuser, radius } from './spielwelt.js';
import { werkbilder } from '../bilder.js';
import { feld } from '../karte.js';
import * as Stand from './stand.js';

const $ = id => document.getElementById(id), h = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), zahl = n => Math.round(n).toLocaleString('de-DE'), svg = (d, k = 'i') => `<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const GUT = { nahrung: 'Nahrung', holz: 'Holz', stein: 'Stein', silber: 'Silber' };
const IK = {
  nahrung: svg('<path d="M12 22V9" stroke="#8a6a1c" stroke-width="2"/><g fill="#e0b23a" stroke="#8a6a1c" stroke-width="1"><path d="M12 2c2 2 2 4.500 0 6.500C10 6.500 10 4 12 2z"/><path d="M12.500 11c.2-2.800 2-4.300 4.700-4.500.2 2.800-1.700 4.500-4.700 4.500zM11.500 11c-.2-2.800-2-4.300-4.700-4.500-.2 2.800 1.700 4.500 4.700 4.500zM12.500 16c.2-2.800 2-4.300 4.700-4.500.2 2.800-1.700 4.500-4.700 4.500zM11.500 16c-.2-2.800-2-4.300-4.700-4.500-.2 2.800 1.700 4.500 4.700 4.500z"/></g>', 'g'),
  holz: svg('<g stroke="#5f3f22" stroke-width="1.200"><path fill="#a8733f" d="M6 13h13v7H6z"/><circle cx="6" cy="16.500" r="3.500" fill="#e3bd85"/><circle cx="6" cy="16.500" r="1.300" fill="#c4935a"/><path fill="#b98249" d="M9 5h12v7H9z"/><circle cx="9" cy="8.500" r="3.500" fill="#e3bd85"/><circle cx="9" cy="8.500" r="1.300" fill="#c4935a"/></g>', 'g'),
  stein: svg('<g stroke="#5c6266" stroke-width="1.200" stroke-linejoin="round"><path fill="#b9bfc2" d="M3 19l2-8 6-3 5 3 1 8z"/><path fill="#d9dddf" d="M5 11l6-3 5 3-6 2.500z"/><path fill="#a3aaae" d="M14 19l2-5 4-1 2 6z"/></g>', 'g'),
  silber: svg('<circle cx="12" cy="12" r="9" fill="#dfe6ea" stroke="#5f727c" stroke-width="1.500"/><circle cx="12" cy="12" r="6.300" fill="none" stroke="#93a4ad"/><path d="M12 7.500v9M8.500 12h7" stroke="#5f727c" stroke-width="2"/>', 'g'),
  leute: svg('<g fill="#7c5a44" stroke="#4e382a" stroke-width="1"><circle cx="8.500" cy="8" r="3.300"/><path d="M2.500 20c0-5 2.500-7.500 6-7.500s6 2.500 6 7.500z"/><circle cx="16.500" cy="9" r="2.700" fill="#a57e5f"/><path d="M15 20c.300-3-.200-5-1.200-6.300 3.700-1.700 7.700.300 7.700 6.300z" fill="#a57e5f"/></g>', 'g'),
};
const I = { schloss: svg('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'), x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), pause: svg('<path d="M9 6v12M15 6v12"/>'), eins: svg('<path d="M9 6l8 6-8 6z" fill="currentColor"/>'), drei: svg('<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z" fill="currentColor"/>'), menue: svg('<path d="M5 7h14M5 12h14M5 17h14"/>'), auf: svg('<path d="m6 15 6-6 6 6"/>'), haken: svg('<path d="M5 13l4.500 4.500L19 7"/>'), schild: svg('<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>') };
const preis = (k, st) => Object.entries(k).filter(([, n]) => n).map(([g, n]) => `<span class="p${st && st.gut[g] < n ? ' fehlt' : ''}">${IK[g]}${zahl(n)}</span>`).join(''), plus = v => (Math.round(v) >= 0 ? '+' : '−') + zahl(Math.abs(v)), MONAT = 2.2;

export class Spiel {
  /** m: { welt, karte, epoche, schilder, ende } */
  constructor(m) { Object.assign(this, m); this.auf = false; this.tempo = 1; this.uhr = 0; this.werk = null; this.blatt = null; Stand.verbinde(s => this.fremd(s)); this.aufbau(); }
  get stand() { return this.st || Stand.lade(); }
  /** Beim Artifact liegt ein Stand von einem anderen Gerät: den neueren nehmen, bei zwei verschiedenen Ländern fragen */
  fremd(s) {
    const a = this.stand, nimm = () => { Stand.sichere(s); if (this.auf) { this.st = s; this.neuLaden(); } else { this.st = null; this.neuerStand?.(); } }; if (!a) return nimm(); if (a.id === s.id) return a.wann < s.wann ? nimm() : undefined; if (!this.auf) return a.wann < s.wann ? nimm() : undefined; if (s.monat < 6) return;
    return new Promise(gut => this.dann(() => this.fenster('stadt', 'Noch ein Land gefunden', `<p>Du hast schon ein Land, zuletzt gespielt auf einem anderen Gerät: ${R.datum(s.monat)}. Mit welchem willst du weiterspielen?</p>`, [[`Mit dem anderen (${R.datum(s.monat)})`, () => { nimm(); gut(); }], [`Mit diesem hier (${R.datum(a.monat)})`, () => gut(), { leise: true }]])));
  }
  aufbau() {
    this.box = $('partie'); this.box.innerHTML = `<header id="leiste"><div id="gueter"></div><div id="zeile"><p id="datum"></p><div id="tempo" role="group" aria-label="Zeit">${[[0, 'Pause', I.pause], [1, 'Normal', I.eins], [3, 'Schnell', I.drei]].map(([t, n, i]) => `<button data-tempo="${t}" title="${n}" aria-label="${n}">${i}</button>`).join('')}</div><button id="menue" data-t="menue" title="Menü" aria-label="Menü">${I.menue}</button></div></header><section id="auftrag" aria-live="polite"></section><div id="meldungen" role="status"></div><aside id="blatt" hidden></aside><div id="werke" role="toolbar" aria-label="Bauen"></div><section id="bau" hidden></section><dialog id="fenster"></dialog>`;
    this.box.addEventListener('click', e => this.klick(e)); $('fenster').addEventListener('cancel', e => e.preventDefault());
  }

  // ---------- Anfang und Ende ----------
  async start(neu) {
    this.auf = true; const st0 = neu ? null : this.stand; this.land ||= new R.Land(this.karte, this.epoche); this.bilder ||= werkbilder(); if (neu) this.st = null; this.st ||= st0 || R.neu(this.land); this.erst = !st0; this.box.hidden = false; document.body.classList.add('partie'); this.sw = new Spielwelt(this.welt, this.land); this.sw.zeig(); this.neuLaden();
    if (this.erst) { const [x, y] = feld(13.45, 51.1); this.welt.flieg(x, y + 1, this.nah(26)); this.begruessung(); Stand.sichere(this.st, true); } else { const m = this.st.blick || [46, 26, this.nah(30)]; this.welt.flieg(...m); }
  }
  neuLaden() { this.d = R.rechne(this.st, this.land); this.sw.zeichne(this.st, this.d, true); this.wahl(null); this.alles(); if (this.st.offen) this.ereignis(); }
  verlasse() { this.merk(); this.auf = false; this.wahl(null); $('fenster').close(); this.box.hidden = true; document.body.classList.remove('partie'); this.schliess(); this.sw.ende(); this.sw = null; this.welt.neu = true; }
  merk(gleich) { const z = this.welt.ziel; this.st.blick = [+(z.x + this.welt.cx).toFixed(1), +(z.z + this.welt.cz).toFixed(1), Math.round(z.d)]; Stand.sichere(this.st, gleich); }
  /** Kameraabstand, bei dem ein Feld gut mit dem Finger zu treffen ist */
  nah(px = 42) { return Math.max(12, innerHeight / (0.4617 * px)); }
  begruessung() { this.fenster('stadt', 'Willkommen in der Mark Meißen', `<p>Es ist das Jahr 1200. Zwischen Elbe und Erzgebirge ist noch viel Wald, und du regierst das Land. Siedler, Bergleute und Händler warten auf deine Entscheidungen.</p><ul class="schritte"><li><b>Unten</b> wählst du aus, was du bauen willst.</li><li><b>Tippe</b> dann auf ein leuchtendes Feld.</li><li><b>Oben</b> steht dein Auftrag. „Zeig mir“ bringt dich hin.</li></ul><p class="fein">Du kannst nicht verlieren. Der Spielstand wird von selbst gesichert.</p>`, [['Los geht’s', () => this.zeigMir()]]); }

  // ---------- Handeln ----------
  tu(a) {
    const r = R.handle(this.st, this.land, a); if (r.fehler) { this.melde(r.fehler, 'schlecht'); return r; } this.frisch(); this.merk(); return r;
  }
  frisch() { const gebiete = this.d.orte.length; this.d = R.rechne(this.st, this.land); this.sw.verzug = this.d.orte.length > gebiete + 2 ? 1.6 : 0; this.sw.zeichne(this.st, this.d); this.sw.verzug = 0; this.hausstand = this.fass(); this.alles(); }
  /** Fingerabdruck der sichtbaren Größe aller Orte: nur bei Änderung neu zeichnen */
  fass() { return this.d.orte.map(o => haeuser(o.ew)).join() + this.st.gerodet.length + this.st.funde.length + this.st.sucher.length; }
  tick(dt) {
    this.sw.tick(dt); if ($('fenster').open || !this.tempo) return; this.uhr += dt * this.tempo; if (this.uhr < MONAT) return; this.uhr -= MONAT; const M = R.monat(this.st, this.land); this.d = R.rechne(this.st, this.land); const f = this.fass(); if (f !== this.hausstand && (this.st.monat % 4 === 0 || M.length)) { this.hausstand = f; this.sw.zeichne(this.st, this.d); this.schilder1(); }
    this.leiste(); this.auftrag(); if (this.st.monat % 2 === 0) { this.werkzeuge(); if (this.blatt) this.zeigBlatt(this.blatt, true); this.kannAusbauen(); } if (this.st.monat % 3 === 0 || M.length) this.merk(); for (const m of M) this.meldung(m);
  }
  meldung(m) {
    if (m.art === 'auftrag') { this.gefeiert(m.a); this.werkzeuge(); this.auftrag(true); this.schilder1(); } else if (m.art === 'sieg') this.sieg(); else if (m.art === 'ereignis') this.ereignis(); else if (m.art === 'fund') { if (this.werk) this.wahl(null); this.frisch(); this.geh(m.f); this.dann(() => this.fenster('mine', m.titel, `<p class="wissen">${h(m.text)}</p>`, [['Bergwerk bauen', () => this.fund(m.f)], ['Später', () => {}, { leise: true }]])); } else this.melde(m.text, m.art, m.f);
  }
  geh(f, px = 42) { const [x, y] = this.land.mitte(f); this.welt.flieg(x, y, Math.min(this.welt.ziel.d, this.nah(px))); }
  melde(t, art = '', f) { const e = document.createElement(f === undefined ? 'p' : 'button'); e.className = art; e.textContent = t; if (f !== undefined) e.onclick = () => this.geh(f); const m = $('meldungen'); while (m.children.length > 1) m.firstChild.remove(); m.append(e); setTimeout(() => e.classList.add('weg2'), 5200 + t.length * 30); setTimeout(() => e.remove(), 5700 + t.length * 30); }

  // ---------- Anzeigen ----------
  alles() { this.leiste(); this.auftrag(true); this.werkzeuge(); this.schilder1(); if (this.blatt) this.zeigBlatt(this.blatt, true); }
  leiste() {
    const { st, d } = this, S = R.speicher(d); $('gueter').innerHTML = R.GUETER.map(g => `<button data-gut="${g}" class="${g !== 'silber' && st.gut[g] >= S - 1 ? 'voll' : ''}${st.gut[g] < 5 && d.jahr[g] <= 0 ? ' leer' : ''}" aria-label="${GUT[g]}: ${zahl(st.gut[g])}, ${plus(d.jahr[g])} im Jahr">${IK[g]}<b>${zahl(Math.floor(st.gut[g]))}</b><small>${plus(d.jahr[g])}</small></button>`).join(''); $('datum').innerHTML = `<b>${R.datum(st.monat)}</b><span>${zahl(d.ew)} Menschen</span>`;
    for (const b of $('tempo').children) b.setAttribute('aria-pressed', +b.dataset.tempo === this.tempo);
  }
  auftrag(neu) {
    const { st, d } = this, a = AUFTRAEGE[st.auftrag], e = $('auftrag'); if (!a) { e.hidden = true; return; } e.hidden = false; const [i, n] = a.stand(st, d, this.land), v = Math.max(0, Math.min(i, n)); if (neu || e.dataset.a !== String(st.auftrag)) { e.dataset.a = st.auftrag; e.innerHTML = `<button class="kopf" data-t="auftrag"><span><small>Auftrag ${st.auftrag + 1} von ${AUFTRAEGE.length}</small><h2>${h(a.titel)}</h2></span>${I.auf}</button><div class="mehr"><p>${h(a.text)}</p></div><div class="fuss"><div class="balken"><i></i><span></span></div><button class="knopf rot" data-t="zeig">Zeig mir</button></div>`; }
    e.querySelector('.balken i').style.width = v / n * 100 + '%'; e.querySelector('.balken span').textContent = `${zahl(v)} von ${zahl(n)}`; e.classList.toggle('zu', !!this.zu); e.querySelector('.kopf').setAttribute('aria-expanded', !this.zu);
  }
  werkzeuge() {
    const { st } = this, e = $('werke'), x = e.scrollLeft, da = Object.keys(R.ART).filter(a => st.frei.includes(a)); const a = AUFTRAEGE[st.auftrag];
    e.innerHTML = da.map(w => { const k = w === 'weg' ? null : R.kosten(st, w), ok = !k || R.reicht(st, k); return `<button data-werk="${w}" class="${ok ? '' : 'arm'}${a?.werkzeug === w ? ' dran' : ''}"><img src="${this.bilder[w] || ''}" alt=""><b>${h(R.ART[w].name)}</b><span class="preis">${k ? preis(k, st) : 'je nach Länge'}</span></button>`; }).join(''); e.scrollLeft = x; if (this.werkfrei !== da.length) { if (this.werkfrei) e.lastElementChild.scrollIntoView({ inline: 'nearest', block: 'nearest' }); this.werkfrei = da.length; }
  }
  /** Namen auf der Karte */
  schilder1() {
    const { st, d, land } = this, S = this.schilder; S.leer(); this.kann = new Set(this.ausbaubar()); for (const o of d.orte) { const l = S.neu('ort' + (o.st ? ' gross' : '') + (this.kann.has(o.i) ? ' kann' : ''), o.name, { x: o.x, y: o.y, dy: 0.75 + radius(o) * 0.2, w: 1e5 + o.st * 5e4 + o.ew + (this.kann.has(o.i) ? 4e4 : 0), nah: o.st >= 2 ? 999 : o.st ? 130 : 46, o }); l.e.dataset.ort = o.i; }
    for (const b of d.bauten) if (b.name && b.art !== 'dorf') { const l = S.neu('ort punkt', b.name, { x: b.x, y: b.y, dy: 0.7, w: 5e4, nah: 60, o: b }); l.e.dataset.baut = b.i; }
    for (const id of st.funde) { const e = land.erz.find(e => e.id === id), [x, y] = land.mitte(e.f), l = S.neu('ort fund', `${e.was}!`, { x, y, dy: 0.8, w: 9e5, nah: 999, o: e }); l.e.dataset.fund = e.f; }
    GEBIETE.forEach((g, i) => { const [x, y] = feld(...g.schild); if (st.gebiete.includes(i)) { S.neu('gebiet', g.name, { x, y, dy: 0, w: 3e4, ab: 62, nah: 999 }); return; } const l = S.neu('schloss', '', { x, y, dy: 0, w: 8e5, nah: 999 }); l.e.innerHTML = `${I.schloss}<span>${h(g.name)}</span>`; l.e.dataset.gebiet = i; });
    for (const o of st.orte) if (o.st && !d.je.has(o.i)) S.neu('blass', o.name, { x: o.x, y: o.y, dy: 0, w: 2e3 + o.ew, nah: 110 }); const da = new Set(); for (const w of st.wege) if (w.n && !da.has(w.n) && d.handel.has(w.i)) { da.add(w.n); const i = Math.floor(w.l.length / 4) * 2; S.neu('strasse', w.n, { x: w.l[i], y: w.l[i + 1], dy: 0, w: 2e4, nah: 90 }); } S.fertig();
  }
  ausbaubar() { const { st, land, d } = this; return st.frei.includes('stadt') ? d.orte.filter(o => { const a = R.ausbau(st, land, d, o); return a && !a.grund && R.reicht(st, a.kosten); }).map(o => o.i) : []; }
  kannAusbauen() { const n = this.ausbaubar(); if (n.length !== this.kann.size || n.some(i => !this.kann.has(i))) this.schilder1(); }

  // ---------- Werkzeug wählen, Platz wählen, bauen ----------
  wahl(w, von) {
    this.werk = w; this.platz = null; this.von = von || null; this.sw?.leer(); $('bau').hidden = !w; $('werke').hidden = !!w; document.body.classList.toggle('baut', !!w); this.welt.neu = true; if (!w) { if (this.blatt) this.zeigBlatt(this.blatt, true); return; } this.schliess(); this.markiere(); this.bauleiste(); if (this.welt.ziel.d > this.nah(24)) this.welt.zoom(this.nah(w === 'weg' ? 24 : 38) / this.welt.ziel.d);
  }
  markiere() {
    const { st, land, d, sw } = this, w = this.werk; sw.leer(); if (w === 'weg') { sw.felder(d.orte.filter(o => o !== this.von).map(o => [o.f, o.st ? 1 : 0.3])); if (this.von) sw.rahmen(this.von.f, '#1c3a4a'); return; }
    const L = []; for (let f = 0; f < land.drin.length; f++) if (land.drin[f] && !R.warumNicht(st, land, d, w, f)) L.push(f); this.gueltig = new Set(L); const gut = { dorf: f => R.aecker(land, d, f).reduce((s, t) => s + land.gut[t], 0) / 8, forst: f => land.um(f, 1).filter(d.wald).length / 8, roden: f => land.gut[f] / 1.2, burg: f => Math.min(1, d.orte.filter(o => !d.je.get(o.i).sicher && land.weit(o.f, f) <= 7).length / 3), kloster: f => Math.min(1, d.orte.filter(o => !d.je.get(o.i).kloster && land.weit(o.f, f) <= 3.6).length / 4) }[w]; let l = L.map(f => [f, Math.max(0, Math.min(1, gut ? gut(f) : 1))]);
    if (gut && w !== 'roden') { const m = Math.max(0.01, ...l.map(e => e[1])); l = l.map(([f, g]) => [f, (g / m) ** 2.2]); if (w === 'burg' || w === 'kloster') { const n = l.filter(e => e[1] > 0); if (n.length) l = n; } } sw.felder(l);
    if (w === 'burg') for (const b of d.bauten) if (b.art === 'burg') { const [x, y] = land.mitte(b.f); sw.kreis(x, y, 7, '#1c3a4a', 3); }
  }
  bauleiste(grund) {
    const { st, land, d } = this, w = this.werk, A = R.ART[w], e = $('bau'); let text = A.tipp, k = w === 'weg' ? null : R.kosten(st, w), ok = false, kopf = A.name;
    if (w === 'weg') { if (this.plan) { const p = this.plan; kopf = `${this.von.name} – ${this.nach.name}`; if (p.grund) text = p.grund; else { k = p.kosten; ok = R.reicht(st, k); const hd = this.von.st && this.nach.st; text = `${zahl(p.laenge * 2.5)} km${p.bruecken ? `, ${p.bruecken === 1 ? 'eine Brücke' : p.bruecken + ' Brücken'}` : ''}. ${hd ? 'Bringt jedes Jahr Silber.' : 'Handel lohnt sich erst zwischen zwei Städten.'}`; } } else if (this.von) text = `Von ${this.von.name} nach … Tippe auf den zweiten Ort.`; }
    else if (this.platz !== null) { text = grund || R.vorschau(st, land, d, w, this.platz); ok = !grund && R.reicht(st, k); if (!grund && !ok) text += ' Dafür fehlt noch etwas.'; } else if (!this.gueltig.size) text = w === 'mine' ? 'Dafür braucht es einen Erzfund. Schicke zuerst Erzsucher los.' : w === 'erz' ? 'Der Sucher ist noch unterwegs.' : 'Im Moment passt das nirgends.'; else if (!R.reicht(st, k)) text = 'Dafür fehlt noch etwas. Tippe oben auf die Vorräte, um zu sehen, woher sie kommen.';
    const bereit = w === 'weg' ? !!this.plan : this.platz !== null; e.innerHTML = `<img src="${this.bilder[w] || ''}" alt=""><div class="was"><h2>${h(kopf)}</h2><p class="${grund || w === 'weg' && this.plan?.grund ? 'nein' : ''}">${h(text)}</p>${k ? `<span class="preis">${preis(k, st)}</span>` : ''}</div><div class="tun"><button class="knopf" data-t="ab">${w === 'roden' && this.gerodet ? 'Fertig' : 'Zurück'}</button>${w === 'roden' ? '' : `<button class="knopf rot" data-t="bauen" ${bereit && ok ? '' : 'disabled'}>Bauen</button>`}</div>`;
  }
  tippFeld(p) {
    const { st, land, d, sw } = this, w = this.werk; let f = Math.floor(p[1]) * land.W + Math.floor(p[0]); if (w === 'weg') return;
    if (!this.gueltig.has(f)) { let b = 0.95; for (const g of land.um(f, 1)) if (this.gueltig.has(g)) { const [x, y] = land.mitte(g), e = Math.hypot(x - p[0], y - p[1]); if (e < b) { b = e; f = g; } } } const grund = R.warumNicht(st, land, d, w, f);
    if (w === 'roden') { if (grund) return this.melde(grund, 'schlecht'); this.gerodet = true; const r = this.tu({ t: 'bau', art: 'roden', f }); if (!r.fehler) { this.schwebe('+15', 'holz', f); this.markiere(); this.bauleiste(); } return; }
    if (this.platz === f && !grund) return this.bauen(); this.platz = f; this.markiere(); if (land.drin[f]) { sw.vorschau(w, f); if (!grund) { const r = R.reichweite(w), [x, y] = land.mitte(f); if (r) sw.kreis(x, y, r, '#1c3a4a', 3); if (w === 'dorf') sw.felder(R.aecker(land, d, f).map(t => [t, 1]), '#ffffff', '#ffffff', 0.4); if (w === 'forst') sw.felder(land.um(f, 1).filter(d.wald).map(t => [t, 1]), '#ffffff', '#ffffff', 0.35); } } this.bauleiste(grund);
  }
  tippOrt(o) { if (!this.von) { this.von = o; this.plan = null; } else if (this.von === o) { this.von = null; this.plan = null; } else { this.nach = o; this.plan = R.wegplan(this.st, this.land, this.d, this.von, o); } this.markiere(); if (this.plan?.l) this.sw.linie(this.plan.l, '#1c3a4a', 0.16, 4); this.bauleiste(); }
  bauen() {
    const w = this.werk; let r; if (w === 'weg') { r = this.tu({ t: 'weg', a: this.von.i, b: this.nach.i }); if (r.fehler) return; this.plan = null; this.wahl(null); return this.melde('Der Weg ist fertig.', 'gut'); } const f = this.platz; r = this.tu({ t: 'bau', art: w, f }); if (r.fehler) return; this.wahl(null);
    if (r.ort) { this.melde(`${r.ort.name} ist gegründet.${r.ort.echt ? ` In Wirklichkeit wurde es zuerst ${r.ort.echt} erwähnt.` : ''}`, 'gut'); } else this.melde({ erz: 'Der Sucher macht sich auf den Weg.', mine: 'Glück auf! Das Bergwerk nimmt die Arbeit auf.', burg: 'Die Burg wacht über das Land.', kloster: 'Die Mönche ziehen ein.', muehle: 'Das Mühlrad dreht sich.', forst: 'Die Holzfäller schärfen ihre Äxte.', stein: 'Die ersten Steine werden gebrochen.' }[w], 'gut');
  }
  schwebe(t, g, f) { const [x, y] = this.land.mitte(f), [a, b] = this.welt.bild(x, y, 0.5), e = document.createElement('div'); e.className = 'schwebe'; e.innerHTML = t + IK[g]; e.style.left = a + 'px'; e.style.top = b + 'px'; this.box.append(e); setTimeout(() => e.remove(), 1300); }

  // ---------- Auf die Karte tippen ----------
  /** x, y in Bildpunkten; luft: wie großzügig Orte getroffen werden */
  tipp(x, y, luft) {
    const o = this.ortBei(x, y, this.werk && this.werk !== 'weg' ? 0 : luft); if (this.werk === 'weg') { if (o && o.st !== undefined) this.tippOrt(o); return; } const p = this.sw.treffe(x, y); if (this.werk) { if (p) this.tippFeld(p); return; } if (o) return this.zeigBlatt(o.st === undefined ? { bau: o.i } : { ort: o.i });
    if (!p) return this.schliess(); const f = Math.floor(p[1]) * this.land.W + Math.floor(p[0]); if (this.land.drin[f] && !this.d.mein(f)) return this.zeigBlatt({ gebiet: this.land.gebiet[f] }); const fund = this.st.funde.find(i => this.land.weit(this.land.erz.find(e => e.id === i).f, f) < 1); if (fund) return this.fund(this.land.erz.find(e => e.id === fund).f); this.schliess();
  }
  fund(f) { this.wahl('mine'); this.tippFeld(this.land.mitte(f)); }
  ortBei(x, y, luft) { let b = null, bd = 1; for (const o of [...this.d.orte, ...this.d.bauten]) { const [a, c] = this.welt.bild(o.x, o.y, 0.1), r = (o.st === undefined ? 0.35 : radius(o)) * this.welt.h / (this.welt.jetzt.d * 0.4617) + luft, e = Math.hypot(a - x, (c - y) * 1.15) / r; if (e < bd) { bd = e; b = o; } } return b; }

  // ---------- Infoblatt ----------
  schliess() { document.body.classList.remove('info'); if (!this.blatt) return; this.blatt = null; $('blatt').hidden = true; if (!this.werk) this.sw.leer(); this.welt.neu = true; }
  aktiv(l) { return !!l.o && (this.blatt?.ort === l.o.i && l.o.st !== undefined || this.von === l.o && !!l.o); }
  zeigBlatt(b, still) {
    const { st, land, d } = this, e = $('blatt'), roll = still ? e.scrollTop : 0; this.blatt = b; document.body.classList.add('info'); let t = ''; const zeile = (n, v, k = '') => `<li class="${k}"><span>${n}</span><b>${v}</b></li>`;
    if (b.ort) {
      const o = d.orte.find(o => o.i === b.ort); if (!o) return this.schliess(); const j = d.je.get(o.i), a = R.ausbau(st, land, d, o), q = o.k && land.k.orte.find(q => q.id === o.k), voll = o.ew >= j.platz * 0.97, HN = R.HAENDLER[o.st];
      t = `<h2>${h(o.name)}</h2><p class="sub">${R.STUFEN[o.st]}</p><div class="balken"><i style="width:${Math.min(100, o.ew / j.platz * 100)}%"></i><span>${zahl(o.ew)} von ${zahl(j.platz)} Menschen</span></div><ul class="werte">${zeile('Ernte', `${IK.nahrung}${plus(j.ernte)}`)}${zeile('Essen', `${IK.nahrung}${plus(-j.isst)}`)}${zeile('Steuern', `${IK.silber}${plus(o.ew * (o.st ? 0.005 : 0.0025))}`)}${o.st ? zeile(`Handel (${j.nutzt || 0} von ${HN} Wegen genutzt)`, `${IK.silber}${plus(j.handel)}`) : ''}${zeile('Schutz', j.sicher ? 'ja' : 'nein, wächst langsamer', j.sicher ? '' : 'warn')}${zeile('Straße', j.wege ? 'ja' : o.st ? 'fehlt, wächst langsamer' : 'fehlt', j.wege ? '' : 'warn')}</ul>${voll ? `<p>${o.st ? 'Die Stadt ist voll.' : 'Das Dorf ist voll.'}${a ? ' Baue es aus, damit mehr Menschen Platz haben.' : ''}</p>` : ''}`.replace('Die Stadt ist voll. Baue es aus', 'Die Stadt ist voll. Baue sie aus');
      if (a && st.frei.includes('stadt')) t += `<div class="kauf"><h3>${h(a.name)}</h3><span class="preis">${preis(a.kosten, st)}</span>${a.grund ? `<p class="fein">${h(a.grund)}</p>` : ''}<button class="knopf rot" data-t="ausbau" ${!a.grund && R.reicht(st, a.kosten) ? '' : 'disabled'}>${['', 'Stadtrecht verleihen', 'Mauer bauen', 'Ausbauen'][o.st + 1]}</button></div>`; if (st.frei.includes('weg')) t += `<div class="rows"><button class="knopf" data-t="wegvon">Weg von hier bauen</button></div>`; if (q?.text?.m) t += `<p class="fein">${h(q.text.m)}</p>`; else if (o.echt) t += `<p class="fein">In Wirklichkeit wurde ${h(o.name)} zuerst ${o.echt} erwähnt.</p>`;
      if (!this.werk) { this.sw.leer(); const ak = [...d.acker].filter(([, p]) => p === o).map(([f]) => [f, 1]); this.sw.felder(ak, '#ffffff', '#ffffff', 0.3); this.sw.kreis(o.x, o.y, radius(o) + 0.3, '#1c3a4a'); }
    } else if (b.bau) {
      const o = d.bauten.find(o => o.i === b.bau); if (!o) return this.schliess(); const v = d.ertrag.get(o.i), erz = o.erz && land.erz.find(e => e.id === o.erz), n = o.art === 'burg' ? d.orte.filter(p => land.weit(p.f, o.f) <= 7).length : d.orte.filter(p => land.weit(p.f, o.f) <= R.reichweite(o.art)).length, orte = `${n} ${n === 1 ? 'Ort' : 'Orte'}`;
      t = `<h2>${h(o.name || R.ART[o.art].name)}</h2><p class="sub">${o.art === 'mine' ? erz.was + 'bergwerk' : o.name ? R.ART[o.art].name : R.ART[o.art].kurz}</p><ul class="werte">${{ forst: () => zeile('Holz im Jahr', IK.holz + plus(v)), stein: () => zeile('Stein im Jahr', IK.stein + plus(v)), mine: () => zeile('Silber im Jahr', IK.silber + plus(v)), burg: () => zeile('Schützt', orte) + zeile('Unterhalt im Jahr', IK.silber + plus(-v)), kloster: () => zeile('Ein Siebtel mehr Ernte für', orte), muehle: () => zeile('Ein Viertel mehr Ernte für', orte) }[o.art]()}</ul>${erz ? `<p class="fein">${h(erz.text)}</p>` : ''}${o.k ? `<p class="fein">${h(land.k.orte.find(q => q.id === o.k).text?.m || '')}</p>` : ''}${o.k || o.art === 'mine' ? '' : '<div class="rows"><button class="knopf" data-t="abriss">Abreißen</button></div><p class="fein">Du bekommst die Hälfte der Baukosten zurück.</p>'}`;
      if (!this.werk) { this.sw.leer(); const r = R.reichweite(o.art); if (r) this.sw.kreis(o.x, o.y, r, '#1c3a4a', 3); }
    } else if (b.gebiet !== undefined) {
      const g = GEBIETE[b.gebiet], p = R.gebietpreis(st), frei = st.frei.includes('gebiet'); t = `<h2>${h(g.name)}</h2><p class="sub">Gehört noch nicht zu deinem Land</p><p>${h(g.text)}</p>${frei && p ? `<ul class="werte">${zeile('Menschen in deinem Land', `${zahl(d.ew)} von ${zahl(p.ew)}`, d.ew < p.ew ? 'warn' : '')}</ul><div class="kauf"><h3>${h(g.art)}</h3><span class="preis">${preis({ silber: p.silber }, st)}</span><button class="knopf rot" data-t="gebiet" ${d.ew >= p.ew && st.gut.silber >= p.silber ? '' : 'disabled'}>Gebiet gewinnen</button></div>` : '<p class="fein">Erfülle zuerst deine Aufträge. Neue Gebiete kommen mit „Das Land wächst“ dazu.</p>'}`; if (!this.werk) this.sw.leer();
    } else if (b.gut) {
      const g = b.gut, L = d.posten[g], p = R.KAUF[g], S = R.speicher(d); t = `<h2>${GUT[g]}</h2><p class="sub">${g === 'silber' ? `${zahl(st.gut[g])} in der Kasse` : `${zahl(Math.floor(st.gut[g]))} im Speicher, Platz für ${zahl(S)}`}</p><ul class="werte">${L.map(([n, v]) => zeile(n, plus(v))).join('')}${zeile('Zusammen im Jahr', plus(d.jahr[g]), 'summe')}</ul><p class="fein">${{ nahrung: 'Dörfer ernten auf den Feldern ringsum. Mühlen und Klöster helfen. Was nicht in den Speicher passt, kaufen Händler.', holz: 'Roden bringt sofort Holz, Holzfäller liefern jedes Jahr.', stein: 'Steinbrüche liefern jedes Jahr. Es gibt sie nur im Hügelland und Gebirge.', silber: 'Silber kommt aus Steuern, Bergwerken und Handel zwischen Städten.' }[g]}</p>${p && st.frei.includes('kauf') ? `<div class="rows"><button class="knopf" data-t="kauf" ${st.gut.silber >= p && st.gut[g] + 20 <= S ? '' : 'disabled'}>20 ${GUT[g]} kaufen <span class="preis">${preis({ silber: p }, st)}</span></button></div>` : ''}`; if (!this.werk) this.sw.leer();
    }
    e.innerHTML = `<button class="zu" data-t="zu" aria-label="Schließen">${I.x}</button>${t}`; e.hidden = false; e.scrollTop = roll; this.welt.neu = true; if (still) return; const o = b.ort ? d.orte.find(o => o.i === b.ort) : b.bau ? d.bauten.find(o => o.i === b.bau) : null; if (o) { const [x, y] = this.welt.bild(o.x, o.y), k = e.getBoundingClientRect(); if (x < 40 || x > innerWidth - 40 || y < 150 || x > k.left - 20 && x < k.right + 20 && y > k.top - 30) this.welt.flieg(o.x, o.y + (innerWidth < 700 ? this.welt.ziel.d * 0.12 : 0)); }
  }

  // ---------- Fenster ----------
  fenster(bild, titel, html, knoepfe) { const f = $('fenster'); this.knoepfe = knoepfe.map(k => k[1]); f.innerHTML = `${bild && this.bilder[bild] ? `<img src="${this.bilder[bild]}" alt="">` : ''}<h2>${h(titel)}</h2>${html}<div class="tun">${knoepfe.map(([t, , o], i) => `<button class="knopf${o?.leise ? '' : ' rot'}" data-k="${i}" ${o?.aus ? 'disabled' : ''}>${h(t)}${o?.preis || ''}</button>`).join('')}</div>`; if (!f.open) f.showModal(); f.scrollTop = 0; }
  schliessFenster() { $('fenster').close(); this.welt.neu = true; if (this.danach?.length) this.danach.shift()(); }
  /** Fenster nacheinander zeigen, falls schon eines offen ist */
  dann(fn) { if ($('fenster').open) (this.danach ||= []).push(fn); else fn(); }
  gefeiert(i) { const a = AUFTRAEGE[i], n = (a.frei || []).filter(f => R.ART[f]).map(f => R.ART[f].name), l = Object.keys(a.lohn || {}).length; if (this.werk) this.wahl(null); this.zu = false; this.dann(() => this.fenster(a.werkzeug || { 7: 'stadt', 10: 'markt', 12: 'stadt', 13: 'markt', 14: 'stadt' }[i] || 'stadt', `Geschafft: ${a.titel}`, `${l ? `<p class="lohn">Belohnung <span class="preis">${preis(a.lohn)}</span></p>` : ''}${n.length ? `<p><b>Neu:</b> ${h(n.join(' und '))}</p>` : ''}${a.frei?.includes('kauf') ? '<p>Händler kommen ins Land. Tippe oben auf Holz, Nahrung oder Stein, um etwas zu kaufen.</p>' : ''}<p class="wissen">${h(a.wissen)}</p>`, [['Weiter', () => {}]])); }
  ereignis() { const o = this.st.offen, e = EREIGNISSE.find(e => e.id === o?.id); if (!e) return; const wahl = e.wahl(o); if (this.werk) this.wahl(null); this.dann(() => this.fenster({ 'haus:m': 'dorf', silber: 'mine', ochse: 'weg', kirche: 'stadt' }[e.bild] || e.bild, e.titel(o), `<p>${h(e.text(o))}</p>${e.wissen ? `<p class="wissen">${h(e.wissen)}</p>` : ''}`, wahl.map((w, i) => [w.t, () => { const r = this.tu({ t: 'wahl', w: i }); if (!r.fehler && r.folge) this.melde(r.folge, 'gut'); }, { leise: i > 0, aus: w.kosten && !R.reicht(this.st, w.kosten), preis: w.kosten || w.gibt ? `<span class="preis">${w.kosten ? '<b>−</b>' + preis(w.kosten, this.st) : ''}${w.gibt && Object.values(w.gibt).every(v => v > 0) ? '<b>+</b>' + preis(w.gibt) : ''}</span>` : '' }]))); }
  sieg() { const { st, d } = this; this.dann(() => this.fenster('stadt', 'Ein blühendes Land', `<p>In ${Math.max(1, Math.round(st.sieg / 12))} Jahren hast du aus der Mark Meißen ein großes Land gemacht. ${zahl(d.ew)} Menschen leben in ${d.staedte} Städten und ${d.orte.length - d.staedte} Dörfern.</p><p>Du kannst weiterbauen, so lange du magst.</p>`, [['Weiterbauen', () => {}]])); }
  menue() { this.fenster(null, 'Pause', `<div class="liste"><button class="knopf" data-m="chronik">Chronik</button><button class="knopf" data-m="ansehen">Karte und Epochen ansehen</button><button class="knopf" data-m="start">Zum Startbild</button><button class="knopf" data-m="neu">Neu anfangen</button></div><p class="fein">Dein Land ist gesichert. Du kannst die Seite jederzeit schließen und später weiterspielen.</p>`, [['Weiterspielen', () => {}]]); }
  zeigMir() { const { st, d, land } = this, a = AUFTRAEGE[st.auftrag]; if (!a) return; const [w, ...p] = a.hin, W = this.welt; let z = null; if (w === 'ort') { const o = st.orte.find(o => o.k === p[0]); z = [o.x, o.y]; } if (w === 'lage') z = feld(...p); if (w === 'fund' && st.funde.length) { if (this.werk) this.wahl(null); this.fund(land.erz.find(e => e.id === st.funde[0]).f); return this.geh(this.platz); } if (w === 'unsicher') { const o = d.orte.filter(o => !d.je.get(o.i).sicher).sort((a, b) => b.ew - a.ew)[0]; if (o) z = [o.x, o.y]; } if (w === 'dorf') { const o = d.orte.filter(o => !o.st).sort((a, b) => (d.je.get(b.i).wege > 0) - (d.je.get(a.i).wege > 0) || b.ew - a.ew)[0]; if (o) { W.flieg(o.x, o.y, this.nah()); return this.zeigBlatt({ ort: o.i }); } }
    if (a.werkzeug && st.frei.includes(a.werkzeug)) { this.gerodet = false; this.wahl(a.werkzeug); } if (z) W.flieg(z[0], z[1], this.nah(a.werkzeug === 'weg' ? 24 : 38)); else if (w === 'ganz' && !a.werkzeug) W.ganz(); if (innerWidth < 700 && a.werkzeug) { this.zu = true; this.auftrag(); } }

  klick(e) {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
    if (s.k !== undefined) { const f = this.knoepfe[+s.k]; $('fenster').close(); f(); return $('fenster').open || this.schliessFenster(); } if (s.m) return this.menueWahl(s.m);
    if (s.tempo) { this.tempo = +s.tempo; return this.leiste(); } if (s.gut) return this.blatt?.gut === s.gut ? this.schliess() : (this.werk && this.wahl(null), this.zeigBlatt({ gut: s.gut })); if (s.werk) { this.gerodet = false; if (innerWidth < 700) { this.zu = true; this.auftrag(); } return this.wahl(s.werk); }
    ({ menue: () => this.menue(), auftrag: () => { this.zu = !this.zu; this.auftrag(); this.welt.neu = true; }, zeig: () => this.zeigMir(), ab: () => { this.plan = null; this.wahl(null); }, bauen: () => this.bauen(), zu: () => this.schliess(), wegvon: () => { const o = this.d.orte.find(o => o.i === this.blatt.ort); this.plan = null; this.wahl('weg', o); }, kauf: () => this.tu({ t: 'kauf', g: this.blatt.gut }),
      ausbau: () => { const i = this.blatt.ort, r = this.tu({ t: 'ausbau', i }); if (r.fehler) return; $('blatt').scrollTop = 0; this.melde([, `${r.ort.name} ist jetzt eine Stadt.`, `${r.ort.name} hat eine Mauer.`, `${r.ort.name} ist jetzt eine große Stadt.`][r.ort.st], 'gut'); }, abriss: () => { this.tu({ t: 'abriss', i: this.blatt.bau }); this.schliess(); }, gebiet: () => { const g = this.blatt.gebiet, r = this.tu({ t: 'gebiet', g }); if (r.fehler) return; this.schliess(); const [x, y] = feld(...GEBIETE[g].schild); this.welt.flieg(x, y, Math.min(this.welt.weite(), this.nah(15))); this.melde(`${GEBIETE[g].name} gehört jetzt zu deinem Land.`, 'gut'); } })[s.t]?.();
  }
  /** Antippen eines Schilds auf der Karte */
  schild(s) { if (s.ort) { const o = this.d.orte.find(o => o.i === +s.ort); if (this.werk === 'weg') return this.tippOrt(o); if (this.werk) return; return this.zeigBlatt({ ort: +s.ort }); } if (s.baut && !this.werk) return this.zeigBlatt({ bau: +s.baut }); if (s.fund) return this.fund(+s.fund); if (s.gebiet && !this.werk) return this.zeigBlatt({ gebiet: +s.gebiet }); }
  menueWahl(m) {
    if (m === 'chronik') return this.fenster(null, 'Chronik', `<ol class="chronik">${[...this.st.chronik].reverse().map(([m, t]) => `<li><b>${R.datum(m)}</b> ${h(t)}</li>`).join('')}</ol>`, [['Zurück zum Spiel', () => {}]]); if (m === 'neu') return this.fenster(null, 'Neu anfangen?', '<p>Dein jetziges Land geht dabei verloren.</p>', [['Weiterspielen', () => {}], ['Neu anfangen', () => { this.sw.ende(); this.danach = []; this.start(true); }, { leise: true }]]); $('fenster').close(); this.ende(m);
  }
  taste(e) { if ($('fenster').open) return true; if (e.key === ' ') { e.preventDefault(); this.tempo = this.tempo ? 0 : 1; this.leiste(); return true; } if (e.key === 'Escape') { this.werk ? this.wahl(null) : this.blatt ? this.schliess() : this.menue(); return true; } const n = +e.key, w = n && $('werke').children[n - 1]; if (w && !this.werk) { this.wahl(w.dataset.werk); return true; } return false; }
}

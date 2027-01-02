// Gemeinsame Oberfläche der spielbaren Epochen: Leiste, Aufträge, Werkzeuge, Infoblatt, Ereignisse und Zeit.
// Was nur eine Epoche betrifft (Regeln, Texte, Symbole, Infoblätter), liefert die abgeleitete Klasse.
import { bauwerk, werkbilder } from '../bilder.js';
import { feld, KM } from '../karte.js';
import { sehenswert } from '../sehenswert.js';
import { Lehre } from './lehre.js';
import { rat } from './rat.js';
import { Zurueck } from './zurueck.js';

export const $ = id => document.getElementById(id), h = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), zahl = n => Math.round(n).toLocaleString('de-DE'), svg = (d, k = 'i') => `<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = { schloss: svg('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'), x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), pause: svg('<path d="M9 6v12M15 6v12"/>'), eins: svg('<path d="M9 6l8 6-8 6z" fill="currentColor"/>'), drei: svg('<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z" fill="currentColor"/>'), menue: svg('<path d="M5 7h14M5 12h14M5 17h14"/>'), zurueck: svg('<path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H8"/>'), auf: svg('<path d="m6 15 6-6 6 6"/>'), haken: svg('<path d="M5 13l4.500 4.500L19 7"/>'), schild: svg('<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>') };
export const zeile = (n, v, k = '') => `<li class="${k}"><span>${n}</span><b>${v}</b></li>`, plus = v => (Math.round(v) >= 0 ? '+' : '−') + zahl(Math.abs(v));
const T_BEZIRK = 'Mit mehr Orten im Schutz verbünden sich neue Nachbarn mit dir.';
const MONAT = 2.2; // Sekunden je Monat; eine Epoche kann mit R.MONAT davon abweichen

export class Spiel {
  /** m: { welt, karte, epoche, schilder, ende, neuerStand } und von der Epoche { R, AUFTRAEGE, EREIGNISSE, GEBIETE, GUT, IK, Welt, ablage } */
  constructor(m) { Object.assign(this, m); this.auf = false; this.lehre = null; this.tempo = 1; this.uhr = 0; this.werk = null; this.blatt = null; this.rueck = new Zurueck(); this.ablage.verbinde(s => this.fremd(s)); }
  get stand() { return this.st || this.ablage.lade(); }
  get jahr() { return this.R.jahrzahl(this.stand.monat); }
  preis(k, st) { return Object.entries(k).filter(([, n]) => n).map(([g, n]) => `<span class="p${st && st.gut[g] < n ? ' fehlt' : ''}">${this.IK[g]}${zahl(n)}</span>`).join(''); }
  /** Beim Artifact liegt ein Stand von einem anderen Gerät: den neueren nehmen, bei zwei verschiedenen Ländern fragen */
  fremd(s) {
    const a = this.stand, nimm = () => { this.lehre?.ende(false, true); this.ablage.sichere(s); if (this.auf) { this.st = s; this.neuLaden(); } else { this.st = null; this.neuerStand?.(); } }; if (!a) return nimm(); if (a.id === s.id) return a.wann < s.wann ? nimm() : undefined; if (!this.auf) return a.wann < s.wann ? nimm() : undefined; if (s.monat < 6) return;
    return new Promise(gut => this.dann(() => this.fenster(this.ANFANG.bild, 'Noch ein Land gefunden', `<p>Du hast schon ein Land, zuletzt gespielt auf einem anderen Gerät: ${this.R.datum(s.monat)}. Mit welchem willst du weiterspielen?</p>`, [[`Mit dem anderen (${this.R.datum(s.monat)})`, () => { nimm(); gut(); }], [`Mit diesem hier (${this.R.datum(a.monat)})`, () => gut(), { leise: true }]])));
  }
  aufbau() {
    this.box = $('partie'); this.box.innerHTML = `<header id="leiste"><div id="gueter"></div><div id="zeile"><p id="datum"></p><div id="tempo" role="group" aria-label="Zeit">${[[0, 'Pause', I.pause], [1, 'Normal', I.eins], [3, 'Schnell', I.drei]].map(([t, n, i]) => `<button data-tempo="${t}" title="${n}" aria-label="${n}">${i}</button>`).join('')}</div><button id="menue" data-t="menue" title="Menü" aria-label="Menü">${I.menue}</button></div></header><section id="auftrag" aria-live="polite"></section><div id="meldungen" role="status"></div><aside id="blatt" hidden></aside><div id="werke" role="toolbar" aria-label="Bauen"></div><section id="bau" hidden></section><button id="zurueck" data-t="zurueck" hidden>${I.zurueck}Rückgängig</button><dialog id="fenster"></dialog>`;
    this.box.onclick = e => this.klick(e); $('fenster').addEventListener('cancel', e => e.preventDefault()); this.werkfrei = 0; this.blatt = null;
  }

  // ---------- Anfang und Ende ----------
  async start(neu) {
    this.auf = true; this.aufbau(); const st0 = neu ? null : this.stand, neuling = !neu && !!this.neuling?.(); this.land ||= new this.R.Land(this.karte, this.epoche); this.bilder ||= werkbilder(this.epoche.id); if (neu) this.st = null; this.st ||= st0 || this.R.neu(this.land); this.erst = !st0; this.box.hidden = false; document.body.classList.add('partie'); this.welt.epoche = this.epoche.id; this.sw = new this.Welt(this.welt, this.land); this.sw.zeig(); this.neuLaden();
    if (this.erst || this.st.lehre) { this.lehren(true, neuling || this.st.lehre === 2); this.ablage.sichere(this.st, true); } else { const m = this.st.blick || [46, 26, this.nah(30)]; this.welt.flieg(...m); }
  }
  neuLaden() { this.rueck.leer(); this.d = this.R.rechne(this.st, this.land); this.sw.zeichne(this.st, this.d, true); this.wahl(null); this.alles(); if (this.st.offen) this.ereignis(); }
  verlasse() { this.lehre?.ende(false, true); this.merk(); this.auf = false; this.wahl(null); $('fenster').close(); this.box.hidden = true; this.rueck.leer(); document.body.classList.remove('partie', 'sucht', 'baut', 'rueck'); this.schliess(); this.sw.ende(); this.sw = null; this.welt.neu = true; }
  merk(gleich) { const z = this.welt.ziel; this.st.blick = [+(z.x + this.welt.cx).toFixed(1), +(z.z + this.welt.cz).toFixed(1), Math.round(z.d)]; this.ablage.sichere(this.st, gleich); }
  /** Kameraabstand, bei dem ein Feld gut mit dem Finger zu treffen ist */
  nah(px = 42) { return Math.max(12, innerHeight / (0.4617 * px)); }
  /** Kamera an den Startort der Epoche */
  startort() { const [x, y] = feld(...this.ANFANG.lage); this.welt.flieg(x, y + 1, this.nah(this.ANFANG.nah)); }
  /** Einführung zeigen; film: mit dem Flug über das Land */
  lehren(film, neuling) { this.lehre?.ende(false, true); this.wahl(null); this.schliess(); this.lehre = new Lehre(this, film, neuling); this.st.lehre = film ? neuling ? 2 : 1 : undefined; }

  // ---------- Handeln ----------
  tu(a) {
    const { st } = this, vor = a.t !== 'wahl' && this.rueck.bild(st), monat = st.monat, r = this.R.handle(st, this.land, a); if (r.fehler) { this.melde(r.fehler, 'schlecht'); return r; } if (vor) this.rueck.merke(vor, this.wasname(a), monat, a.t === 'bau' ? a.f : undefined); else this.rueck.leer(); this.frisch(); this.merk(); return r;
  }
  /** Wie ein Handgriff in der Meldung heißt, wenn man ihn zurücknimmt */
  wasname(a) { return a.t === 'bau' ? this.R.ART[a.art].name : a.t === 'weg' ? this.R.ART.weg.name : a.t === 'gebiet' ? this.GEBIETE[a.g].name : a.t === 'ausbau' ? `Ausbau von ${this.d.orte.find(o => o.i === a.i).name}` : a.t === 'kauf' ? 'Einkauf' : 'Abriss'; }
  /** Den letzten Handgriff zurücknehmen. Die Uhr springt mit, sonst bliebe das Ergebnis der Zwischenzeit stehen. */
  nimmZurueck() {
    if (this.lehre) return; const z = this.rueck.nimm(this.st); if (!z) return; const { monat, auftrag } = this.st, roden = this.werk === 'roden'; if (!roden) { this.plan = null; this.wahl(null); } this.platz = null; this.st = z.st; this.uhr = 0; this.sw.zurueck(z.st); this.frisch(); if (roden) { this.markiere(); this.bauleiste(); } this.merk();
    $('meldungen').replaceChildren(); const a = this.st.auftrag < auftrag && this.AUFTRAEGE[this.st.auftrag]; this.melde(`Zurückgenommen: ${z.was}.${this.R.datum(monat) !== this.R.datum(this.st.monat) ? ` Es ist wieder ${this.R.datum(this.st.monat)}.` : ''}${a ? ` Der Auftrag „${a.titel}“ ist wieder offen.` : ''}`, '', z.f);
  }
  /** Der Knopf ist nur da, solange sich etwas zurücknehmen lässt */
  rueckknopf() { const fuss = $($('werke').hidden ? 'bau' : 'werke').offsetHeight; if (fuss) document.body.style.setProperty('--fuss', fuss + 'px'); /* so hoch steht das Bedienfeld unten: Knopf, Kompass und Meldungen sitzen darüber */ const z = !this.lehre && (!this.werk || this.werk === 'roden') && this.rueck.letzter(this.st); $('zurueck').hidden = !z; document.body.classList.toggle('rueck', !!z); if (z) { $('zurueck').title = `Rückgängig: ${z.was}`; $('zurueck').setAttribute('aria-label', `Rückgängig: ${z.was}`); } }
  frisch() { const gebiete = this.d.orte.length; this.d = this.R.rechne(this.st, this.land); this.sw.verzug = this.d.orte.length > gebiete + 2 ? 1.6 : 0; this.sw.zeichne(this.st, this.d); this.sw.verzug = 0; this.hausstand = this.fass(); this.alles(); }
  /** Fingerabdruck der sichtbaren Größe aller Orte: nur bei Änderung neu zeichnen */
  fass() { return this.d.orte.map(o => this.R.haeuser(o.ew)).join() + this.st.gerodet.length + this.st.funde.length + this.st.sucher.length; }
  tick(dt) {
    this.sw.tick(dt); this.lehre?.tick(); if ($('fenster').open || $('album').open || !this.tempo) return; this.uhr += dt * this.tempo; const lang = this.R.MONAT || MONAT; if (this.uhr < lang) return; this.uhr -= lang; const M = this.R.monat(this.st, this.land); this.d = this.R.rechne(this.st, this.land); const f = this.fass(); if (f !== this.hausstand && (this.st.monat % 4 === 0 || M.length)) { this.hausstand = f; this.sw.zeichne(this.st, this.d); this.schilder1(); }
    this.leiste(); this.auftrag(); if (this.st.monat % 2 === 0) { this.werkzeuge(); if (this.blatt) this.zeigBlatt(this.blatt, true); this.kannAusbauen(); } if (this.st.monat % 3 === 0 || M.length) this.merk(); for (const m of M) this.meldung(m);
  }
  meldung(m) {
    if (m.art === 'auftrag') { this.gefeiert(m.a); this.werkzeuge(); this.auftrag(true); this.schilder1(); } else if (m.art === 'sieg') this.sieg(); else if (m.art === 'ereignis') this.ereignis(); else if (m.art === 'fund') { this.rueck.leer(); if (this.werk) this.wahl(null); this.frisch(); this.geh(m.f); this.dann(() => this.fenster('mine', m.titel, `<p class="wissen">${h(m.text)}</p>`, [['Bergwerk bauen', () => this.fund(m.f)], ['Später', () => {}, { leise: true }]])); } else this.melde(m.text, m.art, m.f);
  }
  geh(f, px = 42) { const [x, y] = this.land.mitte(f); this.welt.flieg(x, y, Math.min(this.welt.ziel.d, this.nah(px))); }
  melde(t, art = '', f) { const e = document.createElement(f === undefined ? 'p' : 'button'); e.className = art; e.textContent = t; if (f !== undefined) e.onclick = () => this.geh(f); const m = $('meldungen'); while (m.children.length > 1) m.firstChild.remove(); m.append(e); setTimeout(() => e.classList.add('weg2'), 5200 + t.length * 30); setTimeout(() => e.remove(), 5700 + t.length * 30); }

  // ---------- Anzeigen ----------
  alles() { this.leiste(); this.auftrag(true); this.werkzeuge(); this.schilder1(); if (this.blatt) this.zeigBlatt(this.blatt, true); }
  leiste() {
    const { st, d } = this, S = this.R.speicher(d); $('gueter').innerHTML = this.R.GUETER.map(g => `<button data-gut="${g}" class="${g !== this.R.KASSE && st.gut[g] >= S - 1 ? 'voll' : ''}${st.gut[g] < 5 && d.jahr[g] <= 0 ? ' leer' : ''}" aria-label="${this.GUT[g]}: ${zahl(st.gut[g])}, ${plus(d.jahr[g])} im Jahr">${this.IK[g]}<b>${zahl(Math.floor(st.gut[g]))}</b><small>${plus(d.jahr[g])}</small></button>`).join(''); $('datum').innerHTML = `<b>${this.R.datum(st.monat)}</b><span>${this.kurzstand()}</span>`;
    for (const b of $('tempo').children) b.setAttribute('aria-pressed', +b.dataset.tempo === this.tempo); this.rueckknopf();
  }
  auftrag(neu) {
    const { st, d } = this, a = this.AUFTRAEGE[st.auftrag], e = $('auftrag'); if (!a) { e.hidden = true; return; } e.hidden = false; const [i, n] = a.stand(st, d, this.land), v = Math.max(0, Math.min(i, n)); if (neu || e.dataset.a !== String(st.auftrag)) { e.dataset.a = st.auftrag; e.innerHTML = `<button class="kopf" data-t="auftrag"><span><small>Auftrag ${st.auftrag + 1} von ${this.AUFTRAEGE.length}</small><h2>${h(a.titel)}</h2></span>${I.auf}</button><div class="mehr"><p>${h(a.text)}</p></div><div class="fuss"><div class="balken"><i></i><span></span></div><button class="knopf rot" data-t="zeig">Zeig mir</button></div>`; }
    e.querySelector('.balken i').style.width = v / n * 100 + '%'; e.querySelector('.balken span').textContent = `${zahl(v)} von ${zahl(n)}`; e.classList.toggle('zu', !!this.zu); e.querySelector('.kopf').setAttribute('aria-expanded', !this.zu);
  }
  werkzeuge() {
    const { st } = this, e = $('werke'), x = e.scrollLeft, da = Object.keys(this.R.ART).filter(a => st.frei.includes(a)); const a = this.AUFTRAEGE[st.auftrag];
    e.innerHTML = da.map(w => { const k = w === 'weg' ? null : this.R.kosten(st, w), ok = !k || this.R.reicht(st, k); return `<button data-werk="${w}" class="${ok ? '' : 'arm'}${a?.werkzeug === w ? ' dran' : ''}"><img src="${this.bilder[w] || ''}" alt=""><b>${h(this.R.ART[w].knopf || this.R.ART[w].name)}</b><span class="preis">${k ? this.preis(k, st) : 'je nach Länge'}</span></button>`; }).join(''); e.scrollLeft = x; if (this.werkfrei !== da.length) { if (this.werkfrei) e.lastElementChild.scrollIntoView({ inline: 'nearest', block: 'nearest' }); this.werkfrei = da.length; } this.rueckknopf();
  }
  /** Namen auf der Karte */
  schilder1() {
    const { st, d, land } = this, S = this.schilder; S.leer(); this.kann = new Set(this.ausbaubar()); for (const o of this.knoten) { const l = S.neu('ort' + (o.st ? ' gross' : '') + (this.kann.has(o.i) ? ' kann' : '') + this.klasse(o), o.name, { x: o.x, y: o.y, dy: 0.75 + this.R.radius(o) * 0.2, w: 1e5 + o.st * 5e4 + o.ew + (this.kann.has(o.i) ? 4e4 : 0), nah: this.werk === 'weg' ? Math.max(150, this.sichtweit(o)) : this.sichtweit(o), o }); l.e.dataset.ort = o.i; }
    for (const b of d.bauten) if (b.name) { const l = S.neu('ort punkt', b.name, { x: b.x, y: b.y, dy: 0.7, w: 5e4, nah: 60, o: b }); l.e.dataset.baut = b.i; }
    for (const id of st.funde) { const e = land.erz.find(e => e.id === id), [x, y] = land.mitte(e.f), l = S.neu('ort fund', `${e.was}!`, { x, y, dy: 0.8, w: 9e5, nah: 999, o: e }); l.e.dataset.fund = e.f; }
    this.GEBIETE.forEach((g, i) => { const [x, y] = feld(...g.schild); if (st.gebiete.includes(i)) { S.neu('gebiet', g.name, { x, y, dy: 0, w: 3e4, ab: 62, nah: 999 }); return; } const l = S.neu('schloss', '', { x, y, dy: 0, w: 8e5, nah: 999 }); l.e.innerHTML = `${I.schloss}<span>${h(g.name)}</span>`; l.e.dataset.gebiet = i; });
    for (const o of st.orte) if (this.nennenswert(o) && !d.je.has(o.i)) S.neu('blass', o.name, { x: o.x, y: o.y, dy: 0, w: 2e3 + o.ew, nah: 110 }); const da = new Set(); for (const w of st.wege) if (w.n && !da.has(w.n) && d.handel.has(w.i)) { da.add(w.n); const i = Math.floor(w.l.length / 4) * 2; S.neu('strasse', w.n, { x: w.l[i], y: w.l[i + 1], dy: 0, w: 2e4, nah: 90 }); } S.fertig();
  }
  /** Bis zu welchem Kameraabstand ein Ortsname zu lesen ist */
  sichtweit(o) { return o.st >= 2 ? 999 : o.st ? 130 : 46; }
  nennenswert(o) { return o.st > 0; }
  /** Zeile unter dem Datum und zusätzliche Klasse für einen Ortsnamen */
  kurzstand() { return `${zahl(this.d.ew)} Menschen`; }
  klasse() { return ''; }
  /** Alle Orte, zu denen Wege führen: eigene und die große Nachbarstadt */
  get knoten() { return this.d.knoten || this.d.orte; }
  /** Infoblatt der großen Nachbarstadt, in der man nicht selbst baut. HAUPT: Texte aus TEXTE.haupt */
  hauptblatt(o, j) { const q = this.karte.orte.find(q => q.id === o.k), { titel, text } = this.HAUPT, t = q?.text?.[this.epoche.id]; return `<h2>${h(o.name)}</h2><p class="sub">${h(titel)}</p><p class="zahl">${zahl(o.ew)} <span>Menschen</span></p><p class="rat">${h(text)}</p><ul class="werte">${this.hauptwerte(o, j)}</ul>${this.HAUPT.zu ? '' : `<div class="rows"><button class="knopf" data-t="wegvon">${h(this.R.ART.weg.name)} von hier bauen</button></div>`}${t ? `<p class="fein">${h(t)}</p>` : ''}`; }
  /** Womit man sich ein neues Gebiet verdient */
  mass() { return this.d.ew; }
  ausbaubar() { const { st, land, d } = this; return st.frei.includes('stadt') ? d.orte.filter(o => { const a = this.R.ausbau(st, land, d, o); return a && !a.grund && this.R.reicht(st, a.kosten); }).map(o => o.i) : []; }
  kannAusbauen() { const n = this.ausbaubar(); if (n.length !== this.kann.size || n.some(i => !this.kann.has(i))) this.schilder1(); }

  // ---------- Werkzeug wählen, Platz wählen, bauen ----------
  wahl(w, von) {
    const namen = (w === 'weg') !== (this.werk === 'weg'); this.werk = w; if (namen && this.auf) this.schilder1(); this.platz = null; this.von = von || null; this.sw?.leer(); $('bau').hidden = !w; $('werke').hidden = !!w; document.body.classList.toggle('baut', !!w); document.body.classList.toggle('sucht', !!w && w !== 'weg'); this.welt.neu = true; if (this.auf) this.rueckknopf(); if (!w) { if (this.blatt) this.zeigBlatt(this.blatt, true); return; } this.schliess(); this.markiere(); this.bauleiste(); if (this.welt.ziel.d > this.nah(24)) this.welt.zoom(this.nah(w === 'weg' ? 24 : 38) / this.welt.ziel.d);
  }
  markiere() {
    const { st, land, d, sw } = this, w = this.werk; sw.leer(); if (w === 'weg') { sw.felder(this.knoten.filter(o => o !== this.von).map(o => [o.f, o.st ? 1 : 0.3])); if (this.von) sw.rahmen(this.von.f, '#1c3a4a'); this.umkreis(w); return; }
    const L = []; for (let f = 0; f < land.drin.length; f++) if (land.drin[f] && !this.R.warumNicht(st, land, d, w, f)) L.push(f); this.gueltig = new Set(L); const g = this.guete(w); sw.felder(g ? g(L) : L.map(f => [f, 1])); this.umkreis(w);
  }
  // ---------- Was die Epoche beisteuert ----------
  /** Bauplätze bewerten: Funktion [Feld, …] → [[Feld, 0–1], …] oder nichts */
  guete() { return null; }
  /** Einwirkung schon gebauter Anlagen zeigen */
  umkreis() {}
  /** Felder, die ein Bau oder Ort nutzt */
  einzug() { return null; }
  /** Text, wenn es für ein Werkzeug keinen Platz gibt */
  nirgends() { return ''; }
  /** Ziel für „Zeig mir“: ein Ort (mit blatt: true gleich mit Infoblatt, mit werk gleich mit Werkzeug) oder { gebiet }, das man erst gewinnen muss */
  hin() { return null; }

  bauleiste(grund) {
    const { st, land, d } = this, w = this.werk, A = this.R.ART[w], e = $('bau'); let text = A.tipp, k = w === 'weg' ? null : this.R.kosten(st, w), ok = false, kopf = A.name;
    if (w === 'weg') { if (this.plan) { const p = this.plan; kopf = `${this.von.name} – ${this.nach.name}`; if (p.grund) text = p.grund; else { k = p.kosten; ok = this.R.reicht(st, k); text = `${zahl(p.laenge * KM)} km${p.bruecken ? `, ${p.bruecken === 1 ? this.TEXT.bruecke?.[0] || 'eine Brücke' : `${p.bruecken} ${this.TEXT.bruecke?.[1] || 'Brücken'}`}` : ''}. ${this.wegtext(p)}`; } } else if (this.von) text = `Von ${this.von.name} nach … ${this.TEXT.zweiter}`; }
    else if (this.platz !== null) { text = grund || this.R.vorschau(st, land, d, w, this.platz); ok = !grund && this.R.reicht(st, k); if (!grund && !ok) text += ' Dafür fehlt noch etwas.'; } else if (!this.gueltig.size) text = this.nirgends(w) || 'Im Moment passt das nirgends.'; else if (!this.R.reicht(st, k)) text = 'Dafür fehlt noch etwas. Tippe oben auf die Vorräte, um zu sehen, woher sie kommen.';
    const bereit = w === 'weg' ? !!this.plan : this.platz !== null; e.innerHTML = `<img src="${this.bilder[w] || ''}" alt=""><div class="was"><h2>${h(kopf)}</h2><p class="${grund || w === 'weg' && this.plan?.grund ? 'nein' : ''}">${h(text)}</p>${k ? `<span class="preis">${this.preis(k, st)}</span>` : ''}</div><div class="tun"><button class="knopf" data-t="ab">${w === 'roden' && this.gerodet ? 'Fertig' : 'Zurück'}</button>${w === 'roden' ? '' : `<button class="knopf rot" data-t="bauen" ${bereit && ok ? '' : 'disabled'}>Bauen</button>`}</div>`; this.rueckknopf();
  }
  tippFeld(p) {
    const { st, land, d, sw } = this, w = this.werk; let f = Math.floor(p[1]) * land.W + Math.floor(p[0]); if (w === 'weg') return;
    if (!this.gueltig.has(f)) { let b = 0.95; for (const g of land.um(f, 1)) if (this.gueltig.has(g)) { const [x, y] = land.mitte(g), e = Math.hypot(x - p[0], y - p[1]); if (e < b) { b = e; f = g; } } } const grund = this.R.warumNicht(st, land, d, w, f);
    if (w === 'roden') { if (grund) return this.melde(grund, 'schlecht'); this.gerodet = true; const r = this.tu({ t: 'bau', art: 'roden', f }); if (!r.fehler) { this.schwebe(`+${this.R.ART.roden.gibt.holz}`, 'holz', f); this.markiere(); this.bauleiste(); } return; }
    if (this.platz === f && !grund) return this.bauen(); this.platz = f; this.markiere(); if (land.drin[f]) { sw.vorschau(w, f); if (!grund) { const r = this.R.reichweite(w), [x, y] = land.mitte(f); if (r) sw.kreis(x, y, r, '#1c3a4a', 3); const e = this.einzug(w, f); if (e) sw.felder(e.map(t => [t, 1]), '#ffffff', '#ffffff', 0.38); } } this.bauleiste(grund);
  }
  tippOrt(o) { if (!this.von) { this.von = o; this.plan = null; } else if (this.von === o) { this.von = null; this.plan = null; } else { this.nach = o; this.plan = this.R.wegplan(this.st, this.land, this.d, this.von, o); } this.markiere(); if (this.plan?.l) this.sw.linie(this.plan.l, '#1c3a4a', 0.16, 4); this.bauleiste(); }
  bauen() {
    const w = this.werk; let r; if (w === 'weg') { r = this.tu({ t: 'weg', a: this.von.i, b: this.nach.i }); if (r.fehler) return; this.plan = null; this.wahl(null); return this.melde(this.TEXT.wegfertig, 'gut'); } const f = this.platz; r = this.tu({ t: 'bau', art: w, f }); if (r.fehler) return; this.wahl(null);
    this.melde(this.fertig(w, r), 'gut');
  }
  schwebe(t, g, f) { const [x, y] = this.land.mitte(f), [a, b] = this.welt.bild(x, y, 0.5), e = document.createElement('div'); e.className = 'schwebe'; e.innerHTML = t + this.IK[g]; e.style.left = a + 'px'; e.style.top = b + 'px'; this.box.append(e); setTimeout(() => e.remove(), 1300); }

  // ---------- Auf die Karte tippen ----------
  /** x, y in Bildpunkten; luft: wie großzügig Orte getroffen werden */
  tipp(x, y, luft) {
    const o = this.ortBei(x, y, this.werk && this.werk !== 'weg' ? 0 : luft); if (this.werk === 'weg') { if (o && o.st !== undefined) this.tippOrt(o); return; } const p = this.sw.treffe(x, y); if (this.werk) { if (p) this.tippFeld(p); return; } const wz = this.welt.wahrzeichen(x, y, luft / 2); if (wz) return this.zeigBlatt({ seh: wz.ort + ':' + wz.art }); if (o) return this.zeigBlatt(o.st === undefined ? { bau: o.i } : { ort: o.i });
    if (!p) return this.schliess(); const f = Math.floor(p[1]) * this.land.W + Math.floor(p[0]); if (this.land.drin[f] && !this.d.mein(f)) return this.zeigBlatt({ gebiet: this.land.gebiet[f] }); const fund = this.st.funde.find(i => this.land.weit(this.land.erz.find(e => e.id === i).f, f) < 1); if (fund) return this.fund(this.land.erz.find(e => e.id === fund).f); this.schliess();
  }
  fund(f) { this.wahl('mine'); this.tippFeld(this.land.mitte(f)); }
  ortBei(x, y, luft) { let b = null, bd = 1; for (const o of [...this.knoten, ...this.d.bauten]) { const [a, c] = this.welt.bild(o.x, o.y, 0.1), r = (o.st === undefined ? 0.35 : this.R.radius(o)) * this.welt.h / (this.welt.jetzt.d * 0.4617) + luft, e = Math.hypot(a - x, (c - y) * 1.15) / r; if (e < bd) { bd = e; b = o; } } return b; }

  // ---------- Infoblatt ----------
  schliess() { document.body.classList.remove('info'); if (!this.blatt) return; this.blatt = null; $('blatt').hidden = true; if (!this.werk) this.sw.leer(); this.welt.neu = true; }
  aktiv(l) { return !!l.o && (this.blatt?.ort === l.o.i && l.o.st !== undefined || this.von === l.o && !!l.o); }
  zeigBlatt(b, still) {
    const { st, land, d } = this, e = $('blatt'), roll = still ? e.scrollTop : 0; this.blatt = b; document.body.classList.add('info'); let t = '';
    if (b.ort) { const o = this.knoten.find(o => o.i === b.ort); if (!o) return this.schliess(); if (!still) b.neu = this.album.ort(this.epoche.id, o.k); t = (o.haupt ? this.hauptblatt(o, d.je.get(o.i)) : this.ortblatt(o, d.je.get(o.i))) + this.sehreihe(o) + this.album.zeile(this.epoche.id, b.neu, true); if (!this.werk) { this.sw.leer(); const e = this.einzug('ort', o); if (e) this.sw.felder(e.map(f => [f, 1]), '#ffffff', '#ffffff', 0.3); this.sw.kreis(o.x, o.y, this.R.radius(o) + 0.3, '#1c3a4a'); }
    } else if (b.bau) { const o = d.bauten.find(o => o.i === b.bau); if (!o) return this.schliess(); t = this.baublatt(o); if (!this.werk) { this.sw.leer(); const r = this.R.reichweite(o.art); if (r) this.sw.kreis(o.x, o.y, r, '#1c3a4a', 3); }
    } else if (b.seh) {
      const s = this.welt.sehen.find(s => s.ort + ':' + s.art === b.seh); if (!s) return this.schliess(); const p = this.karte.orte.find(o => o.id === s.ort), w = sehenswert(p, s.art, this.epoche.id), o = this.knoten.find(o => o.k === s.ort); if (!still) b.neu = this.album.finde(this.epoche.id, b.seh); t = `<img class="bauwerk" src="${bauwerk(s.art)}" alt=""><h2>${h(w.name)}</h2>${o ? `<p class="sub">${h(o.name)}</p>` : ''}<p>${h(w.text)}</p>${o ? `<div class="rows"><button class="knopf" data-ort="${o.i}">${h(o.name)} ansehen</button></div>` : ''}${this.album.zeile(this.epoche.id, b.neu)}`; if (!this.werk) { this.sw.leer(); this.sw.kreis(s.x, s.y, 0.5, '#1c3a4a'); }
    } else if (b.gebiet !== undefined) {
      const g = this.GEBIETE[b.gebiet], p = this.R.gebietpreis(st), frei = st.frei.includes('gebiet'); t = `<h2>${h(g.name)}</h2><p class="sub">${this.TEXT.fremd || 'Gehört noch nicht zu deinem Land'}</p><p>${h(g.text)}</p>${frei && p ? `<ul class="werte">${zeile(this.TEXT.menschen, `${zahl(this.mass())} von ${zahl(p.ew)}`, this.mass() < p.ew ? 'warn' : '')}</ul><div class="kauf"><h3>${h(g.art)}</h3><span class="preis">${this.preis({ [this.R.KASSE]: p[this.R.KASSE] }, st)}</span><button class="knopf rot" data-t="gebiet" ${this.mass() >= p.ew && st.gut[this.R.KASSE] >= p[this.R.KASSE] ? '' : 'disabled'}>${this.TEXT.gebietknopf}</button></div>` : `<p class="fein">Erfülle zuerst deine Aufträge. Neue Gebiete kommen mit „${this.AUFTRAEGE.find(a => a.frei?.includes('gebiet') || a.gebiet)?.titel}“ dazu.</p>`}`; if (!this.werk) this.sw.leer();
    } else if (b.gut) {
      const g = b.gut, L = d.posten[g], p = this.R.KAUF[g], S = this.R.speicher(d); t = `<h2>${this.GUT[g]}</h2><p class="sub">${g === this.R.KASSE ? `${zahl(st.gut[g])} ${this.TEXT.kasse || 'in der Kasse'}` : `${zahl(Math.floor(st.gut[g]))} im Speicher, Platz für ${zahl(S)}`}</p><ul class="werte">${L.map(([n, v]) => zeile(n, plus(v))).join('')}${zeile('Zusammen im Jahr', plus(d.jahr[g]), 'summe')}</ul><p class="fein">${this.GUTTEXT[g]}</p>${p && st.frei.includes('kauf') ? `<div class="rows">${this.R.MENGEN.map(n => `<button class="knopf" data-t="kauf" data-n="${n}" ${st.gut[this.R.KASSE] >= p * n / 20 && st.gut[g] + n <= S ? '' : 'disabled'}>${n} ${this.R.MENGEN[1] ? '' : this.GUT[g] + ' '}${this.TEXT.kaufen || 'kaufen'} <span class="preis">${this.preis({ [this.R.KASSE]: p * n / 20 }, st)}</span></button>`).join('')}</div>` : ''}`; if (!this.werk) this.sw.leer();
    }
    e.innerHTML = `<button class="zu" data-t="zu" aria-label="Schließen">${I.x}</button>${t}`; e.hidden = false; e.scrollTop = roll; this.welt.neu = true; if (still) return; const o = b.ort ? this.knoten.find(o => o.i === b.ort) : b.bau ? d.bauten.find(o => o.i === b.bau) : b.seh ? this.welt.sehen.find(s => s.ort + ':' + s.art === b.seh) : null; if (o) { const [x, y] = this.welt.bild(o.x, o.y), k = e.getBoundingClientRect(); if (x < 40 || x > innerWidth - 40 || y < 150 || x > k.left - 20 && x < k.right + 20 && y > k.top - 30) this.welt.flieg(o.x, o.y + (innerWidth < 700 ? this.welt.ziel.d * 0.12 : 0)); }
  }

  /** Wahrzeichen eines Ortes zum Antippen */
  sehreihe(o) { const L = (this.welt.sehen || []).filter(s => s.ort === o.k); return L.length ? `<h3 class="seh">Sehenswert</h3><div class="rows">${L.map(s => `<button class="knopf" data-seh="${s.ort}:${s.art}">${h(sehenswert(this.karte.orte.find(p => p.id === s.ort), s.art, this.epoche.id).name)}</button>`).join('')}</div>` : ''; }

  // ---------- Fenster ----------
  fenster(bild, titel, html, knoepfe) { const f = $('fenster'); this.knoepfe = knoepfe.map(k => k[1]); f.innerHTML = `${bild && this.bilder[bild] ? `<img src="${this.bilder[bild]}" alt="">` : ''}<h2>${h(titel)}</h2>${html}<div class="tun">${knoepfe.map(([t, , o], i) => `<button class="knopf${o?.leise ? '' : ' rot'}" data-k="${i}" ${o?.aus ? 'disabled' : ''}>${h(t)}${o?.preis || ''}</button>`).join('')}</div>`; if (!f.open) f.showModal(); f.scrollTop = 0; }
  schliessFenster() { $('fenster').close(); this.welt.neu = true; if (this.danach?.length) this.danach.shift()(); }
  /** Fenster nacheinander zeigen, falls schon eines offen ist */
  dann(fn) { if ($('fenster').open) (this.danach ||= []).push(fn); else fn(); }
  gefeiert(i) { const a = this.AUFTRAEGE[i], n = (a.frei || []).filter(f => this.R.ART[f]).map(f => this.R.ART[f].name), l = Object.keys(a.lohn || {}).length; if (this.werk) this.wahl(null); this.zu = false; this.dann(() => this.fenster(a.bild || a.werkzeug || 'stadt', `Geschafft: ${a.titel}`, `${l ? `<p class="lohn">Belohnung <span class="preis">${this.preis(a.lohn)}</span></p>` : ''}${n.length ? `<p><b>Neu:</b> ${h(n.join(' und '))}</p>` : ''}${a.frei?.includes('kauf') ? `<p>${this.TEXT.kauf}</p>` : ''}<p class="wissen">${h(a.wissen)}</p>`, [['Weiter', () => {}]])); }
  ereignis() { const o = this.st.offen, e = this.EREIGNISSE.find(e => e.id === o?.id); if (!e) return; const wahl = e.wahl(o); if (this.werk) this.wahl(null); this.dann(() => this.fenster(e.bild, e.titel(o), `<p>${h(e.text(o))}</p>${e.wissen ? `<p class="wissen">${h(e.wissen)}</p>` : ''}`, wahl.map((w, i) => [w.t, () => { const r = this.tu({ t: 'wahl', w: i }); if (!r.fehler && r.folge) this.melde(r.folge, 'gut'); }, { leise: i > 0, aus: w.kosten && !this.R.reicht(this.st, w.kosten), preis: w.kosten || w.gibt ? `<span class="preis">${w.kosten ? '<b>−</b>' + this.preis(w.kosten, this.st) : ''}${w.gibt && Object.values(w.gibt).every(v => v > 0) ? '<b>+</b>' + this.preis(w.gibt) : ''}</span>` : '' }]))); }
  sieg() { this.dann(() => this.fenster(this.SIEGBILD || 'stadt', ...this.siegtext(), [['Weiterbauen', () => {}]])); }
  menue() { this.fenster(null, 'Pause', `<div class="liste"><button class="knopf" data-m="lehre">So wird gespielt</button><button class="knopf" data-m="album">Sammelalbum</button><button class="knopf" data-m="chronik">Chronik</button><button class="knopf" data-m="ansehen">Karte und Epochen ansehen</button><button class="knopf" data-m="start">Zum Startbild</button><button class="knopf" data-m="neu">Neu anfangen</button></div><p class="fein">Dein Land ist gesichert. Du kannst die Seite jederzeit schließen und später weiterspielen.</p>`, [['Weiterspielen', () => {}]]); }
  /** Aufträge ohne festen Ort: der nächste Schritt, der am meisten bringt, mit einem Satz dazu */
  rat(ziel) {
    const { st, d, land, R } = this, r = rat(R, st, land, ziel, { guete: w => this.guete(w), reihe: this.REIHE }), ort = i => d.orte.find(o => o.i === i); if (!r) return { text: 'Im Moment gibt es hier nichts zu bauen. Lass etwas Zeit vergehen.' };
    if (r.t === 'gebiet') return { gebiet: r.g, text: 'Hier ist schon viel gebaut. Neues Land bringt dich weiter.' }; if (r.t === 'warte') return { ...ort(r.i), blatt: true, text: `${ort(r.i).name} kann bald ausgebaut werden. ${r.grund}` };
    const mehr = r.ziel === 'bezirke' ? T_BEZIRK : ziel === 'menschen' ? `Das schafft Platz für etwa ${zahl(r.plus)} Menschen.` : `Das bringt im Jahr etwa ${zahl(r.plus)} ${this.GUT[ziel]}.`, danach = r.dann ? ` Danach kannst du ${ort(r.dann)?.name || 'den Ort'} ausbauen.` : '', spar = r.geht === false ? ' Spare dafür noch etwas.' : '';
    if (r.t === 'ausbau') return { ...ort(r.i), blatt: true, text: `Baue ${ort(r.i).name} aus. ${mehr}${spar}` };
    if (r.t === 'weg') { const a = ort(r.a), b = ort(r.b); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, werk: 'weg', von: a, nach: b, text: `Verbinde ${a.name} mit ${b.name}.${danach || ` ${mehr}`}${spar}` }; }
    const [x, y] = land.mitte(r.f); if (r.art === 'roden') return { x, y, werk: 'roden', text: `Rode hier Wald, dann ist Platz für einen neuen Ort. ${mehr}` }; return { x, y, platz: [x, y], werk: r.art, text: `Hier passt: ${R.ART[r.art].name}. ${r.dann ? danach.trim() : mehr}${spar}` };
  }
  /** Das nächste Gebiet, oder was fehlt, um es zu gewinnen */
  land1() { const p = this.R.gebietpreis(this.st), g = this.GEBIETE.findIndex((_, i) => !this.st.gebiete.includes(i)); return p && g > 0 && this.d.ew >= p.ew ? { gebiet: g } : this.rat('menschen'); }
  /** Gibt es beim Ziel keinen Bauplatz, geht es zum nächsten, der passt */
  platznah(z) { if (!this.werk || this.werk === 'weg' || !this.gueltig?.size) return z; let b = z, bw = 1e9; for (const f of this.gueltig) { const m = this.land.mitte(f), w = Math.hypot(m[0] - z[0], m[1] - z[1]); if (w < bw) { bw = w; b = m; } } return bw > 5 ? b : z; }
  zeigMir() { const { st, land } = this, a = this.AUFTRAEGE[st.auftrag]; if (!a) return; const [w, ...p] = a.hin, W = this.welt; let z = null; if (w === 'ort') { const o = st.orte.find(o => o.k === p[0]); z = [o.x, o.y]; } if (w === 'lage') z = feld(...p); if (w === 'fund' && st.funde.length) { if (this.werk) this.wahl(null); this.fund(land.erz.find(e => e.id === st.funde[0]).f); return this.geh(this.platz); } const o = w === 'rat' ? this.rat(p[0]) : w === 'land' ? this.land1() : this.hin(w, ...p); if (o?.text) this.melde(o.text); if (o?.gebiet !== undefined) { if (this.werk) this.wahl(null); const [x, y] = feld(...this.GEBIETE[o.gebiet].schild); W.flieg(x, y, this.nah(15)); return this.zeigBlatt({ gebiet: o.gebiet }); } if (o?.blatt) { W.flieg(o.x, o.y, this.nah()); return this.zeigBlatt(o.art ? { bau: o.i } : { ort: o.i }); } if (o) z = [o.x, o.y];
    const wz = a.werkzeug || o?.werk; if (wz && st.frei.includes(wz)) { this.gerodet = false; this.wahl(wz, o?.von); if (o?.nach) this.tippOrt(o.nach); else if (o?.platz) this.tippFeld(o.platz); else if (z) z = this.platznah(z); } if (z) W.flieg(z[0], z[1], this.nah(wz === 'weg' ? 24 : 38)); else if (w === 'ganz' && !wz) W.ganz(); if (innerWidth < 700 && wz) { this.zu = true; this.auftrag(); } }

  klick(e) {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
    if (s.k !== undefined) { const f = this.knoepfe[+s.k]; $('fenster').close(); f(); return $('fenster').open || this.schliessFenster(); } if (s.l) return this.lehre?.klick(s.l); if (s.album) return this.album.zeige(this.epoche.id, s.album); if (s.seh) return this.zeigBlatt({ seh: s.seh }); if (s.ort) return this.zeigBlatt({ ort: +s.ort }); if (s.m) return this.menueWahl(s.m);
    if (s.tempo) { this.tempo = +s.tempo; return this.leiste(); } if (s.gut) return this.blatt?.gut === s.gut ? this.schliess() : (this.werk && this.wahl(null), this.zeigBlatt({ gut: s.gut })); if (s.werk) { this.gerodet = false; if (innerWidth < 700) { this.zu = true; this.auftrag(); } return this.wahl(s.werk); }
    ({ menue: () => this.menue(), auftrag: () => { this.zu = !this.zu; this.auftrag(); this.welt.neu = true; }, zeig: () => this.zeigMir(), ab: () => { this.plan = null; this.wahl(null); }, bauen: () => this.bauen(), zu: () => this.schliess(), wegvon: () => { const o = this.knoten.find(o => o.i === this.blatt.ort); this.plan = null; this.wahl('weg', o); }, kauf: () => this.tu({ t: 'kauf', g: this.blatt.gut, n: +s.n }),
      ausbau: () => { const i = this.blatt.ort, r = this.tu({ t: 'ausbau', i }); if (r.fehler) return; $('blatt').scrollTop = 0; this.melde(this.ausgebaut(r.ort), 'gut'); }, zurueck: () => this.nimmZurueck(), abriss: () => { this.tu({ t: 'abriss', i: this.blatt.bau }); this.schliess(); }, gebiet: () => { const g = this.blatt.gebiet, r = this.tu({ t: 'gebiet', g }); if (r.fehler) return; this.schliess(); const [x, y] = feld(...this.GEBIETE[g].schild); this.welt.flieg(x, y, Math.min(this.welt.weite(), this.nah(15))); this.melde(this.TEXT.gebietda(this.GEBIETE[g].name), 'gut'); } })[s.t]?.();
  }
  /** Antippen eines Schilds auf der Karte */
  schild(s) { if (s.ort) { const o = this.knoten.find(o => o.i === +s.ort); if (this.werk === 'weg') return this.tippOrt(o); if (this.werk) return; return this.zeigBlatt({ ort: +s.ort }); } if (s.baut && !this.werk) return this.zeigBlatt({ bau: +s.baut }); if (s.fund) return this.fund(+s.fund); if (s.gebiet && !this.werk) return this.zeigBlatt({ gebiet: +s.gebiet }); }
  menueWahl(m) {
    if (m === 'album') { $('fenster').close(); return this.album.zeige(this.epoche.id); } if (m === 'lehre') { $('fenster').close(); return this.lehren(); }
    if (m === 'chronik') return this.fenster(null, 'Chronik', `<ol class="chronik">${[...this.st.chronik].reverse().map(([m, t]) => `<li><b>${this.R.datum(m)}</b> ${h(t)}</li>`).join('')}</ol>`, [['Zurück zum Spiel', () => {}]]); if (m === 'neu') return this.fenster(null, 'Neu anfangen?', '<p>Dein jetziges Land geht dabei verloren.</p>', [['Weiterspielen', () => {}], ['Neu anfangen', () => { this.sw.ende(); this.danach = []; this.start(true); }, { leise: true }]]); $('fenster').close(); this.ende(m);
  }
  taste(e) { if ($('fenster').open) return true; if (/^z$/i.test(e.key)) { e.preventDefault(); this.nimmZurueck(); return true; } if (e.key === ' ') { e.preventDefault(); this.tempo = this.tempo ? 0 : 1; this.leiste(); return true; } if (e.key === 'Escape') { this.werk ? this.wahl(null) : this.blatt ? this.schliess() : this.menue(); return true; } const n = +e.key, w = n && $('werke').children[n - 1]; if (w && !this.werk) { this.wahl(w.dataset.werk); return true; } return false; }
}

// Einführung: ein kurzer Flug über das Land und danach die Handgriffe zum Mitmachen.
// Jeder Schritt wartet, bis man es selbst getan hat. Mit „Weiter“ geht es auch ohne, mit „Überspringen“ ist sofort Schluss.
const $ = id => document.getElementById(id), h = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** Der Flug: p.ANFANG.film sind zwei kurze Texte, der erste über dem ganzen Land, der zweite am Startort */
const FILM = (p, neuling) => [
  { film: true, titel: p.ANFANG.titel, text: p.ANFANG.film[0], auf: () => p.welt.ganz() },
  { film: true, text: p.ANFANG.film[1], fein: 'Du kannst nicht verlieren. Gespeichert wird von selbst.', auf: () => { p.welt.gleit = 1.3; p.startort(); }, knoepfe: neuling ? [['weiter', 'Zeig mir, wie es geht'], ['ende', 'Gleich losspielen']] : [['ende', 'Los geht’s'], ['weiter', 'Erst die Einführung']] },
];

/** Die Handgriffe; finger: Bedienung mit dem Finger statt mit der Maus */
const GRIFFE = (p, finger) => {
  const w = p.welt, a = p.AUFTRAEGE[p.st.auftrag], R = p.R, steht = () => { const [i, n] = a.stand(p.st, p.d, p.land); return i >= n; }, bauen = p.st.auftrag === 0 && a?.werkzeug && !steht() && (a.werkzeug === 'weg' || R.reicht(p.st, R.kosten(p.st, a.werkzeug)));
  const sitzt = () => a.werkzeug === 'weg' ? !!p.plan && !p.plan.grund : p.platz !== null && !R.warumNicht(p.st, p.land, p.d, p.werk, p.platz), weg = a?.werkzeug === 'weg';
  return [
    { titel: 'Karte schieben', text: finger ? 'Ziehe mit einem Finger über die Karte.' : 'Halte die Maustaste gedrückt und ziehe die Karte.', fertig: z => Math.hypot(w.ziel.x - z.x, w.ziel.z - z.z) > z.d * 0.05 },
    { titel: 'Näher heran', text: finger ? 'Ziehe zwei Finger auseinander, dann kommst du näher. Zusammen geht es wieder zurück.' : 'Drehe am Mausrad, dann kommst du näher heran oder wieder zurück.', fertig: z => Math.abs(Math.log(w.ziel.d / z.d)) > 0.2 },
    { titel: 'Karte drehen', text: finger ? 'Drehe zwei Finger auf der Karte, wie an einem Knopf.' : 'Halte die rechte Maustaste gedrückt und ziehe.', fertig: () => Math.abs(Math.sin(w.ziel.yaw / 2)) > 0.1, ab: () => { if (!w.verdreht) w.dreh(0.7); } },
    { titel: 'Wo ist Norden?', text: 'Die rote Spitze zeigt es dir. Tippe auf den Kompass, dann liegt die Karte wieder gerade.', an: '#blick [data-a=nord]', fertig: () => !w.verdreht, ab: () => w.norden() },
    { titel: 'Deine Vorräte', text: 'Große Zahl: So viel hast du. Kleine Zahl: So viel kommt jedes Jahr dazu. Tippst du einen Vorrat an, siehst du, woher er kommt.', an: '#gueter', ab: () => p.schliess() },
    ...bauen ? [
      { titel: 'Dein Auftrag', text: 'Hier steht, was als Nächstes dran ist. Tippe auf „Zeig mir“.', an: '#auftrag', ohne: true, auf: () => { p.zu = false; p.auftrag(); }, fertig: () => p.werk === a.werkzeug },
      { titel: weg ? p.TEXT.verbinden || 'Zwei Städte verbinden' : 'Ein Platz zum Bauen', text: weg ? p.ANFANG.zwei : 'Die hellen Felder sind Bauplätze. Tippe auf eines davon.', wo: 'oben', ohne: true, fertig: sitzt, zurueck: () => !p.werk },
      { titel: 'Bauen', text: weg ? 'So verläuft die Strecke. Tippe auf „Bauen“.' : 'So sieht es aus. Tippe auf „Bauen“, oder wähle noch ein anderes Feld.', an: '#bau [data-t=bauen]', ohne: true, fertig: steht, zurueck: () => !sitzt() && !steht() },
    ] : [
      { titel: 'Dein Auftrag', text: 'Hier steht, was als Nächstes dran ist. „Zeig mir“ bringt dich an die richtige Stelle.', an: '#auftrag', auf: () => { p.zu = false; p.auftrag(); } },
      { titel: 'Bauen', text: 'Wähle hier aus, was du bauen willst. Dann tippst du auf ein helles Feld und auf „Bauen“.', an: '#werke' },
      { titel: 'Orte antippen', text: 'Tippe auf einen Ort, dann siehst du, was er braucht. Auch bekannte Bauwerke verraten etwas über sich.', wo: 'unten' },
    ],
    { titel: bauen ? 'Gut gemacht!' : 'Die Zeit', text: 'Noch steht die Zeit still. Mit diesem Knopf läuft sie los, daneben hältst du sie an. Diese Einführung findest du jederzeit im Menü.', an: '#tempo [data-tempo="1"]', ohne: true, fertig: () => p.tempo > 0 },
  ];
};

export class Lehre {
  /** film: mit dem Flug beginnen; neuling: noch nie gespielt */
  constructor(p, film, neuling) {
    this.p = p; this.S = [...film ? FILM(p, neuling) : [], ...GRIFFE(p, p.welt.klein)]; this.griffe = film ? 2 : 0; this.vorher = film ? 1 : p.tempo; p.tempo = 0; p.leiste(); this.ring = document.createElement('div'); this.ring.id = 'ring'; this.e = document.createElement('section'); this.e.id = 'lehre'; this.e.setAttribute('aria-live', 'polite'); p.box.append(this.ring, this.e); this.geh(0);
  }
  geh(i) {
    const { p } = this, s = this.s = this.S[this.i = i]; if (!s) return this.ende(true); document.body.classList.toggle('film', !!s.film); s.auf?.(); this.z = { ...p.welt.ziel }; this.getan = 0; this.ort = ''; const n = this.S.length - this.griffe, k = i - this.griffe;
    const knoepfe = s.knoepfe || [...s.ohne ? [] : [['weiter', 'Weiter']], ['ende', 'Überspringen']]; this.e.className = s.film ? 'gross' : ''; this.e.innerHTML = `${s.film ? '' : `<small>Schritt ${k + 1} von ${n}</small>`}${s.titel ? `<h2>${h(s.titel)}</h2>` : ''}<p>${h(s.text)}</p>${s.fein ? `<p class="fein">${h(s.fein)}</p>` : ''}<div class="tun">${knoepfe.map(([a, t], i) => `<button class="knopf${i || a === 'ende' && !s.knoepfe ? '' : ' rot'}" data-l="${a}">${h(t)}</button>`).join('')}</div>`; p.welt.neu = true;
  }
  /** Ein Knopf der Einführung */
  klick(a) { if (a === 'ende') return this.ende(); this.s.ab?.(); this.geh(this.i + 1); }
  /** In jedem Bild: Ist der Handgriff getan? Wo muss die Sprechblase stehen? */
  tick() {
    const { s, p } = this; if ($('fenster').open) return; if (s.zurueck?.()) return this.geh(this.i - 1); if (s.fertig?.(this.z)) { this.getan ||= performance.now(); if (performance.now() - this.getan > (s.ohne ? 150 : 700)) return this.geh(this.i + 1); } else this.getan = 0;
    this.stelle(s, p);
  }
  stelle(s) {
    const { e, ring } = this, W = innerWidth, H = innerHeight, ziel = s.an && document.querySelector(s.an)?.getBoundingClientRect(), r = ziel?.width ? ziel : null, b = e.offsetWidth, c = e.offsetHeight, rand = id => { const q = $(id)?.getBoundingClientRect(); return q?.width ? q : null; }; let x = (W - b) / 2, y;
    if (r) { const unter = r.top + r.height / 2 < H / 2; x = r.left + r.width / 2 - b / 2; y = unter ? Math.max(r.bottom + 16, r.top < 90 ? (rand('leiste')?.bottom || 0) + 12 : 0) : r.top - c - 16; if (y < 8 || y + c > H - 8) { y = Math.max(8, Math.min(H - c - 8, y)); if (r.left > b + 24) x = r.left - b - 16; else if (r.right + b + 24 < W) x = r.right + 16; } } else if (s.film) y = H - c - Math.max(20, H * 0.05); else { const oben = Math.max(rand('leiste')?.bottom || 0, W < 700 && H > 700 ? rand('auftrag')?.bottom || 0 : 0), unten = Math.min(rand('werke')?.top ?? H, rand('bau')?.top ?? H, rand('blatt')?.top ?? H); y = s.wo === 'oben' ? oben + 10 : unten - c - 12; if (s.wo === 'oben' && W > 700 && H < 560) x = 14; /* Kleiner Schirm: lieber den Auftrag verdecken als die Bauplätze */ }
    x = Math.max(8, Math.min(W - b - 8, x)); const k = [x, y, r?.left, r?.top, r?.width, r?.height].map(v => Math.round(v || 0)).join(); if (k === this.ort) return; this.ort = k; e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; ring.hidden = !r; if (r) Object.assign(ring.style, { left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 10 + 'px' });
  }
  /** Aufhören. Wer schon beim Flug abbricht, landet gleich beim ersten Auftrag. Still heißt: nur unterbrochen, beim nächsten Mal geht es von vorn los. */
  ende(durch, still) {
    const { p } = this, film = this.s?.film; p.lehre = null; document.body.classList.remove('film'); this.ring.remove(); this.e.remove(); p.welt.gleit = 0; if (!p.tempo) p.tempo = this.vorher; if (still) return; delete p.st.lehre; p.leiste(); p.merk(true); p.welt.neu = true; if (!durch && film) p.zeigMir();
  }
}

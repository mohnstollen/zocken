// Sammelalbum: Jedes angetippte Bauwerk kommt hinein, je Epoche eine Seite. Gilt über alle Spielstände hinweg.
import { Stand } from './spiel/stand.js';
import { sammlung } from './sehenswert.js';

const h = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), X = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
/** Zwei Sammlungen zusammenlegen: Was irgendwo gefunden wurde, bleibt gefunden */
export const vereint = (a, b) => { const da = {}; for (const e of 'fmidg') da[e] = [...new Set([...(a?.da?.[e] || []), ...(b?.da?.[e] || [])])].filter(k => typeof k === 'string'); return { v: 1, wann: Math.max(a?.wann || 0, b?.wann || 0), da }; };

export class Sammlung extends Stand {
  constructor() { super('album', 'album', ''); }
  gut(s) { return s && s.v === 1 && s.da && typeof s.da === 'object' ? s : null; }
  /** Vor dem Ablegen noch einmal nachsehen, damit ein zweites Gerät nichts überschreibt */
  sichere(st) {
    this.jetzt = st; st.wann = Date.now(); try { localStorage.setItem(this.key, JSON.stringify(st)); } catch { /* dann eben ohne */ } if (!this.ablage || this.wartet) return;
    this.wartet = setTimeout(async () => { this.wartet = null; try { const s = await this.ablage.get(), d = s.exists && this.lies(s.data()?.stand); if (d) Object.assign(this.jetzt, { da: vereint(this.jetzt, d).da }); await this.ablage.set({ stand: JSON.stringify(this.jetzt), wann: this.jetzt.wann }); } catch { /* beim nächsten Fund wieder */ } }, 300);
  }
}

export class Album {
  /** m: { bild(art) → Bildadresse, karte(ep, ort), hier(ep): führt von hier ein Weg zur Karte?, neu() nach jeder Änderung } */
  constructor(orte, EP, m) { Object.assign(this, m); this.EP = EP; this.L = Object.fromEntries(EP.map(e => [e.id, sammlung(orte, e.id)])); this.ablage = new Sammlung(); this.st = vereint(this.ablage.lade()); if (this.stand()[0]) this.ablage.jetzt = this.st; this.ablage.verbinde(s => { this.st = vereint(this.st, s); this.ablage.sichere(this.st); this.neu(); }); }
  da(ep, k) { return this.st.da[ep].includes(k); }
  /** [gefunden, insgesamt] einer Epoche oder aller Epochen */
  stand(ep) { if (ep) return [this.L[ep].filter(e => this.da(ep, e.k)).length, this.L[ep].length]; return this.EP.map(e => this.stand(e.id)).reduce((a, b) => [a[0] + b[0], a[1] + b[1]]); }
  /** Ein Bauwerk wurde angesehen. Gibt true zurück, wenn es neu im Album ist. */
  finde(ep, k) { if (!this.L[ep].some(e => e.k === k) || this.da(ep, k)) return false; this.st.da[ep].push(k); this.ablage.sichere(this.st); this.neu(); return true; }
  /** Ein Ort wurde angesehen: Frühe Burgen und Klöster sind damit gefunden, ebenso Berge, Brücken und Seen */
  ort(ep, id) { let n = false; for (const e of this.L[ep]) if (e.o.id === id && (e.ort || e.o.punkt)) n = this.finde(ep, e.k) || n; return n; }
  /** Zeile unter einer Infokarte; nur: bloß dann, wenn gerade etwas dazugekommen ist */
  zeile(ep, neu, nur) { const [n, von] = this.stand(ep); if (nur && !neu) return ''; return `<button class="albumzeile${neu ? ' neu' : ''}" data-album="1">${neu ? n === von ? 'Seite komplett!' : 'Neu im Album!' : 'Sammelalbum'} <b>${n} von ${von}</b></button>`; }

  // ---------- Fenster ----------
  zeige(ep) { const d = this.d = document.getElementById('album'); this.ep = ep; d.onclick = e => { e.stopPropagation(); const b = e.target.closest('button'); if (b) this.klick(b.dataset); else if (e.target === d) d.close(); }; d.onclose = () => { this.lauf = null; }; this.seite(); if (!d.open) { d.showModal(); this.mitte(); } d.scrollTop = 0; }
  /** Die gewählte Epoche ins Bild rücken */
  mitte() { const b = this.d.querySelector('[aria-current]'), n = b.parentNode; n.scrollLeft = b.offsetLeft - n.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; }
  seite() {
    const { ep } = this, [n, von] = this.stand(ep); this.d.innerHTML = `<button class="zu" data-zu="1" aria-label="Schließen">${X}</button><h2>Sammelalbum</h2><nav>${this.EP.map(e => { const [a, b] = this.stand(e.id); return `<button data-ep="${e.id}"${e.id === ep ? ' aria-current="true"' : ''}><b>${h(e.name)}</b>${a} von ${b}</button>`; }).join('')}</nav>
      <p class="fein">${n === von ? 'Alles gefunden. Diese Seite ist komplett!' : 'Tippe auf der Karte oder im Spiel ein Bauwerk an, dann kommt es ins Album.'}</p><div class="tafel">${this.L[ep].map(e => { const da = this.da(ep, e.k); return `<button data-k="${e.k}" class="${da ? '' : 'offen'}"><span class="platz"><img data-art="${e.art}" alt="" hidden></span><b>${da ? h(e.name) : '?'}</b>${da ? '' : `<small>${h(e.o.namen?.[ep] || e.o.name)}</small>`}</button>`; }).join('')}</div>`;
    this.mitte(); this.male();
  }
  /** Bilder nacheinander zeichnen, damit nichts ruckelt */
  male() { const L = [...this.d.querySelectorAll('img[data-art]')], lauf = this.lauf = {}, eins = () => { if (this.lauf !== lauf) return; const i = L.shift(); if (!i) return; const b = this.bild(i.dataset.art); if (b) { i.src = b; i.hidden = false; } setTimeout(eins); }; setTimeout(eins, 30); }
  einzeln(k) {
    const { ep } = this, e = this.L[ep].find(e => e.k === k), da = this.da(ep, k), wo = e.o.namen?.[ep] || e.o.name; this.hoehe = this.d.scrollTop; this.e = e;
    this.d.innerHTML = `<button class="zu" data-zu="1" aria-label="Schließen">${X}</button><div class="blatt${da ? '' : ' offen'}"><img data-art="${e.art}" alt="" hidden><h2>${da ? h(e.name) : 'Noch nicht gefunden'}</h2>${da && wo !== e.name ? `<p class="sub">${h(wo)}</p>` : ''}<p>${da ? h(e.text) : e.spiel ? `Das gibt es nur im Spiel: Suche dort in ${h(wo)}, bevor sich etwas ändert.` : `Tipp: Suche hier: <b>${h(wo)}</b>. Zoome nah heran und tippe ${e.ort || e.o.punkt ? 'den Namen' : 'das Bauwerk'} an.`}</p></div><div class="tun"><button class="knopf" data-heim="1">Zurück zum Album</button>${this.hier(ep) && !(e.spiel && !da) ? '<button class="knopf rot" data-hin="1">Auf der Karte zeigen</button>' : ''}</div>`; this.d.scrollTop = 0; this.male();
  }
  klick(s) { if (s.zu) return this.d.close(); if (s.ep) { this.ep = s.ep; this.seite(); this.d.scrollTop = 0; } else if (s.k) this.einzeln(s.k); else if (s.heim) { const y = this.hoehe; this.seite(); this.d.scrollTop = y; } else if (s.hin) { const { ep, e } = this; this.d.close(); this.karte(ep, e.o); } }
}

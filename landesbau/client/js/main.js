// Landesbau: Startbild, Zeitleiste, Beschriftung und Infokarten
import { Karte, einwohner, name, feld } from './karte.js';
import { Welt } from './welt.js';
import { bauwerk, bilder } from './bilder.js';
import { sehenswert } from './sehenswert.js';
import { Album } from './album.js';
import { Schilder } from './schilder.js';
import { Fruehzeit } from './fruehzeit/spiel.js';
import { Mittelalter } from './mittelalter/spiel.js';
import { Industriezeit } from './industrie/spiel.js';
import { DDR } from './ddr/spiel.js';
import { Gegenwart } from './gegenwart/spiel.js';

const $ = id => document.getElementById(id), h = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), zahl = n => n.toLocaleString('de-DE');
const icon = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, X = icon('<path d="M6 6l12 12M18 6 6 18"/>');
const PFAD = { f: 'fruehzeit', m: 'mittelalter', i: 'industriezeit', d: 'ddr', g: 'gegenwart' }, FLUSS = { Elbe: 'Elbe', 'Vereinigte Mulde': 'Mulde', 'Zwickauer Mulde': 'Zwickauer Mulde', 'Freiberger Mulde': 'Freiberger Mulde', Spree: 'Spree', 'Lausitzer Neiße': 'Neiße', 'Weiße Elster': 'Weiße Elster', Pleiße: 'Pleiße', Zschopau: 'Zschopau', 'Schwarze Elster': 'Schwarze Elster', 'Große Röder': 'Röder' };
let EP, K, welt, schilder, partie, partien, album, ep = null, ort = null, offen = false, sicht = { orte: true, wege: true, gebiete: true };

const lade = async f => { const r = await fetch('karte/' + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); };
async function los() {
  const [k, o, e] = await Promise.all(['karte.json', 'orte.json', 'epochen.json'].map(lade)); EP = e; K = new Karte(k, o); welt = new Welt($('gl'), K); welt.groesse(); schilder = new Schilder($('labels'), welt);
  const start = EP.find(e => '#' + PFAD[e.id] === location.hash); schub(); welt.ganz(); Object.assign(welt.jetzt, welt.ziel, { d: welt.weite() * 1.2 });
  album = new Album(K.orte, EP, { bild: bauwerk, karte: (id, o) => hinzu(id, o), hier: id => partie?.auf ? partie.epoche.id === id : true, neu: sammelknopf });
  partien = Object.fromEntries([[Fruehzeit, 0], [Mittelalter, 1], [Industriezeit, 2], [DDR, 3], [Gegenwart, 4]].map(([S, i]) => [EP[i].id, new S({ welt, karte: K, epoche: EP[i], schilder, album, ende: m => zurueck(m), neuerStand: () => startknopf(), neuling: () => !Object.values(partien).some(p => p.stand) })])); partie = partien.m;
  await new Promise(r => setTimeout(r)); welt.setze(start || EP[1], true); $('laden').remove(); oberflaeche(); requestAnimationFrame(bild); document.body.dataset.bereit = 1; if (start) beginne(start);
  const b = bilder(); for (const i of document.querySelectorAll('#wahl img')) if (b[i.dataset.e]) { i.src = b[i.dataset.e]; i.hidden = false; }
}
/** Auf dem Startbild rückt die Karte aus dem Bereich der Auswahlkarten heraus */
function schub() {
  if (partie?.auf) { welt.frei = innerWidth > 700 ? 0.7 : 1; welt.schub = innerWidth > 700 ? [-innerWidth * 0.07, 40] : [0, -innerHeight * 0.02]; welt.neu = true; return; }
  const breit = innerWidth > 900 && innerHeight > 560, tafel = breit && !$('epoche').classList.contains('zu'); welt.frei = breit ? offen ? (tafel ? 1 - 430 / innerWidth : 1) : 0.72 : innerHeight <= 560 ? 0.64 : 1;
  welt.schub = !offen ? (breit ? [-innerWidth * 0.11, innerHeight * 0.115] : [0, innerHeight * 0.06]) : tafel ? [-140, 24] : [0, breit ? 24 : 0]; welt.neu = true;
}

// ---------- Bedienfelder ----------
function oberflaeche() {
  $('wahl').innerHTML = EP.map(e => `<button data-e="${e.id}"><img data-e="${e.id}" alt="" hidden><h2>${h(e.name)}</h2><span class="jahr">${h(e.spiel || e.jahr)}</span><p>${h(e.kurz)}</p><span class="los${partien[e.id] ? ' rot' : ''}">${partien[e.id] ? 'Spielen' : 'Ansehen'}</span></button>`).join(''); startknopf(); sammelknopf(); const zuletzt = Object.values(partien).filter(p => p.stand).sort((a, b) => (b.stand.wann || 0) - (a.stand.wann || 0))[0]?.epoche.id || 'f'; setTimeout(() => $('wahl').querySelector(`[data-e=${zuletzt}]`).scrollIntoView({ inline: 'center', block: 'nearest' }));
  $('zeit').innerHTML = EP.map(e => `<button data-e="${e.id}"><b>${h(e.name)}</b>${h(e.jahr)}</button>`).join('');
  $('knoepfe').innerHTML = $('blick').innerHTML = [['nah', 'Näher heran', '<path d="M12 5v14M5 12h14"/>'], ['fern', 'Weiter weg', '<path d="M5 12h14"/>'], ['dreh', 'Karte drehen', '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>'], ['nord', 'Norden nach oben drehen', '<g class="nadel"><path d="M12 2.500 15.500 12h-7z" fill="var(--red)" stroke="var(--red)" stroke-width="1"/><path d="M12 21.500 8.500 12h7z" fill="var(--paper)" stroke-width="1.400"/></g>'], ['ganz', 'Ganz Sachsen zeigen', '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>']].map(([a, t, d]) => `<button data-a="${a}" title="${t}" aria-label="${t}">${icon(d)}</button>`).join('');
  $('ebenen').innerHTML = [['orte', 'Orte', '<path d="M4 11 12 5l8 6v8H4zM10 19v-5h4v5"/>'], ['wege', 'Wege', '<path d="M8 4 5 20M16 4l3 16M12 5v2M12 11v2M12 17v2"/>'], ['gebiete', 'Namen', '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14"/>']].map(([a, t, d]) => `<button data-s="${a}" aria-pressed="true">${icon(d)}${t}</button>`).join('');
  addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.closest('#partie')) return; const d = b.dataset; if (partie.auf && b.closest('#labels')) return partie.schild(d);
    if (b.closest('#wahl')) return partien[d.e] ? spiele(d.e) : beginne(EP.find(e => e.id === d.e)); if (b.closest('#zeit')) return sprung(EP.find(e => e.id === d.e)); if (d.album) return album.zeige(d.album === '1' ? ep?.id || 'g' : ep.id, d.album); if (d.seh) return zeigeBauwerk(d.seh); if (d.o) return zeigeOrt(d.o);
    if (d.s) { sicht[d.s] = !sicht[d.s]; b.setAttribute('aria-pressed', sicht[d.s]); welt.zeige(d.s, sicht[d.s]); welt.neu = true; return; }
    ({ nah: () => welt.zoom(0.66), fern: () => welt.zoom(1.5), dreh: () => welt.dreh(Math.PI / 4), nord: () => welt.norden(), ganz: () => welt.ganz(), klapp: () => klapp(!$('epoche').classList.contains('zu')), menue, quellen, spiele: () => spiele(ep.id), zu: () => schliesse(), ende: () => $('quellen').close(), hin: () => { const o = ort; if (o) welt.flieg(o.x, o.y, 20); } })[d.a]?.();
  });
  addEventListener('keydown', e => {
    if ($('quellen').open || $('album').open || !offen || partie.auf && partie.taste(e)) return; if (e.key === 'Escape') return ort ? schliesse() : menue(); const i = EP.indexOf(ep), z = welt.ziel, s = z.d * 0.08;
    const t = { ',': () => !partie.auf && EP[i - 1] && sprung(EP[i - 1]), '.': () => !partie.auf && EP[i + 1] && sprung(EP[i + 1]), '+': () => welt.zoom(0.8), '-': () => welt.zoom(1.25), q: () => welt.dreh(-Math.PI / 8), e: () => welt.dreh(Math.PI / 8), n: () => welt.norden(), ArrowLeft: () => ruck(-s, 0), ArrowRight: () => ruck(s, 0), ArrowUp: () => ruck(0, -s), ArrowDown: () => ruck(0, s) }[e.key]; if (t && !e.ctrlKey && !e.metaKey) { e.preventDefault(); t(); }
  });
  addEventListener('resize', () => { const d = welt.weite(); setTimeout(() => { schub(); if (Math.abs(welt.ziel.d - d) < 1) welt.ganz(); }, 60); }); addEventListener('hashchange', () => { const e = EP.find(e => '#' + PFAD[e.id] === location.hash); if (e && (e !== ep || partie.auf)) { if (partie.auf) partie.verlasse(); beginne(e); } }); zeiger();
}
const ruck = (x, y) => { const z = welt.ziel, c = Math.cos(z.yaw), s = Math.sin(z.yaw); z.x += x * c + y * s; z.z += -x * s + y * c; welt.halt(); };
const klapp = zu => { $('epoche').classList.toggle('zu', zu); $('epoche').querySelector('.kopf').setAttribute('aria-expanded', !zu); const ganz = Math.abs(welt.ziel.d - welt.weite()) < 1; schub(); if (ganz) welt.ganz(); };
/** Das Spiel einer Epoche starten oder fortsetzen */
function spiele(id) { partie = partien[id]; schliesse(); offen = true; document.body.classList.remove('start'); $('hud').hidden = true; $('blick').hidden = false; adresse(''); partie.start(); schub(); }
/** Vom Album auf die Karte: im Spiel dort bleiben, sonst in den Atlas der Epoche */
function hinzu(id, o) { if (!partie.auf) { const e = EP.find(e => e.id === id); if (!offen || ep !== e) beginne(e); schliesse(); } else partie.schliess(); welt.flieg(o.x, o.y + (welt.w < 700 ? 1 : 0), Math.max(9, Math.min(24, welt.h / 34))); }
function sammelknopf() { const [n, von] = album.stand(); $('sammel').innerHTML = `${icon('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6"/>')}Sammelalbum <b>${n} von ${von}</b>`; }
/** Vom Spiel zurück: zum Startbild oder in den Atlas */
function zurueck(m) { partie.verlasse(); $('blick').hidden = true; schilder.leer(); ep = null; const e = partie.epoche; welt.setze(e, true); if (m === 'ansehen') return beginne(e); ep = e; startknopf(); menue(); }
function startknopf() { for (const [id, p] of Object.entries(partien)) { const b = $('wahl').querySelector(`[data-e=${id}] .los`); if (b) b.textContent = p.stand ? `Weiterspielen (${p.jahr})` : 'Spielen'; } }
const adresse = a => { try { history.replaceState(null, '', a || location.pathname + location.search); } catch { /* im Rahmen nicht erlaubt */ } };
function beginne(e) { offen = true; document.body.classList.remove('start'); $('hud').hidden = false; sprung(e); welt.ganz(); }
function menue() { offen = false; schliesse(); document.body.classList.add('start'); $('hud').hidden = true; schub(); welt.ganz(); $('wahl').querySelector(`[data-e=${ep.id}]`).focus({ preventScroll: true }); adresse(''); }
function sprung(e) {
  const zu = ep ? $('epoche').classList.contains('zu') : innerWidth <= 600 || innerHeight <= 560; ep = e; welt.setze(e); for (const b of $('zeit').children) b.dataset.e === e.id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
  $('epoche').innerHTML = `<button class="kopf" data-a="klapp"><span><h2>${h(e.name)}</h2><span class="jahr">${h(e.jahr)}</span></span>${icon('<path d="m6 15 6-6 6 6"/>')}</button>${partien[e.id] ? `<button class="knopf rot spielen" data-a="spiele">${partien[e.id].stand ? 'Weiterspielen' : `${h(e.name)} spielen`}</button>` : ''}<div class="mehr"><p>${h(e.text)}</p><ul>${e.fakten.map(f => `<li>${h(f)}</li>`).join('')}</ul><div class="fuss"><button class="knopf" data-a="menue">Zum Start</button><button class="knopf" data-a="quellen">Quellen</button><button class="knopf" data-album="1">Album</button></div></div>`; klapp(zu);
  if (location.hash !== '#' + PFAD[e.id]) adresse('#' + PFAD[e.id]);
  beschriften(); if (ort) { const o = welt.orte.find(o => o.id === ort.id); o ? zeigeOrt(o.id, true) : schliesse(); }
}

// ---------- Beschriftung ----------
function beschriften() {
  const el = (art, t, o) => schilder.neu(art, t, o); schilder.leer();
  for (const o of welt.orte) { const n = einwohner(o, ep.id)?.[1] || 0, w = o.punkt ? 3e4 : n > 2e5 ? 1e6 + n : n || (o.text?.[ep.id] ? 9e4 : 1e4) + (/mauer|dom|wall/.test(o.bau?.[ep.id] || '') ? 5e4 : 0), l = el('ort' + (o.punkt ? ' punkt' : '') + (n > 2e5 || !n && w > 1.3e5 && ep.id === 'm' ? ' gross' : ''), name(o, ep.id), { x: o.x, y: o.y, dy: o.punkt ? 1.1 : 0.75 + o.r * 0.18, w, nah: w > 1.5e5 ? 999 : w > 6e4 ? 260 : w > 2.5e4 ? 150 : 95, o }); l.e.dataset.o = o.id; }
  for (const [t, lon, lat, g] of ep.gebiete) { const [x, y] = feld(lon, lat); el('gebiet' + (g ? ' g1' : ''), t, { x, y, dy: 0, w: 8e5, ab: 48, nah: 999 }); }
  for (const [k, [x, y]] of Object.entries({ s: [53, 61], o: [98, 40], n: [53, 1], w: [9, 37] })) if (ep.nachbarn[k]) el('nachbar', ep.nachbarn[k], { x, y, frei: true, w: 1e3, ab: 75, nah: 999 });
  const mitte = l => { const i = Math.floor(l.length / 4) * 2; return { x: l[i], y: l[i + 1] }; };
  for (const [n, t] of Object.entries(FLUSS)) { const f = K.d.fluss.filter(f => f.n === n).sort((a, b) => b.l.length - a.l.length)[0]; if (f) el('fluss', t, { ...mitte(f.l), dy: 0, w: n === 'Elbe' ? 7e4 : 5e3, nah: n === 'Elbe' ? 200 : 90 }); }
  for (const s of welt.seen) if (s.n && s.a > 1.6 && !welt.orte.some(o => name(o, ep.id) === s.n)) el('fluss', s.n, { x: s.x, y: s.y, dy: 0, w: 2e3 + s.a, nah: 52 });
  for (const w of welt.spur) el('strasse', w.n, { ...mitte(w.l), dy: 0, w: 6e4, nah: 210, weg: true }); schilder.fertig();
}
const stelle = () => partie?.auf ? schilder.stelle(['leiste', 'auftrag', 'blatt', 'werke', 'bau', 'blick', 'zurueck'], () => true, l => partie.aktiv(l)) : schilder.stelle(['epoche', 'knoepfe', 'ebenen', 'zeit', 'karte'], l => l.o ? sicht.orte : l.weg ? sicht.wege && sicht.gebiete : sicht.gebiete, l => !!l.o && l.o === ort);

// ---------- Infokarte ----------
function zeigeOrt(id, still) {
  const o = welt.orte.find(o => o.id === id); if (!o) return; ort = o; for (const l of schilder.L) if (l.o) l.e.classList.toggle('wahl', l.o === o); const n = name(o, ep.id), p = einwohner(o, ep.id), t = o.text?.[ep.id], [jahr, form] = o.erst || [], kennt = jahr && !o.punkt, heute = o.namen?.g || o.name;
  $('karte').innerHTML = `<button class="zu" data-a="zu" aria-label="Schließen">${X}</button><h2>${h(n)}</h2>${n !== heute ? `<p class="sub">${/^(Burg|Siedlung|Felsen)/.test(n) ? 'später' : 'heute'} ${h(heute)}</p>` : ''}
    ${p ? `<p class="zahl">${zahl(p[1])} <span>Menschen (${p[0]})</span></p>` : ''}${t ? `<p class="text">${h(t)}</p>` : ''}
    ${p ? `<div class="chart"></div><p class="fein">Einwohner seit ${Object.keys(o.pop)[0]}. Durch Eingemeindungen ändert sich dabei auch die Fläche.</p>` : ''}
    ${kennt ? `<p class="fein">Zum ersten Mal schriftlich erwähnt: ${jahr}${form && form !== o.name ? ` als „${h(form)}“` : ''}.${jahr > ep.stand ? ' Das liegt hier noch in der Zukunft.' : ''}</p>` : ''}<div class="rows"><button class="knopf" data-a="hin">Näher ansehen</button>${o.punkt ? '' : welt.sehen.filter(s => s.ort === o.id).map(s => `<button class="knopf" data-seh="${s.ort}:${s.art}">${h(sehenswert(o, s.art, ep.id).name)}</button>`).join('')}</div>${album.zeile(ep.id, still ? null : album.ort(ep.id, o.id), true)}`;
  $('karte').hidden = false; $('karte').scrollTop = 0; if (p) diagramm($('karte').querySelector('.chart'), o, p[0]); welt.neu = true;
  if (!still) { const [x, y] = welt.bild(o.x, o.y), k = $('karte').getBoundingClientRect(); if (x < 40 || x > welt.w - 60 || y < 90 || y > welt.h - 110 || x > k.left - 20 && x < k.right + 20 && y > k.top - 20) welt.flieg(o.x, o.y + (welt.w < 700 ? Math.cos(welt.ziel.yaw) * welt.ziel.d * 0.1 : 0)); }
}
/** Kurze Infos zu einem Bauwerk, etwa der Frauenkirche */
function zeigeBauwerk(k) {
  const s = welt.sehen.find(s => s.ort + ':' + s.art === k), o = s && welt.orte.find(o => o.id === s.ort); if (!o) return; if (s.punkt) return zeigeOrt(o.id); schliesse(); const w = sehenswert(o, s.art, ep.id), n = name(o, ep.id);
  $('karte').innerHTML = `<button class="zu" data-a="zu" aria-label="Schließen">${X}</button><img class="bauwerk" src="${bauwerk(s.art)}" alt=""><h2>${h(w.name)}</h2><p class="sub">${h(n)}</p><p class="text">${h(w.text)}</p><div class="rows"><button class="knopf" data-o="${o.id}">${h(n)} ansehen</button></div>${album.zeile(ep.id, album.finde(ep.id, k))}`; $('karte').hidden = false; $('karte').scrollTop = 0; welt.neu = true;
  if (welt.ziel.d > 45) welt.flieg(s.x, s.y + (welt.w < 700 ? 1.5 : 0), 22); else { const [x, y] = welt.bild(s.x, s.y), q = $('karte').getBoundingClientRect(); if (x > q.left - 20 && x < q.right + 20 && y > q.top - 20) welt.flieg(s.x, s.y + (welt.w < 700 ? Math.cos(welt.ziel.yaw) * welt.ziel.d * 0.1 : 0)); }
}
function schliesse() { ort = null; $('karte').hidden = true; for (const l of schilder.L) l.e.classList.remove('wahl'); welt.neu = true; }
/** Einwohner über die Zeit: eine Linie, das Jahr der Epoche ist markiert, Zeiger oder Finger liest jedes Jahr ab */
function diagramm(box, o, jetzt) {
  const P = Object.entries(o.pop).map(([j, n]) => [+j, n]), W = box.clientWidth, H = 112, l = 4, r = 8, u = 20, ob = 24, max = Math.max(...P.map(p => p[1])), a = P[0][0], b = P[P.length - 1][0], x = j => l + (W - l - r) * (j - a) / (b - a), y = n => H - u - (H - u - ob) * n / max, d = P.map(([j, n], i) => `${i ? 'L' : 'M'}${x(j).toFixed(1)} ${y(n).toFixed(1)}`).join('');
  const m = P.find(p => p[0] === jetzt); box.innerHTML = `<svg role="img" aria-label="Einwohner von ${h(o.name)}: ${P.map(([j, n]) => `${j}: ${zahl(n)}`).join(', ')}"><path d="M${l} ${H - u}H${W - r}" stroke="var(--line)"/><path d="${d}L${x(b)} ${H - u}L${x(a)} ${H - u}Z" fill="var(--blue)" opacity=".12"/><path d="${d}" fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round"/><line class="z" y1="${ob - 6}" y2="${H - u}" stroke="var(--soft)"/><circle class="p" r="5.5" fill="var(--red)" stroke="var(--paper)" stroke-width="2"/><text x="${l}" y="${H - 4}">${a}</text><text x="${W - r}" y="${H - 4}" text-anchor="end">${b}</text></svg><div class="tip"></div>`;
  const tip = box.querySelector('.tip'), set = p => { const X = x(p[0]); box.querySelector('.p').setAttribute('cx', X); box.querySelector('.p').setAttribute('cy', y(p[1])); for (const k of ['x1', 'x2']) box.querySelector('.z').setAttribute(k, X); tip.textContent = `${p[0]}: ${zahl(p[1])}`; const w = tip.offsetWidth / 2; tip.style.left = Math.max(w, Math.min(W - w, X)) + 'px'; }; set(m);
  const lies = e => { const q = e.clientX - box.getBoundingClientRect().left; set(P.reduce((s, p) => Math.abs(x(p[0]) - q) < Math.abs(x(s[0]) - q) ? p : s)); }; box.onpointermove = lies; box.onpointerdown = lies; box.onpointerleave = () => set(m);
}
function quellen() {
  $('quellen').innerHTML = `<h2>Woher die Karte kommt</h2><h3>Gemessen</h3><p>Gelände, Flüsse, Seen, Grenze, Straßen, Bahnen und heutiger Wald stammen vom Bundesamt für Kartographie und Geodäsie: ${h(K.d.quelle)} (<a href="https://gdz.bkg.bund.de/" target="_blank" rel="noopener">gdz.bkg.bund.de</a>, <a href="https://www.govdata.de/dl-de/by-2-0" target="_blank" rel="noopener">Lizenz</a>). Berge sind stark überhöht, damit man sie sieht.</p><h3>Überliefert</h3><p>Erste Erwähnungen und Einwohnerzahlen bis 1990: Digitales Historisches Ortsverzeichnis von Sachsen, Institut für Sächsische Geschichte und Volkskunde (<a href="https://hov.isgv.de/" target="_blank" rel="noopener">hov.isgv.de</a>). Einwohner heute: Wikidata (CC0). Jahreszahlen zu den Bauwerken: Wikipedia, neu formuliert.</p><h3>Geschätzt</h3><p>Wie viel Wald es um 900, 1200 und 1910 gab, ist aus Höhe, Boden und Besiedlung hergeleitet. Der Verlauf alter Wege folgt dem Gelände zwischen belegten Orten. Kleine Dörfer und Windräder ohne Namen sind frei gesetzt. Bahnen um 1910 und 1980 sind aus dem heutigen Netz abgeleitet.</p><button class="knopf" data-a="ende">Zurück zur Karte</button>`; $('quellen').showModal();
}

// ---------- Maus und Finger ----------
function zeiger() {
  const c = $('gl'), P = new Map(); let kniff = null, drall = 0; // drall: Erst ein deutliches Drehen dreht die Karte, sonst verdreht sie sich beim Zoomen von selbst
  // Ortsnamen liegen über der Karte: Auch wer dort anfasst, schiebt, zoomt und dreht die Karte. Nur ein kurzes Tippen gilt dem Namen.
  const flaechen = [c, $('labels')]; for (const q of flaechen) { q.addEventListener('contextmenu', e => e.preventDefault()); q.addEventListener('wheel', e => { e.preventDefault(); if (offen) welt.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0028), e.clientX, e.clientY); }, { passive: false }); }
  let eben = 0; $('labels').addEventListener('click', e => { if (performance.now() - eben < 80) e.stopPropagation(); }, true);
  const griff = () => { const [a, b] = [...P.values()]; return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), w: Math.atan2(b.y - a.y, b.x - a.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  for (const q of flaechen) q.addEventListener('pointerdown', e => { if (!offen) return; const schild = q !== c; if (!schild) c.setPointerCapture?.(e.pointerId); P.set(e.pointerId, { schild, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, dreh: e.button === 2 || e.shiftKey, zog: P.size > 0 }); if (P.size === 2) { for (const p of P.values()) p.zog = true; kniff = griff(); drall = 0; } });
  addEventListener('pointermove', e => {
    const p = P.get(e.pointerId); if (!p) { if (e.target === c && offen && !partie.auf && e.pointerType === 'mouse') c.style.cursor = treffer(e.clientX, e.clientY, 4) || welt.wahrzeichen(e.clientX, e.clientY, 2) ? 'pointer' : ''; return; } const v = [p.x, p.y]; p.x = e.clientX; p.y = e.clientY; if (Math.hypot(p.x - p.sx, p.y - p.sy) > (e.pointerType === 'mouse' ? 5 : 9)) p.zog = true; if (!p.zog) return; if (p.schild) { p.schild = false; try { c.setPointerCapture(e.pointerId); } catch { /* Finger schon weg */ } }
    if (P.size === 2 && kniff) { const n = griff(); welt.schieb([kniff.x, kniff.y], [n.x, n.y]); welt.zoom(kniff.d / n.d, n.x, n.y); let w = n.w - kniff.w; w = Math.atan2(Math.sin(w), Math.cos(w)); if (Math.abs(drall) > 0.2) welt.dreh(w); else drall += w; kniff = n; } else if (P.size === 1) p.dreh ? welt.dreh((v[0] - p.x) * 0.006) : welt.schieb(v, [p.x, p.y]);
  });
  const hoch = (e, tot) => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); kniff = null; for (const q of P.values()) q.zog = true; if (p.zog) eben = performance.now(); if (tot || p.zog || p.dreh || p.schild) return; if (partie.auf) return partie.tipp(e.clientX, e.clientY, e.pointerType === 'mouse' ? 4 : 12); const maus = e.pointerType === 'mouse', b = welt.wahrzeichen(e.clientX, e.clientY, maus ? 2 : 6); if (b) return zeigeBauwerk(b.ort + ':' + b.art); const o = treffer(e.clientX, e.clientY, maus ? 8 : 20); o ? zeigeOrt(o.id) : schliesse(); }; addEventListener('pointerup', e => hoch(e)); addEventListener('pointercancel', e => hoch(e, true));
}
/** Welcher Ort liegt unter dem Finger? Große Städte zählen mit ihrer ganzen Fläche. */
function treffer(x, y, luft) { let best = null, bd = 1; for (const o of welt.orte) { const [a, b] = welt.bild(o.x, o.y, 0.1), r = o.r * welt.h / (welt.jetzt.d * 0.4617) + luft, d = Math.hypot(a - x, (b - y) * 1.15) / r; if (d < bd) { bd = d; best = o; } } return best; }

// ---------- Bildschleife ----------
/** Die Kompassnadel zeigt immer nach Norden; verdreht: auf kleinen Schirmen erscheint der Kompass erst dann */
let gezeigt = null; function nadel() { const y = Math.round(welt.jetzt.yaw * 200) / 200; if (y === gezeigt) return; gezeigt = y; document.documentElement.style.setProperty('--nord', y + 'rad'); document.body.classList.toggle('verdreht', Math.abs(Math.sin(y / 2)) > 0.02); }
let zuletzt = 0, langsam = 0, stufe = 0;
function bild(t) {
  requestAnimationFrame(bild); if (document.hidden) return; const dt = Math.min(0.1, (t - zuletzt) / 1000 || 0.016); zuletzt = t;
  // Schwache Geräte: gröber zeichnen. Das muss vor dem Zeichnen geschehen, denn setSize leert das Bild.
  if (welt.lage.rein >= 1 && stufe < 2) { langsam = dt > 0.045 ? langsam + 1 : Math.max(0, langsam - 1); if (langsam > 40) { langsam = 0; stufe++; welt.r.setPixelRatio(Math.max(0.75, welt.r.getPixelRatio() * 0.7)); welt.r.setSize(welt.w, welt.h, false); } }
  if (partie.auf) partie.tick(dt); if (welt.tick(dt) && offen) stelle(); nadel();
}
globalThis.landesbau = { get welt() { return welt; }, get ep() { return ep; }, get partie() { return partie; }, zeigeOrt, sprung: id => sprung(EP.find(e => e.id === id)) };
los().catch(e => { console.error(e); const l = $('laden') || document.body.appendChild(document.createElement('p')); l.id = 'laden'; l.textContent = /WebGL/i.test(e.message) ? 'Dieser Browser kann keine 3D-Grafik zeigen. Bitte ein anderes Gerät oder einen anderen Browser nehmen.' : 'Die Karte ließ sich nicht laden. Bitte die Seite neu öffnen.'; });

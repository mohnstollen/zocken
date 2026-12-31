// Knopf und Fenster „Mit Freunden fahren“
const $ = id => document.getElementById(id), app = () => window.app;
const STATE = { suche: 'Verbinde mit dem Gastgeber …', da: 'Verbunden. Tritt im Menü dem Rennen des Gastgebers bei.', weg: 'Der Gastgeber ist nicht erreichbar. Er muss das Spiel geöffnet und „Mit Freunden fahren“ eingeschaltet haben. Ich versuche es weiter.', vermittler: 'Der Vermittlungsdienst ist nicht erreichbar. Ich versuche es weiter.', blockiert: 'Es kommt keine direkte Verbindung zustande. Manche Firmen- und Mobilfunknetze blockieren das; im WLAN klappt es meist. Ich versuche es weiter.' };
const btn = document.createElement('button'), box = document.createElement('div'); btn.className = 'btn'; btn.id = 'onBtn'; box.id = 'onBox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Mit Freunden fahren'); document.body.append(btn, box);
const el = (t, text, o = {}) => Object.assign(document.createElement(t), { textContent: text }, o);
function draw() {
  const n = app().net, l = [el('h2', 'Mit Freunden fahren')];
  if (n.guest) l.push(el('p', STATE[n.state] || ''), el('button', 'Einladung verlassen und allein fahren', { className: 'btn', onclick: () => { location.hash = ''; } }));
  else if (n.code) {
    const i = el('input', '', { type: 'text', readOnly: true, value: n.url, onfocus: e => e.target.select() }); i.setAttribute('aria-label', 'Einladungslink');
    const copy = el('button', 'Link kopieren', { className: 'btn go', onclick: async () => { try { await navigator.clipboard.writeText(n.url); copy.textContent = 'Kopiert'; } catch { i.select(); } } });
    l.push(el('p', 'Schick diesen Link an deine Mitfahrer. Danach legst du wie gewohnt ein Rennen an, und sie treten bei.'), i, copy);
    if (navigator.share) l.push(el('button', 'Teilen', { className: 'btn', onclick: () => navigator.share({ title: 'Ring Frei!', text: 'Fährst du mit?', url: n.url }).catch(() => {}) }));
    l.push(el('p', n.guests.size === 1 ? '1 Mitfahrer verbunden' : `${n.guests.size} Mitfahrer verbunden`), el('small', 'Lass diesen Tab offen und das Gerät wach: Das Rennen läuft auf deinem Gerät.'), el('button', 'Online beenden', { className: 'btn', onclick: () => n.stop() }));
  } else if (n.host) l.push(el('p', 'Einladung wird erstellt …'));
  else l.push(el('p', 'Du bist Gastgeber, das Rennen läuft auf deinem Gerät. Deine Freunde öffnen nur einen Link.'), el('small', 'Die Browser verbinden sich direkt miteinander. Dabei sehen die Geräte gegenseitig ihre IP-Adresse. Den ersten Kontakt vermittelt der Dienst PeerJS.'), ...(n.err ? [el('p', n.err, { className: 'err' })] : []), el('button', 'Einladung erstellen', { className: 'btn go', onclick: () => { n.invite(); setTimeout(draw, 0); } }));
  l.push(el('button', 'Schließen', { className: 'btn', onclick: () => { box.hidden = true; } })); box.replaceChildren(...l);
}
const label = () => { const n = app().net; btn.textContent = n.guest ? (n.state === 'da' ? 'Online: verbunden' : 'Online: verbinde …') : n.code ? `Online: ${n.guests.size} dabei` : 'Mit Freunden fahren'; };
btn.onclick = () => { box.hidden = !box.hidden; draw(); };
function start() {
  const n = app().net; let last = n.state; n.watch = () => { label(); if (n.guest && n.state !== last) { last = n.state; box.hidden = n.state === 'da'; } if (!box.hidden) draw(); }; label(); if (n.guest && n.state !== 'da') { box.hidden = false; draw(); }
  setInterval(() => { const busy = !!app().game || app().editor.on; btn.hidden = busy; if (busy) box.hidden = true; }, 300);
}
start();

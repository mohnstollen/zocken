// Menüs. Jede Ansicht wird aus dem Zustand neu gezeichnet; Klicks laufen über data-a="aktion:wert".
import { fmt, esc, CAMS } from './game.js';
import { audio } from './audio.js';
const $ = id => document.getElementById(id), helm = p => `<i class="helm" style="--a:${esc(p.shirt)};--b:${esc(p.helmet || p.shirt)}"></i>`;
const MODES = { training: ['Training', 'Frei üben, mit dem Rekordfahrer als Geist'], rennen: ['Rennen', 'Eine Abfahrt gegen Familie und KI'], tour: ['Tour', 'Mehrere Strecken, am Ende zählen die Punkte'] };
const PHASE = { lobby: 'wartet auf Mitspieler', race: 'fährt gerade', results: 'im Ziel' };
const ASSIST = ['Aus', 'Leicht', 'Stark (für Kinder)'];
const chip = (a, on, label, dis) => `<button class="chip ${on ? 'on' : ''}" data-a="${a}" ${dis ? 'disabled' : ''}>${label}</button>`;
function outline(pts) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return `<svg viewBox="${a - 20} ${c - 20} ${b - a + 40} ${d - c + 40}" aria-hidden="true"><path d="M${pts.map(p => p.join(' ')).join('L')}"/></svg>`; }

export class UI {
  constructor(app) {
    this.app = app; this.view = null; this.modal = null;
    addEventListener('click', e => { const el = e.target.closest?.('[data-a]'); if (!el || el.disabled) return; const [a, ...r] = el.dataset.a.split(':'); this.act(a, r.join(':')); });
    addEventListener('input', e => { const k = e.target.dataset?.p; if (k === 'volume') app.setPref('volume', +e.target.value); });
    addEventListener('change', e => { const k = e.target.dataset?.f; if (k) app.net.send({ t: 'profile', profile: { [k]: e.target.value } }); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && this.modal && !e.repeat) { e.stopImmediatePropagation(); this.close(); } if (e.key === 'Enter' && e.target.id === 'newName') this.act('create'); }, true);
  }
  toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => el.classList.remove('on'), 3200); }
  offline(on) { clearTimeout(this.ot); if (on) this.ot = setTimeout(() => this.toast('Verbindung zum Server verloren, versuche es weiter …'), 800); }
  close() { this.modal = null; $('modal').hidden = true; $('modal').innerHTML = ''; document.body.classList.remove('modal'); }
  show(name) { this.modal = name; document.body.classList.add('modal'); $('modal').hidden = false; $('modal').innerHTML = `<div role="dialog" aria-modal="true">${this[name + 'Modal']()}</div>`; }
  pause() { if (this.modal) this.close(); else this.show('pause'); }

  act(a, v) {
    const app = this.app, net = app.net, S = p => net.send({ t: 'settings', patch: p }), P = app.prefs;
    switch (a) {
      case 'login': net.send({ t: 'login', id: v }); break;
      case 'create': { const n = $('newName')?.value.trim(); if (!n) this.toast('Bitte einen Namen eingeben.'); else net.send({ t: 'profile', create: true, profile: { name: n } }); break; }
      case 'logout': net.send({ t: 'logout' }); app.logout(); break;
      case 'delete': if (confirm(`Profil „${app.profile.name}“ wirklich löschen?`)) net.send({ t: 'delProfile' }); break;
      case 'view': this.view = v || null; this.render(true); $('ui').scrollTop = 0; break;
      case 'new': net.send({ t: 'create', settings: { mode: v } }); break;
      case 'join': net.send({ t: 'join', id: +v }); break;
      case 'leave': app.leave(); break;
      case 'board': net.send({ t: 'profile', profile: { board: v } }); break;
      case 'mode': S({ mode: v }); break; case 'track': S({ track: v }); break; case 'random': S({ track: 'zufall-' + (1 + Math.floor(Math.random() * 9999)) }); break;
      case 'tour': S({ tour: v }); break; case 'diff': S({ difficulty: v }); break; case 'bump': S({ bumping: v === '1' }); break; case 'riders': S({ riders: app.room.settings.riders + +v }); break;
      case 'ready': net.send({ t: 'ready', v: v === '1' }); break; case 'start': net.send({ t: 'start' }); break;
      case 'abort': net.send({ t: 'abort' }); this.close(); break; case 'again': app.game?.restart(); this.close(); break;
      case 'watch': app.game?.watch(); break;
      case 'options': this.show('options'); break; case 'help': this.show('help'); break; case 'close': this.close(); break;
      case 'pref': { const [k, x] = v.split('='); app.setPref(k, x === 'true' ? true : x === 'false' ? false : k === 'assist' ? +x : x); this.show('options'); if (k === 'quality') this.toast('Gilt ab der nächsten Strecke.'); break; }
      case 'rec': this.recTrack = v; this.render(true); break;
      case 'full': document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); break;
    }
    if (a !== 'full') audio.init(P.volume);
  }

  render(force) {
    const app = this.app, ui = $('ui'); if (!app.cfg) return; const racing = app.room?.phase === 'race'; if (racing) { ui.innerHTML = ''; this.html = ''; return; }
    if (!force && /^(INPUT)$/.test(document.activeElement?.tagName) && ui.contains(document.activeElement) && document.activeElement.type !== 'range') { clearTimeout(this.rt); this.rt = setTimeout(() => this.render(), 600); return; }
    const h = !app.profile ? this.login() : app.room ? app.room.phase === 'results' ? this.results() : this.lobby() : this.view === 'profil' ? this.profile() : this.view === 'zeiten' ? this.records() : this.home();
    ui.classList.toggle('wide', !!app.room); if (h !== this.html) { const top = ui.scrollTop; this.html = h; ui.innerHTML = `<div class="wrap">${h}</div>`; ui.scrollTop = top; }
  }
  logo() { return '<h1 class="logo">Kurven<span>kratzer</span></h1>'; }
  login() { const l = this.app.lobby?.profiles || []; return `${this.logo()}${l.length ? `<section><h3>Wer fährt?</h3>${l.map(p => `<button class="row" data-a="login:${p.id}">${helm(p)}<span class="g"><b>${esc(p.name)}</b><small>${p.stats.rides} Abfahrten, ${p.stats.wins} Siege</small></span></button>`).join('')}</section>` : ''}<section><h3>${l.length ? 'Neu dabei' : 'Wie heißt du?'}</h3><div class="row"><input type="text" id="newName" maxlength="16" placeholder="Dein Name" aria-label="Dein Name" autocomplete="off"><button class="btn" data-a="create">Los geht’s</button></div></section>`; }
  home() {
    const { profile: p, lobby: l } = this.app, rooms = l?.rooms || [];
    return `${this.logo()}<div class="head">${helm(p)}<b>${esc(p.name)}</b><div class="sp"></div><button class="btn" data-a="view:profil">Profil und Board</button><button class="btn" data-a="logout">Wechseln</button></div>
      ${rooms.length ? `<section><h3>Mitfahren</h3>${rooms.map(r => `<button class="row" data-a="join:${r.id}"><span class="g"><b>${MODES[r.mode][0]} von ${esc(r.host)}</b><small>${esc(r.track)}, ${PHASE[r.phase]}: ${r.players.map(esc).join(', ')}</small></span><span class="chip on">Beitreten</span></button>`).join('')}</section>` : ''}
      <section><h3>Neuer Raum</h3><div class="modes">${Object.entries(MODES).map(([k, [n, t]]) => `<button class="mode" data-a="new:${k}"><b>${n}</b>${t}</button>`).join('')}</div></section>
      <div class="chips"><button class="btn" data-a="view:zeiten">Bestzeiten</button><button class="btn" data-a="help">Steuerung</button><button class="btn" data-a="options">Optionen</button><button class="btn" data-a="full">Vollbild</button></div>`;
  }
  profile() {
    const { profile: p, cfg } = this.app; return `<div class="head"><h2>Profil und Board</h2><div class="sp"></div><button class="btn" data-a="view:">Zurück</button></div>
      <div class="set"><label for="pn">Name</label><input id="pn" type="text" maxlength="16" data-f="name" value="${esc(p.name)}"><label for="ps">Shirt und Rollen</label><input id="ps" type="color" data-f="shirt" value="${esc(p.shirt)}"><label for="ph">Helm</label><input id="ph" type="color" data-f="helmet" value="${esc(p.helmet)}"></div>
      <section><h3>Board</h3>${this.boards(p, cfg)}</section><p class="dim">${p.stats.rides} Abfahrten, ${p.stats.km.toFixed(1).replace('.', ',')} km, ${p.stats.wins} Siege, ${p.stats.tricks} Tricks</p><div><button class="btn red" data-a="delete">Profil löschen</button></div>`;
  }
  boards(p, cfg) { return `<div class="boards">${cfg.boards.map(b => `<button class="${b.id === p.board ? 'on' : ''}" data-a="board:${b.id}"><b>${esc(b.name)}</b><small>${esc(b.text)}</small></button>`).join('')}</div>`; }
  records() {
    const { cfg, records: R, profile: p } = this.app, ids = [...cfg.tracks.map(t => t.id), ...Object.keys(R).filter(k => k.startsWith('zufall-'))], id = this.recTrack || ids[0], l = R[id] || [];
    return `<div class="head"><h2>Bestzeiten</h2><div class="sp"></div><button class="btn" data-a="view:">Zurück</button></div><div class="chips">${ids.map(k => chip('rec:' + k, k === id, esc(cfg.tracks.find(t => t.id === k)?.name || k.replace('zufall-', 'Zufall ')))).join('')}</div>
      ${l.length ? `<table>${l.map((r, i) => `<tr class="${r.pid === p.id ? 'me' : ''}"><td>${i + 1}.</td><td>${esc(r.name)}</td><td class="dim">${esc(cfg.boards.find(b => b.id === r.board)?.name)}</td><td class="r">${fmt(r.time)}</td></tr>`).join('')}</table>` : '<p class="dim">Hier ist noch niemand gefahren. Die erste Zeit gehört dir.</p>'}`;
  }
  lobby() {
    const { room: r, cfg, profile: p, records } = this.app, s = r.settings, host = r.hostId === p.id, no = !host, me = r.players.find(x => x.id === p.id), rnd = s.track.startsWith('zufall-'), best = records[s.track]?.[0];
    const card = (t, a, on) => `<button class="trk ${on ? 'on' : ''}" data-a="${a}" ${no ? 'disabled' : ''}><b>${esc(t.name)}</b>${outline(t.outline)}<small>${esc(t.text)}</small><small>${(t.length / 1000).toFixed(1).replace('.', ',')} km, ${t.drop} m bergab</small></button>`;
    return `<div class="head"><h2>${MODES[s.mode][0]}</h2><div class="sp"></div><button class="btn" data-a="help">Steuerung</button><button class="btn" data-a="options">Optionen</button><button class="btn" data-a="leave">Verlassen</button></div>
      <section>${r.players.map(x => `<div class="row">${helm(x)}<span class="g"><b>${esc(x.name)}</b>${x.id === r.hostId ? ' <span class="dim">(Gastgeber)</span>' : ''}<small>${esc(cfg.boards.find(b => b.id === x.board)?.name)}</small></span>${x.id !== r.hostId ? x.ready ? '<b>Bereit</b>' : '<span class="dim">noch nicht bereit</span>' : ''}</div>`).join('')}
      ${host ? '<button class="btn go" data-a="start">Losfahren</button>' : `<button class="btn ${me?.ready ? '' : 'go'}" data-a="ready:${me?.ready ? 0 : 1}">${me?.ready ? 'Doch nicht bereit' : 'Bereit!'}</button> <span class="dim">Der Gastgeber startet.</span>`}</section>
      <div class="set"><span>Art</span><div class="chips">${Object.entries(MODES).map(([k, [n]]) => chip('mode:' + k, s.mode === k, n, no)).join('')}</div>
      ${s.mode === 'tour' ? `<span>Tour</span><div class="chips">${cfg.tours.map(t => chip('tour:' + t.id, s.tour === t.id, `${esc(t.name)} (${t.tracks.length} Strecken)`, no)).join('')}</div>` : ''}
      ${s.mode === 'training' ? '' : `<span>KI-Gegner</span><div class="chips">${Object.entries(cfg.difficulty).map(([k, d]) => chip('diff:' + k, s.difficulty === k, d.name, no)).join('')}</div><span>Fahrer insgesamt</span><div class="chips">${chip('riders:-1', false, '−', no || s.riders <= cfg.server.minRiders)}<span class="chip on">${Math.max(s.riders, r.players.length)}</span>${chip('riders:1', false, '+', no || s.riders >= cfg.server.maxRiders)}</div><span>Rempeln</span><div class="chips">${chip('bump:1', s.bumping, 'An', no)}${chip('bump:0', !s.bumping, 'Aus', no)}</div>`}</div>
      ${s.mode === 'tour' ? `<section><h3>Strecken</h3><p>${cfg.tours.find(t => t.id === s.tour).tracks.map(id => esc(cfg.tracks.find(t => t.id === id)?.name)).join(', ')}</p></section>` : `<section><h3>Strecke</h3><div class="tracks">${cfg.tracks.map(t => card(t, 'track:' + t.id, t.id === s.track)).join('')}${rnd ? card(r.track, 'random', true) : ''}</div><p style="margin-top:12px"><button class="btn" data-a="random" ${no ? 'disabled' : ''}>${rnd ? 'Neu würfeln' : 'Zufallsstrecke würfeln'}</button> <span class="dim">${best ? `Rekord: ${fmt(best.time)} von ${esc(best.name)}` : 'Noch kein Rekord'}</span></p></section>`}
      <section><h3>Dein Board</h3>${this.boards(p, cfg)}</section>`;
  }
  results() {
    const { room: r, profile: p } = this.app, R = r.results, T = r.tour, host = r.hostId === p.id, first = R.rows[0]?.total;
    return `<div class="head"><h2>${T?.done ? `${esc(T.table[0].name)} gewinnt die Tour!` : esc(R.track)}</h2></div>
      <section>${T ? `<h3>Strecke ${T.idx} von ${T.rounds.length}</h3>` : ''}<table><tr><th></th><th>Fahrer</th><th class="r">Zeit</th><th class="r">Tricks</th>${T ? '<th class="r">Punkte</th>' : ''}</tr>${R.rows.map((x, i) => `<tr class="${x.pid === p.id ? 'me' : ''}"><td>${i + 1}.</td><td>${esc(x.name)}</td><td class="r">${x.total == null ? 'nicht im Ziel' : i && !x.est ? '+' + (x.total - first).toFixed(2) : (x.est ? 'ca. ' : '') + fmt(x.total)}</td><td class="r">${x.tricks}</td>${T ? `<td class="r">${x.points}</td>` : ''}</tr>`).join('')}</table></section>
      ${T ? `<section><h3>Gesamtwertung</h3><table>${T.table.map((x, i) => `<tr class="${x.pid === p.id ? 'me' : ''}"><td>${i + 1}.</td><td>${esc(x.name)}</td><td class="r">${x.points}</td></tr>`).join('')}</table></section>` : ''}
      <div class="head">${host ? `${T && !T.done ? `<button class="btn go" data-a="start">Weiter: ${esc(T.rounds[T.idx].name)}</button>` : `<button class="btn go" data-a="start">${T ? 'Tour nochmal' : 'Nochmal'}</button>`}<button class="btn" data-a="abort">${T && !T.done ? 'Tour beenden' : 'Zur Auswahl'}</button>` : '<span class="dim">Der Gastgeber macht weiter.</span>'}<button class="btn" data-a="leave">Verlassen</button></div>`;
  }
  pauseModal() { const r = this.app.room, tr = r?.settings.mode === 'training', host = r?.hostId === this.app.profile?.id; return `<h2>Menü</h2><p class="dim">Die Abfahrt läuft weiter.</p><button class="btn go" data-a="close">Weiterfahren</button>${tr ? '<button class="btn" data-a="again">Von vorn starten</button>' : ''}<button class="btn" data-a="options">Optionen</button><button class="btn" data-a="help">Steuerung</button><button class="btn" data-a="full">Vollbild</button>${host ? '<button class="btn" data-a="abort">Für alle abbrechen</button>' : ''}<button class="btn red" data-a="leave">Raum verlassen</button>`; }
  optionsModal() {
    const P = this.app.prefs, b = (k, n) => `<span>${n}</span><div class="chips">${chip(`pref:${k}=true`, P[k], 'An')}${chip(`pref:${k}=false`, !P[k], 'Aus')}</div>`, c = (k, n, o) => `<span>${n}</span><div class="chips">${o.map(([v, l]) => chip(`pref:${k}=${v}`, P[k] === v, l)).join('')}</div>`;
    return `<h2>Optionen</h2><div class="set">${c('assist', 'Fahrhilfe', ASSIST.map((l, i) => [i, l]))}${b('autoPush', 'Selbst anschieben')}${c('cam', 'Kamera', Object.entries(CAMS))}${c('quality', 'Grafik', [['niedrig', 'Niedrig'], ['mittel', 'Mittel'], ['hoch', 'Hoch']])}<label for="vol">Lautstärke</label><input id="vol" type="range" min="0" max="1" step="0.05" value="${P.volume}" data-p="volume">${b('names', 'Namen zeigen')}${b('ghost', 'Rekord-Geist')}${b('shake', 'Kamera wackelt')}</div><p class="dim">Die Einstellungen gelten nur für dieses Gerät.</p><button class="btn go" data-a="close">Fertig</button>`;
  }
  helpModal() {
    const R = [['Lenken', '← → oder A D', 'Linker Stick'], ['Anschieben, bei Tempo ducken', '↑ oder W', 'RT'], ['Bremsen', '↓ oder S', 'LT'], ['Slide', 'Leertaste', 'RB oder X'], ['Springen, in der Luft: Trick', 'X, J oder Enter', 'A'], ['Kamera', 'C', 'Y'], ['Von vorn (Training)', 'R', 'Back'], ['Zuschauen: nächster Fahrer', 'Tab', '–'], ['Menü', 'Esc', 'Start']];
    return `<h2>Steuerung</h2><table><tr><th></th><th>Tastatur</th><th>Gamepad</th></tr>${R.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table><p><b>Slide:</b> In der Kurve halten und lenken. Wird der Balken rot, bringt Loslassen einen Schub.</p><p><b>Tricks:</b> Im Sprung noch einmal drücken. Vor der Landung fertig sein, sonst liegst du.</p><p><b>Straße:</b> Pfeile geben Schwung, Kies, Löcher und Hütchen kosten Tempo. Dicht hinter anderen fährt es sich leichter.</p><button class="btn go" data-a="close">Alles klar</button>`;
  }
}

import { audio } from './audio.js';
const $ = id => document.getElementById(id);
export const fmt = t => t == null || !Number.isFinite(t) ? '–' : `${t >= 60 ? Math.floor(t / 60) + ':' : ''}${(t % 60).toFixed(3).padStart(t >= 60 ? 6 : 5, '0')}`;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export class Hud {
  constructor(g) {
    this.g = g; $('hud').hidden = false; document.body.classList.add('racing'); this.t = 0; this.lapTxt = ''; this.timeTxt = ''; this.until = 0; $('lamps').className = ''; $('flash').className = ''; $('note').textContent = ''; $('laps').innerHTML = '';
    const tr = g.tr; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < tr.n; i++) { a = Math.min(a, tr.x[i]); b = Math.max(b, tr.x[i]); c = Math.min(c, tr.z[i]); d = Math.max(d, tr.z[i]); } const s = 320 / Math.max(b - a, d - c); this.P = (x, z) => [180 + (x - (a + b) / 2) * s, 180 + (z - (c + d) / 2) * s];
    const m = this.bg = document.createElement('canvas'); m.width = m.height = 360; const q = m.getContext('2d'); q.lineJoin = 'round'; q.beginPath(); for (let i = 0; i < tr.n; i += 2) q.lineTo(...this.P(tr.x[i], tr.z[i])); q.closePath(); q.strokeStyle = 'rgba(10,11,13,.75)'; q.lineWidth = 13; q.stroke(); q.strokeStyle = '#f3f0e8'; q.lineWidth = 5; q.stroke(); const p = this.P(tr.x[0], tr.z[0]); q.save(); q.translate(...p); q.rotate(Math.atan2(tr.tz[0], tr.tx[0])); q.fillStyle = '#d8232a'; q.fillRect(-2.5, -11, 5, 22); q.restore();
  }
  close() { $('hud').hidden = true; document.body.classList.remove('racing', 'mir'); }
  flash(b, s = '', sec = 2) { $('flash').children[0].textContent = b; $('flash').children[1].textContent = s; $('flash').className = 'on'; this.until = performance.now() + sec * 1000; }
  lamps(n, go, quiet) { if (quiet) return; const l = $('lamps'); l.className = go ? 'on go' : 'on'; [...l.children].forEach((e, i) => { e.className = i < n ? 'r' : ''; }); if (go) { setTimeout(() => { l.className = ''; }, 1600); this.flash('Los!', '', 1.2); } }
  lap(m) {
    const g = this.g; if (!g.me || m.id !== g.me.id) { if (m.rec === 1) { const e = g.cars.get(m.id); this.say(`Streckenrekord: ${e?.name} ${fmt(m.time)}`); } return; }
    if (!m.valid) this.flash(fmt(m.time), m.auto ? 'Mit Autopilot – zählt nicht als Bestzeit' : 'Runde ungültig – neben der Strecke', 3); else this.flash(fmt(m.time), m.rec === 1 ? 'STRECKENREKORD!' : m.rec ? `Platz ${m.rec} der Bestenliste` : m.fast ? 'Schnellste Runde' : m.pb ? 'Persönliche Bestzeit' : `Runde ${m.lap}`, 3.2); if (m.rec === 1 || m.fast) audio.beep(1040, 0.3); if (g.m.laps && m.lap === g.m.laps - 1) setTimeout(() => this.flash('Letzte Runde', '', 2), 3300);
  }
  say(t) { this.msg = t; this.msgT = performance.now() + 5000; }
  update(dt, T) {
    const now = performance.now(); if (this.until && now > this.until) { $('flash').className = ''; this.until = 0; } const g = this.g, me = g.me, c = (me || g.focus())?.st; if (!c) return;
    const v = (me || g.focus()).v, r = Math.min(1, c.rpm / v.redline); $('rev').firstChild.style.width = r * 100 + '%'; $('rev').className = r > 0.97 ? 'sh' : r > 0.88 ? 'hi' : ''; this.t += dt; if (this.t < 0.08) return; this.t = 0;
    $('gear').textContent = c.gear || 'R'; $('kmh').firstChild.textContent = Math.round(Math.abs(c.vx) * 3.6); document.body.classList.toggle('mir', !!g.mirror?.visible);
    const row = g.order.find(o => o[0] === (me || g.focus()).id), go = T >= g.m.startAt; let time = null; if (me && go && g.lapStart != null) time = (T - g.lapStart) / 1000; if (g.replay) time = Math.max(0, T - g.m.startAt) / 1000;
    this.lapTxt = g.m.laps ? `${Math.min(g.m.laps, (row?.[1] || 0) + 1)}/${g.m.laps}` : `R ${(row?.[1] || 0) + 1}`; $('lap').textContent = (g.m.laps ? 'Runde ' : '') + this.lapTxt; this.timeTxt = time == null ? '0:00.0' : `${Math.floor(time / 60)}:${(time % 60).toFixed(1).padStart(4, '0')}`; $('time').textContent = this.timeTxt;
    const ref = g.bestTrace || g.ghostDelta; let d = null; if (ref && time > 1 && ref[c.i]) d = time - ref[c.i]; g.delta = d; $('delta').textContent = d == null ? '' : (d > 0 ? '+' : '−') + Math.abs(d).toFixed(2); $('delta').className = d > 0 ? 'p' : 'm';
    const L = row ? [row[3] && `Letzte ${fmt(row[3])}`, row[4] && `Beste <b>${fmt(row[4])}</b>`, g.m.ghost && `Rekord ${fmt(g.m.ghost.time)} <small>${esc(g.m.ghost.name)}</small>`, me && row[8] !== 1 && go && `<span style="color:#ff8a86">${row[8] === 2 ? 'Runde mit Autopilot' : 'Runde ungültig'}</span>`].filter(Boolean).join('<br>') : ''; if (L !== this.L) { this.L = L; $('laps').innerHTML = L; }
    $('corner').textContent = g.tr.cornerAt(c.s) || ''; this.tower(); this.map();
    const n = $('note'); let txt = '', bad = false; if (g.wrong > 0.8) { txt = 'FALSCHE RICHTUNG'; bad = true; } else if (this.msgT > now) txt = this.msg; else if (!me && !g.replay) txt = `Zuschauer: ${g.focus()?.name || ''} – Tab: anderes Auto, C: Kamera`; else if (me && !go && g.m.mode !== 'training') txt = `Startplatz ${me.grid}`; n.textContent = txt; n.className = bad ? 'bad' : '';
  }
  tower() {
    const g = this.g, o = g.order, tr = g.tr; if (!o.length) return; const mi = o.findIndex(r => r[0] === (g.me || g.focus())?.id), tra = g.m.mode === 'training', max = innerHeight < 520 ? 6 : 12; let from = mi < max - 2 ? 0 : Math.min(o.length - max + 1, mi - max + 4), idx = o.map((_, i) => i); if (o.length > max) idx = from > 0 ? [0, ...idx.slice(from, from + max - 1)] : idx.slice(0, max);
    const lead = o[0]; const h = idx.map(i => { const r = o[i], e = g.cars.get(r[0]); if (!e) return ''; let gap = ''; if (tra) gap = r[4] ? fmt(r[4]) : '–'; else if (r[5]) gap = '🏁'; else if (i) { const d = lead[2] - r[2]; gap = d > tr.length ? `+${Math.floor(d / tr.length)} R` : `+${(d / Math.max(18, Math.abs(e.st.vx), 35)).toFixed(1)}`; } return `<li class="${e === g.me ? 'me' : e.pid ? 'hu' : ''}"><b>${i + 1}</b><s style="background:${e.color}"></s><span>${esc(e.name)}</span><em>${gap}</em></li>`; }).join(''); if (h !== this.th) { this.th = h; $('tower').innerHTML = h; }
  }
  map() { const c = $('map').getContext('2d'), g = this.g; c.clearRect(0, 0, 360, 360); c.drawImage(this.bg, 0, 0); const f = g.me || g.focus(); for (const e of [...g.cars.values()].sort((a, b) => (a === f) - (b === f) || !!a.pid - !!b.pid)) { const [x, y] = this.P(e.st.x, e.st.z); c.beginPath(); c.arc(x, y, e === f ? 11 : 7, 0, 7); c.fillStyle = e === f ? '#ffd400' : e.color; c.fill(); c.lineWidth = 2.5; c.strokeStyle = e.pid ? '#fff' : '#14161a'; c.stroke(); } }
}

// Replay: zeichnet alle Autos auf und spielt das Rennen in derselben 3D-Welt wieder ab
import { sync } from '/shared/physics.js';
const HZ = 12, MAX = 40 * 60 * HZ, F = ['x', 'z', 'h', 'vx', 'vy', 'r', 'steer', 'thr', 'brk', 'gear', 'rpm', 'prog', 'off', 'i'], N = F.length, STEP = new Set(['gear', 'i']), SPEED = [0.25, 0.5, 1, 2, 4];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), mmss = s => `${s < 0 ? '−' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s) % 60)).padStart(2, '0')}`;

// ---------- Speicher im Browser (IndexedDB), sonst nur im Arbeitsspeicher ----------
const db = () => new Promise((ok, no) => { const r = indexedDB.open('ringfrei-replays', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kopf', { keyPath: 'id' }); r.result.createObjectStore('daten'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, fn) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction(['kopf', 'daten'], mode), r = fn(t.objectStore('kopf'), t.objectStore('daten')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };

export default api => {
  const { app, esc } = api; let rec = null, last = null, heads = [], play = null;
  const load = async () => { try { heads = (await tx('readonly', k => k.getAll())).sort((a, b) => b.id - a.id); } catch { heads = last ? [last.head] : []; } api.refresh(); }; load();

  // ---------- Aufnahme ----------
  class Rec {
    constructor(g) { this.g = g; this.n = 0; this.cap = 1024; this.t = new Float64Array(this.cap); this.cars = new Map(); this.rows = []; this.next = -Infinity; }
    grow() { const cap = this.cap * 2, big = (a, k) => { const b = new a.constructor(cap * k).fill(NaN); b.set(a); return b; }; this.t = big(this.t, 1); for (const c of this.cars.values()) c.d = big(c.d, N); this.cap = cap; }
    trim() { const h = this.n >> 1; this.t.copyWithin(0, h, this.n); for (const c of this.cars.values()) { c.d.copyWithin(0, h * N, this.n * N); c.d.fill(NaN, (this.n - h) * N); } this.n -= h; const t0 = this.t[0], k = this.rows.findLastIndex(r => r[0] <= t0); if (k > 0) this.rows.splice(0, k); }
    add(T) {
      const t = T - this.g.m.startAt; if (t < -3500 || t < this.next) return; this.next = t + 1000 / HZ - 4; if (this.n >= MAX) this.trim(); if (this.n >= this.cap) this.grow(); const o = this.n * N; this.t[this.n++] = t;
      for (const e of this.g.cars.values()) { let c = this.cars.get(e.id); if (!c) this.cars.set(e.id, c = { car: { id: e.id, pid: e.pid, name: e.name, number: e.number, vid: e.vid, color: e.color, color2: e.color2, ads: e.ads, grid: e.grid, setup: e.setup }, d: new Float32Array(this.cap * N).fill(NaN) }); F.forEach((k, q) => { c.d[o + q] = e.st[k] ?? 0; }); }
    }
    finish() {
      const m = this.g.m, n = this.n; if (n < HZ * 10 || this.t[n - 1] < 8000) return null; const id = Date.now(), mine = this.g.m.me ?? this.g.focusId;
      return { head: { id, track: m.track, rev: this.g.meta.rev || 0, trackName: this.g.meta.name, class: m.class, mode: m.mode, time: m.time, wet: m.wet, laps: m.laps, me: mine, sec: Math.round((this.t[n - 1] - this.t[0]) / 1000), drivers: this.cars.size }, data: { t: this.t.slice(0, n), rows: this.rows, cars: [...this.cars.values()].map(c => ({ car: c.car, d: c.d.slice(0, n * N) })) } };
    }
  }
  const keep = async r => { last = r; try { await tx('readwrite', (k, d) => { k.put(r.head); d.put(r.data, r.head.id); }); const all = (await tx('readonly', k => k.getAll())).sort((a, b) => b.id - a.id).slice(api.settings.anzahl); if (all.length) await tx('readwrite', (k, d) => { for (const h of all) { k.delete(h.id); d.delete(h.id); } }); } catch (e) { console.warn('Replay nur bis zum Neuladen verfügbar:', e); } load(); };
  api.on('start', g => { rec = g.replay ? null : new Rec(g); if (g.replay && play) play.ready(g); });
  api.on('frame', (g, dt, T) => { if (rec?.g === g) rec.add(T); else if (play && g.replay === play) play.draw(); });
  api.on('timing', (rows, g) => { if (rec?.g === g) rec.rows.push([g.net.time() - g.m.startAt, rows]); });
  api.on('end', g => { if (play && g.replay === play) { play.gone(); play = null; } if (rec?.g === g) { const r = rec.finish(); rec = null; if (r) keep(r); } });

  // ---------- Wiedergabe ----------
  class Player {
    constructor(r) { this.h = r.head; this.D = r.data; this.t0 = r.data.t[0]; this.t1 = r.data.t[r.data.t.length - 1]; this.now = this.t0; this.speed = 1; this.playing = true; this.k = 0; this.net = { time: () => this.now, send() {} }; }
    get rate() { return this.playing ? this.speed : 0; }
    msg() { const snap = c => { for (let k = 0; k < this.D.t.length; k++) { const o = k * N, d = c.d; if (!Number.isNaN(d[o])) return [c.car.id, ...d.slice(o, o + 13), 0]; } return [c.car.id, ...Array(14).fill(0)]; }; const h = this.h; return { t: 'race', mode: h.mode, track: h.track, class: h.class, laps: h.laps, wet: h.wet, time: h.time, collisions: false, startAt: 0, me: null, ghost: null, cars: this.D.cars.map(c => ({ ...c.car, st: snap(c) })) }; }
    tick(g, dt) {
      if (this.playing) { this.now += dt * 1000 * this.speed; if (this.now >= this.t1) { this.now = this.t1; this.playing = false; } }
      const T = this.D.t, t = this.now; if (T[this.k] > t) this.k = 0; if (T[Math.min(T.length - 1, this.k + 50)] < t) { let a = 0, b = T.length - 1; while (a < b) { const m = (a + b + 1) >> 1; T[m] <= t ? a = m : b = m - 1; } this.k = a; } while (this.k < T.length - 2 && T[this.k + 1] <= t) this.k++;
      const k = this.k, l = Math.min(T.length - 1, k + 1), u = clamp((t - T[k]) / Math.max(1, T[l] - T[k]), 0, 1), v = {};
      for (const c of this.D.cars) {
        const e = g.cars.get(c.car.id); if (!e) continue; const s = e.st, A = k * N, d = c.d; let B = l * N; if (Number.isNaN(d[A])) { s.x = s.z = 1e6; s.vx = 0; continue; } if (Number.isNaN(d[B]) || Math.hypot(d[B] - d[A], d[B + 1] - d[A + 1]) > 14) B = A; // Sprung: nicht dazwischen zeichnen
        F.forEach((f, q) => { const a = d[A + q], b = d[B + q]; v[f] = STEP.has(f) ? (u < 0.5 ? a : b) : f === 'h' ? a + wrap(b - a) * u : a + (b - a) * u; }); const ax = B > A ? (d[B + 3] - d[A + 3]) / Math.max(0.01, (T[l] - T[k]) / 1000) : 0; Object.assign(s, v); s.ax = clamp(ax, -40, 20); s.ay = v.vx * v.r; sync(s, g.tr); s.prog = v.prog;
        s.slip = clamp(Math.abs(s.vy) / 2.6 - 0.55, 0, 1); s.surf = s.off > 0.3 ? (s.lat > 0 ? g.tr.sr : g.tr.sl)[s.i] : 'r';
      }
      const R = this.D.rows; let q = R.length - 1; while (q > 0 && R[q][0] > t) q--; if (R[q]) g.order = R[q][1];
    }
    seek(t) { this.now = clamp(t, this.t0, this.t1); const g = this.g; if (g) { g.camSnap = true; g.lamps = this.now >= 0 ? 'go' : null; document.getElementById('lamps').className = ''; } }
    toggle() { if (!this.playing && this.now >= this.t1) this.seek(this.t0); this.playing = !this.playing; }
    ready(g) {
      this.g = g; g.focusId = this.h.me; if (!g.cars.has(g.focusId)) g.focusId = g.cars.keys().next().value; this.back = app.prefs.cam; document.body.classList.add('replay'); const b = this.bar = api.hud('leiste');
      b.innerHTML = `<button data-r="play" aria-label="Abspielen oder Pause"></button><span class="t"></span><input type="range" min="0" max="1000" value="0" aria-label="Zeitpunkt"><button data-r="speed" aria-label="Tempo"></button><button data-r="cam">Kamera</button><button data-r="car"></button><button data-r="close">Schließen</button>`; [this.bPlay, this.bT, this.bS, this.bV, , this.bC] = b.children;
      b.onclick = e => { const a = e.target.closest('button')?.dataset.r; e.target.blur(); if (a === 'play') this.toggle(); if (a === 'speed') this.speed = SPEED[(SPEED.indexOf(this.speed) + 1) % SPEED.length]; if (a === 'cam') g.nextCam(); if (a === 'car') g.nextFocus(); if (a === 'close') this.close(); }; this.bS.oninput = () => { this.drag = true; this.seek(this.t0 + this.bS.value / 1000 * (this.t1 - this.t0)); }; this.bS.onchange = () => { this.drag = false; this.bS.blur(); };
    }
    draw() { const set = (e, t) => { if (e.textContent !== t) e.textContent = t; }; set(this.bPlay, this.playing ? '❚❚' : '▶'); set(this.bT, `${mmss(this.now / 1000)} / ${mmss(this.t1 / 1000)}`); set(this.bV, `${String(this.speed).replace('.', ',')}×`); set(this.bC, this.g.focus()?.name || 'Auto'); if (!this.drag) this.bS.value = (this.now - this.t0) / (this.t1 - this.t0) * 1000; }
    gone() { document.body.classList.remove('replay'); this.bar?.remove(); }
    close() { document.body.classList.remove('replay'); app.endGame(); app.ui.render(); }
  }
  const watch = async id => {
    const h = id === last?.head.id ? last.head : heads.find(q => q.id === id); if (!h) return; api.closeModal(); const t = app.cfg.tracks[h.track]; if (!t || (t.rev || 0) !== h.rev) return api.toast('Diese Strecke gibt es so nicht mehr.');
    let data = id === last?.head.id ? last.data : null; if (!data) try { data = await tx('readonly', (_, d) => d.get(id)); } catch { /* unten */ } if (!data) return api.toast('Diese Aufnahme ist nicht mehr da.'); if (app.game) return; data.cars = data.cars.filter(c => app.cfg.vehicles.some(v => v.id === c.car.vid)); if (!data.cars.length) return api.toast('Die Autos dieser Aufnahme gibt es nicht mehr.');
    play = new Player({ head: h, data }); app.startGame(play.msg(), play);
  };
  const MODE = { training: 'Training', rennen: 'Rennen', meisterschaft: 'Meisterschaft' };
  const list = () => { api.modal(`<h2>Replays</h2>${heads.map(h => `<div class="row"><span class="g"><b>${esc(h.trackName)}</b><small>${MODE[h.mode]}, ${esc(app.cfg.classes[h.class]?.name || h.class)}, ${h.drivers} ${h.drivers === 1 ? 'Auto' : 'Autos'}, ${mmss(h.sec)} min, ${new Date(h.id).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}</small></span><button class="btn sm red" data-del="${h.id}">Löschen</button><button class="btn" data-see="${h.id}">Ansehen</button></div>`).join('')}<button class="btn go" data-a="closeModal">Fertig</button>`);
    for (const b of document.querySelectorAll('#modal [data-see]')) b.onclick = () => watch(+b.dataset.see); for (const b of document.querySelectorAll('#modal [data-del]')) b.onclick = async () => { const id = +b.dataset.del; await tx('readwrite', (k, d) => { k.delete(id); d.delete(id); }).catch(() => {}); if (last?.head.id === id) last = null; heads = heads.filter(h => h.id !== id); api.refresh(); heads.length ? list() : api.closeModal(); }; };
  api.action('results', 'Replay ansehen', '', () => watch(last.head.id), () => !!last);
  api.action(['home', 'room'], 'Replays', 'Gefahrene Rennen noch einmal ansehen', list, () => heads.length > 0);
  const only = f => g => { if (play && g.replay === play) f(); };
  api.key('Space', 'Replay: Pause', only(() => play.toggle())); api.key('ArrowLeft', 'Replay: 5 Sekunden zurück', only(() => play.seek(play.now - 5000))); api.key('ArrowRight', 'Replay: 5 Sekunden vor', only(() => play.seek(play.now + 5000)));
  api.cleanup(() => { if (play && app.game?.replay === play) play.close(); });
  api.css(`.replay #touch{display:none!important}.plug-replay.leiste{pointer-events:auto;position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(760px,calc(100vw - 28px));display:flex;gap:8px;align-items:center;background:rgba(20,22,26,.9);padding:8px 10px;text-shadow:none;z-index:2}.plug-replay button{background:var(--tar3);border:2px solid var(--line);border-radius:3px;color:var(--paper);font:700 17px "Barlow Condensed",sans-serif;padding:6px 10px;min-height:42px;min-width:44px;cursor:pointer;white-space:nowrap;max-width:150px;overflow:hidden;text-overflow:ellipsis}.plug-replay button:hover{border-color:var(--flag)}.plug-replay input{flex:1;min-width:90px}.plug-replay .t{font-variant-numeric:tabular-nums;min-width:96px;text-align:center}.replay #dash,.replay #laps,.replay .plug-hud-display.tele{bottom:84px!important}@media (max-width:620px){.plug-replay.leiste{flex-wrap:wrap;justify-content:center}.plug-replay input{flex-basis:100%;order:-1}.replay #dash{bottom:180px!important}}`);
};

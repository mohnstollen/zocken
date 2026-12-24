// Streckeneditor: Punkte auf der Karte ziehen, der Kurs entsteht live. Gebaut wird beim Speichern auf dem Server.
import { layout, cleanSpec, randomPoints, lapsFor, TEMPLATES, LAND, HILLS, RUNOFF, LIMIT } from '/shared/build.js';
import { esc } from './hud.js';
const $ = id => document.getElementById(id), GROUND = { wald: '#2c4a2a', felder: '#5b6b35', stadt: '#4b4f55', kueste: '#4c6a45' };
const fresh = classes => cleanSpec({ name: '', pts: TEMPLATES.kurvig.pts, half: 6, land: 'wald', hills: 'huegel', runoff: 'kies', seed: 1 + Math.floor(Math.random() * 9999), classes }, null);

export class Editor {
  constructor(app) {
    this.app = app; this.on = false; this.el = $('editor'); this.cv = $('edMap'); this.pf = $('edProfile'); this.side = $('edSide'); this.pt = new Map(); this.v = { x: 0, z: 0, k: 0.5 };
    const c = this.cv; c.addEventListener('pointerdown', e => this.down(e)); c.addEventListener('pointermove', e => this.move(e)); for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, e => this.up(e));
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * 0.0012), e.offsetX, e.offsetY); }, { passive: false });
    this.pf.addEventListener('pointerdown', e => { const k = this.pfHit(e); if (k < 0) return; this.pf.setPointerCapture(e.pointerId); this.sel = k; this.pfDrag = true; this.panel(); this.pfMove(e); }); this.pf.addEventListener('pointermove', e => { if (this.pfDrag) this.pfMove(e); }); for (const t of ['pointerup', 'pointercancel']) this.pf.addEventListener(t, () => { if (this.pfDrag) { this.pfDrag = false; this.commit(); } });
    this.el.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b && !b.disabled) { const [a, ...p] = b.dataset.e.split(':'); this['do_' + a](...p); } });
    this.side.addEventListener('input', e => this.field(e.target, false)); this.side.addEventListener('change', e => this.field(e.target, true));
    addEventListener('resize', () => this.on && this.draw());
    addEventListener('keydown', e => { if (!this.on || /^(INPUT|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range') return; if (e.code === 'Delete' || e.code === 'Backspace') { e.preventDefault(); this.do_del(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? this.do_redo() : this.do_undo(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); this.do_redo(); } });
    addEventListener('beforeunload', e => { if (this.on && this.dirty) e.preventDefault(); });
  }
  open(spec, id = null, note = '') {
    this.s = spec ? structuredClone(spec) : fresh(['gt3', 'kompakt', 'trabant'].filter(c => this.app.cfg.classes[c])); this.id = id; this.note = note; this.on = true; this.el.hidden = false; this.sel = -1; this.busy = false; this.hist = [JSON.stringify(this.s)]; this.hi = 0; this.saved = id ? this.hist[0] : ''; this.calc(); this.panel(); this.do_fit();
  }
  close() { this.on = false; this.el.hidden = true; this.pt.clear(); this.app.ui.render(); }
  get dirty() { return this.saved !== JSON.stringify(this.s) && this.hist.length > 1; }
  // ---------- Zustand ----------
  calc() { this.L = layout(this.s); }
  commit() { const j = JSON.stringify(this.s); if (j !== this.hist[this.hi]) { this.hist.length = this.hi + 1; this.hist.push(j); if (this.hist.length > 100) this.hist.shift(); this.hi = this.hist.length - 1; } this.panel(); }
  restore() { this.s = JSON.parse(this.hist[this.hi]); if (this.sel >= this.s.pts.length) this.sel = -1; this.calc(); this.panel(); this.draw(); }
  change() { this.calc(); this.draw(); this.status(); }
  do_undo() { if (this.hi > 0) { this.hi--; this.restore(); } }
  do_redo() { if (this.hi < this.hist.length - 1) { this.hi++; this.restore(); } }
  do_del() { if (this.sel < 0) return; if (this.s.pts.length <= 4) return this.app.ui.toast('Vier Punkte müssen bleiben.'); this.s.pts.splice(this.sel, 1); this.sel = -1; this.change(); this.commit(); }
  do_start() { const k = this.sel; if (k < 1) return; this.s.pts = [...this.s.pts.slice(k), ...this.s.pts.slice(0, k)]; this.sel = 0; this.change(); this.commit(); }
  do_turn() { const p = this.s.pts; this.s.pts = [p[0], ...p.slice(1).reverse()]; this.sel = -1; this.change(); this.commit(); }
  do_tpl(k) { this.s.pts = k === 'zufall' ? randomPoints() : TEMPLATES[k].pts.map(p => [p[0], p[1], 0]); this.sel = -1; this.change(); this.commit(); this.do_fit(); }
  do_set(k, v) { this.s[k] = v; this.change(); this.commit(); }
  do_cls(c) { const l = this.s.classes, i = l.indexOf(c); i < 0 ? l.push(c) : l.splice(i, 1); this.commit(); }
  do_fit() { const p = this.L.pts.length ? this.L.pts : this.s.pts, X = p.map(q => q[0]), Z = p.map(q => q[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Z), d = Math.max(...Z), r = this.cv.getBoundingClientRect(); this.v = { x: (a + b) / 2, z: (c + d) / 2, k: Math.min(r.width / (b - a + 160), (r.height - 70) / (d - c + 60)) }; this.v.z -= 24 / this.v.k; this.draw(); } // oben Platz für die Knöpfe
  do_in() { const r = this.cv.getBoundingClientRect(); this.zoom(1.35, r.width / 2, r.height / 2); }
  do_out() { const r = this.cv.getBoundingClientRect(); this.zoom(1 / 1.35, r.width / 2, r.height / 2); }
  do_close() { this.dirty ? this.app.ui.ask('Änderungen verwerfen?', 'Verwerfen', () => this.close()) : this.close(); }
  do_save(test) {
    if (this.busy) return; const u = this.app.ui; if (!this.s.name.trim()) { $('edName').focus(); return u.toast('Bitte erst einen Namen eingeben.'); } if (!this.L.ok) { const b = this.L.problems.find(q => q.i >= 0); if (b) { this.v.x = this.L.pts[b.i][0]; this.v.z = this.L.pts[b.i][1]; this.draw(); } return u.toast(this.L.problems[0].msg); } if (!this.s.classes.length) return u.toast('Mindestens eine Klasse auswählen.');
    this.busy = true; this.test = test === '1'; this.sent = JSON.stringify(this.s); if (this.test && this.id && !this.dirty && this.saved) return this.savedAs(this.id); this.panel(); this.app.net.send({ t: 'saveTrack', id: this.id, spec: this.s });
  }
  savedAs(id) {
    this.busy = false; this.id = id; this.saved = this.sent; this.note = ''; if (!this.on) return; this.panel();
    if (this.test) { const cls = this.s.classes[0]; this.close(); this.app.net.send({ t: 'create', settings: { mode: 'training', track: id, class: cls } }); this.app.net.send({ t: 'start' }); } else this.app.ui.toast('Strecke gespeichert.');
  }
  failed() { this.busy = false; if (this.on) this.panel(); }
  // ---------- Bedienfeld ----------
  field(t, done) {
    const k = t.dataset.f; if (!k) return; const p = this.s.pts[this.sel];
    if (k === 'name') this.s.name = t.value; else if (k === 'half') this.s.half = +t.value / 2; else if (k === 'h' && p) p[2] = +t.value; else if (k === 'corner' && p) { p.length = 3; if (t.value.trim()) p.push(t.value.trim()); }
    const o = t.dataset.o; if (o) $(o).textContent = (+t.value).toFixed(k === 'half' ? 1 : 0).replace('.', ',') + ' m'; if (k !== 'name') this.change(); if (done) this.commit();
  }
  chips(k, o) { return `<div class="chips">${Object.entries(o).map(([v, l]) => `<button class="chip ${this.s[k] === v ? 'on' : ''}" data-e="set:${k}:${v}">${l}</button>`).join('')}</div>`; }
  panel() {
    const s = this.s, p = s.pts[this.sel], C = this.app.cfg.classes, f = document.activeElement?.id, y = this.side.scrollTop;
    const h = `<input type="text" id="edName" data-f="name" maxlength="24" placeholder="Name der Strecke" aria-label="Name der Strecke" value="${esc(s.name)}">${this.note ? `<p class="dim">${esc(this.note)}</p>` : ''}<div id="edStat"></div>
    <section><h3>${p ? (this.sel ? `Punkt ${this.sel + 1}` : 'Start und Ziel') : 'Punkt'}</h3>${p ? `<div class="set"><label>Höhe</label><div class="val"><input type="range" min="${LIMIT.h[0]}" max="${LIMIT.h[1]}" step="1" value="${p[2]}" data-f="h" data-o="edH" id="edHr" aria-label="Höhe"><b id="edH">${p[2].toFixed(0)} m</b></div><label>Kurvenname</label><input type="text" id="edCorner" data-f="corner" maxlength="24" value="${esc(p[3] || '')}" aria-label="Kurvenname"></div><div class="chips" style="margin-top:10px"><button class="chip" data-e="del">Punkt löschen</button>${this.sel ? '<button class="chip" data-e="start">Start hierher</button>' : ''}</div>` : '<p class="dim">Punkt antippen, um Höhe und Namen einzustellen. Auf die Strecke tippen setzt einen neuen Punkt, freie Fläche ziehen verschiebt die Karte.</p>'}</section>
    <section><h3>Strecke</h3><div class="set"><label>Breite</label><div class="val"><input type="range" min="9" max="16" step="0.5" value="${s.half * 2}" data-f="half" data-o="edW" id="edWr" aria-label="Breite"><b id="edW">${(s.half * 2).toFixed(1).replace('.', ',')} m</b></div><label>Auslauf</label>${this.chips('runoff', RUNOFF)}<label>Landschaft</label>${this.chips('land', LAND)}<label>Umland</label>${this.chips('hills', HILLS)}</div><div class="chips" style="margin-top:10px"><button class="chip" data-e="turn">Fahrtrichtung umdrehen</button></div></section>
    <section><h3>Klassen</h3><div class="chips">${Object.entries(C).map(([k, c]) => `<button class="chip ${s.classes.includes(k) ? 'on' : ''}" data-e="cls:${k}">${esc(c.name)}</button>`).join('')}</div></section>
    <section><h3>Vorlage</h3><div class="chips">${Object.entries(TEMPLATES).map(([k, t]) => `<button class="chip" data-e="tpl:${k}">${t.name}</button>`).join('')}<button class="chip" data-e="tpl:zufall">Zufall</button></div></section>`;
    this.side.innerHTML = h; this.side.scrollTop = y; if (f && this.side.contains($(f))) $(f).focus({ preventScroll: true }); this.status();
    for (const b of this.el.querySelectorAll('[data-e^=save]')) b.disabled = this.busy; $('edUndo').disabled = !this.hi; $('edRedo').disabled = this.hi >= this.hist.length - 1; $('edBusy').textContent = this.busy ? 'Strecke wird gebaut …' : '';
  }
  status() {
    const L = this.L, e = $('edStat'); if (!e) return; const n = L.length ? lapsFor(L.length).normal : 0;
    e.innerHTML = (L.length ? `<p><b>${(L.length / 1000).toFixed(2).replace('.', ',')} km</b>, engste Kurve ${Math.round(L.minR)} m, steilste Stelle ${Math.round(L.grade * 100)} %, normal ${n} ${n === 1 ? 'Runde' : 'Runden'}</p>` : '') + [...new Set(L.problems.map(q => q.msg))].map(m => `<p class="err">${m}</p>`).join('');
  }
  // ---------- Karte ----------
  X(x) { return (x - this.v.x) * this.v.k + this.w / 2; } Y(z) { return (z - this.v.z) * this.v.k + this.h / 2; }
  world(e) { const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left - r.width / 2) / this.v.k + this.v.x, (e.clientY - r.top - r.height / 2) / this.v.k + this.v.z]; }
  zoom(f, px, py) { const v = this.v, r = this.cv.getBoundingClientRect(), k = Math.min(6, Math.max(0.04, v.k * f)), x = (px - r.width / 2) / v.k + v.x, z = (py - r.height / 2) / v.k + v.z; v.x = x - (px - r.width / 2) / k; v.z = z - (py - r.height / 2) / k; v.k = k; this.draw(); }
  hit(e) { const [x, z] = this.world(e), R = (e.pointerType === 'touch' ? 26 : 15) / this.v.k; let b = -1, m = R; this.s.pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < m) { m = d; b = i; } }); return b; }
  down(e) {
    this.cv.setPointerCapture(e.pointerId); this.pt.set(e.pointerId, [e.clientX, e.clientY]); if (this.pt.size === 2) { if (this.drag?.k != null) { this.s = JSON.parse(this.hist[this.hi]); this.sel = -1; this.calc(); } this.drag = null; const [a, b] = [...this.pt.values()]; this.pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); return; } if (this.pt.size > 2 || e.button) return;
    document.activeElement?.blur?.(); let k = this.hit(e); const [x, z] = this.world(e);
    if (k < 0 && this.L.pts.length && this.s.pts.length < LIMIT.pts) { // auf der Fahrbahn: neuen Punkt einfügen
      let b = 0, m = 1e9; this.L.pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < m) { m = d; b = i; } });
      if (m < Math.max(this.s.half, 11 / this.v.k)) { let q = 0; while (q + 1 < this.L.at.length && this.L.at[q + 1] <= b) q++; const y = Math.round(this.L.ys[b]); this.s.pts.splice(q + 1, 0, [Math.round(x), Math.round(z), Math.min(LIMIT.h[1], Math.max(0, y))]); k = q + 1; this.calc(); }
    }
    this.sel = k; const p = this.s.pts[k]; this.drag = k < 0 ? { x: e.clientX, y: e.clientY } : { k, dx: p[0] - x, dz: p[1] - z }; this.draw();
  }
  move(e) {
    if (!this.pt.has(e.pointerId)) { this.cv.style.cursor = this.hit(e) >= 0 ? 'grab' : ''; return; } this.pt.set(e.pointerId, [e.clientX, e.clientY]);
    if (this.pt.size === 2) { const [a, b] = [...this.pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = this.cv.getBoundingClientRect(); this.zoom(d / (this.pinch || d), (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); this.pinch = d; return; }
    const D = this.drag; if (!D) return; if (D.k == null) { this.v.x -= (e.clientX - D.x) / this.v.k; this.v.z -= (e.clientY - D.y) / this.v.k; D.x = e.clientX; D.y = e.clientY; this.draw(); return; }
    const [x, z] = this.world(e), p = this.s.pts[D.k], c = v => Math.max(-LIMIT.xy, Math.min(LIMIT.xy, Math.round(v))); p[0] = c(x + D.dx); p[1] = c(z + D.dz); if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; if (this.on) this.change(); });
  }
  up(e) { this.pt.delete(e.pointerId); if (this.drag) { const d = this.drag; this.drag = null; if (d.k != null) this.calc(); this.commit(); this.draw(); } }
  fitCanvas(c) { const r = c.getBoundingClientRect(), q = Math.min(2, devicePixelRatio); if (c.width !== Math.round(r.width * q) || c.height !== Math.round(r.height * q)) { c.width = Math.round(r.width * q); c.height = Math.round(r.height * q); } const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); return [g, r.width, r.height]; }
  draw() {
    const [g, w, h] = this.fitCanvas(this.cv), k = this.v.k, L = this.L, s = this.s; this.w = w; this.h = h; g.fillStyle = GROUND[s.land]; g.fillRect(0, 0, w, h);
    if (s.land === 'kueste' && L.pts.length) { const y = this.Y(Math.max(...L.pts.map(p => p[1])) + 75); if (y < h) { g.fillStyle = '#1d5f80'; g.fillRect(0, y, w, h - y); } }
    const st = k > 0.35 ? 100 : k > 0.09 ? 500 : 1000; g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; g.beginPath(); for (let x = Math.ceil((this.v.x - w / 2 / k) / st) * st; this.X(x) < w; x += st) { g.moveTo(this.X(x), 0); g.lineTo(this.X(x), h); } for (let z = Math.ceil((this.v.z - h / 2 / k) / st) * st; this.Y(z) < h; z += st) { g.moveTo(0, this.Y(z)); g.lineTo(w, this.Y(z)); } g.stroke();
    if (L.pts.length) {
      const path = () => { g.beginPath(); for (const p of L.pts) g.lineTo(this.X(p[0]), this.Y(p[1])); g.closePath(); }; g.lineJoin = 'round'; const W = Math.max(3, 2 * s.half * k), out = { gras: '#5f8a3f', kies: '#cbb48a', asphalt: '#7d8086', mauer: '#c9c9c4' }[s.runoff];
      path(); g.strokeStyle = out; g.lineWidth = W + 2 * k * (s.runoff === 'mauer' ? 3 : 9) + 2; g.stroke(); path(); g.strokeStyle = '#f3f0e8'; g.lineWidth = W + 3; g.stroke(); path(); g.strokeStyle = '#3a3d43'; g.lineWidth = W; g.stroke();
      g.fillStyle = '#ffd400'; const m = Math.max(6, Math.round(70 / k / L.ds)); for (let i = Math.floor(m / 2); i < L.n; i += m) { const p = L.pts[i], a = Math.atan2(L.tan[i][1], L.tan[i][0]); g.save(); g.translate(this.X(p[0]), this.Y(p[1])); g.rotate(a); g.beginPath(); g.moveTo(5, 0); g.lineTo(-4, 4); g.lineTo(-4, -4); g.fill(); g.restore(); }
      const a = Math.atan2(L.tan[0][1], L.tan[0][0]); g.save(); g.translate(this.X(L.pts[0][0]), this.Y(L.pts[0][1])); g.rotate(a); const H = W + 14, n = 8; for (let i = 0; i < n; i++) for (const c of [0, 1]) { g.fillStyle = (i + c) % 2 ? '#111' : '#fff'; g.fillRect(-4 + c * 4, -H / 2 + i * H / n, 4, H / n); } g.restore();
      for (const b of L.problems) if (b.i >= 0) { g.strokeStyle = '#ff3b30'; g.lineWidth = 4; g.beginPath(); g.arc(this.X(L.pts[b.i][0]), this.Y(L.pts[b.i][1]), Math.max(20, W), 0, 7); g.stroke(); }
    }
    g.font = '700 16px "Barlow Condensed",sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
    s.pts.forEach((p, i) => { const x = this.X(p[0]), y = this.Y(p[1]), on = i === this.sel; g.beginPath(); g.arc(x, y, on ? 10 : 7, 0, 7); g.fillStyle = on ? '#ffd400' : i ? '#f3f0e8' : '#2fd36b'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#14161a'; g.stroke(); if (p[3]) { g.lineWidth = 4; g.strokeText(p[3], x + 15, y - 14); g.fillStyle = '#fff'; g.fillText(p[3], x + 15, y - 14); } });
    const bar = [50, 100, 200, 500, 1000, 2000].find(v => v * k > 70) || 5000; g.fillStyle = '#f3f0e8'; g.fillRect(16, h - 18, bar * k, 3); g.fillText(bar < 1000 ? bar + ' m' : bar / 1000 + ' km', 16, h - 32); this.profile();
  }
  // ---------- Höhenprofil ----------
  py(y, h) { return h - 14 - y / this.top * (h - 34); }
  profile() {
    const [g, w, h] = this.fitCanvas(this.pf), L = this.L; g.clearRect(0, 0, w, h); if (!L.pts.length) return; if (!this.pfDrag) this.top = Math.max(20, Math.min(LIMIT.h[1], Math.max(...this.s.pts.map(p => p[2])) * 1.25 + 5));
    g.beginPath(); g.moveTo(0, h); L.ys.forEach((y, i) => g.lineTo(i / L.n * w, this.py(y, h))); g.lineTo(w, this.py(L.ys[0], h)); g.lineTo(w, h); g.fillStyle = '#3b404a'; g.fill(); this.s.pts.forEach((p, i) => { g.beginPath(); g.arc(Math.max(8, L.at[i] / L.n * w), this.py(p[2], h), i === this.sel ? 8 : 5, 0, 7); g.fillStyle = i === this.sel ? '#ffd400' : i ? '#f3f0e8' : '#2fd36b'; g.fill(); });
    g.fillStyle = '#a5acb6'; g.font = '600 14px "Barlow Condensed",sans-serif'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('Höhenprofil: Punkte nach oben oder unten ziehen', 10, 4);
  }
  pfHit(e) { const r = this.pf.getBoundingClientRect(), x = e.clientX - r.left; let b = -1, m = 28; if (this.L.pts.length) this.s.pts.forEach((_, i) => { const d = Math.abs(Math.max(8, this.L.at[i] / this.L.n * r.width) - x); if (d < m) { m = d; b = i; } }); return b; }
  pfMove(e) { const r = this.pf.getBoundingClientRect(), y = e.clientY - r.top; this.s.pts[this.sel][2] = Math.max(0, Math.min(LIMIT.h[1], Math.round((r.height - 14 - y) / (r.height - 34) * this.top))); const o = $('edH'); if (o) { o.textContent = this.s.pts[this.sel][2] + ' m'; $('edHr').value = this.s.pts[this.sel][2]; } this.change(); }
}

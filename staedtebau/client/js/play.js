// Bedienung der Stadt: Bauen, Wege ziehen, Auswählen, Kamera, Schilder über der Karte
import { icon } from './icons.js';
import { audio } from './audio.js';
import { N, DIRS, at, occupancy, derive, whyNot, whyNotWay, wayPrice, price, span, cells, isWay, isRoad, isWater, inArea, area } from '../../shared/rules.js';
import { esc, fmt } from './ui.js';
const $ = id => document.getElementById(id);

export class Play {
  constructor(app) {
    this.app = app; this.mode = null; this.ptr = new Map(); this.keys = new Set(); this.cursors = new Map(); this.floats = []; this.labels = new Map(); this.mouse = null;
    const c = $('gl'); c.addEventListener('pointerdown', e => this.down(e)); addEventListener('pointermove', e => this.move(e)); addEventListener('pointerup', e => this.up(e)); addEventListener('pointercancel', e => this.up(e, true)); c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', e => { e.preventDefault(); if (app.world) app.view.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0028), e.clientX, e.clientY); }, { passive: false }); c.addEventListener('pointerleave', () => { this.mouse = null; });
    addEventListener('keydown', e => this.key(e)); addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.keys.clear());
  }
  get city() { return this.app.city; }
  occ() { return this.o ||= occupancy(this.app.cfg, this.city.b); }
  D() { return this.d ||= derive(this.app.cfg, this.city, this.app.world.fx); }
  stale(b) { this.d = null; if (b) this.o = null; }
  mine() { return !this.app.world || this.app.world.mode === 'shared' || this.city.id === this.app.me; }

  // ---------- Werkzeuge ----------
  set(m) { this.mode = m; this.paint = null; document.body.classList.toggle('bau', !!m && m.k !== 'info'); const v = this.app.view; v.ghost(null); v.mark([]); v.grid.visible = !!m && m.k !== 'info'; $('hint').hidden = true; if (m?.k === 'build' || m?.k === 'move') { this.spot(); this.aim(); } if (m && m.k !== 'info') this.pick(null, true); this.tint(); this.app.ui.tray(); }
  build(type) { if (this.mode?.k === 'build' && this.mode.type === type) return this.set(null); this.set({ k: 'build', type, r: 0, auto: true, lv: 1 }); }
  shift(id) { const b = this.city.b[id]; if (b) this.set({ k: 'move', id, type: b.t, r: b.r, lv: b.lv, x: b.x, y: b.y }); }
  cancel() { if (this.mode) { const back = this.mode.k === 'move' ? this.mode.id : 0; this.set(null); if (back) this.pick(back); return true; } if (this.selected) { this.pick(null); return true; } return false; }
  turn() { const m = this.mode; if (m?.k === 'build' || m?.k === 'move') { m.r = (m.r + 1) % 4; m.auto = false; this.aim(); audio.click(); } else if (this.selected && this.mine()) { const b = this.city.b[this.selected]; if (b) this.app.send('move', { id: this.selected, x: b.x, y: b.y, r: (b.r + 1) % 4 }); } }
  /** Freien Platz nahe der Bildmitte suchen, am liebsten am Weg */
  spot() {
    const m = this.mode, { cfg, view } = this.app; if (m.k === 'move') return; const p = view.tile(view.w / 2, view.h * 0.45), t = cfg.buildings[m.type], a = area(cfg, this.city.rank); let best = null, v = 1e9;
    for (let y = a.lo; y < a.hi; y++) for (let x = a.lo; x < a.hi; x++) { let d = Math.hypot(x - p.x, y - p.y); if (d > v) continue; const r = this.face(t, x, y, 0); if (whyNot(cfg, this.city, this.occ(), m.type, x, y, r)) continue; if (t.way && !this.front(t, x, y, r)) d += 6; if (this.city.b[this.occ()[at(x, y)]]) d += 1.5; if (d < v) { v = d; best = [x, y, r]; } }
    [m.x, m.y] = best || [p.x, p.y]; if (best) m.r = best[2];
  }
  front(t, x, y, r) { // liegt vor der Haustür ein passender Weg (oder Wasser beim Hafen)?
    const [w, d] = span(t, r), [dx, dy] = DIRS[r]; let n = 0, m = 0; for (let i = 0; i < (r % 2 ? d : w); i++) { const X = r % 2 ? (dx > 0 ? x + w : x - 1) : x + i, Y = r % 2 ? y + i : (dy > 0 ? y + d : y - 1), g = X < 0 || Y < 0 || X >= N || Y >= N ? 0 : this.city.g[at(X, Y)]; m++; if (t.water ? isWater(g) : t.way === 2 ? isRoad(g) : isWay(g)) n++; } return n / m;
  }
  face(t, x, y, now) { let b = now, v = this.front(t, x, y, now); for (let r = 0; r < 4; r++) { if (t.w !== t.d && r % 2 !== now % 2 && !t.water) continue; const f = this.front(t, x, y, r); if (f > v + 0.01) { v = f; b = r; } } return b; }
  aim(px, py) { // Vorschau an die Zeigerposition oder an die gemerkte Stelle setzen
    const m = this.mode, { cfg, view, stat } = this.app; if (!m || m.k !== 'build' && m.k !== 'move') return; const t = cfg.buildings[m.type];
    if (px !== undefined) { const p = view.tile(px, py), [w, d] = span(t, m.r); m.x = Math.floor(p.fx - w / 2 + 0.5); m.y = Math.floor(p.fy - d / 2 + 0.5); if (m.auto) m.r = this.face(t, m.x, m.y, m.r); }
    const own = this.mine(), gift = !own && t.cat !== 'parks' && t.cat !== 'deko'; m.why = gift ? 'Hier kannst du Parks und Deko schenken.' : t.cat === 'start' ? null : whyNot(cfg, this.city, this.occ(), m.type, m.x, m.y, m.r, m.id || 0);
    if (!m.why && m.k === 'build') { const p = price(cfg, m.type, this.app.world.fx, this.app.role); if (p.coins > stat.coins) m.why = `Es fehlen ${fmt(p.coins - stat.coins)} Münzen.`; else if (p.gems > stat.gems) m.why = `Es fehlen ${p.gems - stat.gems} Edelsteine.`; }
    const R = t.gives ? t.radius + (m.lv - 1) + (t.cat === 'parks' ? this.app.world.fx.greenRadius || 0 : 0) : t.noise ? t.nradius : 0; view.ghost({ ...m, ok: !m.why, radius: R });
    let h = m.why, bad = !!m.why; if (!h && t.way && !this.touches(t, m)) h = t.way === 2 ? 'Braucht noch eine Straße.' : 'Braucht noch einen Weg.'; else if (!h && t.noise && this.near(m, t)) { h = 'Zu nah an Wohnhäusern, hier stört der Lärm.'; } else if (!h && m.need) h = `Rote Häuser brauchen ${cfg.balance.needs[m.need].name}.`; this.hint(h, bad);
  }
  touches(t, m) { const [w, d] = span(t, m.r), ok = g => t.way === 2 ? isRoad(g) : isWay(g), g = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? 0 : this.city.g[at(x, y)]; for (let i = 0; i < w; i++) if (ok(g(m.x + i, m.y - 1)) || ok(g(m.x + i, m.y + d))) return true; for (let j = 0; j < d; j++) if (ok(g(m.x - 1, m.y + j)) || ok(g(m.x + w, m.y + j))) return true; return false; }
  near(m, t) { const [w, d] = span(t, m.r); return Object.values(this.D().homes).some(h => h.box && Math.max(h.box[0] - (m.x + w - 1), m.x - h.box[1]) <= t.nradius && Math.max(h.box[2] - (m.y + d - 1), m.y - h.box[3]) <= t.nradius); }
  hint(text, bad) { const el = $('hint'), m = this.mode; if (!text || !m) { el.hidden = true; return; } el.hidden = false; el.className = bad ? 'bad' : ''; el.textContent = text; }
  tint() { // Häuser einfärben: beim Bauen nach Bedarf, im Info-Modus nach Auswahl
    const m = this.mode, { cfg, view, city } = this.app; if (!city) return; let need = null; if (m?.k === 'build' || m?.k === 'move') { const t = cfg.buildings[m.type]; if (t.gives && t.cat !== 'deko') need = Object.entries(t.gives).sort((a, b) => b[1] - a[1])[0][0]; if (need && cfg.balance.needs[need].rank > city.rank) need = null; m.need = need; } else if (m?.k === 'info') need = m.show;
    if (!need) return view.heat(null); const H = this.D().homes; view.heat(id => { const h = H[id]; return !h ? null : !h.way ? 0 : need === 'sat' ? Math.max(0, (h.sat - 0.3) / 0.7) : need === 'laerm' ? 1 - h.noise / 0.3 : h.f[need]; });
  }
  place() {
    const m = this.mode; if (!m || m.k !== 'build' && m.k !== 'move') return; if (m.why) { audio.no(); this.app.ui.toast(m.why, true); return; }
    if (m.k === 'move') { this.app.send('move', { id: m.id, x: m.x, y: m.y, r: m.r }); this.set(null); this.pick(m.id); } else this.app.send('build', { type: m.type, x: m.x, y: m.y, r: m.r });
  }
  pick(id, quiet) { this.selected = id || null; this.app.view.select(id); const b = id && this.city.b[id], t = b && this.app.cfg.buildings[b.t]; if (!this.mode) { if (t && (t.gives || t.noise)) this.app.view.reach(b.x, b.y, b.r, t, t.gives ? t.radius + b.lv - 1 : t.nradius); else this.app.view.ring.visible = false; } if (id && !quiet) audio.click(); if (!quiet || !this.mode) this.app.ui.tray(); if (b && !quiet && !this.mode) { const v = this.app.view, [, Y] = v.screen(b.x + 0.5, b.y + 0.5), low = v.h - $('tray').offsetHeight - 60; if (Y > low) v.pan(0, low - Y, true); } }

  // ---------- Zeiger ----------
  down(e) {
    if (!this.app.world || this.app.ui.modal) return; document.activeElement?.blur?.(); this.app.view.canvas.setPointerCapture?.(e.pointerId); const p = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, b: e.button, touch: e.pointerType !== 'mouse', moved: false }; this.ptr.set(e.pointerId, p);
    if (this.ptr.size === 2) { this.paint = null; this.app.view.mark([]); const [a, b] = [...this.ptr.values()]; this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; a.moved = b.moved = true; return; }
    if (p.b === 0 && this.ptr.size === 1 && this.paints()) { const t = this.app.view.tile(p.x, p.y); this.paint = { from: [t.x, t.y], list: [[t.x, t.y]] }; this.stroke(t); }
  }
  paints() { const m = this.mode; return m && (m.k === 'way' || m.k === 'erase' || m.k === 'build' && this.app.cfg.buildings[m.type].nature); }
  move(e) {
    const { view } = this.app; if (!this.app.world) return; const p = this.ptr.get(e.pointerId); if (e.pointerType === 'mouse') this.mouse = e.target === view.canvas ? { x: e.clientX, y: e.clientY } : null; if (e.target === view.canvas || p) this.tell(e.clientX, e.clientY);
    if (!p) { if (e.pointerType === 'mouse' && e.target === view.canvas) this.hover(e.clientX, e.clientY); return; } const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (Math.hypot(p.x - p.sx, p.y - p.sy) > (p.touch ? 9 : 5)) p.moved = true;
    if (this.ptr.size >= 2 && this.pinch) { const [a, b] = [...this.ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; view.pan(x - this.pinch.x, y - this.pinch.y); view.zoom(this.pinch.d / Math.max(20, d), x, y); view.view = view.viewTo; view.tx = view.gx; view.tz = view.gz; this.pinch = { d, x, y }; return; }
    if (this.paint) return this.stroke(view.tile(p.x, p.y)); if (p.moved) { view.pan(dx, dy); if (this.mode && !p.touch) this.aim(p.x, p.y); }
  }
  up(e, dead) {
    const p = this.ptr.get(e.pointerId); if (!p) return; this.ptr.delete(e.pointerId); if (this.ptr.size < 2) this.pinch = null; if (this.paint) { const l = this.paint.list, m = this.mode; this.paint = null; this.app.view.mark([]); if (!dead && m) this.finish(m, l); return; }
    if (dead || p.moved || this.ptr.size) return; if (p.b === 2) { this.cancel(); return; } if (p.b === 0) this.click(p);
  }
  stroke(t) { // Wege laufen rechtwinklig vom Startpunkt, Bäume und Radierer frei
    const m = this.mode, q = this.paint, { cfg, view, stat } = this.app, last = q.list[q.list.length - 1]; if (m.k === 'way' && m.way !== 'water') { const [x0, y0] = q.from, l = [], sx = Math.sign(t.x - x0), sy = Math.sign(t.y - y0), wide = Math.abs(t.x - x0) >= Math.abs(t.y - y0); if (wide) { for (let x = x0; x !== t.x; x += sx) l.push([x, y0]); for (let y = y0; y !== t.y; y += sy) l.push([t.x, y]); } else { for (let y = y0; y !== t.y; y += sy) l.push([x0, y]); for (let x = x0; x !== t.x; x += sx) l.push([x, t.y]); } l.push([t.x, t.y]); q.list = l.slice(0, 110); }
    else if (last[0] !== t.x || last[1] !== t.y) { let [x, y] = last; for (let i = 0; i < 40 && (x !== t.x || y !== t.y); i++) { if (Math.abs(t.x - x) >= Math.abs(t.y - y)) x += Math.sign(t.x - x); else y += Math.sign(t.y - y); if (!q.list.some(c => c[0] === x && c[1] === y) && q.list.length < 110) q.list.push([x, y]); } }
    const ok = q.list.filter(([x, y]) => m.k === 'way' ? !whyNotWay(cfg, this.city, this.occ(), m.way, x, y) : m.k === 'erase' ? inArea(cfg, this.city.rank, x, y) : !whyNot(cfg, this.city, this.occ(), m.type, x, y, 0)); view.mark(ok.length ? ok : [[t.x, t.y]], ok.length > 0); if (m.k === 'way') { const c = ok.reduce((s, [x, y]) => s + wayPrice(cfg, m.way, isWater(this.city.g[at(x, y)]), this.app.role), 0); this.hint(ok.length ? `${ok.length} ${ok.length === 1 ? 'Feld' : 'Felder'}, ${fmt(c)} Münzen` : whyNotWay(cfg, this.city, this.occ(), m.way, t.x, t.y), !ok.length || c > stat.coins); }
  }
  finish(m, l) {
    if (!this.mine() && m.k !== 'build') return this.app.ui.toast('Hier bist du zu Besuch. Parks und Deko kannst du schenken.', true); if (m.k === 'way') this.app.send('way', { kind: m.way, cells: l });
    else if (m.k === 'erase') { const one = l.length === 1 && this.occ()[at(...l[0])], b = one && this.city.b[one]; if (b && !this.app.cfg.buildings[b.t].nature) return this.app.ui.demolish(one); this.app.send('erase', { cells: l }); }
    else { let ok = l.filter(([x, y]) => !whyNot(this.app.cfg, this.city, this.occ(), m.type, x, y, 0)); if (!ok.length) { const why = whyNot(this.app.cfg, this.city, this.occ(), m.type, ...l[0], 0); audio.no(); return this.app.ui.toast(why, true); } ok.forEach(([x, y]) => this.app.send('build', { type: m.type, x, y, r: Math.random() * 4 | 0 })); }
    this.hint(null);
  }
  hover(x, y) { const m = this.mode; if (m?.k === 'build' || m?.k === 'move') { if (!this.paints()) return this.aim(x, y); const t = this.app.view.tile(x, y), why = whyNot(this.app.cfg, this.city, this.occ(), m.type, t.x, t.y, 0); this.app.view.ghost({ ...m, x: t.x, y: t.y, r: 0, ok: !why, radius: 0 }); this.hint(why, true); } else if (m?.k === 'way' || m?.k === 'erase' || m?.k === 'idea') { const t = this.app.view.tile(x, y); this.app.view.mark([[t.x, t.y]], m.k !== 'way' || !whyNotWay(this.app.cfg, this.city, this.occ(), m.way, t.x, t.y)); } this.app.view.canvas.style.cursor = m ? 'crosshair' : this.app.view.pick(x, y) ? 'pointer' : 'grab'; }
  click(p) {
    const m = this.mode, { view, cfg } = this.app, t = view.tile(p.x, p.y); if (m?.k === 'build' || m?.k === 'move') { if (p.touch) { const hit = cells(cfg.buildings[m.type], m.x, m.y, m.r).some(([x, y]) => x === t.x && y === t.y); if (!hit) return this.aim(p.x, p.y), this.app.ui.tray(); } else this.aim(p.x, p.y); return this.place(); }
    if (m?.k === 'idea') { if (inArea(cfg, this.city.rank, t.x, t.y)) this.app.ui.show('idee', t); return; } const id = view.pick(p.x, p.y); this.pick(id === this.selected ? null : id);
  }
  tell(px, py) { const n = performance.now(); if (n - (this.told || 0) < 110 || (this.app.world?.members.filter(m => m.online).length || 0) < 2) return; this.told = n; const t = this.app.view.tile(px, py); this.app.net.send(['c', t.fx, t.fy]); }

  key(e) {
    const { app } = this; if (!app.world || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; if (app.ui.modal) return; if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; this.keys.add(c); if (e.repeat) return;
    if (c === 'Escape') { if (!this.cancel() && !app.ui.closeTool()) app.ui.show('menue'); } else if (c === 'KeyR') this.turn(); else if (c === 'KeyQ') app.view.rotate(-1); else if (c === 'KeyE') app.view.rotate(1); else if (/^Digit[1-5]$/.test(c)) app.ui.act('tool', ['bauen', 'wege', 'parks', 'deko', 'info'][c[5] - 1]);
    else if (c === 'Enter') { const m = this.mode; if (m?.k === 'build' || m?.k === 'move') this.place(); else $('msg').focus(); e.preventDefault(); } else if ((c === 'Delete' || c === 'Backspace') && this.selected) app.ui.demolish(this.selected); else if (c === 'KeyU' && this.selected) app.ui.act('upgrade', this.selected); else if (c === 'KeyI') app.ui.act('idee');
    else if (c === 'Equal' || c === 'NumpadAdd') app.view.zoom(0.8); else if (c === 'Minus' || c === 'NumpadSubtract') app.view.zoom(1.25);
  }

  // ---------- Schilder ----------
  tag(key, make) { let l = this.labels.get(key); if (!l) { const el = document.createElement('div'); el.innerHTML = make(); l = { el: el.firstElementChild }; $('labels').append(l.el); this.labels.set(key, l); } l.seen = this.tick; return l.el; }
  put(el, x, y, h, dy = 0) { const [X, Y] = this.app.view.screen(x, y, h); el.style.transform = `translate(${Math.round(X)}px,${Math.round(Y + dy)}px) translate(-50%,-100%)`; }
  float(x, y, html, h = 0.9) { this.floats.push({ x, y, h, html, t: performance.now(), id: Math.random() }); if (this.floats.length > 24) this.floats.shift(); }
  frame(dt) {
    const { app } = this, { view, city } = app; this.tick = (this.tick || 0) + 1; if (this.keys.size && app.world) { const s = 620 * dt, k = (a, b) => this.keys.has(a) || this.keys.has(b), dx = (k('ArrowLeft', 'KeyA') ? s : 0) - (k('ArrowRight', 'KeyD') ? s : 0), dy = (k('ArrowUp', 'KeyW') ? s : 0) - (k('ArrowDown', 'KeyS') ? s : 0); if (dx || dy) { view.pan(dx, dy); if (this.mouse && this.mode) this.hover(this.mouse.x, this.mouse.y); } }
    const m = this.mode, hint = $('hint'); if (!hint.hidden) { let X, Y; if ((m?.k === 'build' || m?.k === 'move') && !this.paints()) { const [w, d] = span(app.cfg.buildings[m.type], m.r); [X, Y] = view.screen(m.x + w, m.y + d); } else if (this.mouse) { X = this.mouse.x; Y = this.mouse.y + 8; } else { const p = [...this.ptr.values()][0]; X = p?.x ?? view.w / 2; Y = (p?.y ?? view.h / 2) - 90; } hint.style.left = Math.max(135, Math.min(view.w - 135, X)) + 'px'; hint.style.top = Math.min(view.h - 60, Y) + 'px'; }
    if (city && !app.world && city.demo) for (const [n, x, y, h] of [['Lena', 15.5, 23.5, 1], ['Jonas', 15.9, 14, 2.2], ['Mia', 20.5, 15.5, 1.1]]) this.put(this.tag('demo' + n, () => `<div class="tag">${n}</div>`), x, y, h, -26);
    if (city && app.world) {
      for (const q of city.bubbles) { const b = city.b[q.b]; if (!b) continue; const [w, d] = span(app.cfg.buildings[b.t], b.r); this.put(this.tag('b' + q.id, () => `<button class="blip ${q.k}" data-a="tap:${q.id}" aria-label="Helfen"><span>${icon({ coin: 'coin', herz: 'heart', gem: 'gem', ballon: 'balloon' }[q.k])}</span></button>`), b.x + w / 2, b.y + d / 2, view.height(q.b) + 0.12, -6); }
      for (const i of city.ideas) this.put(this.tag('i' + i.id, () => `<button class="say" data-a="ideeinfo:${i.id}">${esc(i.text)}<small>${esc(i.name)}</small></button>`), i.x + 0.5, i.y + 0.5, 0.35, -8);
      let n = 0; for (const id of this.D().noWay) { const b = city.b[id]; if (!b || n++ > 24) continue; const [w, d] = span(app.cfg.buildings[b.t], b.r); this.put(this.tag('w' + id, () => `<div class="nw">${icon('noway')}</div>`), b.x + w / 2, b.y + d / 2, view.height(id) + 0.1); }
      for (const p of app.world.members) { const c = this.cursors.get(p.id); if (!c || !p.online || p.view !== city.id || p.id === app.me) continue; c.x += (c.gx - c.x) * Math.min(1, dt * 10); c.y += (c.gy - c.y) * Math.min(1, dt * 10); this.put(this.tag('c' + p.id, () => `<div class="tag" style="--c:${esc(p.color)}">${esc(p.name)}</div>`), c.x, c.y, 0, -24); }
      const now = performance.now(); this.floats = this.floats.filter(f => now - f.t < 1500); for (const f of this.floats) this.put(this.tag('f' + f.id, () => `<div class="float"><span>${f.html}</span></div>`), f.x, f.y, f.h);
    }
    for (const [k, l] of this.labels) if (l.seen !== this.tick) { l.el.remove(); this.labels.delete(k); }
  }
}

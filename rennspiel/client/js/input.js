// Tastatur, Gamepad/Lenkrad und Touch → einheitliche Eingabe
const keys = new Set(), press = new Set();
const typing = e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
addEventListener('keydown', e => { if (typing(e)) return; if (!e.repeat) press.add(e.code); keys.add(e.code); if (document.body.classList.contains('racing') && /^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
const K = (...c) => c.some(k => keys.has(k));

export class Input {
  constructor(prefs) { this.prefs = prefs; this.st = 0; this.thr = 0; this.brk = 0; this.out = { steer: 0, thr: 0, brk: 0, hand: false, up: false, down: false, manual: false }; this.btn = {}; this.touch = { l: 0, r: 0, t: 0, b: 0 }; press.clear(); }
  hit(...c) { let r = false; for (const k of c) if (press.delete(k)) r = true; return r; }
  bindTouch(root) {
    for (const el of root.querySelectorAll('[data-t]')) { const k = el.dataset.t, set = v => e => { e.preventDefault(); if (k.length === 1) this.touch[k] = v; else if (v) press.add(k); el.classList.toggle('on', !!v); }; el.onpointerdown = e => { try { el.setPointerCapture(e.pointerId); } catch { /* egal */ } set(1)(e); }; el.onpointerup = el.onpointercancel = set(0); el.oncontextmenu = e => e.preventDefault(); }
  }
  read(dt, speed) {
    const o = this.out, T = this.touch; let steer = 0, thr = 0, brk = 0, analog = false, up = this.hit('KeyE', 'ShiftLeft', 'ShiftRight'), down = this.hit('KeyQ', 'ControlLeft', 'ControlRight'), hand = K('Space');
    for (const p of navigator.getGamepads?.() || []) if (p?.connected) {
      const ax = p.axes[0] || 0, b = i => p.buttons[i]?.value || 0, edge = i => { const n = p.index + ':' + i, d = !!p.buttons[i]?.pressed, r = d && !this.btn[n]; this.btn[n] = d; return r; };
      if (Math.abs(ax) > 0.06) { analog = true; const a = (Math.abs(ax) - 0.06) / 0.94; steer = Math.sign(ax) * a ** (this.prefs.linear ? 1 : 1.5); }
      if (p.mapping === 'standard') { thr = Math.max(thr, b(7), b(0)); brk = Math.max(brk, b(6)); hand ||= b(1) > 0.5; if (edge(5)) up = true; if (edge(4)) down = true; if (edge(3)) press.add('KeyC'); if (edge(8)) press.add('KeyR'); if (edge(9)) press.add('Escape'); if (b(14)) steer = -1; if (b(15)) steer = 1; }
      else if (p.axes.length >= 3) { const ped = v => v === 0 ? 0 : (1 - v) / 2; thr = Math.max(thr, ped(p.axes[1] ?? 0)); brk = Math.max(brk, ped(p.axes[2] ?? 0)); if (edge(4)) up = true; if (edge(5)) down = true; } // Lenkräder
      if (thr > 0.05 || brk > 0.05) analog = true;
    }
    const kl = K('ArrowLeft', 'KeyA') || T.l, kr = K('ArrowRight', 'KeyD') || T.r;
    if (kl || kr || !analog) { // digitale Lenkung weich auf- und schnell abbauen, bei Tempo ruhiger
      const t = (kr ? 1 : 0) - (kl ? 1 : 0), rate = t === 0 ? 5.5 : Math.sign(t) !== Math.sign(this.st) && this.st ? 8 : 3.4 - Math.min(1.5, speed / 60); this.st += Math.max(-rate * dt, Math.min(rate * dt, t - this.st)); steer = this.st;
    } else this.st = steer;
    const kt = K('ArrowUp', 'KeyW') || T.t, kb = K('ArrowDown', 'KeyS') || T.b; this.thr += ((kt ? 1 : 0) - this.thr) * Math.min(1, dt * 14); this.brk += ((kb ? 1 : 0) - this.brk) * Math.min(1, dt * 12);
    o.steer = Math.max(-1, Math.min(1, steer)); o.thr = Math.max(thr, this.thr < 0.02 ? 0 : this.thr); o.brk = Math.max(brk, this.brk < 0.02 ? 0 : this.brk);
    if (this.prefs.autoGas && speed > -1 && !o.brk) o.thr = Math.max(o.thr, 1);
    o.hand = hand; o.manual = !!this.prefs.manual; o.up = up; o.down = down; o.back = K('KeyV') || T.k; return o;
  }
}

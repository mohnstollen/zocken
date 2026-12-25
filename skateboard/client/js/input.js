// Tastatur, Gamepad und Touch → einheitliche Eingabe
const keys = new Set(), press = new Set();
const typing = e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
addEventListener('keydown', e => { if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; if (!e.repeat) press.add(e.code); keys.add(e.code); if (document.body.classList.contains('racing') && !document.body.classList.contains('modal') && /^(Arrow|Space|Tab|Enter)/.test(e.code)) e.preventDefault(); });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
const K = (...c) => c.some(k => keys.has(k));

export class Input {
  constructor(prefs) { this.prefs = prefs; this.btn = {}; this.touch = {}; this.out = {}; press.clear(); }
  hit(...c) { let r = false; for (const k of c) if (press.delete(k)) r = true; return r; }
  bindTouch(root) {
    for (const el of root.querySelectorAll('[data-t]')) { const k = el.dataset.t, set = v => e => { e.preventDefault(); if (/^(Key|Esc)/.test(k)) { if (v) press.add(k); } else this.touch[k] = v; el.classList.toggle('on', v); };
      el.onpointerdown = e => { try { el.setPointerCapture(e.pointerId); } catch { /* egal */ } set(true)(e); }; el.onpointerup = el.onpointercancel = set(false); el.oncontextmenu = e => e.preventDefault(); }
  }
  read() {
    const T = this.touch; let steer = 0, push = K('ArrowUp', 'KeyW') || this.prefs.autoPush || this.prefs.assist === 2, brake = K('ArrowDown', 'KeyS') || !!T.b, slide = K('Space') || !!T.s, jump = K('KeyX', 'KeyJ', 'Enter') || !!T.j;
    for (const p of navigator.getGamepads?.() || []) if (p?.connected) {
      const ax = p.axes[0] || 0, b = i => (p.buttons[i]?.value || 0) > 0.4, edge = (i, c) => { const n = p.index + ':' + i, d = b(i); if (d && !this.btn[n]) press.add(c); this.btn[n] = d; };
      if (Math.abs(ax) > 0.12) steer -= Math.sign(ax) * ((Math.abs(ax) - 0.12) / 0.88) ** 1.3; if (b(14)) steer += 1; if (b(15)) steer -= 1;
      push ||= b(7) || b(12); brake ||= b(6) || b(1); slide ||= b(5) || b(2); jump ||= b(0); edge(3, 'KeyC'); edge(8, 'KeyR'); edge(9, 'Escape');
    }
    if (K('ArrowLeft', 'KeyA') || T.l) steer += 1; if (K('ArrowRight', 'KeyD') || T.r) steer -= 1;
    return Object.assign(this.out, { steer: Math.max(-1, Math.min(1, steer)), push: !!push, brake, slide, jump });
  }
}

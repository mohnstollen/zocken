// Zusätzliche Anzeigen im Rennen
export default api => {
  api.css(`.plug-hud-display.tele{position:absolute;left:250px;bottom:16px;display:flex;gap:10px;align-items:end}.plug-hud-display canvas{display:block}
.plug-hud-display .gaps{background:rgba(20,22,26,.72);padding:6px 12px;font-size:18px;line-height:1.35;min-width:168px;text-shadow:none;font-variant-numeric:tabular-nums}.plug-hud-display .gaps div{display:flex;gap:10px}.plug-hud-display .gaps span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:130px}.plug-hud-display .gaps b.nah{color:var(--flag)}
.plug-hud-display.scheibe{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%) perspective(400px) rotateX(14deg);color:#7dffb0;text-align:center;text-shadow:0 0 10px rgba(40,255,140,.55),0 1px 2px #000;opacity:.92}.scheibe .v{font:italic 800 58px/.9 "Barlow Condensed"}.scheibe .v small{font-size:20px;margin-left:6px}.scheibe .k{font-size:20px;font-weight:700;min-height:28px}.scheibe.brems .k{color:#ff6a5e;font-size:25px}
.touch .plug-hud-display.tele{left:50%;transform:translateX(-50%) scale(.72);transform-origin:bottom}.touch .plug-hud-display .gaps{display:none}@media (max-width:900px),(max-height:520px){.scheibe .v{font-size:38px}.scheibe .k{font-size:16px}}@media (max-width:620px){.plug-hud-display.tele{display:none}}`);
  const tele = api.hud('tele'), hud = api.hud('scheibe'), cv = document.createElement('canvas'), gaps = document.createElement('div'); cv.width = 440; cv.height = 200; cv.style.cssText = 'width:220px;height:100px'; gaps.className = 'gaps'; tele.append(gaps, cv);
  hud.innerHTML = '<div class="v"><b></b><small>km/h</small></div><div class="k"></div>'; const V = hud.querySelector('b'), K = hud.querySelector('.k');
  let gx = 0, gy = 0, vx = null, wait = 0, trail = [], last = '';
  api.on('start', () => { trail = []; vx = null; gx = gy = 0; last = ''; });

  const bars = (g, c, st) => { // Gas, Bremse, Lenkung
    const bar = (x, v, col, t) => { g.fillStyle = 'rgba(20,22,26,.72)'; g.fillRect(x, 0, 44, 156); g.fillStyle = col; const h = 148 * Math.min(1, Math.max(0, v)); g.fillRect(x + 4, 152 - h, 36, h); g.fillStyle = '#f3f0e8'; g.fillText(t, x + 22, 176); };
    bar(12, st.brk, '#ff4a3d', 'Bremse'); bar(74, st.thr, '#2fd36b', 'Gas'); g.save(); g.translate(180, 80); g.strokeStyle = 'rgba(20,22,26,.8)'; g.lineWidth = 20; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); g.rotate(st.steer * 2); g.strokeStyle = '#f3f0e8'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.moveTo(-40, 0); g.lineTo(40, 0); g.moveTo(0, 0); g.lineTo(0, 40); g.stroke(); g.strokeStyle = '#ffd400'; g.beginPath(); g.arc(0, 0, 40, -1.8, -1.34); g.stroke(); g.restore(); g.fillText('Lenkung', 180, 176);
  };
  const force = g => { const X = 356, Y = 80, R = 74, S = R / 4; g.fillStyle = 'rgba(20,22,26,.72)'; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); g.strokeStyle = 'rgba(243,240,232,.28)'; g.lineWidth = 2; for (const r of [S * 2, R - 1]) { g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(X - R, Y); g.lineTo(X + R, Y); g.moveTo(X, Y - R); g.lineTo(X, Y + R); g.stroke(); const at = (a, b) => { const l = Math.max(1, Math.hypot(a, b) / 3.8); return [X + a / l * S, Y + b / l * S]; }; trail.forEach(([a, b], i) => { g.fillStyle = `rgba(255,212,0,${i / trail.length * 0.4})`; g.beginPath(); g.arc(...at(a, b), 5, 0, 7); g.fill(); }); g.fillStyle = '#ffd400'; g.beginPath(); g.arc(...at(gx, gy), 9, 0, 7); g.fill(); g.fillStyle = '#f3f0e8'; g.fillText(Math.hypot(gx, gy).toFixed(1).replace('.', ',') + ' g', X, 176); };

  api.on('frame', (g, dt) => {
    const f = g.focus(); if (!f) return; const c = f.st, S = api.settings; if (dt > 0) { const k = Math.min(1, dt * 6); if (vx != null && Math.abs(c.vx - vx) < 8) gy += (-(c.vx - vx) / dt / 9.81 - gy) * k; gx += (-c.vx * c.r / 9.81 - gx) * k; } vx = c.vx; // Kräfte, wie der Fahrer sie spürt
    if ((wait += Math.max(dt, 0.004)) < 0.05) return; wait = 0;
    const eye = S.scheibe && (g.mode === 'cockpit' || g.mode === 'haube'); hud.hidden = !eye;
    if (eye) {
      V.textContent = Math.round(Math.abs(c.vx) * 3.6); const L = g.tr.length; let z = null, d = 1e9; if (g.me) for (const q of g.world.zones) { const e = (q.corner - c.s + L) % L; if (e < d) { d = e; z = q; } }
      let t = '', b = false; if (z && d < 450) { const w = (z.brake - c.s + L) % L, name = g.tr.cornerAt(z.corner) || 'Kurve', km = Math.round(z.v1 * 3.6 / 5) * 5; if (w < d) t = `${name}: bremsen in ${Math.round(w / 10) * 10} m`; else if (c.vx > z.v1 * 1.06) { b = true; t = `Bremsen auf ${km} km/h`; } else t = name; } if (K.textContent !== t) K.textContent = t; hud.classList.toggle('brems', b);
    }
    cv.hidden = !S.pedale && !S.gkraft; cv.style.display = cv.hidden ? 'none' : ''; trail.push([gx, gy]); if (trail.length > 24) trail.shift();
    if (!cv.hidden) { const q = cv.getContext('2d'); q.clearRect(0, 0, 440, 200); q.font = '700 24px "Barlow Condensed",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; if (S.pedale) bars(q, c, c); if (S.gkraft) force(q); }
    const tra = g.m.mode === 'training', o = g.order.map(r => g.cars.get(r[0])).filter(Boolean), i = o.indexOf(f); let h = '';
    if (S.abstand && !tra && i >= 0 && o.length > 1) for (const [e, w] of [[o[i - 1], '▲'], [o[i + 1], '▼']]) { if (!e) { h += `<div>${w}<span>${w === '▲' ? 'Du führst' : 'Letzter'}</span></div>`; continue; } const m = Math.abs(e.st.prog - c.prog), s = m / Math.max(15, Math.abs(w === '▲' ? c.vx : e.st.vx)); h += `<div>${w}<span>${api.esc(e.name)}</span><b class="${s < 1 ? 'nah' : ''}">${m > g.tr.length ? Math.floor(m / g.tr.length) + ' Rd.' : s.toFixed(1).replace('.', ',') + ' s'}</b></div>`; }
    if (g.replay) h = h.replace('Du führst', 'Führt'); if (h !== last) { last = h; gaps.innerHTML = h; } gaps.hidden = !h; gaps.style.display = h ? '' : 'none';
  });
};

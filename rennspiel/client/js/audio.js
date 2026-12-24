// Motorsound komplett synthetisch: ein Arbeitszyklus-Loop je Motortyp (Zylinderzahl, Bauform, Turbo), Tonhöhe folgt der Drehzahl.
let ctx = null, master, comp, noiseBuf; const buffers = new Map();
export const audio = {
  get ready() { return !!ctx; },
  init(vol) {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ctx = new A(); comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; master = ctx.createGain(); master.connect(comp); comp.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; p = p * 0.6 + w * 0.4; d[i] = p * 1.3; }
    }
    if (ctx.state === 'suspended') ctx.resume(); this.volume(vol);
  },
  volume(v) { if (master) master.gain.setTargetAtTime(v * v, ctx.currentTime, 0.05); },
  suspend(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); },
  beep(f, len = 0.15, g = 0.25) { if (!ctx) return; const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'square'; o.frequency.value = f; a.gain.setValueAtTime(g * 0.4, ctx.currentTime); a.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + len); o.connect(a).connect(master); o.start(); o.stop(ctx.currentTime + len); },
  crash(v) { if (!ctx) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(), t = ctx.currentTime; s.buffer = noiseBuf; s.playbackRate.value = 0.5 + Math.random() * 0.3; f.type = 'lowpass'; f.frequency.value = 500 + v * 160; a.gain.setValueAtTime(Math.min(1.1, 0.12 + v * 0.08), t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.18 + Math.min(0.5, v * 0.04)); s.connect(f).connect(a).connect(master); s.start(t, Math.random()); s.stop(t + 0.8); const o = ctx.createOscillator(), b = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.16); b.gain.setValueAtTime(Math.min(0.9, v * 0.09), t); b.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(b).connect(master); o.start(); o.stop(t + 0.25); },
};
const REF = 3000; // Drehzahl, bei der der Loop aufgenommen ist
function engineBuffer(s) {
  const key = JSON.stringify(s); if (buffers.has(key)) return buffers.get(key);
  const sr = ctx.sampleRate, cycle = 120 / REF, CY = 16, n = Math.round(sr * cycle * CY), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  // Zündabstände: gleichmäßig, außer Crossplane-V8 (Blubbern) und enge V-Motoren je Bank
  const fire = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < s.cyl; i++) { let t = i / s.cyl, a = 1; if (s.bank === 'cross') { t += [0, 0.035, 0, -0.035, 0, 0.035, -0.035, 0][i % 8] * 0.55; a = [1, 0.62, 0.95, 0.7, 1, 0.6, 0.72, 0.9][i % 8]; } else if (s.bank === 'zweitakt') { t += [0, 0.03, -0.012, 0.022][i % 4]; a = [1, 0.62, 0.9, 0.5][i % 4]; } else if (s.bank === 'boxer') a = i % 2 ? 0.82 : 1; else if (s.bank === 'v') a = i % 2 ? 0.88 : 1; fire.push([t, a * (1 + (rnd() - 0.5) * 0.12)]); }
  const T = 1 / (REF / 120 * s.cyl), f1 = 1.15 / T * (s.tone || 1), dec = 5.2 / T;
  for (let c = 0; c < CY; c++) for (const [t, a] of fire) {
    const t0 = (c + t + (rnd() - 0.5) * 0.012 * (0.3 + s.rough)) * cycle, amp = a * (1 + (rnd() - 0.5) * 0.45 * s.rough), i0 = Math.round(t0 * sr), len = Math.round(T * 3.2 * sr);
    for (let i = 0; i < len; i++) { const x = i / sr, e = Math.exp(-x * dec * 0.55), k = ((i0 + i) % n + n) % n; d[k] += amp * e * (Math.sin(6.2832 * f1 * x) + 0.55 * Math.sin(6.2832 * f1 * 2.02 * x + 0.6) + 0.32 * s.rough * Math.sin(6.2832 * f1 * 3.7 * x) + (rnd() - 0.5) * 0.55 * s.rough); }
  }
  let m = 0, mean = 0; for (const v of d) mean += v; mean /= n; for (let i = 0; i < n; i++) { d[i] = Math.tanh((d[i] - mean) * 0.9); m = Math.max(m, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] /= m;
  buffers.set(key, b); return b;
}
export class EngineSound {
  constructor(v, own) {
    const t = ctx.currentTime; this.v = v; this.own = own; const s = v.sound; this.out = ctx.createGain(); this.out.gain.value = 0;
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = 0.8; this.body = ctx.createBiquadFilter(); this.body.type = 'peaking'; this.body.frequency.value = 170 * (s.tone || 1) * (s.cyl === 4 ? 1.3 : 1); this.body.gain.value = 7; this.body.Q.value = 0.9;
    this.src = ctx.createBufferSource(); this.src.buffer = engineBuffer(s); this.src.loop = true; this.src.connect(this.body).connect(this.lp).connect(this.out); this.src.start(t, Math.random() * 0.3);
    this.pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (this.pan) { this.out.connect(this.pan); this.pan.connect(master); } else this.out.connect(master);
    if (own) {
      const osc = (type, f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.value = 0; o.connect(g).connect(master); o.start(); return [o, g]; };
      if (s.whine) this.gear = osc('triangle', 300); if (s.turbo) this.turbo = osc('sine', 3000);
      const nz = (type, f, q) => { const n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; n.connect(b).connect(g).connect(master); n.start(t, Math.random()); return [n, g, b]; };
      this.wind = nz('bandpass', 700, 0.4); this.tyre = nz('bandpass', 1150, 5); this.dirt = nz('lowpass', 420, 0.8); this.boost = 0;
    }
  }
  // d: {rpm, thr, gear, speed, slip, off, surf, dist, side, dopp}
  set(d) {
    const t = ctx.currentTime, k = 0.035, v = this.v, s = v.sound, r = d.rpm / v.redline, S = (p, x, c = k) => p.setTargetAtTime(x, t, c), load = 0.35 + 0.65 * d.thr;
    S(this.src.playbackRate, Math.max(0.12, d.rpm / REF) * (d.dopp || 1)); S(this.lp.frequency, Math.min(16000, 500 + (900 + 5200 * r) * load * (s.cyl <= 4 ? 0.8 : 1)) * (d.muffle || 1));
    const g = (0.2 + 0.5 * r) * load; if (!this.own) { S(this.out.gain, g * 1.1 / (1 + (d.dist / 9) ** 1.45), 0.06); if (this.pan) S(this.pan.pan, d.side * 0.85, 0.06); return; }
    S(this.out.gain, g * 0.75);
    if (this.gear) { S(this.gear[0].frequency, 180 + d.speed * 26); S(this.gear[1].gain, s.whine * 0.035 * Math.min(1, d.speed / 30) * (0.5 + 0.5 * d.thr)); }
    if (this.turbo) { this.boost += (d.thr * r - this.boost) * 0.06; S(this.turbo[0].frequency, 2200 + this.boost * 6800); S(this.turbo[1].gain, s.turbo * 0.022 * this.boost); if (this.lastThr > 0.6 && d.thr < 0.2 && r > 0.5) this.pop(s); this.lastThr = d.thr; }
    S(this.wind[1].gain, Math.min(0.32, (d.speed / 90) ** 2 * 0.36) * (d.open ? 1.5 : 1)); S(this.wind[2].frequency, 350 + d.speed * 12);
    S(this.tyre[1].gain, d.off > 0.4 ? 0 : Math.min(0.5, d.slip * 0.55)); S(this.tyre[2].frequency, 850 + d.speed * 7 + d.slip * 250); S(this.dirt[1].gain, d.off * Math.min(1, d.speed / 25) * (d.surf === 'k' ? 1.3 : 0.75));
  }
  pop(s) { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const t = ctx.currentTime + 0.05 + i * (0.05 + Math.random() * 0.07), a = ctx.createGain(), b = ctx.createBufferSource(), f = ctx.createBiquadFilter(); b.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 240 + Math.random() * 260; f.Q.value = 1; a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(0.55 * s.turbo, t + 0.004); a.gain.exponentialRampToValueAtTime(0.001, t + 0.07); b.connect(f).connect(a).connect(master); b.start(t, Math.random()); b.stop(t + 0.1); } }
  stop() { const all = [this.src, this.gear?.[0], this.turbo?.[0], this.wind?.[0], this.tyre?.[0], this.dirt?.[0]].filter(Boolean); for (const s of all) { try { s.stop(); } catch { /* schon gestoppt */ } s.disconnect(); } for (const x of [this.out, this.pan, this.lp, this.body, this.gear?.[1], this.turbo?.[1], this.wind?.[1], this.tyre?.[1], this.dirt?.[1]]) x?.disconnect(); }
}

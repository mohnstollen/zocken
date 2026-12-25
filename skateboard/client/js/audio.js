// Alle Geräusche werden im Browser erzeugt: Rollen, Wind, Slide, Aufprall, Signale
let ctx = null, master, noise; const loops = {};
function loop(type, f, q = 0.7) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(master); s.start(0, Math.random() * 2); return { b, g }; }
function hit(type, f, vol, len) { if (!ctx) return; const t = ctx.currentTime, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(b).connect(g).connect(master); s.start(t, Math.random() * 2); s.stop(t + len); }
function tone(f, to, len, vol, type = 'triangle', wait = 0) { if (!ctx) return; const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(master); o.start(t); o.stop(t + len); }
export const audio = {
  init(vol) {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); const comp = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.connect(comp).connect(ctx.destination); master.gain.value = vol * vol;
      noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      loops.roll = loop('bandpass', 300, 0.8); loops.wind = loop('lowpass', 500); loops.slide = loop('bandpass', 1500, 2.5); loops.rough = loop('lowpass', 160);
    }
    if (ctx.state === 'suspended') ctx.resume();
  },
  volume(v) { if (master) master.gain.setTargetAtTime(v * v, ctx.currentTime, 0.05); },
  suspend(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); },
  ride(st, off) { // je Bild: Dauergeräusche an die Fahrt anpassen
    if (!ctx) return; const t = ctx.currentTime, v = st ? st.v : 0, g = st && st.y <= 0 && !st.fall, set = (l, f, a) => { l.b.frequency.setTargetAtTime(f, t, 0.08); l.g.gain.setTargetAtTime(a, t, 0.05); };
    set(loops.roll, 220 + v * 45, g ? Math.min(0.5, v * 0.028) : 0); set(loops.wind, 250 + v * 40, Math.min(0.5, v * v * 0.0011)); set(loops.slide, 1100 + v * 60, st?.slide && g ? 0.35 : 0); set(loops.rough, 170, g && off ? Math.min(1, v * 0.09) : 0);
  },
  beep(hi) { tone(hi ? 880 : 440, hi ? 880 : 440, hi ? 0.6 : 0.18, 0.4, 'square'); },
  jump() { hit('highpass', 1400, 0.5, 0.06); tone(180, 320, 0.12, 0.3); },
  land() { hit('lowpass', 700, 0.9, 0.12); tone(110, 60, 0.12, 0.5); },
  trick() { tone(520, 1040, 0.14, 0.22); tone(780, 1560, 0.2, 0.22, 'triangle', 0.09); },
  boost() { tone(200, 900, 0.4, 0.22, 'sawtooth'); hit('bandpass', 1200, 0.4, 0.5); },
  crash() { hit('lowpass', 900, 1.2, 0.4); tone(160, 45, 0.35, 0.7); hit('highpass', 2500, 0.3, 0.2); },
  knock() { hit('bandpass', 600, 0.9, 0.1); tone(240, 120, 0.09, 0.4, 'square'); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.35, 0.3, 'triangle', i * 0.13)); },
};

// KI-Fahrer und Fahrhilfe. Beide folgen einer Linie und einem Tempoprofil, die einmal je Strecke berechnet werden.
import { DS, ITEMS } from './track.js';
import { turnRate } from './physics.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const DIFFICULTY = { leicht: { name: 'Gemütlich', skill: 0.74 }, mittel: { name: 'Flott', skill: 0.9 }, schwer: { name: 'Wild', skill: 1.05 } };

const plans = new WeakMap();
export function plan(tr) {
  let p = plans.get(tr); if (p) return p;
  const n = tr.n, line = new Float32Array(n), v = new Float32Array(n);
  for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let j = -9; j <= 9; j++) if (i + j >= 0 && i + j < n) { a += tr.k[i + j]; c++; } line[i] = clamp(a / c * 45, -1, 1) * (tr.half - 1.5); v[i] = Math.sqrt(8.5 / Math.max(0.004, Math.abs(tr.k[i]))); }
  for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * 3 * DS)); // rechtzeitig bremsen
  p = { line, v }; plans.set(tr, p); return p;
}
// Lenkung, die das Board auf den Querversatz "to" bringt und der Kurve folgt
export function steerTo(st, tr, spec, to) {
  const k = tr.curv(st.s + st.v * 0.12), aim = clamp((to - st.d) * 0.16, -0.32, 0.32), w = k * st.v * Math.cos(st.psi) / Math.max(0.35, 1 - k * st.d) + 3.6 * (aim - st.psi);
  return w / turnRate(st, spec);
}
export const newBrain = (skill, rnd = Math.random) => ({ skill: skill * (0.95 + rnd() * 0.1), lane: (rnd() - 0.5) * 2, phase: rnd() * 9, trick: rnd(), t: 0, air: false });

export function drive(st, tr, spec, b, dt, others = []) {
  const p = plan(tr), i = clamp(Math.round((st.s + st.v * 0.25) / DS), 0, tr.n - 1), inp = { steer: 0, push: true, brake: false, slide: false, jump: false, draft: 0 }; b.t += dt;
  let to = p.line[i] * 0.85 + b.lane * 1.1 + Math.sin(b.t * 0.4 + b.phase) * 0.5;
  for (const q of tr.items) { // Rampen und Pfeile ansteuern, dem Rest ausweichen
    const a = q.s - st.s; if (a < -3) continue; if (a > Math.max(14, st.v * 1.5)) break; const I = ITEMS[q.t];
    if (q.t === 'rampe' || q.t === 'pfeil') { if (Math.abs(q.d - st.d) < 2.2) to = q.d; } else if (Math.abs(q.d - to) < I.hw + 0.8) to = q.d + (q.d > 0 ? -1 : 1) * (I.hw + 1);
  }
  for (const o of others) if (o !== st) { const a = o.s - st.s; if (a > 0 && a < 6 && Math.abs(o.d - st.d) < 1 && o.v < st.v + 0.5) to += o.d > st.d ? -1.4 : 1.4; }
  to = clamp(to, 1 - tr.half, tr.half - 1); const s = steerTo(st, tr, spec, to), vt = p.v[i] * b.skill * Math.sqrt(spec.grip);
  inp.steer = clamp(s, -1, 1); inp.slide = Math.abs(s) > (st.slide ? 0.6 : 1.02) && Math.abs(tr.curv(st.s)) > 0.015 && b.skill > 0.8;
  if (st.v > vt + 0.4) { inp.push = false; inp.brake = st.v > vt + 1.2; }
  const cap = 13 + 9 * (b.skill - 0.7) / 0.35; if (st.v > cap) inp.push = false; if (st.v > cap + 1) inp.brake = true;
  if (st.y > 0.5 && st.vy > 1.5 && b.trick < b.skill * 0.7 && !b.air) inp.jump = true; b.air = st.y > 0; if (!b.air) b.trick = (b.trick * 7.13 + 0.37) % 1;
  return inp;
}

// Fahrhilfe: 0 aus, 1 leicht (hält die Richtung), 2 stark (lenkt und bremst mit, für Kinder)
export function assist(inp, st, tr, spec, level) {
  if (!level || st.fall > 0) return inp; const p = plan(tr), i = clamp(Math.round((st.s + st.v * 0.3) / DS), 0, tr.n - 1), o = { ...inp };
  if (level === 1) { const f = clamp(steerTo(st, tr, spec, st.d), -1, 1); o.steer = clamp(inp.steer * 0.85 + f * (inp.steer * f < 0 ? 0.25 : 0.5), -1, 1); if (st.v > p.v[i] * 1.12 + 1 && !inp.slide) o.push = false; return o; }
  const to = clamp(p.line[i] * 0.5 + inp.steer * (tr.half - 0.5), 1 - tr.half, tr.half - 1); o.steer = clamp(steerTo(st, tr, spec, to), -1, 1);
  if (st.v > p.v[i] * 0.95) { o.push = false; if (st.v > p.v[i]) o.brake = true; } return o;
}

// Fahrphysik in Streckenkoordinaten (s = Meter, d = Querversatz, psi = Winkel zur Straße). Läuft im Browser und auf dem Server.
import { ITEMS } from './track.js';
export const DT = 1 / 60, G = 9.81, VMAX = 28;
export const ANIM = { STAND: 0, PUSH: 1, TUCK: 2, BRAKE: 3, SLIDE: 4, AIR: 5, FALL: 6 };
export const TRICKS = ['Kickflip', 'Heelflip', 'Shove-it'];
const TRICK_T = 0.46, FALL_T = 1.5;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export const newRider = ({ s, d }) => ({ s, d, psi: 0, v: 0, y: 0, vy: 0, steer: 0, slide: false, charge: 0, boost: 0, fall: 0, safe: 0, trick: 0, kind: 0, done: 0, jh: false, item: -1, anim: 0 });
export const turnRate = (st, spec) => Math.min(2.6, 8.5 * spec.grip * (st.slide ? 1.45 : 1) / Math.max(1, st.v)); // größte Drehrate (rad/s)

function crash(st, ev) { st.fall = FALL_T; st.slide = false; st.charge = st.boost = st.trick = st.done = 0; ev?.('fall', st.v); }

// inp: { steer −1…1 (links +), push, brake, slide, jump, draft 0…1 }
export function step(st, inp, tr, spec, dt = DT, ev = null) {
  const s0 = st.s;
  if (st.safe > 0) st.safe -= dt;
  if (st.fall > 0) { // Sturz: ausrollen, zur Straßenmitte zurück, weiter
    st.fall -= dt; st.v *= Math.exp(-2.6 * dt); st.s += st.v * dt; st.y = Math.max(0, st.y - 5 * dt); st.vy = 0; st.psi *= Math.exp(-4 * dt); st.steer = 0;
    const t = clamp(st.d, 1.5 - tr.half, tr.half - 1.5); st.d += (t - st.d) * Math.min(1, dt * 2); st.anim = ANIM.FALL;
    if (st.fall <= 0) { st.fall = 0; st.psi = 0; st.v = Math.max(st.v, 3.5); st.safe = 1.5; ev?.('up'); }
    return st;
  }
  let air = st.y > 0; const k = tr.curv(st.s), jump = inp.jump && !st.jh; st.jh = !!inp.jump;
  const want = clamp(inp.steer, -1, 1), rate = 6.5 * spec.agility * dt; st.steer += clamp(want - st.steer, -rate, rate);
  const turn = Math.abs(st.steer), push = inp.push && !inp.brake;

  if (jump) {
    if (!air) { st.y = 0.001; st.vy = 3.4; air = true; ev?.('jump'); }
    else if (!st.trick) { st.trick = 0.0001; st.kind = want > 0.35 ? 1 : want < -0.35 ? 2 : 0; ev?.('trick', st.kind); }
  }
  // Slide: engere Kurven; in echten Kurven lädt er Schwung auf
  const slide = !air && inp.slide && st.v > (st.slide ? 3.5 : 5);
  if (slide) { if (Math.abs(k) > 0.008 && k * st.steer > 0) st.charge = Math.min(1.8, st.charge + dt * Math.min(1, turn * 1.4)); }
  else if (st.slide) { if (st.charge > 0.4) { st.boost = Math.max(st.boost, st.charge * 0.9); ev?.('boost', st.charge); } st.charge = 0; }
  st.slide = slide;

  const pushing = push && !air && st.v < 7.5 && !slide, tuck = push && !pushing && !air && !slide && turn < 0.6;
  let a = G * tr.grade(st.s) - (tuck ? 0.0017 : 0.0031) / (spec.speed * spec.speed) * (1 - 0.3 * (inp.draft || 0)) * st.v * st.v;
  if (!air) {
    a -= 0.12 + 0.5 * turn; if (pushing) a += 2.8 * (1 - st.v / 11); if (inp.brake) a -= 4.8;
    if (slide) a -= turn < 0.2 ? 5 : 1.5;
    if (Math.abs(st.d) > tr.half) a -= (1.6 + 0.16 * st.v) / spec.rough;
  }
  if (st.boost > 0) { st.boost = Math.max(0, st.boost - dt); a += 4.6; }
  st.v = clamp(st.v + a * dt, 0, VMAX);

  const w = air ? 0 : st.steer * turnRate(st, spec), ds = st.v * Math.cos(st.psi) / Math.max(0.35, 1 - k * st.d);
  st.s += ds * dt; st.d += st.v * Math.sin(st.psi) * dt; st.psi = clamp(st.psi + (w - k * ds) * dt, -1.2, 1.2);

  if (air) {
    st.vy -= G * dt; st.y += st.vy * dt;
    if (st.trick > 0) { st.trick += dt; if (st.trick >= TRICK_T) { st.trick = 0; st.done++; } }
    if (st.y <= 0) {
      st.y = 0; st.vy = 0; air = false;
      if (st.trick > 0 && st.trick < TRICK_T * 0.8) { crash(st, ev); return st; }
      const n = st.done + (st.trick > 0 ? 1 : 0); st.trick = 0; st.done = 0; if (n) st.boost = Math.max(st.boost, 0.35 + n * 0.4); ev?.('land', n);
    }
  }
  // Leitplanke
  if (Math.abs(st.d) > tr.lim) {
    const sd = Math.sign(st.d), hit = Math.max(0, st.v * Math.sin(st.psi) * sd); st.d = sd * tr.lim;
    if (hit > 5.5 && st.safe <= 0) { crash(st, ev); return st; }
    if (hit > 0) { st.v = Math.max(2, st.v - hit * 0.35); st.psi = -sd * 0.02; ev?.('scrape', hit); }
  }
  // Dinge auf der Straße
  if (!air) for (let i = 0; i < tr.items.length; i++) {
    const q = tr.items[i], I = ITEMS[q.t]; if (q.s - 4 > st.s) break; if (st.s < q.s || s0 > q.s + I.len || Math.abs(st.d - q.d) > I.hw + 0.2) continue;
    if (q.t === 'kies') { st.v = Math.max(3, st.v - 5 * dt / spec.rough); if (st.item !== i) ev?.('kies'); st.item = i; continue; }
    if (q.t === 'rampe') { if (st.s < q.s + I.len || s0 >= q.s + I.len) continue; st.y = 0.6; st.vy = Math.min(5.4, 1.4 + st.v * 0.21); st.slide = false; ev?.('ramp'); break; }
    if (st.item === i) continue; st.item = i;
    if (q.t === 'pfeil') { st.boost = Math.max(st.boost, 1); ev?.('boost', 1); }
    else if (st.safe <= 0) { st.v *= q.t === 'loch' ? 0.62 : 0.8; ev?.(q.t, i); }
  }
  st.anim = st.y > 0 ? ANIM.AIR : st.slide ? ANIM.SLIDE : inp.brake && st.v > 0.5 ? ANIM.BRAKE : pushing ? ANIM.PUSH : tuck ? ANIM.TUCK : ANIM.STAND;
  return st;
}

// Windschatten: 0…1, wenn jemand dicht davor fährt
export function draftFrom(st, others) { let m = 0; for (const o of others) { const a = o.s - st.s; if (o !== st && a > 1 && a < 11 && Math.abs(o.d - st.d) < 1) m = Math.max(m, 1 - (a - 1) / 10); } return m; }
// Rempeln: schiebt nur "st" zur Seite, der andere wird dort gerechnet, wo er hingehört
export function bump(st, o) {
  const a = st.s - o.s, b = st.d - o.d; if (Math.abs(a) > 1.1 || Math.abs(b) > 0.75 || Math.abs(st.y - o.y) > 0.6 || st.fall > 0 || st.safe > 0) return false;
  st.d += (b >= 0 ? 1 : -1) * (0.75 - Math.abs(b)) * 0.35; if (a < 0 && st.v > o.v) st.v += (Math.max(o.v, st.v - 2) - st.v) * 0.12; return true;
}

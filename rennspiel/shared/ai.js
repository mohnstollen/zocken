// KI-Fahrer: folgt der Ideallinie, bremst nach Geschwindigkeitsprofil, überholt und weicht aus.
const g = 9.81, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export const DIFFICULTY = {
  leicht: { name: 'Leicht', skill: 0.80, band: 0.05 },
  mittel: { name: 'Mittel', skill: 0.88, band: 0.03 },
  schwer: { name: 'Schwer', skill: 0.95, band: 0 },
  profi:  { name: 'Profi',  skill: 1.0,  band: 0 },
};

const cache = new Map();
export function speedProfile(tr, spec, wet) {
  const key = [tr.id, spec.v.id, spec.aero.toFixed(6), spec.vmax.toFixed(2), wet].join('|'); if (cache.has(key)) return cache.get(key);
  const n = tr.n, X = [], Z = [], v = new Float64Array(n), k = new Float64Array(n), ks = new Float64Array(n), mu = spec.mu * (wet ? 0.74 : 1);
  for (let i = 0; i < n; i++) { X.push(tr.x[i] - tr.tz[i] * tr.line[i]); Z.push(tr.z[i] + tr.tx[i] * tr.line[i]); }
  const st = Math.max(1, Math.round(4 / tr.ds));
  for (let i = 0; i < n; i++) {
    const a = (i + n - st) % n, b = (i + st) % n, x1 = X[i] - X[a], z1 = Z[i] - Z[a], x2 = X[b] - X[i], z2 = Z[b] - Z[i];
    ks[i] = Math.atan2(x1 * z2 - z1 * x2, x1 * x2 + z1 * z2) / ((Math.hypot(x1, z1) + Math.hypot(x2, z2)) / 2); k[i] = Math.abs(ks[i]);
  }
  for (let i = 0; i < n; i++) {
    const q = Math.max(k[i], (k[(i + 1) % n] + k[(i + n - 1) % n]) / 2, 1e-5), den = q - mu * spec.aero;
    v[i] = Math.min(spec.vmax * 1.05, den > 1e-6 ? Math.sqrt(mu * g / den) : 999);
  }
  for (let p = 0; p < 2; p++) for (let i = n - 1; i >= 0; i--) {
    const j = (i + 1) % n, w = v[j], gr = mu * (g + spec.aero * w * w), lat = clamp(w * w * k[j] / gr, 0, 0.97);
    const a = gr * Math.max(0.3, Math.sqrt(1 - lat * lat)) * 0.86 + spec.drag * w * w / spec.mass + g * tr.grade[i];
    v[i] = Math.min(v[i], Math.sqrt(w * w + 2 * Math.max(1, a) * tr.ds));
  }
  v.k = ks;
  if (cache.size > 200) cache.clear();
  cache.set(key, v); return v;
}

export function newBrain(rnd = Math.random) {
  return { pace: (rnd() - 0.5) * 0.035, bias: (rnd() - 0.5) * 0.7, dev: 0, want: 0, stuck: 0, react: 0.05 + rnd() * 0.4, wob: rnd() * 100, hold: 0 };
}
const P = {};
// others: Liste aller Autos; scale: Tempo-Faktor (Schwierigkeit inkl. Gummiband)
export function drive(car, b, tr, others, scale, wet, dt, inp) {
  const sp = car.spec, prof = speedProfile(tr, sp, wet), v = Math.max(car.vx, 0), half = tr.half - sp.wid / 2 - 0.1;
  b.wob += dt;
  const f = Math.sqrt(clamp(scale * (1 + b.pace), 0.5, 1.02)) * (1 + 0.006 * Math.sin(b.wob * 0.37));
  let target = 1e9;
  for (const t of [0, 0.12, 0.25]) target = Math.min(target, prof[Math.floor((car.s + v * t + (t ? 2.5 : 0)) / tr.ds) % tr.n]);
  target *= f;

  // Verkehr
  b.hold -= dt; let sideL = -half, sideR = half, block = null, gapB = 1e9;
  for (const o of others) {
    if (o === car) continue;
    let d = o.s - car.s; if (d > tr.length / 2) d -= tr.length; else if (d < -tr.length / 2) d += tr.length;
    if (d < -7 || d > 60) continue;
    const L = (o.spec.len + sp.len) / 2, need = (o.spec.wid + sp.wid) / 2 + 0.35, dl = o.lat - car.lat;
    if (Math.abs(d) < L + 0.8) { // nebeneinander: Platz lassen
      if (dl > 0) sideR = Math.min(sideR, o.lat - need); else sideL = Math.max(sideL, o.lat + need);
    } else if (d > 0) {
      const closing = v - o.vx, ttc = (d - L) / Math.max(closing, 0.1);
      if ((ttc < 2.2 || d < L + 7) && Math.abs(dl) < need + 0.6 && d < gapB) { gapB = d; block = o; }
    }
  }
  if (block) {
    const need = (block.spec.wid + sp.wid) / 2 + 0.55, roomR = half - block.lat, roomL = block.lat + half;
    if (b.hold <= 0 || !b.side) { b.side = roomR > need && (roomL <= need || Math.abs(block.lat + need - car.lat) < Math.abs(block.lat - need - car.lat)) ? 1 : roomL > need ? -1 : 0; b.hold = 1.2; }
    if (b.side) b.want = block.lat + b.side * need;
    const free = Math.abs(block.lat - car.lat) - (block.spec.wid + sp.wid) / 2, gap = gapB - (block.spec.len + sp.len) / 2;
    if (free < 0.1) target = Math.min(target, Math.max(block.vx, 0) + Math.max(-3, (gap - 2.5) * 0.9));
    b.pass = 1;
  } else if (b.hold <= 0) { b.pass = 0; b.side = 0; }

  // Lenkung: Krümmung der Linie als Vorsteuerung + Regelung auf Querabweichung und Richtung
  const t0 = 0.1, sa = car.s + v * t0, line = tr.at(sa, 0, P).line;
  let want = line + b.bias * 0.4;
  if (b.pass) want = b.want;
  want = sideL > sideR ? car.lat : clamp(want, sideL, sideR);
  want = clamp(want, -half, half);
  if (!b.init) { b.dev = car.lat - line; b.init = 1; }
  b.dev += clamp(want - line - b.dev, -dt * 4.5, dt * 4.5);
  const lt = clamp(line + b.dev, -half, half), ch = Math.cos(car.h), sh = Math.sin(car.h);
  const wx = ch * car.vx - sh * car.vy, wz = sh * car.vx + ch * car.vy;
  const lat = car.lat + (wz * car.tx - wx * car.tz) * t0;
  const Lp = 5.5 + v * 0.26, th0 = Math.atan2(P.tz, P.tx), dl = (tr.at(sa + 4, 0, P).line - line) / 4 * (Math.abs(b.dev) > 1 ? 0.3 : 1), th = th0 + dl;
  const dir = v > 3 ? Math.atan2(wz, wx) : car.h, psi = Math.atan2(Math.sin(dir - th), Math.cos(dir - th));
  const kn = prof.k[Math.floor((car.s + v * 0.12 + 1) / tr.ds) % tr.n] + 2 * clamp(lt - lat, -4, 4) / (Lp * Lp) - 2 * psi / Lp;
  inp.steer = clamp(kn / car.kMax, -1, 1);
  if (Math.abs(kn) > car.kMax * 1.15 && v > 12) target = Math.min(target, v - 1.5);

  if (car.off > 0.5) target = Math.min(target, 28);
  const e = target - v; inp.thr = e > 0 ? clamp(e * 0.7 + 0.25, 0, 1) : 0; inp.brk = e < -0.4 ? clamp(-e * 0.45, 0, 1) : 0;
  if (inp.brk && v < 1.5) { inp.brk = 0; inp.thr = 0; }
  inp.hand = false; inp.manual = false;
  b.stuck = v < 2.5 ? b.stuck + dt : 0;
  return b.stuck > 4;
}

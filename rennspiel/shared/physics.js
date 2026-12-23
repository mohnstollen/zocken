// Fahrphysik (Arcade-Einspurmodell mit Reibkreis). Läuft identisch im Browser (eigenes Auto) und auf dem Server (KI).
export const DT = 1 / 60;
const g = 9.81, KMH = 1 / 3.6;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// Fahrzeugdaten + Setup (je −2…2) → abgeleitete Kennwerte
export function makeSpec(v, setup = {}) {
  const a = clamp(+setup.aero || 0, -2, 2), ge = clamp(+setup.gear || 0, -2, 2), ch = clamp(+setup.chassis || 0, -2, 2);
  const vmax = v.vmax * KMH * (1 - 0.014 * a), P = v.power * 1000 * 0.92;
  const aero = v.aero * (1 + 0.075 * a) + a * 0.00002;
  // Luftwiderstand so, dass vmax auf der Ebene genau erreicht wird
  const drag = (P / vmax - v.mass * 0.12) / (vmax * vmax);
  const top = vmax * (1.04 + 0.03 * ge), first = v.gears >= 7 ? 0.23 : 0.27, gearV = [];
  for (let i = 0; i < v.gears; i++) gearV.push(top * Math.pow(first, 1 - i / (v.gears - 1)));
  return {
    v, P, mass: v.mass, aero, mu: v.mu, drag, vmax, gearV, len: v.len, wid: v.wid,
    traction: v.drive === 'awd' ? 0.86 : v.drive === 'fwd' ? 0.56 : 0.68, drive: v.drive,
    resp: 12 + ch * 0.9, bite: 1.03 + ch * 0.012, stab: 12 - ch * 0.8, kGeom: 0.215 - v.len * 0.013,
    shift: v.body === 'cigar' ? 0.22 : 0.07,
  };
}
export function newCar(spec, p) {
  return { spec, x: p.x, z: p.z, h: p.h, vx: 0, vy: 0, r: 0, steer: 0, thr: 0, brk: 0, gear: 1, rpm: spec.v.idle, shiftT: 0, i: p.i, s: 0, lat: 0, prog: p.prog || 0, y: 0, grade: 0, off: 0, surf: 'r', hit: 0, slip: 0, draft: 0, kMax: 0.1, grip: 10, tx: 1, tz: 0 };
}
const pj = {};
export function sync(car, tr) { // Streckenposition nach Versetzen neu bestimmen
  tr.project(car.x, car.z, car.i, pj); car.i = pj.i; car.s = pj.s; car.lat = pj.lat; car.y = pj.y; car.grade = pj.grade; car.tx = pj.tx; car.tz = pj.tz;
}
export function placeAt(car, tr, s, lat, prog) {
  const p = tr.at(s, lat); car.x = p.x; car.z = p.z; car.h = p.h; car.i = p.i; car.vx = car.vy = car.r = 0; car.gear = 1; sync(car, tr); if (prog != null) car.prog = prog;
}

// inp: {steer −1..1, thr 0..1, brk 0..1, hand, up, down, manual}; opt: {wet, assist 0..2}
export function step(car, inp, tr, dt, opt) {
  const sp = car.spec, v = car.vx, av = Math.abs(v), al = Math.abs(car.lat);
  // Untergrund
  const side = car.lat > 0 ? tr.sr[car.i] : tr.sl[car.i], o = clamp((al - tr.half - 0.1) / 1.6, 0, 1);
  let mu = sp.mu * (opt.wet ? 0.74 : 1), res = 0.12;
  car.off = o; car.surf = o > 0.3 ? side : 'r';
  if (o > 0) {
    if (side === 'g') { mu *= 1 - o * (opt.wet ? 0.6 : 0.5); res += o * (1.6 + 0.055 * av); }
    else if (side === 'k') { mu *= 1 - o * 0.45; res += o * (4.5 + 0.13 * av); }
    else mu *= 1 - o * 0.06;
  }
  const grip = mu * (g + sp.aero * v * v);
  car.grip = grip;

  // Antrieb
  const gv = sp.gearV; let thr = inp.thr, brk = inp.brk, reverse = false;
  if (car.shiftT > 0) car.shiftT -= dt;
  if (brk > 0.1 && thr < 0.1 && v < 0.6) { reverse = true; car.gear = 0; }
  else if (car.gear === 0 && (thr > 0.1 || v > 0.6)) car.gear = 1;
  if (car.gear > 0) {
    if (inp.manual) {
      if (inp.up && car.gear < gv.length) { car.gear++; car.shiftT = sp.shift; }
      if (inp.down && car.gear > 1 && av < gv[car.gear - 2] * 1.05) { car.gear--; car.shiftT = sp.shift; }
    } else if (car.shiftT <= 0) {
      if (car.gear < gv.length && av > gv[car.gear - 1] * 0.975) { car.gear++; car.shiftT = sp.shift; }
      else if (car.gear > 1 && av < gv[car.gear - 2] * (thr > 0.5 ? 0.8 : 0.7)) { car.gear--; car.shiftT = sp.shift * 0.5; }
    }
  }
  const rr = car.gear ? av / gv[car.gear - 1] : av / 12;
  let pf = rr > 1.015 ? 0 : rr > 0.95 ? 1 - (rr - 0.95) * 1.2 : rr > 0.75 ? 1 : 0.42 + 0.58 * rr / 0.75;
  if (car.shiftT > 0) pf *= 0.15;
  const latUse = clamp(Math.abs(car.vy * sp.stab) / grip, 0, 0.93), room = Math.sqrt(1 - latUse * latUse);
  let drive = 0, brake = 0, spin = 0;
  if (reverse) drive = v > -9 ? -4 * brk : 0;
  else {
    const want = thr * pf * sp.P / (sp.mass * Math.max(av, 7)), lim = grip * sp.traction * (opt.assist > 0 ? Math.max(room, 0.3) : 1);
    drive = Math.min(want, lim); spin = clamp((want - lim) / 6, 0, 1);
    brake = brk * grip * (opt.assist > 0 ? Math.max(room, 0.32) : 0.96);
  }
  const drag = sp.drag * v * v / sp.mass * (1 - 0.32 * car.draft);
  const cosT = Math.cos(car.h) * car.tx + Math.sin(car.h) * car.tz;
  let ax = drive - Math.sign(v) * (drag + res) - g * car.grade * cosT;
  if (av > 0.3) ax -= Math.sign(v) * brake; else if (brake > 0 && !reverse || thr < 0.05 && !reverse) { ax = 0; car.vx *= 0.8; }
  if (!reverse && av > 0.3 && Math.sign(v + ax * dt) !== Math.sign(v) && thr < 0.05) { ax = -v / dt; }

  // Querdynamik
  const used = clamp((drive - brake) / grip, -0.97, 0.97), hand = inp.hand ? 0.45 : 1;
  const latAvail = grip * Math.sqrt(1 - used * used * 0.9) * hand;
  const over = opt.assist >= 2 ? sp.bite : opt.assist === 1 ? sp.bite + 0.06 : sp.bite + 0.2;
  car.kMax = Math.min(sp.kGeom, latAvail * over / Math.max(v * v, 1) / hand);
  car.steer += clamp(inp.steer - car.steer, -dt * 9, dt * 9);
  let rT = v * car.steer * car.kMax;
  if (opt.assist === 0 && sp.drive === 'rwd' && spin > 0 && av > 4) rT *= 1 + spin * 0.45; // Leistungsübersteuern
  car.r += (rT - car.r) * Math.min(1, dt * sp.resp);
  const ay = clamp(-car.vy * sp.stab, -latAvail, latAvail);
  const nvx = car.vx + (ax + car.r * car.vy) * dt, nvy = car.vy + (ay - car.r * car.vx) * dt;
  car.vx = nvx; car.vy = nvy;
  car.slip = clamp(Math.abs(car.vy) / 2.6 - 0.55, 0, 1) * (av > 6 ? 1 : 0) + (brk > 0.9 && av > 12 ? 0.12 : 0) + (spin > 0.6 && av < 14 ? spin * 0.5 : 0);
  car.thr = thr; car.brk = brk; car.ax = ax; car.ay = ay;

  car.h += car.r * dt;
  const c = Math.cos(car.h), s = Math.sin(car.h);
  car.x += (c * car.vx - s * car.vy) * dt; car.z += (s * car.vx + c * car.vy) * dt;

  // Streckenposition + Barrieren
  tr.project(car.x, car.z, car.i, pj);
  const rel = Math.abs(s * pj.tx - c * pj.tz), ext = sp.wid / 2 * Math.sqrt(1 - rel * rel) + sp.len / 2 * rel;
  car.hit = 0;
  const pen = pj.lat > 0 ? pj.lat + ext - pj.br : pj.lat - ext + pj.bl, bad = pj.lat > 0 ? pen > 0 : pen < 0;
  if (bad) {
    const nx = -pj.tz, nz = pj.tx, sg = Math.sign(pj.lat); // n zeigt nach rechts
    car.x -= nx * pen; car.z -= nz * pen;
    let wx = c * car.vx - s * car.vy, wz = s * car.vx + c * car.vy, vn = wx * nx + wz * nz, vt = wx * pj.tx + wz * pj.tz;
    if (vn * sg > 0) {
      const imp = Math.abs(vn); car.hit = imp;
      vn *= -0.22; vt *= 1 - Math.min(0.55, 0.005 + imp * 0.017);
      const th = Math.atan2(pj.tz, pj.tx) + (vt < 0 ? Math.PI : 0); let dh = th - car.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      if (Math.abs(dh) < 1.3) car.h += dh * Math.min(0.5, 0.05 + imp * 0.03);
      car.r *= 0.3;
      wx = vn * nx + vt * pj.tx; wz = vn * nz + vt * pj.tz;
      const c2 = Math.cos(car.h), s2 = Math.sin(car.h); car.vx = wx * c2 + wz * s2; car.vy = (-wx * s2 + wz * c2) * 0.6;
    }
    tr.project(car.x, car.z, pj.i, pj);
  }
  let d = pj.s - car.s; if (d > tr.length / 2) d -= tr.length; else if (d < -tr.length / 2) d += tr.length;
  car.prog += d; car.s = pj.s; car.i = pj.i; car.lat = pj.lat; car.y = pj.y; car.grade = pj.grade; car.tx = pj.tx; car.tz = pj.tz;

  // Drehzahl
  const id = sp.v.idle, tgt = car.gear === 0 ? id + av * 250 : Math.max(id + thr * 0.25 * sp.v.redline * (av < 8 ? 1 : 0), clamp(av / gv[car.gear - 1], 0, 1.03) * sp.v.redline);
  car.rpm += (tgt - car.rpm) * Math.min(1, dt * 18);
}

// Berührung zweier Autos. Verändert nur a – jeder löst seine eigene Hälfte.
export function collide(a, b) {
  const dx = a.x - b.x, dz = a.z - b.z; if (dx * dx + dz * dz > 36) return 0;
  const la = a.spec.len, lb = b.spec.len, ra = a.spec.wid / 2, rb = b.spec.wid / 2;
  const ca = Math.cos(a.h), sa = Math.sin(a.h), cb = Math.cos(b.h), sb = Math.sin(b.h);
  let best = 0, nx = 0, nz = 0, oa = 0;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const ka = i * (la / 2 - ra), kb = j * (lb / 2 - rb);
    const ex = a.x + ca * ka - b.x - cb * kb, ez = a.z + sa * ka - b.z - sb * kb, d = Math.hypot(ex, ez) || 0.01, p = ra + rb - d;
    if (p > best) { best = p; nx = ex / d; nz = ez / d; oa = ka; }
  }
  if (!best) return 0;
  a.x += nx * best * 0.5; a.z += nz * best * 0.5;
  let ax = ca * a.vx - sa * a.vy, az = sa * a.vx + ca * a.vy;
  const vn = (ax - (cb * b.vx - sb * b.vy)) * nx + (az - (sb * b.vx + cb * b.vy)) * nz;
  if (vn >= 0) return 0;
  const j = -vn * 0.62; ax += nx * j; az += nz * j;
  a.r += clamp(oa * (ca * nz - sa * nx) * j * 0.05, -0.6, 0.6);
  a.vx = ax * ca + az * sa; a.vy = -ax * sa + az * ca;
  return -vn;
}
// Windschatten 0..1 aus der Position des Vordermanns
export function draftFrom(car, o) {
  const c = Math.cos(car.h), s = Math.sin(car.h), dx = o.x - car.x, dz = o.z - car.z, f = dx * c + dz * s, l = Math.abs(-dx * s + dz * c);
  if (f < 3 || f > 45 || l > 2.4) return 0;
  return (1 - f / 45) * (1 - l / 2.4) * clamp(o.vx / 40, 0, 1);
}

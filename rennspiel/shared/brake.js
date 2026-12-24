// Bremszonen: wo muss ein Auto für welche Kurve bremsen? Grundlage für die Schilder am Streckenrand.
import { speedProfile } from './ai.js';
// → [{ brake: Bremspunkt (m), corner: Kurveneingang (m), v0, v1 (m/s), side: Innenseite (1 rechts, −1 links) }]
export function brakeZones(tr, spec, wet = false) {
  const n = tr.n, prof = speedProfile(tr, spec, wet), v = Float64Array.from(prof), out = [];
  for (let p = 0; p < 2; p++) for (let i = 0; i < n; i++) { // Beschleunigung begrenzt das Tempo auf kurzen Geraden
    const j = (i + 1) % n, w = v[i], a = Math.min(spec.P / (spec.mass * Math.max(w, 5)), spec.mu * 9.81 * spec.traction) - spec.drag * w * w / spec.mass - 9.81 * tr.grade[i]; v[j] = Math.min(prof[j], Math.sqrt(Math.max(4, w * w + 2 * a * tr.ds)));
  }
  const falls = i => v[(i + 1) % n] < v[i] - 0.04 * tr.ds, start = [...v.keys()].find(i => !falls(i)) ?? 0;
  for (let q = 0; q < n;) {
    const i = (start + q) % n; if (!falls(i)) { q++; continue; }
    let e = q, flat = 0; while (e < q + n && flat * tr.ds < 12) { flat = falls((start + e) % n) ? 0 : flat + 1; e++; } e -= flat;
    const j = (start + e) % n, v0 = v[i], v1 = v[j];
    if (v0 - v1 > 7 && v1 / v0 < 0.8) { let c = 0; for (let k = 0; k * tr.ds < 60; k++) c += tr.curv[(j + k) % n]; out.push({ brake: i * tr.ds, corner: j * tr.ds, v0, v1, side: c > 0 ? 1 : -1 }); }
    q = e + 1;
  }
  return out;
}

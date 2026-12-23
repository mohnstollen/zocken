// Streckengeometrie: Position entlang der Strecke (s), Querversatz (lat, rechts positiv), Oberfläche.
// Koordinaten: x = Osten, z = Süden, y = Höhe. Blickwinkel h: vorwärts = (cos h, sin h).
const G = 30;

export class Track {
  constructor(d) {
    this.id = d.id; this.n = d.n; this.length = d.length; this.ds = d.length / d.n; this.half = d.half;
    const f = (a, k) => Float64Array.from(a, v => v / k);
    this.x = f(d.x, 100); this.z = f(d.z, 100); this.y = f(d.y, 100);
    this.bl = f(d.bl, 10); this.br = f(d.br, 10); this.line = f(d.line, 100);
    this.sl = d.sl; this.sr = d.sr; this.corners = d.corners; this.tunnels = d.tunnels; this.data = d;
    const n = this.n;
    this.tx = new Float64Array(n); this.tz = new Float64Array(n); this.grade = new Float64Array(n); this.curv = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const a = (i + n - 1) % n, b = (i + 1) % n, dx = this.x[b] - this.x[a], dz = this.z[b] - this.z[a], l = Math.hypot(dx, dz);
      this.tx[i] = dx / l; this.tz[i] = dz / l; this.grade[i] = (this.y[b] - this.y[a]) / l;
    }
    for (let i = 0; i < n; i++) {
      const a = (i + n - 1) % n, b = (i + 1) % n;
      this.curv[i] = Math.atan2(this.tx[a] * this.tz[b] - this.tz[a] * this.tx[b], this.tx[a] * this.tx[b] + this.tz[a] * this.tz[b]) / (2 * this.ds);
    }
    this.hash = new Map();
    for (let i = 0; i < n; i++) { const k = this.key(this.x[i], this.z[i]); if (!this.hash.has(k)) this.hash.set(k, []); this.hash.get(k).push(i); }
  }
  key(x, z) { return Math.floor(x / G) * 100003 + Math.floor(z / G); }

  // nächster Stützpunkt überall auf der Strecke (−1 wenn weiter weg als R)
  nearest(x, z, R = 60) {
    const c = Math.ceil(R / G), gx = Math.floor(x / G), gz = Math.floor(z / G); let b = -1, m = R * R;
    for (let a = gx - c; a <= gx + c; a++) for (let q = gz - c; q <= gz + c; q++) {
      const l = this.hash.get(a * 100003 + q); if (!l) continue;
      for (const i of l) { const d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2; if (d < m) { m = d; b = i; } }
    }
    return b;
  }
  // Projektion ab bekanntem Stützpunkt; out = {i, u, s, lat}
  project(x, z, hint, out = {}) {
    const n = this.n; let i = hint, d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2;
    for (let guard = 0; guard < 60; guard++) {
      const a = (i + 1) % n, b = (i + n - 1) % n, da = (this.x[a] - x) ** 2 + (this.z[a] - z) ** 2, db = (this.x[b] - x) ** 2 + (this.z[b] - z) ** 2;
      if (da < d && da <= db) { i = a; d = da; } else if (db < d) { i = b; d = db; } else break;
    }
    // u: Anteil zum nächsten Punkt (−0.5..0.5), Quer aus Tangente
    const dx = x - this.x[i], dz = z - this.z[i];
    let u = (dx * this.tx[i] + dz * this.tz[i]) / this.ds; u = u < -0.6 ? -0.6 : u > 0.6 ? 0.6 : u;
    const j = (u >= 0 ? i + 1 : i + n - 1) % n, w = Math.abs(u);
    let tx = this.tx[i] * (1 - w) + this.tx[j] * w, tz = this.tz[i] * (1 - w) + this.tz[j] * w; const l = Math.hypot(tx, tz); tx /= l; tz /= l;
    const px = this.x[i] + (this.x[j] - this.x[i]) * w, pz = this.z[i] + (this.z[j] - this.z[i]) * w;
    out.i = i; out.tx = tx; out.tz = tz;
    out.lat = (x - px) * -tz + (z - pz) * tx;
    out.s = ((i + u) * this.ds + this.length) % this.length;
    out.y = this.y[i] + (this.y[j] - this.y[i]) * w; out.grade = this.grade[i] * (1 - w) + this.grade[j] * w;
    out.br = this.br[i] + (this.br[j] - this.br[i]) * w; out.bl = this.bl[i] + (this.bl[j] - this.bl[i]) * w;
    return out;
  }
  // interpolierte Werte an Streckenmeter s
  at(s, lat = 0, out = {}) {
    const n = this.n, f = (((s / this.ds) % n) + n) % n, i = Math.floor(f) % n, u = f - Math.floor(f), j = (i + 1) % n;
    let tx = this.tx[i] + (this.tx[j] - this.tx[i]) * u, tz = this.tz[i] + (this.tz[j] - this.tz[i]) * u; const l = Math.hypot(tx, tz); tx /= l; tz /= l;
    out.i = i; out.tx = tx; out.tz = tz; out.h = Math.atan2(tz, tx);
    out.x = this.x[i] + (this.x[j] - this.x[i]) * u - tz * lat; out.z = this.z[i] + (this.z[j] - this.z[i]) * u + tx * lat;
    out.y = this.y[i] + (this.y[j] - this.y[i]) * u; out.line = this.line[i] + (this.line[j] - this.line[i]) * u; out.curv = this.curv[i] + (this.curv[j] - this.curv[i]) * u;
    return out;
  }
  // Startplatz k (0 = Pole): versetzt zu zweit, hinter der Linie
  grid(k) {
    const gap = 8, s = -(6 + k * gap), lat = (k % 2 ? 1 : -1) * Math.min(2.6, this.half - 2.4);
    const p = this.at(s, lat); return { x: p.x, z: p.z, h: p.h, i: p.i, prog: s };
  }
  cornerAt(s) {
    let best = null, bd = 90;
    for (const c of this.corners) { let d = Math.abs(c[0] - s); d = Math.min(d, this.length - d); if (d < bd) { bd = d; best = c[1]; } }
    return best;
  }
}

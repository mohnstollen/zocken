// Lädt OpenStreetMap-Rohdaten kachelweise in einen Cache-Ordner (nur zum Backen neuer Strecken nötig).
// Aufruf: node fetch-osm.mjs <cache-ordner>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { AREAS } from './areas.mjs';

const out = process.argv[2];
if (!out) { console.error('Aufruf: node fetch-osm.mjs <cache-ordner>'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

function get(url, file) {
  // curl statt fetch: respektiert Proxy-Einstellungen
  execFileSync('curl', ['-sSf', '--compressed', '-m', '50', '-A', 'racing-game-track-baker/1.0', '-o', file + '.tmp', url]);
  fs.renameSync(file + '.tmp', file);
}
const only = process.argv[3];
for (const [id, a] of Object.entries(AREAS)) {
  if (only && only !== id) continue;
  const [s, w, n, e] = a.bbox, step = a.step || 0.02;
  for (let la = s, i = 0; la < n - 1e-9; la += step, i++)
    for (let lo = w, j = 0; lo < e - 1e-9; lo += step, j++) {
      const f = path.join(out, `${id}_${i}_${j}.json`);
      if (fs.existsSync(f)) continue;
      const bb = [lo, la, Math.min(lo + step, e), Math.min(la + step, n)].map(v => v.toFixed(5)).join(',');
      try { get(`https://api.openstreetmap.org/api/0.6/map.json?bbox=${bb}`, f); console.log(path.basename(f), (fs.statSync(f).size / 1e6).toFixed(1) + ' MB'); }
      catch (err) { console.error('FEHLER', id, bb, String(err.stderr || err.message).slice(0, 200)); }
    }
  // Höhenkacheln (Terrarium, Zoom 14)
  const z = 14, N = 2 ** z, m = 0.012;
  const X = lo => Math.floor((lo + 180) / 360 * N);
  const Y = la => { const r = la * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * N); };
  for (let x = X(w - m); x <= X(e + m); x++) for (let y = Y(n + m); y <= Y(s - m); y++) {
    const f = path.join(out, `dem_${z}_${x}_${y}.png`);
    if (!fs.existsSync(f)) get(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`, f);
  }
  console.log(id, 'Höhendaten ok');
}

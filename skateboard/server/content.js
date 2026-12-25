// Einstellungen aus config/ und die daraus gebauten Strecken
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Track, buildTrack, randomDef } from '../shared/track.js';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'config', f), 'utf8'));
export const server = read('server.json'), boards = read('boards.json'), defs = read('tracks.json'), { points, tours } = read('tours.json');
export const board = id => boards.find(b => b.id === id) || boards[0];
const made = new Map();
export const validTrack = id => typeof id === 'string' && (defs.some(d => d.id === id) || /^zufall-[1-9]\d{0,3}$/.test(id));
export function track(id) { // { tr, json, meta }
  let e = made.get(id); if (e) return e;
  const def = defs.find(d => d.id === id) || randomDef(+id.slice(7)), data = buildTrack(def), tr = new Track(data), pts = [];
  for (let i = 0; i < tr.finish / 2; i += 8) pts.push([Math.round(-data.x[i]), Math.round(-data.z[i])]);
  e = { tr, json: JSON.stringify(data), meta: { id, name: def.name, text: def.text, theme: def.theme, length: tr.finish - 30, drop: Math.round(data.y[15] - data.y[tr.finish >> 1]), curves: def.segs.length, outline: pts } };
  if (made.size > 60) for (const k of made.keys()) if (k.startsWith('zufall-')) { made.delete(k); break; }
  made.set(id, e); return e;
}
export const tracks = defs.map(d => track(d.id).meta);

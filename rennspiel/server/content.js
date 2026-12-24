// Lädt Konfiguration und Strecken
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Track } from '../shared/track.js';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = n => {
  const f = path.join(ROOT, 'config', n + '.json');
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.error(`Fehler in ${f}: ${e.message}`); process.exit(1); }
};
export const server = cfg('server'), classes = cfg('classes'), vehicles = cfg('vehicles'), tracks = cfg('tracks'), champ = cfg('championships');
export const vehicle = Object.fromEntries(vehicles.map(v => [v.id, v]));
export const byClass = {}; for (const v of vehicles) (byClass[v.class] ||= []).push(v);

const problem = m => { console.error('Konfiguration: ' + m); process.exit(1); };
for (const v of vehicles) if (!classes[v.class]) problem(`Fahrzeug ${v.id} hat unbekannte Klasse ${v.class}`);
for (const [id, t] of Object.entries(tracks)) {
  if (!fs.existsSync(path.join(ROOT, 'tracks', id + '.json'))) problem(`Streckendatei tracks/${id}.json fehlt`);
  for (const c of t.classes) if (!byClass[c]) problem(`Strecke ${id}: Klasse ${c} hat keine Fahrzeuge`);
}
for (const p of champ.presets) for (const [t, c] of p.rounds) if (!tracks[t]?.classes.includes(c)) problem(`Meisterschaft ${p.id}: ${c} passt nicht zu ${t}`);

const loaded = {};
export const track = id => loaded[id] ||= new Track(JSON.parse(fs.readFileSync(path.join(ROOT, 'tracks', id + '.json'), 'utf8')));

// Kleine Umrisse und Eckdaten für die Menüs
const sketch = id => {
  const t = track(id), st = Math.max(1, Math.floor(t.n / 260)), pts = []; for (let i = 0; i < t.n; i += st) pts.push([Math.round(t.x[i]), Math.round(t.z[i])]);
  return { len: Math.round(t.length), climb: Math.round(Math.max(...t.y) - Math.min(...t.y)), pts };
};
export const outline = Object.fromEntries(Object.keys(tracks).map(id => [id, sketch(id)]));

// Selbst gebaute Strecken kommen zur Laufzeit dazu
export function addTrack(id, meta, data) { loaded[id] = new Track(data); tracks[id] = meta; outline[id] = sketch(id); }
export function removeTrack(id) { delete loaded[id]; delete tracks[id]; delete outline[id]; }
// Rundenzahl: je Strecke vorgegeben, langsame Klassen fahren weniger
export const lapsFor = (t, cls, len) => Math.max(1, Math.round(tracks[t].laps[len] * (classes[cls].laps || 1)));

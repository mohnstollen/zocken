// Plugins: Ordner mit plugin.json und main.js. Mitgelieferte liegen in plugins/, eigene in data/plugins/.
// Der Server führt keinen Plugin-Code aus. Er verteilt nur die Dateien und merkt sich, was eingeschaltet ist.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const API = 1, ID = /^[a-z0-9][a-z0-9-]{1,31}$/;
const str = (v, n, d = '') => typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : d;

// Einstellungen: Schalter (default true/false), Auswahl (options) oder Zahl (min, max, step)
export function cleanSettings(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 20).flatMap(s => {
    const id = str(s?.id, 24); if (!/^[a-z][a-z0-9_]*$/i.test(id) || id in Object.prototype) return []; const o = { id, name: str(s.name, 40, id) || id };
    if (s.options && typeof s.options === 'object') { o.options = Object.fromEntries(Object.entries(s.options).slice(0, 12).map(([k, v]) => [k, str(String(v), 40)])); const k = Object.keys(o.options); if (!k.length) return []; o.default = k.includes(String(s.default)) ? String(s.default) : k[0]; }
    else if (typeof s.default === 'number') { o.min = Number.isFinite(s.min) ? s.min : 0; o.max = Number.isFinite(s.max) ? Math.max(o.min, s.max) : Math.max(o.min, 100); o.step = s.step > 0 ? s.step : 1; o.default = Math.min(o.max, Math.max(o.min, s.default)); }
    else o.default = !!s.default;
    return [o];
  });
}
const valid = (s, v) => s.options ? typeof v === 'string' && Object.hasOwn(s.options, v) : typeof s.default === 'number' ? Number.isFinite(v) && v >= s.min && v <= s.max : typeof v === 'boolean';

export class Plugins {
  constructor(store, builtin) { this.store = store; this.dirs = [[path.resolve(builtin), true], [path.resolve(store.dir, 'plugins'), false]]; fs.mkdirSync(this.dirs[1][0], { recursive: true }); const S = store.data.plugins; S.active ||= {}; S.settings ||= {}; this.scan(); }
  scan() {
    this.all = new Map();
    for (const [dir, builtin] of this.dirs) {
      let names = []; try { names = fs.readdirSync(dir).sort(); } catch { /* Ordner fehlt */ }
      for (const id of names) {
        const d = path.join(dir, id); try { if (!fs.statSync(d).isDirectory()) continue; } catch { continue; }
        const p = { id, name: id, info: '', version: '', author: '', builtin, settings: [], dir: d }, fail = m => { p.error = m; };
        if (!ID.test(id)) { if (!id.startsWith('.')) this.all.set('!' + id, { ...p, id: '!' + id, error: 'Ordnername: nur Kleinbuchstaben, Ziffern und Bindestrich' }); continue; }
        if (this.all.has(id)) { this.all.set('!' + id, { ...p, id: '!' + id, error: 'Ein mitgeliefertes Plugin heißt schon so. Bitte den Ordner umbenennen.' }); continue; }
        try { const j = JSON.parse(fs.readFileSync(path.join(d, 'plugin.json'), 'utf8').replace(/^\uFEFF/, '')); Object.assign(p, { name: str(j.name, 40) || id, info: str(j.info, 200), version: str(String(j.version ?? ''), 16), author: str(j.author, 40), settings: cleanSettings(j.settings) }); if ((j.api ?? API) !== API) fail(`Braucht Plugin-Schnittstelle ${str(String(j.api), 8)}, dieses Spiel hat ${API}`); }
        catch (e) { fail(e.code === 'ENOENT' ? 'plugin.json fehlt' : 'plugin.json ist fehlerhaft: ' + e.message.slice(0, 120)); }
        if (!p.error && !fs.existsSync(path.join(d, 'main.js'))) fail('main.js fehlt');
        p.rev = this.stamp(d); this.all.set(id, p);
      }
    }
  }
  stamp(dir) { const h = crypto.createHash('sha1'); let n = 0; const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) { if (n++ > 500) return; const q = path.join(d, f.name); if (f.isDirectory()) walk(q); else if (f.isFile()) { const s = fs.statSync(q); h.update(`${q}|${s.size}|${s.mtimeMs}\n`); } } }; try { walk(dir); } catch { /* ändert sich gerade */ } return h.digest('hex').slice(0, 10); }
  on(id) { const p = this.all.get(id); return !!p && !p.error && Object.hasOwn(this.store.data.plugins.active, id); }
  values(p) { const v = Object.hasOwn(this.store.data.plugins.settings, p.id) ? this.store.data.plugins.settings[p.id] : {}; return Object.fromEntries(p.settings.map(s => [s.id, Object.hasOwn(v, s.id) && valid(s, v[s.id]) ? v[s.id] : s.default])); }
  list() { return [...this.all.values()].map(({ dir, ...p }) => ({ ...p, active: this.on(p.id), values: this.values(p) })); }
  toggle(id, v) { const p = this.all.get(id), A = this.store.data.plugins.active; if (!p || p.error) return false; if (v) A[id] = true; else delete A[id]; this.store.save('plugins', 200); return true; }
  set(id, k, v) { const p = this.all.get(id), s = p?.settings.find(q => q.id === k); if (!s || !valid(s, v)) return false; const S = this.store.data.plugins.settings; if (!Object.hasOwn(S, id)) S[id] = {}; S[id][k] = v; this.store.save('plugins', 200); return true; }
  // /plugins/<id>/<datei> → [Grundordner, Rest]
  file(p) { const m = /^\/plugins\/([^/]+)\/(.+)$/.exec(p), q = m && this.all.get(m[1]); return q && !q.error ? [q.dir, m[2]] : null; }
}

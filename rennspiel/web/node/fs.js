// Ersatz für node:fs im Browser. Mitgelieferte Dateien kommen aus dem Netz, Spielstände (/data) liegen im localStorage.
const KEY = 'ringfrei.fs:', files = new Map(), open = new Map(); let next = 3;
const missing = f => Object.assign(new Error('Datei fehlt: ' + f), { code: 'ENOENT' });
// Gebaute Strecken (groß) und Sicherungskopien nicht dauerhaft ablegen: Strecken entstehen beim Start neu aus ihrer Bauanleitung
const keep = f => f.startsWith('/data/') && !f.startsWith('/data/tracks/') && !/\.(tmp|bak)$/.test(f);
const put = (f, v) => { files.set(f, v); if (keep(f)) localStorage.setItem(KEY + f, typeof v === 'string' ? v : JSON.stringify(v)); };
const isDir = f => { for (const k of files.keys()) if (k.startsWith(f + '/')) return true; return false; };
const stat = f => { if (files.has(f)) return { isFile: () => true, isDirectory: () => false, size: files.get(f).length ?? 1, mtimeMs: 0 }; if (isDir(f)) return { isFile: () => false, isDirectory: () => true }; throw missing(f); };

export function mount(list) { for (const [f, v] of Object.entries(list)) files.set(f, v); }
export function restore() {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i); if (!k.startsWith(KEY)) continue; const f = k.slice(KEY.length), v = localStorage.getItem(k);
    try { files.set(f, f.endsWith('.json') ? v : JSON.parse(v)); } catch { /* unlesbar: auslassen */ }
  }
}
export const base64 = f => files.get(f)?.base64;
export default {
  existsSync: f => files.has(f) || isDir(f), mkdirSync() {}, statSync: stat,
  readFileSync(f) { if (!files.has(f)) throw missing(f); return files.get(f); },
  writeFileSync: put, copyFileSync: (a, b) => put(b, files.get(a)),
  renameSync(a, b) { put(b, files.get(a)); files.delete(a); },
  rmSync(f) { files.delete(f); localStorage.removeItem(KEY + f); },
  openSync(f) { open.set(next, f); return next++; }, writeSync(d, s) { put(open.get(d), s); }, fsyncSync() {}, closeSync(d) { open.delete(d); },
  readdirSync(d, o) {
    const l = [...new Set([...files.keys()].filter(k => k.startsWith(d + '/')).map(k => k.slice(d.length + 1).split('/')[0]))]; if (!l.length) throw missing(d);
    return o?.withFileTypes ? l.map(name => ({ name, isFile: () => files.has(`${d}/${name}`), isDirectory: () => !files.has(`${d}/${name}`) })) : l;
  },
};

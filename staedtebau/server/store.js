// Speicherstände als JSON-Dateien. Schreibt atomar mit Sicherungskopie (übersteht Stromausfall, schont die SD-Karte).
import fs from 'node:fs';
import path from 'node:path';

export class Store {
  constructor(dir) {
    this.dir = dir; fs.mkdirSync(path.join(dir, 'worlds'), { recursive: true });
    this.profiles = this.read('profiles.json') || {}; this.worlds = {};
    for (const f of fs.readdirSync(path.join(dir, 'worlds'))) {
      const id = /^([0-9a-f]+)\.json(\.bak)?$/.exec(f)?.[1]; if (!id || this.worlds[id]) continue;
      const w = this.read(`worlds/${id}.json`); if (w) this.worlds[id] = w;
    }
  }
  read(name) {
    for (const f of [name, name + '.bak']) {
      try { return JSON.parse(fs.readFileSync(path.join(this.dir, f), 'utf8')); }
      catch (e) { if (e.code !== 'ENOENT') console.error(`Speicherstand ${f} unlesbar: ${e.message}`); }
    }
    return null;
  }
  write(name, obj) {
    try {
      const f = path.join(this.dir, name), tmp = f + '.tmp', fd = fs.openSync(tmp, 'w');
      try { fs.writeSync(fd, JSON.stringify(obj)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
      if (fs.existsSync(f)) fs.renameSync(f, f + '.bak');
      fs.renameSync(tmp, f);
    } catch (e) { console.error('Speichern fehlgeschlagen:', e.message); }
  }
  saveProfiles() { this.write('profiles.json', this.profiles); }
  saveWorld(w) { this.write(`worlds/${w.id}.json`, w); }
  dropWorld(id) { delete this.worlds[id]; for (const s of ['', '.bak', '.tmp']) fs.rmSync(path.join(this.dir, 'worlds', id + '.json' + s), { force: true }); }
}

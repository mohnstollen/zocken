// Speicherstände als JSON-Dateien. Schreibt gebündelt und atomar (schont die SD-Karte, übersteht Stromausfall).
import fs from 'node:fs';
import path from 'node:path';

export class Store {
  constructor(dir) {
    this.dir = dir; fs.mkdirSync(path.join(dir, 'ghosts'), { recursive: true });
    this.data = { profiles: {}, championships: {}, records: {}, tracks: {}, sponsors: {}, plugins: {} }; this.timers = {};
    for (const k in this.data) this.data[k] = this.read(k + '.json') || {};
  }
  read(name) {
    for (const f of [name, name + '.bak']) {
      try { return JSON.parse(fs.readFileSync(path.join(this.dir, f), 'utf8')); }
      catch (e) { if (e.code !== 'ENOENT') console.error(`Speicherstand ${f} unlesbar: ${e.message}`); }
    }
    return null;
  }
  write(name, obj) {
    const f = path.join(this.dir, name), tmp = f + '.tmp', fd = fs.openSync(tmp, 'w');
    try { fs.writeSync(fd, JSON.stringify(obj)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak');
    fs.renameSync(tmp, f);
  }
  save(kind, delay = 1500) {
    if (this.timers[kind]) return;
    this.timers[kind] = setTimeout(() => { this.timers[kind] = null; this.flush(kind); }, delay);
  }
  flush(kind) { try { this.write(kind + '.json', this.data[kind]); } catch (e) { console.error('Speichern fehlgeschlagen:', e.message); } }
  flushAll() { for (const k in this.timers) if (this.timers[k]) { clearTimeout(this.timers[k]); this.timers[k] = null; this.flush(k); } }

  // Bestzeit eintragen; liefert Platz (1-basiert) oder 0
  record(key, e) {
    const l = this.data.records[key] ||= [], old = l.findIndex(r => r.pid === e.pid);
    if (old >= 0) { if (l[old].time <= e.time) return 0; l.splice(old, 1); }
    l.push(e); l.sort((a, b) => a.time - b.time); l.length = Math.min(l.length, 10);
    const pos = l.indexOf(e) + 1; if (pos) this.save('records'); return pos;
  }
  dropRecords(track) { // Streckenverlauf geändert oder Strecke gelöscht: alte Zeiten gelten nicht mehr
    for (const k of Object.keys(this.data.records)) if (k.startsWith(track + '|')) { delete this.data.records[k]; for (const x of ['', '.bak']) fs.rmSync(path.join(this.dir, 'ghosts', k.replace(/[^\w-]/g, '_') + '.json' + x), { force: true }); } this.save('records');
  }
  saveGhost(key, g) { try { this.write(path.join('ghosts', key.replace(/[^\w-]/g, '_') + '.json'), g); } catch (e) { console.error('Ghost:', e.message); } }
  ghost(key) { return this.read(path.join('ghosts', key.replace(/[^\w-]/g, '_') + '.json')); }
}

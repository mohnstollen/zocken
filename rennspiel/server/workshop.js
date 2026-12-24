// Werkstatt: eigene Strecken und Sponsoren verwalten
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Worker } from 'node:worker_threads';
import * as C from './content.js';
import { cleanSpec, geometryKey, metaOf, layout, BUILD } from '../shared/build.js';
import { AD_MODES, MAX_SPONSORS } from '../shared/sponsors.js';

const MAX_TRACKS = 40, IMG = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
const build = (spec, id) => new Promise((ok, no) => { const w = new Worker(new URL('./build-worker.js', import.meta.url), { workerData: { spec, id } }); w.once('message', m => m.error ? no(new Error(m.error)) : ok(m.data)); w.once('error', no); w.once('exit', () => no(new Error('Bau abgebrochen'))); });
const str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n) : '', col = v => /^#[0-9a-f]{6}$/i.test(v) ? v : null;
export class Problem extends Error {} // Meldung geht an den Spieler

export class Workshop {
  // inUse(id, auch Lobby?) sagt, ob ein Raum die Strecke gerade braucht
  constructor(store, inUse) {
    this.store = store; this.inUse = inUse; this.queue = Promise.resolve(); this.dirT = path.join(store.dir, 'tracks'); this.dirS = path.join(store.dir, 'sponsors'); fs.mkdirSync(this.dirT, { recursive: true }); fs.mkdirSync(this.dirS, { recursive: true });
    const S = store.data.sponsors; S.list ||= []; S.mode ||= 'mix';
  }
  file(id) { return path.join(this.dirT, id + '.json'); }
  // Beim Start: gebaute Strecken laden, fehlende oder veraltete neu bauen
  async load() {
    for (const [id, t] of Object.entries(this.store.data.tracks)) {
      try {
        t.spec.classes = t.spec.classes.filter(c => Object.hasOwn(C.classes, c)); if (!t.spec.classes.length) t.spec.classes = ['kompakt'];
        let d = null; try { d = JSON.parse(fs.readFileSync(this.file(id), 'utf8')); } catch { /* neu bauen */ }
        if (d?.build !== BUILD || d.id !== `${id}@${t.rev}`) { d = await build(t.spec, `${id}@${t.rev}`); this.store.write(path.join('tracks', id + '.json'), d); }
        C.addTrack(id, metaOf(id, t), d);
      } catch (e) { console.error(`Eigene Strecke ${t?.spec?.name || id} nicht ladbar: ${e.message}`); }
    }
  }
  saveTrack(profile, m) { const p = this.queue.then(() => this._save(profile, m)); this.queue = p.catch(() => {}); return p; }
  async _save(profile, m) {
    const all = this.store.data.tracks, spec = cleanSpec(m.spec, C.classes); if (!spec?.name) throw new Problem('Die Strecke braucht einen Namen.'); if (!spec.classes.length) throw new Problem('Mindestens eine Fahrzeugklasse auswählen.');
    const lay = layout(spec); if (!lay.ok) throw new Problem(lay.problems[0].msg);
    let id = Object.hasOwn(all, m.id) ? m.id : null; if (id && !this.mayEdit(profile, all[id])) id = null; // fremde Strecke: als Kopie speichern
    if (Object.entries(all).some(([k, t]) => k !== id && t.spec.name.toLowerCase() === spec.name.toLowerCase())) throw new Problem('Eine Strecke mit diesem Namen gibt es schon.');
    if (!id && Object.keys(all).length >= MAX_TRACKS) throw new Problem(`Mehr als ${MAX_TRACKS} eigene Strecken gehen nicht. Bitte erst eine löschen.`);
    if (id && this.inUse(id, false)) throw new Problem('Auf dieser Strecke wird gerade gefahren. Bitte danach speichern.');
    const old = id && all[id], same = old && geometryKey(old.spec) === geometryKey(spec); id ||= 'eigen-' + crypto.randomBytes(4).toString('hex');
    const t = { spec, owner: old?.owner ?? profile.id, by: old?.by ?? profile.name, rev: same ? old.rev : (old?.rev || 0) + 1, length: lay.length, updated: new Date().toISOString() };
    if (!same) {
      const d = await build(spec, `${id}@${t.rev}`); if (this.inUse(id, false)) throw new Problem('Auf dieser Strecke wird gerade gefahren. Bitte danach speichern.');
      this.store.write(path.join('tracks', id + '.json'), d); if (old) this.store.dropRecords(id); C.addTrack(id, metaOf(id, t), d);
    } else C.tracks[id] = metaOf(id, t);
    all[id] = t; this.store.save('tracks', 200); return id;
  }
  mayEdit(p, t) { return t.owner === p.id || !Object.hasOwn(this.store.data.profiles, t.owner); }
  deleteTrack(profile, id) {
    const all = this.store.data.tracks; if (!Object.hasOwn(all, id)) return; if (!this.mayEdit(profile, all[id])) throw new Problem(`Diese Strecke gehört ${all[id].by}.`);
    if (this.inUse(id, false)) throw new Problem('Auf dieser Strecke wird gerade gefahren.');
    delete all[id]; this.store.save('tracks', 200); C.removeTrack(id); this.store.dropRecords(id); for (const x of ['', '.bak']) fs.rmSync(this.file(id) + x, { force: true });
  }

  // ---------- Sponsoren ----------
  sponsors() { const S = this.store.data.sponsors; return { mode: S.mode, list: S.list }; }
  sponsorMode(v) { if (Object.hasOwn(AD_MODES, v)) { this.store.data.sponsors.mode = v; this.store.save('sponsors', 200); } }
  saveSponsor(m) {
    const S = this.store.data.sponsors, text = str(m.text, 22); let s = S.list.find(x => x.id === m.id), img = null;
    if (m.img) { const q = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(m.img); if (!q || q[2].length > 180000) throw new Problem('Das Bild kann ich nicht verwenden.'); img = { type: q[1], buf: Buffer.from(q[2], 'base64') }; }
    if (!text && !img && !(s?.img && !m.noImg)) throw new Problem('Bitte einen Namen eingeben oder ein Logo wählen.');
    if (!s) { if (S.list.length >= MAX_SPONSORS) throw new Problem(`Mehr als ${MAX_SPONSORS} eigene Sponsoren gehen nicht.`); s = { id: 's' + crypto.randomBytes(4).toString('hex'), rev: 0 }; S.list.push(s); }
    s.text = text || 'Logo'; s.bg = col(m.bg) || '#ffffff'; s.fg = col(m.fg) || '#111111'; s.rev++;
    if (img || m.noImg) { this.dropImage(s); delete s.img; } if (img) { fs.writeFileSync(path.join(this.dirS, `${s.id}.${IMG[img.type]}`), img.buf); s.img = IMG[img.type]; }
    this.store.save('sponsors', 200); return s.id;
  }
  dropImage(s) { if (s.img) fs.rmSync(path.join(this.dirS, `${s.id}.${s.img}`), { force: true }); }
  deleteSponsor(id) { const S = this.store.data.sponsors, i = S.list.findIndex(x => x.id === id); if (i < 0) return; this.dropImage(S.list[i]); S.list.splice(i, 1); this.store.save('sponsors', 200); }
}

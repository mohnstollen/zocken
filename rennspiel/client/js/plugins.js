// Lädt eingeschaltete Plugins und gibt ihnen eine kleine Schnittstelle. Beschreibung: plugins/README.md
import * as THREE from 'three';
import { fmt, esc } from './hud.js';
import { audio } from './audio.js';
import { activeMods } from './mods.js';
const $ = id => document.getElementById(id);

export class PluginHost {
  constructor(app) { this.app = app; this.run = new Map(); this.list = []; this.q = Promise.resolve(); }
  sync(list = this.list) { this.list = list; this.q = this.q.then(() => this.apply(list)).catch(e => console.error(e)); return this.q; }
  async apply(server) {
    const list = [...server, ...activeMods()]; // eigene Mods laufen wie Plugins, nur eben nur hier
    for (const [id, r] of this.run) { const p = list.find(p => p.id === id); if (!p?.active || p.rev !== r.rev) this.stop(id); else if (JSON.stringify(p.values) !== JSON.stringify(r.api.settings)) { Object.assign(r.api.settings, p.values); this.call(r, 'settings', r.api.settings); } }
    for (const p of list) if (p.active && !this.run.has(p.id)) await this.start(p);
    this.app.ui.render();
  }
  async start(p) {
    const r = { id: p.id, name: p.name, rev: p.rev, ev: {}, keys: [], actions: [], off: [], err: 0 }; r.api = this.api(p, r); this.run.set(p.id, r);
    const url = p.local ? URL.createObjectURL(new Blob([p.code], { type: 'text/javascript' })) : `/plugins/${p.id}/main.js?v=${p.rev}`;
    try { const m = await import(url); if (typeof m.default !== 'function') throw new Error('main.js braucht „export default function (api) { … }“'); const end = await m.default(r.api); if (typeof end === 'function') r.off.push(end); const g = this.app.game; if (g?.ready) this.call(r, 'start', g); }
    catch (e) { this.broken(r, e); }
    finally { if (p.local) URL.revokeObjectURL(url); }
  }
  stop(id) { const r = this.run.get(id); if (!r) return; this.run.delete(id); for (const f of r.off.reverse()) try { f(); } catch (e) { console.error(e); } }
  broken(r, e) { console.error(`Plugin ${r.name}:`, e); if (this.run.get(r.id) !== r) return; this.stop(r.id); r.dead = true; this.run.set(r.id, { ...r, ev: {}, keys: [], actions: [], off: [] }); this.app.ui.toast(`${r.id.startsWith('mod_') ? 'Mod' : 'Plugin'} „${r.name}“ hat einen Fehler und pausiert: ${e.message}`); }
  call(r, n, ...a) { for (const f of r.ev[n] || []) try { f(...a); } catch (e) { this.broken(r, e); return; } }
  emit(n, ...a) { for (const r of this.run.values()) if (r.ev[n]) this.call(r, n, ...a); }
  message(m) { const r = this.run.get(m.id); if (r) this.call(r, 'message', m.data, { id: m.from, name: m.name }); }
  pressed(g) { for (const r of this.run.values()) for (const k of r.keys) if (g.input.hit(k.code)) try { k.fn(g); } catch (e) { this.broken(r, e); } }
  keys() { return [...this.run.values()].flatMap(r => r.keys); }
  actions(where) { return [...this.run.values()].flatMap(r => r.actions.map((a, i) => ({ ...a, ref: `${r.id}:${i}` }))).filter(a => a.where.includes(where) && (!a.show || a.show())); }
  act(id, i) { const r = this.run.get(id), a = r?.actions[i]; if (a) try { a.fn(); } catch (e) { this.broken(r, e); } }

  api(p, r) {
    const app = this.app, own = (el, parent) => { parent.append(el); r.off.push(() => el.remove()); return el; }, key = k => `ringfrei.plugin.${p.id}.${k}`;
    return {
      id: p.id, app, THREE, audio, fmt, esc, settings: { ...p.values }, get game() { return app.game?.ready ? app.game : null; },
      on(n, f) { (r.ev[n] ||= []).push(f); },
      hud(cls = '') { const e = document.createElement('div'); e.className = `plug plug-${p.id} ${cls}`; return own(e, $('hud')); },
      css(t) { const e = document.createElement('style'); e.textContent = t; own(e, document.head); },
      key(code, label, fn, touch) { r.keys.push({ code, label, fn }); if (touch) { const b = document.createElement('button'); b.dataset.t = code; b.textContent = touch; own(b, document.querySelector('#touch .top')); app.game?.input?.bindTouch($('touch')); } },
      action(where, label, info, fn, show) { r.actions.push({ where: [].concat(where), label, info, fn, show }); app.ui.render(); },
      send(data) { if (!p.local) app.net.send({ t: 'plugin', id: p.id, data }); },
      toast: t => app.ui.toast(t), modal: h => app.ui.modal(h), closeModal: () => app.ui.closeModal(), refresh: () => app.ui.render(),
      load(k, d = null) { try { return JSON.parse(localStorage.getItem(key(k))) ?? d; } catch { return d; } },
      save(k, v) { try { localStorage.setItem(key(k), JSON.stringify(v)); } catch { /* privater Modus */ } },
      cleanup(f) { r.off.push(f); },
    };
  }
}

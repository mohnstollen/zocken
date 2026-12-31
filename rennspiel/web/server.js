// Der Spielserver im Browser: dieselbe Logik wie auf dem Raspberry Pi (server/), nur ohne Node.
import { mount, restore, base64 } from './node/fs.js';

globalThis.Buffer = { from: s => ({ base64: s, length: s.length }) }; // nur für Sponsorenlogos
const root = new URL('../', import.meta.url), get = async f => { const r = await fetch(new URL(f, root)); if (!r.ok) throw new Error(f + ' fehlt'); return r.text(); };
const names = JSON.parse(await get('web/files.json')), text = await Promise.all(names.map(f => f.endsWith('.json') ? get(f) : ''));
mount(Object.fromEntries(names.map((f, i) => ['/' + f, text[i]]))); restore();

const [C, { Store }, { Workshop }, { Plugins }, { createHub }] = await Promise.all(['content', 'store', 'workshop', 'plugins', 'hub'].map(m => import(`../server/${m}.js`)));
const MIME = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
class WebStore extends Store { flush(kind) { try { this.write(kind + '.json', this.data[kind]); } catch { full(); } } }
class WebWorkshop extends Workshop { sponsors() { const S = super.sponsors(); return { mode: S.mode, list: S.list.map(s => s.img ? { ...s, url: `data:${MIME[s.img]};base64,${base64(`/data/sponsors/${s.id}.${s.img}`)}` } : s) }; } }
let warned = false; const full = () => { if (warned) return; warned = true; window.app?.ui.toast('Der Browser-Speicher ist voll oder gesperrt. Spielstände gehen beim Schließen verloren.'); };

const store = new WebStore('/data'), clients = new Set(), rooms = new Map(), old = Date.now() - 30 * 864e5;
for (const [id, p] of Object.entries(store.data.profiles)) if (p.guest && Date.parse(p.created) < old) delete store.data.profiles[id];
const shop = new WebWorkshop(store, id => [...rooms.values()].some(r => r.phase !== 'lobby' && (r.s.track === id || r.results?.track === id || r.race?.track === id)));
await shop.load();
const hub = createHub({ store, shop, plugins: new Plugins(store, '/plugins'), clients, rooms });
new Worker(new URL('./tick-worker.js', import.meta.url)).onmessage = () => { const t = performance.now(); for (const r of rooms.values()) try { r.tick(t); } catch (e) { console.error('Raum', r.id, e); r.race = null; r.phase = 'lobby'; r.push(); } };
addEventListener('pagehide', () => store.flushAll()); document.addEventListener('visibilitychange', () => { if (document.hidden) store.flushAll(); });

export const trackFile = id => /^eigen-[0-9a-f]+$/.test(id) && Object.hasOwn(C.tracks, id) ? store.read(`tracks/${id}.json`) : null;
// Gäste aus dem Netz dürfen mitfahren, aber nichts an den gespeicherten Daten des Gastgebers ändern
const HOST_ONLY = new Set(['saveTrack', 'delTrack', 'saveSponsor', 'delSponsor', 'sponsorMode', 'pluginOn', 'pluginSet', 'delSave']);
// send(text), buffered() → { receive(text), close() }
export function connect(send, buffered = () => 0, guest = false) {
  const on = {}, ws = { readyState: 1, get bufferedAmount() { return buffered(); }, send, on(e, f) { on[e] = f; return ws; } }, say = o => send(JSON.stringify(o));
  hub.connect(ws);
  return {
    receive(s) {
      if (ws.readyState !== 1 || typeof s !== 'string' || s.length > 262144) return; if (!guest) return on.message(s);
      let m; try { m = JSON.parse(s); } catch { return; } if (!m) return; const P = store.data.profiles;
      if (m.t === 'datei') return say({ t: 'datei', id: m.id, data: trackFile(String(m.id)) });
      if (HOST_ONLY.has(m.t)) { say({ t: 'toast', msg: 'Das kann nur der Gastgeber ändern.' }); return say({ t: 'workshopError' }); }
      if ((m.t === 'login' || m.t === 'hello') && !(Object.hasOwn(P, m.id ?? m.profile) && P[m.id ?? m.profile].guest)) return;
      const before = new Set(Object.keys(P)); on.message(s); for (const id in P) if (!before.has(id)) P[id].guest = true;
    },
    close() { if (ws.readyState !== 1) return; ws.readyState = 3; on.close(); },
  };
}

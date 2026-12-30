// Webserver + WebSocket-Spielserver. Läuft komplett lokal, ohne Internet.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';
import { ROOT, cfg, server as S } from './content.js';
import { Store } from './store.js';
import { World, newWorld, clean } from './world.js';

const DATA = process.env.DATA_DIR || path.join(ROOT, 'data'), PORT = +(process.env.PORT ?? S.port);
const store = new Store(DATA), clients = new Set(), worlds = new Map();

// ---------- Dateien ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const MOUNT = [['/shared/', 'shared'], ['/lib/three/', 'node_modules/three/build'], ['/lib/fira/', 'node_modules/@fontsource/fira-sans/files'], ['/lib/firac/', 'node_modules/@fontsource/fira-sans-condensed/files'], ['/lib/tomorrow/', 'node_modules/@fontsource/tomorrow/files'], ['/', 'client']], cache = new Map();
function send(req, res, body, type, tag) {
  const h = { 'content-type': type, etag: tag, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', vary: 'accept-encoding' };
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, h).end(); return; }
  if (type !== MIME['.woff2'] && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) { h['content-encoding'] = 'gzip'; let z = cache.get(tag); if (!z) { z = zlib.gzipSync(body, { level: 6 }); if (cache.size > 100) cache.clear(); cache.set(tag, z); } body = z; }
  h['content-length'] = Buffer.byteLength(body); res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : body);
}
function serve(req, res) {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  if (p === '/') p = '/index.html'; const [pre, dir] = MOUNT.find(([m]) => p.startsWith(m)), base = path.join(ROOT, dir), f = path.join(base, p.slice(pre.length));
  if (!f.startsWith(base + path.sep) || f.includes('\0')) { res.writeHead(403).end(); return; }
  fs.readFile(f, (err, body) => { if (err) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Nicht gefunden'); return; } send(req, res, body, MIME[path.extname(f)] || 'application/octet-stream', `"${crypto.createHash('sha1').update(f).update(body).digest('hex').slice(0, 20)}"`); });
}

// ---------- Profile ----------
const COLORS = ['#e0533d', '#3b82c4', '#4fa84a', '#e9a21f', '#8a5cc2', '#1f9e95', '#d9618f', '#8b6b4a'];
function look(v) { const o = {}; for (const [k, n] of [['skin', 5], ['hair', 7], ['tint', 7], ['shirt', 8]]) o[k] = Number.isInteger(v?.[k]) && v[k] >= 0 && v[k] < n ? v[k] : Math.floor(Math.random() * n); return o; }
function saveProfile(id, p) {
  const all = store.profiles, name = clean(p.name, 16); let o = id && all[id];
  if (!o) { const n = Object.keys(all).length; if (!name || n >= 100) return null; id = crypto.randomBytes(6).toString('hex'); o = all[id] = { id, name, look: look(p.look), color: COLORS[n % COLORS.length], created: Date.now() }; }
  if (name) o.name = name; if (p.look && typeof p.look === 'object') o.look = look(p.look); if (COLORS.includes(p.color)) o.color = p.color;
  store.saveProfiles(); return o;
}

// ---------- Vermittlung ----------
const hub = { store, lobbyChanged() { this.t ||= setTimeout(() => { this.t = null; const m = JSON.stringify(lobby()); for (const c of clients) if (!c.world) c.raw(m); }, 60); } };
for (const id in store.worlds) worlds.set(id, new World(store.worlds[id], hub));
const lobby = () => ({ t: 'lobby', profiles: Object.values(store.profiles), worlds: [...worlds.values()].map(w => w.info()).sort((a, b) => b.last - a.last) });
const tell = (c, msg) => c.send({ t: 'toast', msg, bad: true });
const ACT = {
  login(c, m) {
    const p = typeof m.id === 'string' && Object.hasOwn(store.profiles, m.id) && store.profiles[m.id]; if (!p) return;
    for (const o of clients) if (o !== c && o.profile?.id === p.id) { o.world?.leave(o); o.profile = null; o.send({ t: 'kicked' }); }
    c.world?.leave(c); c.profile = p; c.send({ t: 'profile', profile: p });
  },
  profile(c, m) { if (!m.profile || typeof m.profile !== 'object' || m.create && c.world) return; const p = saveProfile(m.create ? null : c.profile?.id, m.profile); if (!p) return tell(c, 'Bitte einen Namen eingeben.'); c.profile = p; c.send({ t: 'profile', profile: p }); c.world?.meta(); hub.lobbyChanged(); },
  logout(c) { c.world?.leave(c); c.profile = null; c.send(lobby()); },
  delProfile(c) { const id = c.profile?.id; if (!id) return; c.world?.leave(c); c.profile = null; delete store.profiles[id]; store.saveProfiles(); c.send({ t: 'kicked', deleted: true }); hub.lobbyChanged(); },
  create(c, m) {
    if (!c.profile) return; if (worlds.size >= S.maxWorlds) return tell(c, 'Es gibt schon sehr viele Welten. Lösche erst eine alte.'); const mode = m.mode === 'own' ? 'own' : 'shared', name = clean(m.name, 24) || (mode === 'own' ? 'Nachbarschaft' : 'Neustadt');
    c.world?.leave(c); const id = crypto.randomBytes(5).toString('hex'), w = new World(newWorld(id, name, mode, c.profile.id), hub); store.worlds[id] = w.d; worlds.set(id, w); w.join(c); w.save();
  },
  join(c, m) { const w = worlds.get(m.id); if (!c.profile) return; if (!w) return tell(c, 'Diese Welt gibt es nicht mehr.'); if (w.clients.size >= S.maxPlayers) return tell(c, 'Hier spielen schon 8 Leute.'); c.world?.leave(c); w.join(c); },
  leave(c) { c.world?.leave(c); c.send(lobby()); },
  delWorld(c, m) { const w = worlds.get(m.id); if (!w || w.d.creator !== c.profile?.id && store.profiles[w.d.creator]) return tell(c, 'Nur wer die Welt angelegt hat, kann sie löschen.'); if (w.clients.size) return tell(c, 'Hier spielt gerade noch jemand.'); worlds.delete(m.id); store.dropWorld(m.id); hub.lobbyChanged(); },
};
function connect(ws) {
  const c = { ws, profile: null, world: null, view: null, raw(s) { if (ws.readyState === 1) ws.send(s); }, send(o) { this.raw(JSON.stringify(o)); } }; clients.add(c); ws.alive = true; ws.on('pong', () => { ws.alive = true; });
  c.send({ t: 'welcome', cfg, now: Date.now() }); c.send(lobby());
  ws.on('message', d => {
    let m; try { m = JSON.parse(d); } catch { return; }
    try {
      if (Array.isArray(m)) { if (m[0] === 'c' && c.world && Number.isFinite(m[1]) && Number.isFinite(m[2])) { const s = JSON.stringify(['c', c.profile.id, Math.round(m[1] * 10) / 10, Math.round(m[2] * 10) / 10]); for (const o of c.world.clients) if (o !== c && o.view === c.view) o.raw(s); } return; }
      if (!m || typeof m !== 'object' || typeof m.t !== 'string') return; if (Object.hasOwn(ACT, m.t)) ACT[m.t](c, m); else c.world?.act(c, m);
    } catch (e) { console.error('Fehler bei Nachricht', m?.t, e); }
  });
  ws.on('close', () => { clients.delete(c); c.world?.leave(c); }); ws.on('error', () => {});
}

// ---------- Start ----------
const srv = http.createServer(serve);
srv.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${e.port} ist schon belegt (config/server.json ändern oder PORT=… setzen).` : e); process.exit(1); });
new WebSocketServer({ server: srv, path: '/ws', maxPayload: 16384, perMessageDeflate: { threshold: 2048 } }).on('connection', connect).on('error', () => {});
srv.listen(PORT, () => {
  const port = srv.address().port; console.log(`STÄDTEBAU läuft auf Port ${port}`);
  for (const l of Object.values(os.networkInterfaces())) for (const a of l) if (a.family === 'IPv4' && !a.internal) console.log(`  → http://${a.address}:${port}`); process.send?.({ port });
});
setInterval(() => { for (const w of worlds.values()) try { w.tick(1); } catch (e) { console.error('Welt', w.d.id, e); } }, 1000);
setInterval(() => { for (const w of worlds.values()) if (w.dirty && w.clients.size) w.save(); }, S.saveSeconds * 1000);
setInterval(() => { for (const c of clients) { if (!c.ws.alive) { c.ws.terminate(); continue; } c.ws.alive = false; c.ws.ping(); } }, 10000);
const stop = () => { for (const w of worlds.values()) if (w.dirty) w.save(); process.exit(0); }; process.on('SIGINT', stop); process.on('SIGTERM', stop);

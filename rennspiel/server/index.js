// Webserver + WebSocket-Spielserver. Läuft komplett lokal, ohne Internet.
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';
import * as C from './content.js';
import { Store } from './store.js';
import { Room } from './room.js';
import { DIFFICULTY } from '../shared/ai.js';
import { Workshop, Problem } from './workshop.js';
import { Plugins } from './plugins.js';
import { BUILTIN, SLOTS } from '../shared/sponsors.js';

const DATA = process.env.DATA_DIR || path.join(C.ROOT, 'data'), PORT = +(process.env.PORT ?? C.server.port);
const store = new Store(DATA), clients = new Set(), rooms = new Map();
const shop = new Workshop(store, id => [...rooms.values()].some(r => r.phase !== 'lobby' && (r.s.track === id || r.results?.track === id || r.race?.track === id)));
await shop.load();
const plugins = new Plugins(store, path.join(C.ROOT, 'plugins'));

// ---------- Dateien ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const MOUNT = [['/shared/', 'shared'], ['/tracks/', 'tracks'], ['/lib/three/', 'node_modules/three/build'], ['/lib/font/', 'node_modules/@fontsource/barlow-condensed/files'], ['/', 'client']], cache = new Map();
function serve(req, res) {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  if (p === '/') p = '/index.html';
  const own = /^\/(tracks\/eigen-[0-9a-f]+\.json|sponsors\/s[0-9a-f]+\.(png|jpg|webp))$/.test(p), [pre, dir] = own ? ['/', ''] : MOUNT.find(([m]) => p.startsWith(m)), plug = plugins.file(p), base = plug ? plug[0] : own ? path.resolve(DATA) : path.join(C.ROOT, dir), f = path.join(base, plug ? plug[1] : p.slice(pre.length));
  if (!f.startsWith(base + path.sep)) { res.writeHead(403).end(); return; }
  fs.stat(f, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Nicht gefunden'); return; }
    const tag = `"${st.mtimeMs.toString(36)}-${st.size.toString(36)}"`, h = { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', etag: tag, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' };
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, h).end(); return; }
    const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || ''), key = f + tag + gz;
    let body = cache.get(key);
    if (!body) { try { body = fs.readFileSync(f); } catch { res.writeHead(500).end(); return; } if (gz) body = zlib.gzipSync(body, { level: 6 }); cache.set(key, body); }
    if (gz) h['content-encoding'] = 'gzip'; h.vary = 'accept-encoding'; h['content-length'] = body.length;
    res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : body);
  });
}

// ---------- Profile ----------
const str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n) : '';
const col = v => /^#[0-9a-f]{6}$/i.test(v) ? v : null;
function saveProfile(id, p) {
  const all = store.data.profiles, name = str(p.name, 18);
  let o = all[id];
  if (!o) { if (!name || Object.keys(all).length >= 100) return null; id = crypto.randomBytes(6).toString('hex'); o = all[id] = { id, name, color: START[Object.keys(all).length % START.length], color2: '#16181d', number: 1 + Math.floor(Math.random() * 98), cars: {}, setup: {}, ads: {}, prefs: {}, stats: { races: 0, wins: 0, podiums: 0, titles: 0, km: 0 }, created: new Date().toISOString() }; }
  if (name) o.name = name; if (col(p.color)) o.color = p.color; if (col(p.color2)) o.color2 = p.color2;
  if (Number.isInteger(p.number)) o.number = Math.min(99, Math.max(1, p.number));
  for (const [k, v] of Object.entries(p.cars || {})) if (Object.hasOwn(C.classes, k) && C.vehicle[v]?.class === k) o.cars[k] = v;
  for (const [k, v] of Object.entries(p.setup || {})) if (Object.hasOwn(C.vehicle, k) && v) o.setup[k] = Object.fromEntries(['aero', 'gear', 'chassis'].map(q => [q, Math.max(-2, Math.min(2, Math.round(+v[q]) || 0))]));
  if (p.ads && typeof p.ads === 'object') { o.ads ||= {}; for (const k of Object.keys(SLOTS)) if (k in p.ads) o.ads[k] = [...BUILTIN, ...shop.sponsors().list].some(s => s.id === p.ads[k]) ? p.ads[k] : ''; }
  if (p.prefs && JSON.stringify(p.prefs).length < 2000) o.prefs = p.prefs;
  store.save('profiles'); return o;
}

// ---------- Vermittlung ----------
const START = ['#e8b210', '#1f6fd6', '#d2232a', '#1f9d55', '#e8661a', '#8b3fd1', '#17a2a2', '#e6e6e0']; // Farben neuer Profile
const lobby = () => ({ t: 'lobby', rooms: [...rooms.values()].map(r => r.info()), profiles: Object.values(store.data.profiles).map(p => ({ id: p.id, name: p.name, color: p.color, color2: p.color2, number: p.number, stats: p.stats })), saves: Object.values(store.data.championships).map(c => ({ id: c.id, name: c.name, idx: c.idx, n: c.rounds.length, done: c.done, updated: c.updated, champion: c.champion?.name, players: Object.values(c.entries).filter(e => e.key[0] === 'p').map(e => e.name) })).sort((a, b) => b.updated.localeCompare(a.updated)) });
let pend = false;
const hub = {
  store,
  lobbyChanged() { if (pend) return; pend = true; setTimeout(() => { pend = false; const m = JSON.stringify(lobby()); for (const c of clients) c.raw(m); }, 60); },
  recordsChanged() { const m = JSON.stringify({ t: 'records', records: store.data.records }); for (const c of clients) c.raw(m); },
  tracksChanged() { const m = JSON.stringify({ t: 'tracks', tracks: C.tracks, outline: C.outline }); for (const c of clients) c.raw(m); },
  sponsorsChanged() { const m = JSON.stringify({ t: 'sponsors', sponsors: shop.sponsors() }); for (const c of clients) c.raw(m); },
  pluginsChanged() { const m = JSON.stringify({ t: 'plugins', plugins: plugins.list() }); for (const c of clients) c.raw(m); },
  closeRoom(r) { rooms.delete(r.id); hub.lobbyChanged(); },
};
// Räume in der Lobby: geänderte Strecke neu prüfen, gelöschte ersetzen
const fixRooms = id => { for (const r of rooms.values()) if (r.phase === 'lobby' && r.s.track === id) r.settings({ track: Object.hasOwn(C.tracks, id) ? id : Object.keys(C.tracks)[0] }); };
const tell = (c, msg) => c.send({ t: 'toast', msg });
const attempt = async (c, fn) => { try { return await fn(); } catch (e) { if (!(e instanceof Problem)) console.error(e); tell(c, e instanceof Problem ? e.message : 'Das hat nicht geklappt.'); c.send({ t: 'workshopError' }); } };
const isHost = c => c.room && c.room.host === c;
const ACT = {
  ping: (c, m) => c.send({ t: 'pong', c: m.c, s: performance.now() }),
  hello(c, m) { const p = store.data.profiles[m.profile]; if (p) this.login(c, { id: m.profile }); },
  login(c, m) {
    const p = Object.hasOwn(store.data.profiles, m.id) ? store.data.profiles[m.id] : null; if (!p) return;
    for (const o of clients) if (o !== c && o.profile?.id === p.id) { o.send({ t: 'kicked' }); o.room?.leave(o); o.profile = null; }
    if (c.room) c.room.leave(c); c.profile = p; c.send({ t: 'profile', profile: p });
  },
  profile(c, m) {
    if (!m.profile || typeof m.profile !== 'object') return; if (m.create && c.room) return;
    const p = saveProfile(m.create ? null : c.profile?.id, m.profile); if (!p) return tell(c, 'Bitte einen Namen eingeben.');
    c.profile = p; c.send({ t: 'profile', profile: p }); if (c.room) c.room.push(); hub.lobbyChanged();
  },
  logout(c) { c.room?.leave(c); c.profile = null; },
  delProfile(c) { const id = c.profile?.id; if (!id) return; c.room?.leave(c); c.profile = null; delete store.data.profiles[id]; store.save('profiles'); c.send({ t: 'kicked' }); hub.lobbyChanged(); },
  create(c, m) {
    if (!c.profile) return; if (rooms.size >= C.server.maxRooms) return tell(c, 'Alle Räume sind belegt – tritt einem bestehenden bei.');
    c.room?.leave(c); let id = 1; while (rooms.has(id)) id++; const r = new Room(id, hub); rooms.set(id, r); r.join(c);
    if (m.save) { const s = Object.hasOwn(store.data.championships, m.save) && store.data.championships[m.save]; if (s && ![...rooms.values()].some(x => x !== r && x.champ?.id === m.save)) r.loadChampionship(s); else tell(c, 'Diese Meisterschaft läuft gerade in einem anderen Raum.'); }
    else if (m.settings) r.settings(m.settings);
  },
  join(c, m) { const r = rooms.get(m.id); if (!c.profile || !r) return tell(c, 'Raum nicht mehr vorhanden.'); if (r.clients.size >= C.server.maxCars) return tell(c, 'Raum ist voll.'); c.room?.leave(c); r.join(c); },
  leave(c) { c.room?.leave(c); hub.lobbyChanged(); },
  settings(c, m) { if (isHost(c) && m.patch && typeof m.patch === 'object') c.room.settings(m.patch); },
  ready(c, m) { if (c.room) { c.ready = !!m.v; c.room.push(); } },
  start(c) { if (isHost(c)) c.room.start(); },
  abort(c) { if (isHost(c)) c.room.abort(); },
  back(c) { if (isHost(c)) c.room.back(); },
  resume(c) { const R = c.room?.race; if (R) c.room.sendRace(c, R.cars.find(e => e.pid === c.profile.id)); },
  // Werkstatt
  loadTrack(c, m) { if (c.profile && Object.hasOwn(store.data.tracks, m.id)) { const t = store.data.tracks[m.id]; c.send({ t: 'trackSpec', id: m.id, spec: t.spec, mine: shop.mayEdit(c.profile, t), by: t.by }); } },
  saveTrack(c, m) { if (!c.profile || c.saving) return; c.saving = true; attempt(c, async () => { const id = await shop.saveTrack(c.profile, m); fixRooms(id); hub.tracksChanged(); hub.recordsChanged(); c.send({ t: 'trackSaved', id }); }).finally(() => { c.saving = false; }); },
  delTrack(c, m) { if (c.profile) attempt(c, () => { shop.deleteTrack(c.profile, m.id); fixRooms(m.id); hub.tracksChanged(); hub.recordsChanged(); }); },
  saveSponsor(c, m) { if (c.profile) attempt(c, () => { const id = shop.saveSponsor(m); hub.sponsorsChanged(); c.send({ t: 'sponsorSaved', id }); }); },
  delSponsor(c, m) { if (c.profile) { shop.deleteSponsor(m.id); hub.sponsorsChanged(); } },
  sponsorMode(c, m) { if (c.profile) { shop.sponsorMode(m.v); hub.sponsorsChanged(); } },
  // Plugins
  plugins(c) { if (c.profile) { plugins.scan(); hub.pluginsChanged(); } },
  pluginOn(c, m) { if (c.profile && plugins.toggle(m.id, !!m.v)) hub.pluginsChanged(); },
  pluginSet(c, m) { if (c.profile && plugins.set(m.id, m.k, m.v)) hub.pluginsChanged(); },
  plugin(c, m) { // Nachricht eines Plugins an die anderen im Raum
    if (!c.room || !plugins.on(m.id) || m.data === undefined) return; const t = performance.now(); if (t > (c.plugT || 0) + 1000) { c.plugT = t; c.plugN = 0; } if (++c.plugN > 30) return;
    const s = JSON.stringify({ t: 'plugin', id: m.id, from: c.profile.id, name: c.profile.name, data: m.data }); if (s.length < 4096) for (const o of c.room.clients) if (o !== c) o.raw(s);
  },
  delSave(c, m) { if (Object.hasOwn(store.data.championships, m.id)) { delete store.data.championships[m.id]; store.save('championships', 200); hub.lobbyChanged(); } },
};
function connect(ws) {
  const c = { ws, profile: null, room: null, ready: false, raw(s) { if (ws.readyState === 1) ws.send(s); }, send(o) { this.raw(JSON.stringify(o)); } };
  clients.add(c); ws.alive = true; ws.on('pong', () => { ws.alive = true; });
  c.send({ t: 'welcome', cfg: { classes: C.classes, vehicles: C.vehicles, tracks: C.tracks, champ: C.champ, server: C.server, outline: C.outline, difficulty: DIFFICULTY, sponsors: shop.sponsors(), plugins: plugins.list() }, records: store.data.records, now: performance.now() }); c.send(lobby());
  ws.on('message', d => {
    let m; try { m = JSON.parse(d); } catch { return; }
    try { if (Array.isArray(m)) { if (m[0] === 's' && c.room) c.room.input(c, m); } else if (m && Object.hasOwn(ACT, m.t)) ACT[m.t](c, m); }
    catch (e) { console.error('Fehler bei Nachricht', m?.t, e); }
  });
  ws.on('close', () => { clients.delete(c); c.room?.leave(c); }); ws.on('error', () => {});
}

// ---------- Start ----------
const servers = [http.createServer(serve)], tls = path.join(DATA, 'tls');
servers[0].listen(PORT);
if (C.server.httpsPort && fs.existsSync(path.join(tls, 'key.pem'))) { const s = https.createServer({ key: fs.readFileSync(path.join(tls, 'key.pem')), cert: fs.readFileSync(path.join(tls, 'cert.pem')) }, serve); s.listen(+(process.env.HTTPS_PORT ?? C.server.httpsPort)); servers.push(s); }
for (const s of servers) {
  s.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${e.port} ist schon belegt (config/server.json ändern oder PORT=… setzen).` : e); if (s === servers[0]) process.exit(1); servers.splice(servers.indexOf(s), 1); // ohne HTTPS geht es trotzdem
  });
  new WebSocketServer({ server: s, path: '/ws', maxPayload: 262144, perMessageDeflate: false }).on('connection', connect).on('error', () => {});
}
servers[0].on('listening', () => {
  const port = servers[0].address().port; console.log(`RING FREI! läuft auf Port ${port}`);
  for (const l of Object.values(os.networkInterfaces())) for (const a of l) if (a.family === 'IPv4' && !a.internal) console.log(`  → http://${a.address}:${port}` + (servers[1] ? `   oder https://${a.address}:${servers[1].address()?.port ?? C.server.httpsPort}` : ''));
  process.send?.({ port });
});
setInterval(() => { const t = performance.now(); for (const r of rooms.values()) try { r.tick(t); } catch (e) { console.error('Raum', r.id, e); r.race = null; r.phase = 'lobby'; r.push(); } }, 8);
setInterval(() => { for (const c of clients) { if (!c.ws.alive) { c.ws.terminate(); continue; } c.ws.alive = false; c.ws.ping(); } }, 10000);
const stop = () => { store.flushAll(); process.exit(0); }; process.on('SIGINT', stop); process.on('SIGTERM', stop);

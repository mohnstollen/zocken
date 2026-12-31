// Webserver + WebSocket-Spielserver. Läuft komplett lokal, ohne Internet.
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { WebSocketServer } from 'ws';
import * as C from './content.js';
import { Store } from './store.js';
import { Workshop } from './workshop.js';
import { createHub } from './hub.js';
import { Plugins } from './plugins.js';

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

// ---------- Spieler ----------
const { connect } = createHub({ store, shop, plugins, clients, rooms });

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

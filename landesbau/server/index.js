// Webserver für die Landkarte. Läuft komplett lokal, ohne Internet.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), PORT = +(process.env.PORT ?? 8500);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const MOUNT = [['/lib/three/', 'node_modules/three/build'], ['/lib/fira/', 'node_modules/@fontsource/fira-sans/files'], ['/lib/firac/', 'node_modules/@fontsource/fira-sans-condensed/files'], ['/lib/tomorrow/', 'node_modules/@fontsource/tomorrow/files'], ['/', 'client']], cache = new Map();

function send(req, res, body, type, tag) {
  const h = { 'content-type': type, etag: tag, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', vary: 'accept-encoding' };
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, h).end(); return; }
  if (type !== MIME['.woff2'] && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) { h['content-encoding'] = 'gzip'; let z = cache.get(tag); if (!z) { z = zlib.gzipSync(body, { level: 6 }); if (cache.size > 60) cache.clear(); cache.set(tag, z); } body = z; }
  h['content-length'] = Buffer.byteLength(body); res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : body);
}
function serve(req, res) {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  p = { '/': '/index.html', '/berlin': '/berlin.html', '/brandenburg': '/brandenburg.html', '/mecklenburg-vorpommern': '/mecklenburg-vorpommern.html', '/thueringen': '/thueringen.html', '/sachsen-anhalt': '/sachsen-anhalt.html' }[p] || p; const [pre, dir] = MOUNT.find(([m]) => p.startsWith(m)), base = path.join(ROOT, dir), f = path.join(base, p.slice(pre.length));
  if (!f.startsWith(base + path.sep) || f.includes('\0')) { res.writeHead(403).end(); return; }
  fs.readFile(f, (err, body) => { if (err) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Nicht gefunden'); return; } send(req, res, body, MIME[path.extname(f)] || 'application/octet-stream', `"${crypto.createHash('sha1').update(f).update(body).digest('hex').slice(0, 20)}"`); });
}
const server = http.createServer(serve);
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} ist schon belegt. Mit PORT=8501 npm start einen anderen nehmen.` : e.message); process.exit(1); });
server.listen(PORT, () => { const { port } = server.address(); console.log(`Landesbau läuft: http://localhost:${port}`); for (const l of Object.values(os.networkInterfaces()).flat()) if (l.family === 'IPv4' && !l.internal) console.log(`Im WLAN:         http://${l.address}:${port}`); });
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { server.close(); server.closeAllConnections?.(); process.exit(0); });

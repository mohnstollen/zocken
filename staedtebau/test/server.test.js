import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fork } from 'node:child_process';
import WebSocket from 'ws';
const ROOT = new URL('..', import.meta.url), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'staedtebau-'));
const start = () => new Promise((ok, no) => { const p = fork(new URL('server/index.js', ROOT), { env: { ...process.env, PORT: '0', DATA_DIR: dir }, silent: true }); p.once('message', m => ok({ p, port: m.port })); p.once('exit', c => no(new Error('beendet ' + c))); });
const stop = s => new Promise(ok => { s.p.once('exit', ok); s.p.kill('SIGTERM'); });
class Browser { // sehr kleiner Ersatz für die Seite
  constructor(port) { this.all = []; this.wait = []; this.ws = new WebSocket(`ws://localhost:${port}/ws`); this.ws.on('message', d => { const m = JSON.parse(d); this.all.push(m); this.wait = this.wait.filter(w => !w(m)); }); }
  send(t, o = {}) { this.ws.send(JSON.stringify(Array.isArray(t) ? t : { t, ...o })); }
  /** nächste Nachricht, auf die f zutrifft (auch schon angekommene ab der Marke) */
  next(f, from = 0) { const old = this.all.slice(from).find(f); return old ? Promise.resolve(old) : new Promise((ok, no) => { const z = setTimeout(() => no(new Error('Nachricht fehlt: ' + f)), 4000); this.wait.push(m => f(m) && (clearTimeout(z), ok(m), true)); }); }
  async profil(name) { await this.next(m => m.t === 'lobby'); this.send('profile', { create: true, profile: { name } }); return (await this.next(m => m.t === 'profile')).profile; }
}
const get = (port, p, h = {}) => new Promise((ok, no) => http.get({ port, path: p, headers: h }, r => { let n = 0; r.on('data', d => { n += d.length; }).on('end', () => ok({ code: r.statusCode, type: r.headers['content-type'], tag: r.headers.etag, enc: r.headers['content-encoding'], n })); }).on('error', no));

test('Server: Dateien, zwei Spieler, Speichern über einen Neustart', async t => {
  let s = await start(); t.after(() => { s.p.kill(); fs.rmSync(dir, { recursive: true, force: true }); });
  await t.test('liefert alles, was die Seite braucht, und nichts anderes', async () => {
    const html = fs.readFileSync(new URL('client/index.html', ROOT), 'utf8'), css = fs.readFileSync(new URL('client/style.css', ROOT), 'utf8'), l = ['/', ...[...html.matchAll(/(?:href|src)="(\/[^"]+)"/g), ...css.matchAll(/url\((\/[^)]+)\)/g)].map(m => m[1]), '/lib/three/three.module.min.js', '/shared/rules.js', ...fs.readdirSync(new URL('client/js', ROOT)).map(f => '/js/' + f)];
    for (const p of l) { const r = await get(s.port, p); assert.equal(r.code, 200, p); assert.ok(r.n > 50, p); } for (const p of ['/../package.json', '/..%2fpackage.json', '/shared/..%2f..%2fserver/index.js', '/data/profiles.json', '/server/index.js', '/%00', '/js/']) assert.notEqual((await get(s.port, p)).code, 200, p);
    const a = await get(s.port, '/js/ui.js', { 'accept-encoding': 'gzip' }); assert.equal(a.enc, 'gzip'); assert.equal((await get(s.port, '/js/ui.js', { 'if-none-match': a.tag })).code, 304);
  });
  const a = new Browser(s.port), b = new Browser(s.port), pa = await a.profil('Lena'), pb = await b.profil('Jonas <x>'); assert.equal(pb.name, 'Jonas  x'); let id;
  await t.test('gemeinsam bauen, chatten und Zeiger sehen', async () => {
    a.send('create', { mode: 'shared', name: 'Testdorf' }); id = (await a.next(m => m.t === 'enter')).id; const y = await a.next(m => m.t === 'city'); assert.equal(y.g.length, 1600); b.send('join', { id }); await b.next(m => m.t === 'stat'); assert.equal((await a.next(m => m.t === 'world' && m.coop > 0)).coop, 7);
    let x = 14; while (Object.values(y.b).some(q => q.x === x && q.y === 14) || y.g[14 * 40 + x] !== '0') x++; b.send('build', { type: 'huette', x, y: 14, r: 0 }); const p = await a.next(m => m.t === 'patch'); assert.equal(Object.values(p.add)[0].by, pb.id); b.send('chat', { text: 'Hallo' }); assert.equal((await a.next(m => m.t === 'chat' && m.m.k === 'chat')).m.text, 'Hallo'); b.send(['c', 20.123, 21]); assert.deepEqual(await a.next(m => Array.isArray(m)), ['c', pb.id, 20.1, 21]);
  });
  await t.test('Unfug wird ignoriert, ein Profil ist nur einmal angemeldet', async () => {
    b.ws.send('kein json'); b.ws.send('null'); b.ws.send('[]'); b.ws.send('{"t":"constructor"}'); b.send('join', { id: 'gibtsnicht' }); await b.next(m => m.t === 'toast' && /gibt es nicht/.test(m.msg)); b.send('delWorld', { id }); await b.next(m => m.t === 'toast' && /angelegt/.test(m.msg));
    const c = new Browser(s.port); await c.next(m => m.t === 'lobby'); c.send('login', { id: pb.id }); await b.next(m => m.t === 'kicked'); c.ws.close();
  });
  await stop(s); s = await start(); const c = new Browser(s.port), l = await c.next(m => m.t === 'lobby'); assert.deepEqual(l.profiles.map(p => p.name), ['Lena', 'Jonas  x']); assert.equal(l.worlds[0].name, 'Testdorf');
  c.send('login', { id: pa.id }); await c.next(m => m.t === 'profile'); c.send('join', { id }); const y = await c.next(m => m.t === 'city'); assert.ok(Object.values(y.b).some(q => q.t === 'huette' && q.by === pb.id), 'die Hütte steht noch');
  const n = c.all.length; c.send('leave'); await c.next(m => m.t === 'lobby', n); c.send('delWorld', { id }); await c.next(m => m.t === 'lobby' && !m.worlds.length, n); assert.deepEqual(fs.readdirSync(path.join(dir, 'worlds')), []); await stop(s);
});

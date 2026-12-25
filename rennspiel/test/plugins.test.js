import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fork } from 'node:child_process';
import WebSocket from 'ws';
import { Plugins, cleanSettings } from '../server/plugins.js';
import { Store } from '../server/store.js';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rf-')), ROOT = path.resolve(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname), '..');
const put = (dir, id, json, main = 'export default () => {};') => { const d = path.join(dir, 'plugins', id); fs.mkdirSync(d, { recursive: true }); if (json != null) fs.writeFileSync(path.join(d, 'plugin.json'), typeof json === 'string' ? json : JSON.stringify(json)); if (main != null) fs.writeFileSync(path.join(d, 'main.js'), main); };

test('Mitgelieferte Plugins sind vollständig und anfangs aus', () => {
  const p = new Plugins(new Store(tmp()), path.join(ROOT, 'plugins')), l = p.list(); assert.deepEqual(l.map(x => x.id), ['autopilot', 'hud-display', 'replay']); for (const x of l) { assert.equal(x.error, undefined); assert.equal(x.active, false); assert.ok(x.name && x.info && !('dir' in x)); }
});
test('Eigene Plugins: erkennen, einschalten, merken, Fehler melden', () => {
  const dir = tmp(); put(dir, 'hupe', { name: 'Hupe', settings: [{ id: 'ton', name: 'Ton', options: { a: 'A', b: 'B' }, default: 'b' }, { id: 'laut', default: 5, max: 9 }, { id: 'an', default: true }] }); put(dir, 'kaputt', '{ nix'); put(dir, 'leer', { name: 'Leer' }, null); put(dir, 'Groß Buchstaben', { name: 'x' }); put(dir, 'replay', { name: 'Doppelt' }); put(dir, 'neu', { name: 'Neu', api: 9 });
  const st = new Store(dir), p = new Plugins(st, path.join(ROOT, 'plugins')), get = id => p.list().find(x => x.id === id);
  assert.match(get('kaputt').error, /fehlerhaft/); assert.match(get('leer').error, /main\.js/); assert.match(get('!Groß Buchstaben').error, /Ordnername/); assert.match(get('!replay').error, /heißt schon so/); assert.match(get('neu').error, /Schnittstelle/); assert.equal(get('replay').builtin, true);
  assert.equal(p.toggle('kaputt', true), false); assert.equal(p.toggle('constructor', true), false); assert.ok(p.toggle('hupe', true)); assert.deepEqual(get('hupe').values, { ton: 'b', laut: 5, an: true });
  assert.ok(p.set('hupe', 'ton', 'a')); assert.ok(p.set('hupe', 'laut', 7)); for (const [k, v] of [['ton', 'c'], ['ton', 'toString'], ['laut', 99], ['an', 'ja'], ['gibtsnicht', 1]]) assert.equal(p.set('hupe', k, v), false);
  st.flushAll(); const q = new Plugins(new Store(dir), path.join(ROOT, 'plugins')), h = q.list().find(x => x.id === 'hupe'); assert.ok(h.active); assert.equal(h.values.ton, 'a');
  const rev = h.rev; put(dir, 'hupe', { name: 'Hupe 2' }, 'export default () => 1;'); q.scan(); const n = q.list().find(x => x.id === 'hupe'); assert.notEqual(n.rev, rev); assert.equal(n.name, 'Hupe 2'); fs.rmSync(path.join(dir, 'plugins', 'hupe'), { recursive: true }); q.scan(); assert.equal(q.on('hupe'), false);
  assert.deepEqual(cleanSettings([{ id: '__proto__' }, { id: 'constructor' }, null, { id: 'x', options: {} }]), []);
});
test('Server: ausliefern, für alle schalten, Nachrichten im Raum, Autopilot-Runde ohne Rekord', async t => {
  const dir = tmp(); put(dir, 'hupe', { name: 'Hupe' }); fs.writeFileSync(path.join(dir, 'geheim.json'), 'x'); const srv = fork(path.join(ROOT, 'server/index.js'), { env: { ...process.env, PORT: 0, DATA_DIR: dir }, silent: true }); t.after(() => srv.kill());
  const { port } = await new Promise(r => srv.once('message', r)), get = async p => (await fetch(`http://localhost:${port}${p}`)).status;
  assert.equal(await get('/plugins/hupe/main.js'), 200); assert.equal(await get('/plugins/replay/main.js?v=1'), 200); assert.equal(await get('/plugins/gibtsnicht/main.js'), 404); for (const p of ['/plugins/hupe/..%2f..%2fgeheim.json', '/plugins/hupe/%2e%2e/%2e%2e/geheim.json', '/plugins/..%2fgeheim.json']) assert.notEqual(await get(p), 200, p);
  const join = async name => { const ws = new WebSocket(`ws://localhost:${port}/ws`), log = []; ws.on('message', d => log.push(JSON.parse(d))); await new Promise(r => ws.once('open', r)); const send = o => ws.send(JSON.stringify(o)), wait = async f => { for (let i = 0; i < 300; i++) { const m = log.find(f); if (m) return m; await new Promise(r => setTimeout(r, 10)); } throw new Error('Nachricht fehlt: ' + f); }; send({ t: 'profile', create: true, profile: { name } }); await wait(m => m.t === 'profile'); return { ws, log, send, wait }; };
  const a = await join('Anna'), b = await join('Ben'); t.after(() => { a.ws.close(); b.ws.close(); });
  a.send({ t: 'create', settings: { mode: 'training' } }); const room = await a.wait(m => m.t === 'room'); b.send({ t: 'join', id: room.id }); await b.wait(m => m.t === 'room');
  a.send({ t: 'plugin', id: 'hupe', data: { hup: 0 } }); a.send({ t: 'pluginOn', id: 'hupe', v: true }); await b.wait(m => m.t === 'plugins' && m.plugins.find(p => p.id === 'hupe').active); a.send({ t: 'plugin', id: 'hupe', data: { hup: 1 } }); const m = await b.wait(m => m.t === 'plugin'); assert.deepEqual(m.data, { hup: 1 }, 'ausgeschaltet kommt nichts durch'); assert.equal(m.name, 'Anna'); assert.ok(!a.log.some(m => m.t === 'plugin'));
});

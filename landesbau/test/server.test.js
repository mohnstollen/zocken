// Startet den echten Server auf einem freien Port und lädt alles, was die Seite braucht
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const los = () => new Promise((ok, nein) => { const p = spawn(process.execPath, [fileURLToPath(new URL('../server/index.js', import.meta.url))], { env: { ...process.env, PORT: '0' } }); p.stdout.on('data', d => { const m = /localhost:(\d+)/.exec(d); if (m) ok({ p, url: 'http://localhost:' + m[1] }); }); p.on('error', nein); setTimeout(() => nein(new Error('startet nicht')), 15000).unref(); });
const roh = (url, pfad, method = 'GET') => new Promise((ok, nein) => { const u = new URL(url); http.request({ host: u.hostname, port: u.port, path: pfad, method }, r => { r.resume(); ok(r.statusCode); }).on('error', nein).end(); });
const dateien = (d, p = '') => fs.readdirSync(new URL('../client/' + p, import.meta.url), { withFileTypes: true }).flatMap(e => e.isDirectory() ? dateien(d, p + e.name + '/') : [p + e.name]);

test('Server', async t => {
  const { p, url } = await los(); t.after(() => p.kill());
  await t.test('liefert Startseite, alle Dateien, Grafikbibliothek und Schriften', async () => {
    const html = await (await fetch(url + '/')).text(), css = await (await fetch(url + '/style.css')).text(); assert.match(html, /<title>Landesbau<\/title>/);
    for (const [id, name] of [['berlin', 'Berlin'], ['brandenburg', 'Brandenburg'], ['mecklenburg-vorpommern', 'Mecklenburg-Vorpommern'], ['thueringen', 'Thüringen'], ['sachsen-anhalt', 'Sachsen-Anhalt']]) for (const p of [`/${id}`, `/${id}.html`]) assert.match(await (await fetch(url + p)).text(), new RegExp(`data-land="${id}"[^]*<title>Landesbau ${name}</title>[^]*<a aria-current="page">${name}</a>`), p);
    for (const f of [...dateien(), 'lib/three/three.module.min.js', ...[...css.matchAll(/url\((lib[^)]+)\)/g)].map(m => m[1])]) { const r = await fetch(`${url}/${f}`); assert.equal(r.status, 200, f); assert.ok((await r.arrayBuffer()).byteLength > 200, f); }
  });
  await t.test('Seite kommt ohne fremde Server und ohne feste Wurzelpfade aus', () => { for (const f of dateien().filter(f => /\.(html|css|js)$/.test(f))) { const s = fs.readFileSync(new URL('../client/' + f, import.meta.url), 'utf8'); assert.doesNotMatch(s, /(src|import|from|url|fetch)\s*[=(]?\s*["'(]?(https?:)?\/\//, f); assert.doesNotMatch(s, /(src|href)="\/|url\(\/|from '\//, f); } });
  await t.test('spart Daten: gzip und ETag', async () => { const r = await fetch(url + '/karte/sachsen/karte.json', { headers: { 'accept-encoding': 'gzip' } }); assert.equal(r.headers.get('content-encoding'), 'gzip'); assert.ok(+r.headers.get('content-length') < 200000); await r.arrayBuffer(); assert.equal((await fetch(url + '/karte/sachsen/karte.json', { headers: { 'if-none-match': r.headers.get('etag') } })).status, 304); });
  await t.test('gibt nichts außerhalb des Spiels heraus', async () => { for (const f of ['/../package.json', '/%2e%2e/package.json', '/js/..%2f..%2fpackage.json', '/lib/three/..%2f..%2f..%2f..%2fpackage.json', '/gibtsnicht', '/%00']) assert.ok([400, 403, 404].includes(await roh(url, f)), f); assert.equal(await roh(url, '/', 'POST'), 405); });
});

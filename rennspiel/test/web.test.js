import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const BUILD = fileURLToPath(new URL('../web/build.mjs', import.meta.url));
test('Web-Fassung: alle Adressen liegen im Unterordner und alle Module sind da', { skip: !fs.existsSync(new URL('../node_modules/peerjs', import.meta.url)) && 'npm ci ohne Entwicklerpakete' }, () => {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ringfrei-web-')), 'spiel'); execFileSync('node', [BUILD, out, '/spiel/']);
  const all = fs.readdirSync(out, { recursive: true }).filter(f => fs.statSync(path.join(out, f)).isFile()), url = f => path.join(out, f.replace(/^\/spiel\//, ''));
  const map = JSON.parse(/<script type="importmap">(.*?)<\/script>/.exec(fs.readFileSync(path.join(out, 'index.html'), 'utf8'))[1]).imports; for (const f of Object.values(map)) assert.ok(fs.existsSync(url(f)), f);
  for (const f of all.filter(f => /\.(js|html|css)$/.test(f) && !f.startsWith('lib'))) {
    const s = fs.readFileSync(path.join(out, f), 'utf8'); if (!/^(web|server)/.test(f)) assert.doesNotMatch(s, /["'`(]\/(shared|lib|js|tracks|plugins|sponsors)\/[\w$]/, f);
    for (const [, m] of s.matchAll(/^\s*import [^'"\n]*['"]([^'"]+)['"]/gm)) { const t = map[m] || (m.startsWith('/') ? map[m] || m : `/spiel/${path.posix.join(path.posix.dirname(f), m)}`); assert.ok(fs.existsSync(url(map[t] || t)), `${f}: ${m}`); }
  }
  for (const f of JSON.parse(fs.readFileSync(path.join(out, 'web/files.json')))) assert.ok(fs.existsSync(path.join(out, f)), f);
  const fremd = fs.mkdtempSync(path.join(os.tmpdir(), 'ringfrei-web-')); fs.writeFileSync(path.join(fremd, 'wichtig.txt'), 'x'); assert.throws(() => execFileSync('node', [BUILD, fremd], { stdio: 'pipe' })); assert.ok(fs.existsSync(path.join(fremd, 'wichtig.txt')), 'fremde Ordner bleiben unberührt');
});

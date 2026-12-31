// Baut die Web-Fassung ohne Server (z. B. für GitHub Pages):  node web/build.mjs <zielordner> [/pfad/]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.resolve(process.argv[2] || path.join(ROOT, 'dist')), base = process.argv[3] || '/ringfrei/';
if (!/^\/([\w.-]+\/)*$/.test(base)) throw new Error('Der Pfad muss mit / beginnen und enden.');
if (fs.existsSync(out) && fs.readdirSync(out).length && !fs.existsSync(path.join(out, 'web/files.json'))) throw new Error(`${out} enthält etwas anderes, ich überschreibe es nicht.`);
fs.rmSync(out, { recursive: true, force: true });
const src = (...p) => path.join(ROOT, ...p), dst = (...p) => { const f = path.join(out, ...p); fs.mkdirSync(path.dirname(f), { recursive: true }); return f; };
// Absolute Adressen (/shared/…) auf den Unterordner umbiegen
const move = s => s.replace(/(["'`(])\/(?=(?:shared|tracks|lib|js|plugins|sponsors)\/|(?:style\.css|icon\.svg|mods\.html)\b)/g, `$1${base}`);
const copy = (from, to) => { for (const e of fs.readdirSync(from, { withFileTypes: true })) { const a = path.join(from, e.name), b = path.join(to, e.name); if (e.isDirectory()) copy(a, b); else if (/\.(js|css|html)$/.test(e.name)) fs.writeFileSync(dst(b), move(fs.readFileSync(a, 'utf8'))); else fs.copyFileSync(a, dst(b)); } };
const swap = (f, ...pairs) => { let s = fs.readFileSync(dst(f), 'utf8'); for (const [a, b] of pairs) { if (!s.includes(a)) throw new Error(`${f}: „${a.slice(0, 60)}“ nicht gefunden`); s = s.replace(a, () => b); } fs.writeFileSync(dst(f), s); };

copy(src('client'), ''); for (const d of ['shared', 'tracks', 'config', 'plugins']) copy(src(d), d);
for (const f of ['content', 'store', 'workshop', 'plugins', 'hub', 'room']) fs.copyFileSync(src('server', f + '.js'), dst('server', f + '.js'));
for (const f of ['server.js', 'net.js', 'online.js', 'build-worker.js', 'tick-worker.js']) fs.copyFileSync(src('web', f), dst('web', f)); copy(src('web/node'), 'web/node');
for (const f of fs.readdirSync(src('node_modules/three/build')).filter(f => /^three\.(module|core)\.min\.js$/.test(f))) fs.copyFileSync(src('node_modules/three/build', f), dst('lib/three', f));
for (const m of fs.readFileSync(src('client/style.css'), 'utf8').matchAll(/\/lib\/font\/([\w.-]+)/g)) fs.copyFileSync(src('node_modules/@fontsource/barlow-condensed/files', m[1]), dst('lib/font', m[1]));
fs.writeFileSync(dst('lib/peerjs.min.js'), fs.readFileSync(src('node_modules/peerjs/dist/peerjs.min.js'), 'utf8').replace(/\n?\/\/# sourceMappingURL=.*/, ''));
for (const [p, f] of [['three', 'LICENSE'], ['peerjs', 'LICENSE'], ['@fontsource/barlow-condensed', 'LICENSE']]) fs.copyFileSync(src('node_modules', p, f), dst('lib', `LICENSE-${p.split('/').pop()}.txt`));

const list = d => fs.readdirSync(path.join(out, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? list(`${d}/${e.name}`) : [`${d}/${e.name}`]);
fs.writeFileSync(dst('web/files.json'), JSON.stringify(['config', 'tracks', 'plugins'].flatMap(list).filter(f => /\.(json|js)$/.test(f)).sort()));

// Seite: Module zuordnen, fremde Skripte sperren (Gäste bekommen Daten vom Rechner des Gastgebers)
const node = Object.fromEntries(['fs', 'path', 'url', 'crypto', 'worker_threads'].map(m => [`node:${m}`, `${base}web/node/${m}.js`]));
const map = JSON.stringify({ imports: { three: `${base}lib/three/three.module.min.js`, [`${base}js/net.js`]: `${base}web/net.js`, ...node } }), hash = crypto.createHash('sha256').update(map).digest('base64');
swap('index.html', ['<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="script-src 'self' blob: 'sha256-${hash}'; object-src 'none'; base-uri 'none'; form-action 'none'">\n<meta name="description" content="Autorennen im Browser: allein gegen Computergegner oder online mit Freunden.">`],
  [`{"imports":{"three":"${base}lib/three/three.module.min.js"}}`, map], [`<script type="module" src="${base}js/main.js"></script>`, `<script type="module" src="${base}js/main.js"></script>\n<script type="module" src="${base}web/online.js"></script>`]);
swap('js/ui.js', ['Läuft der Raspberry Pi?', 'Hat der Gastgeber das Spiel noch offen?'], ['Verbindung zum Server unterbrochen', 'Verbindung unterbrochen'],
  ['Zum Installieren den Ordner des Plugins auf dem Pi nach <b>rennspiel/data/plugins/</b> kopieren und hier neu einlesen. Plugins laufen im Browser aller Mitspieler, also nur welche nehmen, denen ihr vertraut.</p><button class="btn" data-a="plugScan">Neu einlesen</button>', 'Eigene Plugins gibt es nur mit eigenem Server. Erweiterungen nur für dich kannst du als Mod hochladen.</p>']);
fs.appendFileSync(dst('style.css'), fs.readFileSync(src('web/online.css'), 'utf8')); fs.rmSync(dst('js/net.js'));
console.log(`Web-Fassung liegt in ${out} (Adresse ${base})`);

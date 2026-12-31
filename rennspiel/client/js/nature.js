// Natur: Boden mit Gras, Waldboden, Acker und Fels, Bäume aus Laub- und Nadelbüscheln, Grasbüschel. Alle Bilder entstehen beim Laden, es gibt keine Bilddateien.
import * as THREE from 'three';
import { Geo } from './world.js';

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const C3 = h => new THREE.Color(h), TAU = Math.PI * 2;
const paper = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };

// ---------- Bodenstruktur ----------
// Kachelbares Rauschen, Werte um 0,5
function noise(N, cells, oct, R) {
  const o = new Float32Array(N * N); let amp = 1, sum = 0;
  for (let k = 0; k < oct; k++, cells *= 2, amp *= 0.55) {
    const g = Float32Array.from({ length: cells * cells }, R), st = cells / N; sum += amp;
    for (let y = 0; y < N; y++) { const fy = y * st, j = fy | 0, v = (fy - j) * (fy - j) * (3 - 2 * (fy - j)), a = j * cells, b = (j + 1) % cells * cells; for (let x = 0; x < N; x++) { const fx = x * st, i = fx | 0, u = (fx - i) * (fx - i) * (3 - 2 * (fx - i)), i1 = (i + 1) % cells; o[y * N + x] += amp * ((g[a + i] * (1 - u) + g[a + i1] * u) * (1 - v) + (g[b + i] * (1 - u) + g[b + i1] * u) * v); } }
  }
  for (let i = 0; i < o.length; i++) o[i] /= sum; return o;
}
// rot: Grashalme, grün: Laub und Waldboden, blau: weiche Flecken, alpha: Kies und Stein
function groundTex() {
  const N = 512, R = rng(7), px = new Uint8Array(N * N * 4), soft = noise(N, 4, 6, R), fine = noise(N, 64, 3, R);
  const strokes = (bg, n, f) => { const g = paper(N); g.fillStyle = bg; g.fillRect(0, 0, N, N); for (let i = 0; i < n; i++) { const x = R() * N, y = R() * N; for (const a of [0, -N]) for (const b of [0, -N]) if (x + a > -40 && y + b > -40) f(g, x + a, y + b, i / n, (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, (Math.sin(i * 78.233) * 12543.123 % 1 + 1) % 1); } return g.getImageData(0, 0, N, N).data; };
  const grey = v => `rgb(${v | 0},${v | 0},${v | 0})`;
  const blades = strokes('#5a5a5a', 15000, (g, x, y, t, a, b) => { g.strokeStyle = grey(58 + t * 70 + b * 80); g.lineWidth = 0.8 + b; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (a - 0.5) * 8, y - 5 - b * 5, x + (a - 0.5) * 22, y - 8 - b * 9); g.stroke(); });
  const leaves = strokes('#4c4c4c', 5200, (g, x, y, t, a, b) => { g.fillStyle = grey(50 + t * 60 + b * 95); g.beginPath(); g.ellipse(x, y, 3 + a * 5, 1.6 + b * 2.4, a * TAU, 0, TAU); g.fill(); });
  const stones = strokes('#6a6a6a', 9000, (g, x, y, t, a, b) => { const r = 1.2 + a * a * 4.5, v = 85 + b * 105; g.fillStyle = grey(v * 0.55); g.beginPath(); g.ellipse(x + 0.8, y + 1, r, r * 0.8, a * TAU, 0, TAU); g.fill(); g.fillStyle = grey(v); g.beginPath(); g.ellipse(x, y, r, r * 0.8, a * TAU, 0, TAU); g.fill(); });
  // auf Mittelwert 0,5 bringen, damit die Grundfarbe erhalten bleibt
  const mean = d => { let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i]; return s / (d.length / 4); }, m = [blades, leaves, stones].map(mean), byte = v => v < 0 ? 0 : v > 255 ? 255 : v;
  let ms = 0, mf = 0; for (let i = 0; i < N * N; i++) { ms += soft[i]; mf += fine[i]; } ms /= N * N; mf /= N * N;
  for (let i = 0; i < N * N; i++) { const k = i * 4, f = 1 + (fine[i] - mf) * 0.5; px[k] = byte(blades[k] / m[0] * 127 * f); px[k + 1] = byte(leaves[k] / m[1] * 127 * f); px[k + 2] = byte(127 + (soft[i] - ms) * 620); px[k + 3] = byte(stones[k] / m[2] * 127 * f); }
  const t = new THREE.DataTexture(px, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
let ground; const detail = () => ground ||= groundTex();

const PARS = `uniform sampler2D dt;varying vec3 vW;
vec4 D(vec2 p,float s){return texture2D(dt,p*s);}
float two(float a,float b){return a*b*4.;}
`;
const inject = (m, key, uni, frag, chunk = 'color_fragment', pars = '') => {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { dt: { value: detail() } }, uni);
    s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = PARS + pars + s.fragmentShader.replace(`#include <${chunk}>`, frag);
  }; m.customProgramCacheKey = () => key; return m;
};
// Raster der Landschaft (10-m-Zellen) weich und mit unregelmäßigen Rändern zeichnen
export function landMaterial(L, ras, pal, sea) {
  const n = L.w * L.h, col = new Uint8Array(n * 4), kind = new Uint8Array(n * 4), P = pal.map(h => C3(h).convertLinearToSRGB());
  for (let i = 0; i < n; i++) { const c = ras[i], p = P[c], k = i * 4; col[k] = p.r * 255; col[k + 1] = p.g * 255; col[k + 2] = p.b * 255; col[k + 3] = 255; kind[k] = c === 0 || c === 7 ? 255 : 0; kind[k + 1] = c === 1 ? 255 : 0; kind[k + 2] = c === 2 ? 255 : 0; kind[k + 3] = c === 4 ? 255 : 0; }
  const tex = (d, cs) => { const t = new THREE.DataTexture(d, L.w, L.h); t.colorSpace = cs; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  const map = tex(col, THREE.SRGBColorSpace), km = tex(kind, THREE.NoColorSpace), u = { kd: { value: km }, sz: { value: new THREE.Vector2(1 / (L.w * L.cell), 1 / (L.h * L.cell)) }, cg: { value: C3(pal[0]) }, cw: { value: C3(pal[1]) }, cr: { value: C3(sea ? '#a39a86' : '#7d776a') } };
  const m = inject(new THREE.MeshLambertMaterial({ map }), 'land', u, `
    vec2 w=vW.xz;float far=length(vW-cameraPosition);vec4 a=D(w,.0021),b=D(w,.017),c=D(w,.083);
    vec2 uvw=vMapUv+((vec2(b.b,D(w.yx,.013).b)-.5)*26.+(vec2(c.b,D(w.yx,.071).b)-.5)*7.)*sz;
    vec3 col=texture2D(map,uvw).rgb;vec4 k=texture2D(kd,uvw);
    vec2 o=max(-vMapUv,vMapUv-1.);float out1=smoothstep(-.02,.0,max(o.x,o.y));
    float wood=smoothstep(.47,.56,D(w,.00061).b*.7+a.b*.3);col=mix(col,mix(cg,cw,wood),out1);k=mix(k,vec4(1.-wood,wood,0.,0.),out1);
    float macro=a.b*.55+b.b*.45;
    // Siedlung: Gärten zwischen Wegen, Hänge zeigen Fels
    float garden=k.a*smoothstep(.36,.56,b.b*.6+c.b*.4);col=mix(col,cg*.92,garden);k.r+=garden;k.a-=garden;
    float rock=smoothstep(.80,.62,normalize(vN).y+(c.b-.5)*.25)*(1.-k.g);col=mix(col,cr,rock);k*=1.-rock;
    float g1=mix(two(D(w,.37).r,D(w.yx,.113).r),D(w,.031).r*2.,smoothstep(25.,160.,far)),g2=two(D(w,.21).g,D(w.yx,.047).g);
    float rows=mix(1.,.86+.28*smoothstep(.2,.8,sin(dot(w,normalize(vec2(1.,.35+floor(a.b*5.))))*2.1)*.5+.5),smoothstep(260.,60.,far));
    float hard=two(D(w,.29).a,D(w.yx,.061).a),rest=max(0.,1.-k.r-k.g-k.b);
    col*=mix(1.,g1,.75)*k.r+mix(1.,g2,.9)*k.g+rows*mix(1.,g1,.45)*k.b+mix(1.,hard,.55)*rest;
    // trockene, saftige und dunkle Stellen
    float veg=min(1.,k.r+k.b*.6+k.g*.5);col*=mix(vec3(1.),mix(vec3(.74,.86,.70),vec3(1.28,1.12,.86),smoothstep(.25,.75,macro)),veg);
    col=mix(col,col*vec3(1.22,1.02,.62),veg*(1.-k.g)*smoothstep(.56,.80,c.b*.5+b.b*.5)*.7);
    diffuseColor.rgb=col;`, 'map_fragment', 'uniform sampler2D kd;uniform vec2 sz;uniform vec3 cg,cw,cr;varying vec3 vN;\n');
  const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.vertexShader = 'varying vec3 vN;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvN=objectNormal;'); };
  m.addEventListener('dispose', () => km.dispose()); return m;
}
// Randstreifen: Eckfarben entscheiden, ob Gras oder Kies
export const vergeMaterial = () => inject(new THREE.MeshLambertMaterial({ vertexColors: true }), 'verge', {}, `#include <color_fragment>
    {vec2 w=vW.xz;float far=length(vW-cameraPosition),gr=smoothstep(.0,.05,diffuseColor.g-diffuseColor.r);vec4 b=D(w,.017),c=D(w,.083);
    float g1=mix(two(D(w,.37).r,D(w.yx,.113).r),D(w,.031).r*2.,smoothstep(25.,160.,far)),h=two(D(w,.43).a,D(w.yx,.097).a);
    float macro=D(w,.0021).b*.55+b.b*.45;vec3 v=mix(vec3(.80,.90,.74),vec3(1.22,1.09,.88),smoothstep(.25,.75,macro));
    diffuseColor.rgb*=mix(vec3(mix(1.,h,.6)*(.9+.2*c.b)),mix(1.,g1,.7)*v,gr);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.02,.62),gr*smoothstep(.56,.80,c.b*.5+b.b*.5)*.6);}`);
export const asphalt = m => inject(m, 'asphalt', {}, `#include <color_fragment>
    {vec2 w=vW.xz;float far=length(vW-cameraPosition);diffuseColor.rgb*=mix(1.,two(D(w,1.3).a,D(w.yx,.47).a),.30*smoothstep(45.,4.,far))*(.90+.2*D(w,.023).b);}`);

// ---------- Laub, Nadeln, Halme ----------
// Durchsichtige Stellen bekommen die mittlere Farbe, sonst entstehen dunkle Ränder
function cutout(g) {
  const { width: w, height: h } = g.canvas, d = g.getImageData(0, 0, w, h).data, s = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { for (let k = 0; k < 3; k++) s[k] += d[i + k]; n++; }
  const px = new Uint8Array(d.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (y * w + x) * 4, b = ((h - 1 - y) * w + x) * 4, t = d[a + 3] > 8; for (let k = 0; k < 3; k++) px[b + k] = t ? d[a + k] : s[k] / n; px[b + 3] = d[a + 3]; }
  const t = new THREE.DataTexture(px, w, h); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const tone = (v, warm = 0) => `rgb(${Math.min(255, v * (1 + warm)) | 0},${Math.min(255, v) | 0},${Math.min(255, v * (1 - warm)) | 0})`;
function leafCluster(g, x, y, r, n, R, lo = 95, hi = 235) {
  for (let i = 0; i < n; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, up = 0.5 - Math.sin(a) * q / r * 0.5, s = r * (0.055 + R() * 0.07); g.fillStyle = tone(lo + (hi - lo) * (i / n * 0.45 + up * 0.3 + R() * 0.25), (R() - 0.6) * 0.10); g.beginPath(); g.ellipse(X, Y, s * 1.5, s * 0.8, R() * TAU, 0, TAU); g.fill(); }
}
// Nadelzweig von links (Stamm) nach rechts
function frond(g, x0, y0, len, wid, R, palm = false) {
  const n = palm ? 34 : 60; g.lineCap = 'round'; g.strokeStyle = palm ? '#a8a878' : '#8a7458'; g.lineWidth = wid * 0.05; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + len * 0.97, y0); g.stroke();
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t = i / n, l = wid * (palm ? Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) * 0.55 : (1 - t * 0.85) * (0.32 + 0.2 * R())), x = x0 + t * len; g.strokeStyle = tone(110 + t * 70 + R() * 65, (R() - 0.5) * 0.1); g.lineWidth = wid * (palm ? 0.045 : 0.05); g.beginPath(); g.moveTo(x, y0); g.lineTo(x + l * (palm ? 0.7 : 0.75), y0 + s * l); g.stroke(); if (!palm) for (const u of [0.45, 0.75]) { const X = x + l * 0.75 * u, Y = y0 + s * l * u; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + l * 0.42, Y + s * l * 0.02); g.moveTo(X, Y); g.lineTo(X + l * 0.05, Y + s * l * 0.4); g.stroke(); } }
}
// Bildtafel 1024 × 1024: vier Felder oben (Laub, Zweig, Palmwedel, Halme), unten ganze Bäume für die Ferne
function atlas() {
  const g = paper(1024), R = rng(21), box = (x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x + 2, y + 2, w - 4, h - 4); g.clip(); f(); g.restore(); };
  box(0, 0, 512, 512, () => { for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, r = i % 3 ? 130 : 55; leafCluster(g, 256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 74 + R() * 34, 85, R, 80, 200); } leafCluster(g, 256, 240, 185, 420, R, 120, 250); });
  box(512, 0, 512, 256, () => frond(g, 516, 128, 490, 250, R)); box(512, 256, 256, 128, () => frond(g, 516, 320, 244, 124, R, true));
  box(768, 256, 256, 128, () => { for (let i = 0; i < 95; i++) { const x = 780 + R() * 232, h = 40 + R() * 80, b = (R() - 0.5) * 50; g.strokeStyle = tone(120 + R() * 125, (R() - 0.5) * 0.08); g.lineWidth = 2 + R() * 2.4; g.beginPath(); g.moveTo(x, 384); g.quadraticCurveTo(x + b * 0.2, 384 - h * 0.6, x + b, 384 - h); g.stroke(); } });
  box(0, 512, 384, 512, () => { // Laubbaum
    g.fillStyle = '#6b5842'; g.fillRect(183, 850, 18, 174); for (const [x, y, r] of [[192, 700, 150], [110, 790, 92], [275, 785, 95], [192, 610, 92], [120, 670, 95], [265, 675, 92], [192, 820, 95]]) leafCluster(g, x, y, r, 130, R, 62, 150); for (let i = 0; i < 34; i++) { const a = R() * TAU, q = Math.sqrt(R()), y = 712 + Math.sin(a) * q * 150; leafCluster(g, 192 + Math.cos(a) * q * 138, y, 38 + R() * 26, 46, R, 150 - (y - 560) * 0.28, 262 - (y - 560) * 0.3); } });
  box(384, 512, 256, 512, () => { // Nadelbaum
    g.fillStyle = '#5f4c39'; g.fillRect(505, 920, 14, 104); g.fillStyle = tone(125); g.beginPath(); g.moveTo(512, 516); g.lineTo(518, 570); g.lineTo(506, 570); g.fill(); for (let y = 962; y > 540; y -= 13) { const t = (y - 530) / 440, w = 5 + t * 118; for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { const l = w * (0.55 + R() * 0.5); g.save(); g.translate(512 + s * k * 2, y - 10); g.scale(s, 1); g.rotate(0.28 + R() * 0.25); g.globalAlpha = 1; for (let q = 0; q < 16; q++) { const u = q / 16; g.strokeStyle = tone(75 + u * 95 + R() * 45 + (1 - t) * 25, 0); g.lineWidth = 4.2 - u * 2.4; g.beginPath(); g.moveTo(u * l, 0); g.lineTo(u * l + 2 + t * 10, (R() - 0.3) * (6 + t * 13) * (1.1 - u)); g.stroke(); } g.restore(); } } });
  return cutout(g);
}
let sheet; const UV = { leaf: [0, 0.5, 0.5, 1], frond: [0.5, 0.75, 1, 1], palm: [0.5, 0.625, 0.75, 0.75], blade: [0.75, 0.625, 1, 0.75], leafFar: [0, 0, 0.375, 0.5], firFar: [0.375, 0, 0.625, 0.5] };
export function plantMaterial() {
  const m = new THREE.MeshLambertMaterial({ map: sheet ||= atlas(), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, alphaToCoverage: true });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader
    .replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 q=fwidth(vMapUv*1024.);diffuseColor.a*=1.+max(0.,log2(max(q.x,q.y)+.001))*.28;}') // in der Ferne nicht ausdünnen
    .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; // Licht folgt der Krone, nicht der einzelnen Fläche
  m.customProgramCacheKey = () => 'plant'; return m;
}

const V = (x, y, z) => new THREE.Vector3(x, y, z), W = C3('#ffffff'), shade = v => W.clone().multiplyScalar(v);
// Rechteck: Mitte c, halbe Achsen a und b; Normale zeigt vom Punkt o weg
function card(g, c, a, b, uv, o, lum) {
  const [u0, v0, u1, v1] = uv, k = [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]].map(([i, j, u, v]) => { const p = c.clone().addScaledVector(a, i).addScaledVector(b, j), n = p.clone().sub(o).normalize(); return g.v(p.x, p.y, p.z, u, v, shade(typeof lum === 'function' ? lum(p) : lum), n.x, n.y, n.z); }); g.quad(...k);
}
function trunk(g, h, r, bark, bend = 0, n = 6) { const u = 0.187, v = 0.03, k = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a); k.push([g.v(c * r * 1.25, -1, s * r * 1.25, u, v, bark, c, 0, s), g.v(c * r * 0.6 + bend, h, s * r * 0.6, u, v, bark, c, 0, s)]); } for (let i = 0; i < n; i++) g.quad(k[i + 1][0], k[i][0], k[i][1], k[i + 1][1]); }
const far = (uv, w, h, y0) => { const g = new Geo(), o = V(0, y0 + h * 0.25, 0); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; card(g, V(0, y0 + h / 2, 0), V(Math.cos(a) * w / 2, 0, Math.sin(a) * w / 2), V(0, h / 2, 0), uv, o, 1); } return g.build(); };
// Liefert je Art eine nahe und eine einfache ferne Form
export function plants(rich) {
  const R = rng(5), bark = C3('#d8c4a8');
  const crown = (g, list, n, size) => list.forEach(([x, y, z, rx, ry], q) => { const o = V(x, y - ry * 0.35, z), m = Math.max(3, Math.round(n * (q ? 0.55 : 1))); for (let i = 0; i < m; i++) { const t = (i + 0.5) / m, el = 1 - 1.75 * t, a = i * 2.39996 + q, rr = Math.sqrt(Math.max(0, 1 - el * el)), dir = V(Math.cos(a) * rr, el, Math.sin(a) * rr), p = V(x + dir.x * rx * 0.66, y + dir.y * ry * 0.66, z + dir.z * rx * 0.66), side = V(-dir.z + (R() - 0.5), (R() - 0.5) * 0.8, dir.x + (R() - 0.5)).normalize(), up = dir.clone().multiplyScalar(0.55).add(V(R() - 0.5, 0.75, R() - 0.5)).cross(side).cross(side).normalize().negate(), s = size * (0.8 + R() * 0.45); card(g, p, side.multiplyScalar(s), up.multiplyScalar(s), UV.leaf, o, v => 0.62 + 0.42 * Math.min(1, Math.max(0, (v.y - y + ry) / (2 * ry)))); } });
  const leaf = new Geo(); trunk(leaf, 5, 0.24, bark); crown(leaf, [[0, 6.3, 0, 3.1, 3], [1.7, 5, 0.9, 1.7, 1.5], [-1.5, 5.2, -1, 1.7, 1.6]], rich ? 17 : 9, rich ? 1.6 : 2);
  const fir = new Geo(), T = rich ? 11 : 6; trunk(fir, 9.5, 0.2, bark); for (let i = 0; i < T; i++) { const t = i / (T - 1), y = 1.5 + Math.pow(t, 0.9) * 9.3, len = 3.3 * Math.pow(1 - t, 0.85) + 0.22, n = t > 0.8 ? 4 : rich ? 7 : 5; for (let k = 0; k < n; k++) { const a = (k + (i % 2) * 0.5) / n * TAU + R() * 0.3, d = V(Math.cos(a), -0.34 - 0.2 * (1 - t), Math.sin(a)).normalize(), s = V(-Math.sin(a), 0, Math.cos(a)); card(fir, V(0, y + 0.5, 0).addScaledVector(d, len / 2), d.clone().multiplyScalar(len / 2), s.multiplyScalar(len * 0.42 + 0.05), UV.frond, V(0, y - 1.6, 0), p => 0.6 + 0.55 * Math.min(1, Math.hypot(p.x, p.z) / len)); } }
  for (const a of [0.4, 0.4 + Math.PI / 2]) card(fir, V(0, 5.9, 0), V(Math.cos(a) * 2.7, 0, Math.sin(a) * 2.7), V(0, 6, 0), UV.firFar, V(0, 3, 0), 0.85);
  const palm = new Geo(); trunk(palm, 7.2, 0.24, bark, 0.5); for (let i = 0; i < 15; i++) { const a = i * 2.39996, lift = 0.75 - (i / 15) * 1.15, s = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.62), P = [0, 1, 2, 3].map(k => V(0.5 + Math.cos(a) * k * 1.05, 7.2 + lift * k * 0.95 - k * k * 0.27, Math.sin(a) * k * 1.05)), [u0, v0, u1, v1] = UV.palm, l = 0.75 + R() * 0.3; for (let k = 0; k < 3; k++) { const q = [[P[k], -1, k / 3], [P[k + 1], -1, (k + 1) / 3], [P[k + 1], 1, (k + 1) / 3], [P[k], 1, k / 3]].map(([p, d, t]) => g3(palm, p.clone().addScaledVector(s, d), u0 + (u1 - u0) * t, d < 0 ? v0 : v1, l)); palm.quad(...q); } }
  const bush = new Geo(); crown(bush, [[0, 0.8, 0, 1.5, 1.1]], rich ? 9 : 6, 0.95);
  const tuft = new Geo(); for (const a of [0.2, 1.8]) card(tuft, V(0, 0.5, 0), V(Math.cos(a), 0, Math.sin(a)), V(0, 0.5, 0), UV.blade, V(0, -3, 0), p => 0.62 + 0.42 * p.y);
  const B = g => g.build(); return { leaf: [B(leaf), far(UV.leafFar, 7.6, 10.6, -0.5)], fir: [B(fir), far(UV.firFar, 6.2, 12.4, -0.4)], palm: [B(palm), null], bush: [B(bush), null], tuft: [B(tuft), null] };
}
const g3 = (g, p, u, v, l) => g.v(p.x, p.y, p.z, u, v, shade(l), 0, 1, 0);

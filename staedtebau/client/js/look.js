// Gemeinsames Aussehen: Material mit leuchtenden Fenstern am Abend, Licht, Erdscholle und Vorschaubilder
import * as THREE from 'three';
import { Kit, mix } from './kit.js';
import { model } from './models.js';

export const night = { value: 0 }; // 0 = Tag, 1 = Abend
export function paint({ day, ...opt } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...opt });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = day ? { value: 0 } : night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; uniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.72, 0.34) * vGlow * uNight * 0.95;');
  };
  return m;
}
export function lights(scene) {
  const sky = new THREE.HemisphereLight('#f2f7ff', '#c9b795', 1.95), sun = new THREE.DirectionalLight('#fff1d6', 2.3); scene.add(sky, sun, sun.target); return { sky, sun };
}
const EARTH = ['#9a6e49', '#8d6240', '#a37a52', '#94694a', '#8a6040'];
/** Rand der Erdscholle: Blöcke in mehreren Lagen, oben eine Grasnarbe. lo/hi in Weltmaß */
export function crust(k, lo, hi, depth, grass, water = () => false, rough = 0.12) {
  const n = Math.round(hi - lo), side = (rot, w) => { const c = (lo + hi) / 2, h = (hi - lo) / 2; k.at(c, 0, c, rot, 1, () => { if (rough) k.quad([-h, -depth + 0.07, h - 0.04], [h, -depth + 0.07, h - 0.04], [h, -0.14, h - 0.04], [-h, -0.14, h - 0.04], '#7a5638'); for (let i = 0; i < n; i++) { const x = -h + i, wet = water(w, i), t = wet ? -0.1 : 0; if (!wet) { k.quad([x, -0.14, h], [x + 1, -0.14, h], [x + 1, 0, h], [x, 0, h], mix(grass, '#3f6d1f', 0.25)); }
    let y = wet ? -0.1 : -0.14; const jag = 0.12 + k.R() * 0.06; k.quad([x, y - jag, h - 0.001], [x + 1, y - jag, h - 0.001], [x + 1, y, h - 0.001], [x, y, h - 0.001], wet ? '#4aa3cb' : '#a77a4a'); y -= jag; const parts = 2; for (let p = 0; p < parts; p++) { let yy = y; const x0 = x + p / parts, x1 = x + (p + 1) / parts; const steps = 3; for (let s = 0; s < steps; s++) { const y1 = s === steps - 1 ? -depth - (k.R() - 0.5) * rough : yy - (depth + y) / steps * (0.8 + k.R() * 0.4), off = (k.R() - 0.5) * 0.04; k.quad([x0, y1, h + off], [x1, y1, h + off], [x1, yy, h + off], [x0, yy, h + off], mix(EARTH[Math.floor(k.R() * 5)], '#5a3b26', s * 0.17)); if (rough && k.R() < 0.07 && s) k.box((x0 + x1) / 2, (yy + y1) / 2, h + off, 0.2, 0.13, 0.05, '#a39a8c'); k.quad([x0, yy, h + off], [x1, yy, h + off], [x1, yy, h - 0.06], [x0, yy, h - 0.06], '#6b4a30'); yy = y1; } } } }); };
  side(0, 0); side(Math.PI / 2, 1); side(Math.PI, 2); side(-Math.PI / 2, 3);
}

// ---------- Vorschaubilder ----------
let R = null; const pics = new Map();
/** Zeichnet Modelle auf einer kleinen Scholle; list: [Typ, x, z, Drehung, Stufe, Variante], n = Kantenlänge */
export function picture(key, list, n, { w = 220, h = 180, zoom = 1, depth = 0.34, grass = '#8cc04c', extra, lift = 0, bare = false } = {}) {
  let url = pics.get(key); if (url) return url;
  if (!R) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; const scene = new THREE.Scene(), L = lights(scene); L.sun.castShadow = true; L.sun.shadow.mapSize.set(1024, 1024); R = { r, scene, L, cam: new THREE.OrthographicCamera(), mat: paint({ day: true }) }; }
  const { r, scene, L, cam, mat } = R, grp = new THREE.Group(), k = new Kit(3); r.setSize(w * 2, h * 2, false);
  if (!bare) { k.flat(0, 0, 0, n, n, grass); k.at(-n / 2, 0, -n / 2, 0, 1, () => crust(k, 0, n, depth, grass, undefined, 0)); extra?.(k); } const base = new THREE.Mesh(k.geometry(), mat); grp.add(base); let top = 0.5;
  for (const [t, x = 0, z = 0, rot = 0, lv = 1, v = 0, y = 0] of list) { const g = model(t, lv, v), m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = rot * Math.PI / 2; grp.add(m); top = Math.max(top, y + g.boundingBox.max.y); }
  grp.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); scene.add(grp);
  const el = 0.62, hh = Math.max((n * 1.42 * Math.sin(el) + (top + depth) * Math.cos(el)) / 2, n * 0.74 * h / w * 1.02) * 1.04 / zoom, cy = (top - depth) / 2 * 0.95 + lift; cam.top = hh; cam.bottom = -hh; cam.right = hh * w / h; cam.left = -cam.right; cam.near = 0.1; cam.far = 60; cam.position.set(Math.cos(el) * 0.7071 * 20, Math.sin(el) * 20 + cy, Math.cos(el) * 0.7071 * 20); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
  L.sun.position.set(-3 * n, 7 * n, 4.5 * n); const sc = L.sun.shadow.camera; sc.left = sc.bottom = -n * 1.3 - top; sc.right = sc.top = n * 1.3 + top; sc.near = 0.1; sc.far = 40 * n; sc.updateProjectionMatrix(); L.sun.shadow.bias = -0.0008; L.sun.shadow.normalBias = 0.02;
  r.render(scene, cam); url = r.domElement.toDataURL('image/webp', 0.9); scene.remove(grp); base.geometry.dispose(); pics.set(key, url); return url;
}

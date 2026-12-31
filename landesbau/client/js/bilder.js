// Kleine Bilder für die Epochenkarten auf dem Startbild, aus den Modellen der Landkarte
import * as THREE from 'three';
import { Kit } from './kit.js';
import { modell } from './modelle.js';

const W = '#58acd2', EPOCHEN = {
  f: { gras: '#8fae4c', extra: k => k.box(0.62, 0, 0, 0.26, 0.012, 1.8, W), l: [['wall', 0, -0.12, 0.05, 0.4, 1.15], ['kahn', 0, 0.62, 0.4, 0.3, 0.8]], wald: 34 },
  m: { gras: '#a3b84e', extra: k => { k.box(0.05, 0, 0.5, 1.8, 0.012, 0.13, '#e3c98c'); }, l: [['dom', 0, -0.3, -0.35, 0.3, 1.15], ['haus:m', 0, 0.2, 0.2, 0.2], ['haus:m', 1, -0.05, 0.3, 1.4], ['haus:m', 2, 0.42, 0.28, 0.1], ['haus:m', 0, 0.35, -0.05, 1.2], ['haus:m', 1, 0.62, 0.1, 0.4], ['haus:m', 2, -0.3, 0.28, 0], ['ochse', 0, 0.2, 0.5, 1.57, 1.3], ['kirche', 0, 0.45, -0.45, 0.3]], wald: 12 },
  i: { gras: '#a9ab58', extra: k => { k.box(0, 0, 0.55, 1.8, 0.012, 0.12, '#6b6257'); for (const z of [0.52, 0.58]) k.box(0, 0.012, z, 1.8, 0.006, 0.012, '#dfe0dc'); }, l: [['fabrik', 0, -0.32, -0.32, 0.15, 1.35], ['zeche', 0, 0.5, -0.5, 0.2], ['haus:i', 0, 0.1, 0.15, 0], ['haus:i', 1, 0.36, 0.14, 0], ['haus:i', 2, 0.62, 0.15, 0], ['haus:i', 1, -0.18, 0.15, 0], ['haus:i', 0, 0.3, -0.12, 0], ['haus:i', 1, -0.46, 0.17, 0], ['dampf', 0, 0.45, 0.55, 1.57, 1]], wald: 5 },
  d: { gras: '#b0ae5e', extra: k => { k.box(0, 0, 0.52, 1.8, 0.012, 0.2, '#bdb9ab'); k.box(0, 0.012, 0.52, 1.8, 0.004, 0.012, '#f1eee0'); }, l: [['platte', 0, 0.38, -0.2, 0.2, 1.25], ['kraftwerk', 0, -0.4, -0.35, 0.3, 0.95], ['platte', 0, -0.12, 0.17, 1.6, 0.7], ['trabi', 0, 0.35, 0.47, 1.57, 1.3], ['trabi', 0, -0.2, 0.57, -1.57, 1.3], ['trabi', 0, -0.62, 0.47, 1.57, 1.3]], wald: 6 },
  g: { gras: '#9cc152', extra: k => k.disc(-0.38, 0.012, 0.38, 0.38, W, 18), l: [['hoch', 0, 0.38, 0.05, 0.3, 1.1], ['frauenkirche', 0, 0.02, -0.22, 0.2, 1], ['boot', 0, -0.4, 0.4, 0.4, 0.75], ['wind', 0, -0.62, -0.5, 0, 1.15], ['wind', 0, -0.3, -0.62, 0, 1.15], ['haus:g', 0, 0.3, 0.5, 0], ['haus:g', 1, 0.56, 0.52, 0.2], ['haus:g', 0, 0.62, -0.4, 1]], wald: 9 },
};
/** Werkzeuge und Ereignisse im Mittelalter-Spiel */
const G = '#a3b84e', bach = k => k.box(0, 0, 0.42, 1.8, 0.012, 0.36, W), weg = k => k.box(0, 0, 0.25, 1.8, 0.012, 0.34, '#e3c98c'), acker = k => { for (let i = 0; i < 6; i++) k.box(-0.62 + i * 0.25, 0, 0.42, 0.23, 0.02, 0.5, ['#dcc55c', '#c3b84c', '#a9ba4b'][i % 3]); };
const WERK = {
  dorf: { gras: G, extra: acker, l: [['haus:m', 0, -0.45, -0.1, 0.2, 1.7], ['haus:m', 1, 0.05, -0.3, 1.2, 1.7], ['haus:m', 2, 0.5, -0.12, -0.2, 1.7]], wald: 5 }, roden: { gras: G, extra: k => { for (const [x, z] of [[0.1, 0.3], [0.5, 0.42], [0.45, 0], [-0.2, 0.5]]) k.cyl(x, 0, z, 0.06, 0.07, 7, '#7b5a3a', 0.055, '#dcb984'); }, l: [['sucher', 0, 0.2, 0.05, -0.7, 1.7]], wald: 15, gross: 1.5 },
  forst: { gras: G, extra: () => {}, l: [['forst', 0, 0.05, 0.12, 0.2, 2.1]], wald: 10, gross: 1.4 }, weg: { gras: G, extra: weg, l: [['ochse', 0, 0.35, 0.25, -1.57, 2.6], ['ochse', 0, -0.4, 0.25, -1.57, 2.6]], wald: 6 }, erz: { gras: '#a5ab62', extra: () => {}, l: [['sucher', 0, -0.28, 0.2, 0.7, 3.4], ['fund', 0, 0.32, 0.2, 0.3, 2.6]], wald: 4 }, mine: { gras: '#a5ab62', extra: () => {}, l: [['silber', 0, 0, 0.05, 0.2, 1.8]], wald: 5 },
  stein: { gras: '#a5ab62', extra: () => {}, l: [['steinbruch', 0, 0, -0.05, 0.1, 2]], wald: 5 }, burg: { gras: G, extra: () => {}, l: [['burg', 0, 0, 0.12, 0.35, 1.65]], wald: 6 }, kloster: { gras: G, extra: acker, l: [['kloster', 0, 0, -0.2, 0.1, 1.9]], wald: 4 }, muehle: { gras: G, extra: bach, l: [['muehle', 0, 0, 0.08, 0.1, 2.5]], wald: 5 },
  stadt: { gras: G, extra: () => {}, l: [['kirche', 0, 0, -0.35, 0.2, 1.7], ['haus:m', 0, -0.5, 0, 0.1, 1.6], ['haus:m', 1, 0.45, -0.05, 1.3, 1.6], ['haus:m', 2, -0.2, 0.3, 0, 1.6], ['haus:m', 0, 0.3, 0.42, 1.5, 1.6], ['haus:m', 1, -0.62, 0.42, 1.4, 1.6]], wald: 2 }, markt: { gras: G, extra: () => {}, l: [['markt', 0, 0, 0.2, 0, 2.6], ['haus:m', 1, -0.5, -0.42, 0, 1.6], ['haus:m', 2, 0.1, -0.5, 0, 1.6], ['haus:m', 0, 0.6, -0.42, 0, 1.6]], wald: 0 }, kahn: { gras: G, extra: k => k.box(0, 0, 0.12, 1.8, 0.012, 0.95, W), l: [['kahn', 0, 0.05, 0.2, 1.2, 2.4], ['haus:m', 1, -0.5, -0.52, 0, 1.5], ['haus:m', 0, 0.1, -0.55, 0, 1.5]], wald: 0 },
};
export const werkbilder = () => bilder(WERK, 240, 170);
export function bilder(S = EPOCHEN, B = 480, HO = 340) {
  const o = {}; let r; try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return o; }
  r.setSize(B, HO, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), cam = new THREE.OrthographicCamera(-1.24, 1.24, 0.94, -0.82, 0.1, 30); cam.position.set(5, 5.2, 8.4); cam.lookAt(0, 0.12, 0);
  for (const id in S) {
    const s = S[id], sz = new THREE.Scene(), k = new Kit(7), sun = new THREE.DirectionalLight('#fff0d2', 2.6); sz.add(new THREE.HemisphereLight('#f4f8ff', '#cbb893', 1.9), sun); sun.position.set(-4, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.1, far: 14 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.01;
    k.box(0, -0.05, 0, 1.8, 0.05, 1.5, '#7fa544', s.gras); k.box(0, -0.26, 0, 1.78, 0.21, 1.48, '#94694a'); s.extra(k); const add = (g, x, z, rot, gr, y = 0.01) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = rot; m.scale.setScalar(gr); m.castShadow = m.receiveShadow = true; sz.add(m); };
    add(k.geometry(), 0, 0, 0, 1, 0); for (const [a, v, x, z, rot = 0, gr = 1] of s.l) add(modell(a, v), x, z, rot, gr); if (id === 'g') for (const [x, z] of [[-0.62, -0.5], [-0.3, -0.62]]) add(modell('fluegel'), x + 0.01, z + 0.02, 0.3, 1.5, 0.48);
    for (let i = 0, n = 0; n < (s.wald || 0) && i < 600; i++) { const x = (k.R() - 0.5) * 1.7, z = (k.R() - 0.5) * 1.4; if (s.l.some(q => Math.hypot(q[2] - x, q[3] - z) < (id === 'f' ? 0.46 : S === WERK ? 0.36 : 0.3)) || z > 0.38 && id !== 'f' && id !== 'g' || id === 'g' && Math.hypot(x + 0.38, z - 0.38) < 0.44 || id === 'f' && Math.abs(x - 0.62) < 0.19) continue; n++; add(modell(k.R() < 0.45 ? 'nadel' : 'laub', Math.floor(k.R() * 3)), x, z, k.R() * 6, (1.15 + k.R() * 0.4) * (s.gross || 1)); }
    r.render(sz, cam); o[id] = r.domElement.toDataURL('image/webp', 0.9); sun.shadow.map?.dispose();
  }
  r.dispose(); r.forceContextLoss?.(); return o;
}

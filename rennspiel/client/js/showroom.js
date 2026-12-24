// Drehteller hinter den Menüs
import * as THREE from 'three';
import { makeCar } from './cars.js';
export class Showroom {
  constructor(app) {
    this.app = app; const s = this.scene = new THREE.Scene(); s.background = new THREE.Color('#3a414c'); s.fog = new THREE.Fog('#3a414c', 12, 30); this.cam = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    s.add(new THREE.HemisphereLight('#dfe8f5', '#5a5550', 2.4)); const k = new THREE.DirectionalLight('#fff2dc', 5); k.position.set(4, 7, 5); s.add(k); const r = new THREE.DirectionalLight('#8fb4ff', 2); r.position.set(-6, 3, -6); s.add(r);
    const f = new THREE.Mesh(new THREE.CircleGeometry(30, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4a505b', roughness: 0.5, metalness: 0.2 })); s.add(f);
    const ring = (a, n) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(3.5, 3.75, 6, 1, i / n * 6.2832, 6.2832 / n).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: i % 2 ? '#f3f0e8' : '#d8232a', roughness: 0.6 })); m.position.y = 0.01; a.add(m); } }; this.table = new THREE.Group(); ring(this.table, 36); s.add(this.table);
    const es = new THREE.Scene(); es.background = new THREE.Color('#30363f'); const q = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); q.position.set(0, 5, 0); q.rotation.x = Math.PI / 2; es.add(q); const q2 = q.clone(); q2.position.set(6, 2, 4); q2.lookAt(0, 0, 0); es.add(q2); const pm = new THREE.PMREMGenerator(app.renderer); s.environment = pm.fromScene(es, 0.03).texture; pm.dispose();
  }
  set(v, c, c2, n, ads = {}, rev = '') { const key = [v?.id, c, c2, n, JSON.stringify(ads), rev].join(); if (key === this.key) return; this.key = key; this.car?.dispose(); this.car?.group.removeFromParent(); if (!v) { this.car = null; return; } this.car = makeCar(v, c, c2, n, { ads, hi: 4 }); this.car.wheels.forEach(w => { if (w.front) w.h.rotation.y = 0.35; }); this.table.add(this.car.group); }
  frame(t) { const r = this.app.renderer, wide = innerWidth > 900; r.shadowMap.enabled = false; r.toneMappingExposure = 1; this.table.rotation.y = t / 5200; this.cam.position.set(wide ? -1 : 0, 2.1, wide ? 9.6 : 11); this.cam.lookAt(wide ? -2.6 : 0, 0.55, 0); this.cam.updateMatrixWorld(); r.render(this.scene, this.cam); }
}

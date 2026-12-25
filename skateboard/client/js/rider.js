// Fahrerfigur: Gelenkpunkte je Haltung, dazwischen wird weich überblendet. Links ist +x, vorne +z, der Körper schaut nach rechts (−x).
import * as THREE from 'three';
import { ANIM } from '/shared/physics.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DECK = 0.14;
const cyl = new THREE.CylinderGeometry(1, 0.82, 1, 8), ball = new THREE.SphereGeometry(1, 14, 10), dome = new THREE.SphereGeometry(1, 16, 9, 0, 7, 0, 1.75), box = new THREE.BoxGeometry(1, 1, 1), wheel = new THREE.CylinderGeometry(0.034, 0.034, 0.045, 10).rotateZ(Math.PI / 2);
for (const g of [cyl, ball, dome, box, wheel]) g.userData.keep = true;
// Hüfte, Nacken, Kopf, Hand vorn, Hand hinten, Fuß vorn, Fuß hinten
const P = {
  stand: [V(0.06, 0.83, -0.02), V(-0.06, 1.34, 0.03), V(-0.08, 1.56, 0.06), V(-0.2, 0.98, 0.48), V(-0.1, 1.0, -0.48), V(0, 0.06, 0.25), V(0, 0.06, -0.25)],
  push: [V(0.05, 0.8, 0.12), V(-0.06, 1.25, 0.3), V(-0.07, 1.45, 0.38), V(-0.25, 0.95, 0.6), V(0, 0.95, -0.2), V(0, 0.06, 0.2), V(-0.2, 0, -0.1)],
  tuck: [V(0.12, 0.6, -0.16), V(-0.05, 0.86, 0.24), V(-0.06, 0.98, 0.44), V(0.1, 0.66, -0.2), V(0.1, 0.68, -0.32), V(0, 0.06, 0.25), V(0, 0.06, -0.25)],
  brake: [V(0.05, 0.8, 0.02), V(-0.02, 1.3, -0.02), V(-0.03, 1.52, 0.02), V(-0.3, 1.1, 0.45), V(0.3, 1.1, -0.45), V(0, 0.06, 0.2), V(-0.22, -0.08, -0.1)],
  slide: [V(0.2, 0.52, -0.02), V(0.04, 0.94, 0.02), V(-0.02, 1.13, 0.06), V(-0.35, 1.05, 0.42), V(0.32, 0.3, -0.45), V(0, 0.06, 0.27), V(0, 0.06, -0.27)],
  air: [V(0.1, 0.66, -0.02), V(-0.06, 1.1, 0.03), V(-0.08, 1.31, 0.06), V(-0.2, 1.25, 0.55), V(0.05, 1.3, -0.52), V(0, 0.08, 0.24), V(0, 0.08, -0.24)],
  fall: [V(0.0, 0.7, 0), V(-0.1, 1.12, 0.1), V(-0.12, 1.33, 0.14), V(-0.45, 1.35, 0.45), V(0.35, 1.3, -0.4), V(-0.25, 0.1, 0.4), V(0.2, 0.15, -0.42)],
};
const BY = { [ANIM.STAND]: P.stand, [ANIM.PUSH]: P.push, [ANIM.TUCK]: P.tuck, [ANIM.BRAKE]: P.brake, [ANIM.SLIDE]: P.slide, [ANIM.AIR]: P.air, [ANIM.FALL]: P.fall };
const a = V(), b = V(), m = V(), q = new THREE.Quaternion();

export class Rider {
  constructor(r, spec, ghost = false) {
    const mat = (c, o = {}) => { const x = new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o }); if (ghost) { x.transparent = true; x.opacity = 0.32; x.depthWrite = false; } return x; };
    this.mats = { shirt: mat(r.shirt), helmet: mat(r.helmet, { roughness: 0.3 }), pants: mat('#2c3a4c'), skin: mat('#e0ab86'), shoe: mat('#f4f1ea'), deck: mat('#b98a55'), grip: mat('#1b1d20', { roughness: 1 }), metal: mat('#a9b0b5', { metalness: 0.7, roughness: 0.35 }), wheel: mat(r.shirt) };
    const M = this.mats; this.root = new THREE.Group(); this.lean = new THREE.Group(); this.board = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.lean); this.lean.add(this.board, this.body); this.root.rotation.order = 'YXZ';
    const add = (g, geo, mt, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, mt); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = !ghost; g.add(o); return o; };
    const L = spec.length; add(this.board, box, M.deck, 0, 0, 0, 0.21, 0.014, L * 0.72); add(this.board, box, M.grip, 0, 0.009, 0, 0.205, 0.006, L * 0.72);
    for (const s of [1, -1]) { const t = add(this.board, box, M.deck, 0, 0.022, s * L * 0.42, 0.19, 0.014, L * 0.17); t.rotation.x = -s * 0.3; add(this.board, box, M.metal, 0, -0.045, s * L * 0.28, 0.17, 0.03, 0.04); for (const x of [-1, 1]) add(this.board, wheel, M.wheel, x * 0.085, -0.075, s * L * 0.28, 1, 1, 1); }
    this.board.position.y = DECK - 0.03;
    const limb = (mt, r) => { const o = add(this.body, cyl, mt, 0, 0, 0, r, 1, r); o.userData.r = r; return o; }, B = (mt, x, y, z) => add(this.body, ball, mt, 0, 0, 0, x, y, z);
    this.torso = limb(M.shirt, 0.15); this.torso.scale.z = 0.19; this.hips = B(M.pants, 0.14, 0.12, 0.15); this.sh = B(M.shirt, 0.13, 0.1, 0.21); this.neck = limb(M.skin, 0.05); this.head = B(M.skin, 0.1, 0.125, 0.105); this.hat = add(this.body, dome, M.helmet, 0, 0, 0, 0.128, 0.13, 0.145);
    this.limbs = {}; for (const s of 'FB') { this.limbs['ua' + s] = limb(M.shirt, 0.055); this.limbs['la' + s] = limb(M.skin, 0.042); this.limbs['ul' + s] = limb(M.pants, 0.083); this.limbs['ll' + s] = limb(M.pants, 0.064); this.limbs['h' + s] = B(M.skin, 0.045, 0.05, 0.045); this.limbs['s' + s] = add(this.body, box, M.shoe, 0, 0, 0, 0.26, 0.08, 0.1); }
    this.j = P.stand.map(v => v.clone()); this.t = Math.random() * 9; this.yaw = 0; this.roll = 0; this.trickRot = 0; this.tumble = 0;
  }
  bone(o, p, r) { a.copy(p); b.copy(r); m.subVectors(b, a); const l = m.length() || 0.01; o.position.copy(a).addScaledVector(m, 0.5); o.quaternion.setFromUnitVectors(UP, m.divideScalar(l)); o.scale.y = l; }
  joint(p, r, len, hint, out) { out.addVectors(p, r).multiplyScalar(0.5); const d = p.distanceTo(r) / 2; return out.addScaledVector(hint, Math.sqrt(Math.max(0, len * len - d * d))); }
  // st: Zustand mit steer, v, anim, trick, kind
  update(st, dt) {
    this.t += dt; const J = this.j, T = BY[st.anim] || P.stand, k = 1 - Math.exp(-dt * (st.anim === ANIM.AIR ? 16 : 11)); for (let i = 0; i < 7; i++) J[i].lerp(T[i], k);
    const e = 1 - Math.exp(-dt * 9), dir = st.steer >= 0 ? 1 : -1, sl = st.anim === ANIM.SLIDE; this.yaw += ((sl ? dir * (0.55 + Math.abs(st.steer) * 0.6) : 0) - this.yaw) * e;
    this.roll += (-st.steer * Math.min(0.55, st.v * 0.035) * (st.anim === ANIM.AIR ? 0.2 : 1) - this.roll) * e;
    if (st.anim === ANIM.PUSH) { const p = this.t * 6.5, s = Math.sin(p); J[6].set(-0.2, Math.max(0, Math.cos(p)) * 0.2 - 0.06, 0.12 - s * 0.45); J[5].y = 0.06; }
    const bob = st.anim < 3 ? Math.sin(this.t * 18) * 0.004 * Math.min(1, st.v / 8) : 0;
    // Board: Tricks drehen es unter den Füßen
    const f = st.trick > 0 ? Math.min(1, st.trick / 0.46) : 0; this.board.rotation.set(st.anim === ANIM.AIR && !f ? -0.12 : 0, st.kind === 2 ? f * 6.283 : 0, st.kind === 2 ? 0 : f * 6.283 * (st.kind ? -1 : 1));
    this.board.position.y = DECK - 0.03 + (f ? Math.sin(f * Math.PI) * 0.06 : 0); const lift = f ? Math.sin(f * Math.PI) * 0.2 : 0;
    const fall = st.anim === ANIM.FALL; this.tumble = fall ? this.tumble + dt * Math.max(2, 9 - this.tumble * 0.8) : 0; const tu = Math.min(this.tumble, 6.283);
    this.body.rotation.x = tu; this.body.position.set(0, DECK + bob + (fall ? 0.55 * Math.sin(Math.min(1, tu / 6.283) * Math.PI) : 0), 0); this.board.position.z = fall ? Math.min(1.6, this.tumble * 0.5) : 0; this.board.position.x = fall ? 0.4 : 0;
    this.lean.rotation.set(0, this.yaw, 0); this.lean.rotation.z = this.roll;
    const [hip, nk, hd, hF, hB, fF, fB] = J, L = this.limbs; this.bone(this.torso, hip, nk); this.hips.position.copy(hip); this.sh.position.copy(nk).add(m.set(0, -0.07, 0)); this.bone(this.neck, nk, hd); this.head.position.copy(hd); this.hat.position.copy(hd).y += 0.025; this.hat.rotation.x = 0.12;
    for (const [s, z, hand, foot] of [['F', 1, hF, fF], ['B', -1, hB, fB]]) {
      const S = V(nk.x, nk.y - 0.06, nk.z + z * 0.19), E = this.joint(S, hand, 0.28, V(0.25, -0.75, -0.2).normalize(), V()), H = V(hip.x, hip.y - 0.03, hip.z + z * 0.08), F = V(foot.x, foot.y + lift, foot.z), N = this.joint(H, F, 0.41, V(-0.92, 0.1, z * 0.35).normalize(), V());
      this.bone(L['ua' + s], E, S); this.bone(L['la' + s], hand, E); this.bone(L['ul' + s], N, H); this.bone(L['ll' + s], F, N); L['h' + s].position.copy(hand); L['s' + s].position.set(F.x - 0.04, F.y - 0.01, F.z);
    }
  }
  dispose() { for (const x of Object.values(this.mats)) x.dispose(); this.root.removeFromParent(); }
}

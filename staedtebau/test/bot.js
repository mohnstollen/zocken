// Spielt den Browser: nimmt Nachrichten entgegen und baut nach einfachen Regeln eine Stadt. Für Tests und zum Abstimmen der Preise.
import { cfg } from '../server/content.js';
import { World, newWorld } from '../server/world.js';
import { area, at, derive, isRoad, isWater, occupancy, price, upgradePrice, whyNot, levels, border, cells, income } from '../shared/rules.js';
const T = cfg.buildings;
export const mkHub = () => ({ saved: 0, store: { profiles: {}, saveWorld() {} }, lobbyChanged() {} });
export class Client {
  constructor(hub, id, name) { this.profile = hub.store.profiles[id] = { id, name, look: {}, color: '#3b82c4' }; this.got = {}; this.toasts = []; this.world = null; }
  raw(s) { const m = JSON.parse(s); if (m.t === 'toast') this.toasts.push(m.msg); this.got[m.t] = m; (this.log ||= []).push(m); if (this.log.length > 400) this.log.shift(); }
  send(o) { this.raw(JSON.stringify(o)); }
  do(t, o = {}) { this.world.act(this, { t, ...o }); }
}
export const mkWorld = (hub, mode = 'shared', seed = 7) => { const d = newWorld('ab12', 'Teststadt', mode, 'aa'); d.seed = seed; return new World(d, hub); };

export class Builder { // baut Reihenhäuser an parallelen Straßen
  constructor(c, city) { this.c = c; this.city = city; }
  fx() { return this.c.world.fx(); }
  street() { // nächstes fehlendes Straßenstück der Rasterplanung
    const y = this.city, a = area(cfg, y.rank), kind = y.rank > 1 ? 'road' : 'path', o = occupancy(cfg, y.b), miss = [];
    for (let j = a.lo; j < a.hi; j++) for (let i = a.lo; i < a.hi; i++) { const g = y.g[at(i, j)]; if ((j % 3 && i % 11) || isWater(g) || o[at(i, j)] && !T[y.b[o[at(i, j)]].t].nature) continue; if (kind === 'road' ? !isRoad(g) : !g) miss.push([i, j]); }
    miss.sort((p, q) => Math.hypot(p[0] - 20, p[1] - 20) - Math.hypot(q[0] - 20, q[1] - 20)); return { kind, miss };
  }
  spots(type) {
    const y = this.city, a = area(cfg, y.rank), o = occupancy(cfg, y.b), t = T[type], out = [];
    for (let j = a.lo; j < a.hi; j++) for (let i = a.lo; i < a.hi; i++) { if (t.w === 1 && t.d === 1 && (j % 3 === 0 || i % 11 === 0)) continue; for (const r of t.w === t.d ? [0] : [0, 1]) if (!whyNot(cfg, y, o, type, i, j, r) && !cells(t, i, j, r).some(([p, q]) => q % 3 === 0 && t.d < 3) && (!t.way || border(t, i, j, r).some(([p, q]) => t.way === 2 ? isRoad(y.g[at(p, q)]) : y.g[at(p, q)] && !isWater(y.g[at(p, q)])))) out.push([i, j, r]); }
    return out;
  }
  best(type) { // Standort, der die meisten unterversorgten Bewohner erreicht
    const y = this.city, t = T[type], l = this.spots(type); if (!l.length) return null; if (!t.gives && !t.noise) return l.sort((p, q) => Math.hypot(p[0] - 20, p[1] - 20) - Math.hypot(q[0] - 20, q[1] - 20))[0];
    const D = derive(cfg, y, this.fx()); let top = null, v = -1e9; const step = Math.max(1, Math.floor(l.length / 120));
    for (let n = 0; n < l.length; n += step) { const [i, j] = l[n]; let s = 0; for (const id in D.homes) { const h = D.homes[id]; if (!h.way) continue; const d = Math.hypot(h.box[0] - i, h.box[2] - j); for (const k in t.gives || {}) if (d <= t.radius) s += h.cap * Math.min(t.gives[k], 1 - (h.f[k] || 0)); if (t.noise && d <= t.nradius + 1) s -= h.cap; } if (s > v) { v = s; top = l[n]; } }
    return t.gives && v <= 0 ? null : top;
  }
  act() { // eine Handlung; true, wenn etwas geschah
    const y = this.city, c = this.c, fx = this.fx(), role = c.world.member(c).role, D = derive(cfg, y, fx), next = cfg.ranks[y.rank], afford = p => y.coins >= p.coins && y.gems >= p.gems;
    if (y.bubbles.length) c.do('tap', { id: y.bubbles[0].id });
    const s = this.street(), free = this.spots('blumen').length; if (s.miss.length && this.spots('huette').length < 4) { c.do('way', { kind: s.kind, cells: s.miss.slice(0, 6) }); return true; }
    const open = Object.keys(T).filter(k => T[k].rank <= y.rank && T[k].cost && !T[k].gems), put = k => { const p = this.best(k); if (!p) return false; if (!afford(price(cfg, k, fx, role))) return 'wait'; const n = Object.keys(y.b).length, co = y.coins; c.do('build', { type: k, x: p[0], y: p[1], r: p[2] }); return y.coins !== co || Object.keys(y.b).length > n; };
    const up = f => { const l = Object.entries(y.b).filter(([, b]) => f(T[b.t]) && b.lv < levels(T[b.t])).map(([id, b]) => [id, upgradePrice(cfg, b, fx, role)]).sort((p, q) => p[1].coins - q[1].coins)[0]; if (!l) return false; if (!afford(l[1])) return 'wait'; c.do('upgrade', { id: +l[0] }); return true; };
    // Zufriedenheit zuerst
    const worst = Object.entries(D.needs).sort((p, q) => p[1] - q[1])[0];
    if (D.cap && worst && D.sat < Math.max(0.75, (next?.sat || 0) / 100 + 0.05) && worst[1] < 0.95) { const l = open.filter(k => T[k].gives?.[worst[0]] >= 0.3 && !T[k].water && !T[k].nature).sort((p, q) => T[q].gives[worst[0]] * T[q].radius ** 2 / T[q].cost - T[p].gives[worst[0]] * T[p].radius ** 2 / T[p].cost); for (const k of l.slice(0, 3)) { const r = put(k); if (r) return r; } }
    const I = income(cfg, D, y.pop, fx);
    if (D.jobs < I.workers * 0.9) { const l = open.filter(k => T[k].coins && T[k].jobs && !T[k].cap && !T[k].water).sort((p, q) => T[q].coins / T[q].cost * Math.sqrt(T[q].coins) - T[p].coins / T[p].cost * Math.sqrt(T[p].coins)); for (const k of l.slice(0, 2)) { const r = put(k); if (r) return r; } }
    const homes = open.filter(k => T[k].cap).filter(k => T[k].w === 1).sort((p, q) => T[q].cap - T[p].cap);
    if (free > 0) for (const k of homes) { const r = put(k); if (r === 'wait' && T[k].cost > 40 * Math.max(15, I.total)) continue; if (r) return r; }
    const r = up(t => t.cap); if (r) return r; if (s.miss.length) { c.do('way', { kind: s.kind, cells: s.miss.slice(0, 6) }); return true; }
    // Kein Platz mehr: kleinstes Haus weicht dem größten
    const small = Object.entries(y.b).filter(([, b]) => T[b.t].cap && T[b.t].cap < T[homes[0]].cap / 2).sort((p, q) => T[p[1].t].cap - T[q[1].t].cap)[0]; if (small && y.coins > T[homes[0]].cost * 1.5) { const [id, b] = small; c.do('demolish', { id: +id }); c.do('build', { type: homes[0], x: b.x, y: b.y, r: b.r }); return true; }
    return up(() => true);
  }
}

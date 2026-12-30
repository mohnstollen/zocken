// Eine Spielwelt: eine gemeinsame Stadt oder eine Stadt je Spieler:in. Der Server rechnet, die Browser zeigen an.
import { cfg } from './content.js';
import { N, G, at, inArea, cells, occupancy, whyNot, whyNotWay, wayCode, wayPrice, price, upgradePrice, derive, income, rankProgress, generate, isWater, isWay } from '../shared/rules.js';

const B = cfg.balance, T = cfg.buildings, CO = cfg.coop, pick = a => a[Math.floor(Math.random() * a.length)], int = v => Number.isInteger(v) ? v : NaN;
export const clean = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, ' ').trim().slice(0, n) : '';
const nice = v => v < 100 ? Math.round(v / 5) * 5 : v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 100) * 100;
const whose = n => /[sxzß]$/i.test(n) ? `${n}’ Stadt` : `${n}s Stadt`;
const GRUND = [30, 70, 180, 500, 1800, 5000]; // Grundlohn für Aufträge je Rang
const INTRO = [{ kind: 'metric', key: 'weg', n: 4 }, { kind: 'build', key: 'huette', n: 2 }, { kind: 'build', key: 'feld', n: 2 }, { kind: 'build', key: 'blumen', n: 1 }, { kind: 'metric', key: 'baum', n: 3 }, { kind: 'pop', n: 20 }];

export function newWorld(id, name, mode, pid) { return { v: 1, id, name, mode, creator: pid, created: Date.now(), last: Date.now(), seed: Math.floor(Math.random() * 1e9), members: {}, cities: {}, task: null, taskNo: 0, event: null, pause: 60, research: {}, done: {}, totals: {}, chat: [] }; }

export class World {
  constructor(data, hub) { this.d = data; this.hub = hub; this.clients = new Set(); this.rt = {}; this.dirty = false; }

  // ---------- Kommen und Gehen ----------
  join(c) {
    const d = this.d, p = c.profile, m = d.members[p.id] ||= { role: null, hearts: 0, helps: 0, built: 0, since: Date.now() };
    if (!m.role) { const used = Object.values(d.members).map(x => x.role); m.role = Object.keys(B.roles).find(r => !used.includes(r)) || 'architekt'; }
    let cid = 'stadt';
    if (d.mode === 'own') { cid = p.id; if (!d.cities[cid] && Object.keys(d.cities).length >= cfg.server.maxPlayers) { c.send({ t: 'toast', msg: 'In dieser Welt sind alle Grundstücke vergeben.' }); delete d.members[p.id]; return false; } }
    if (!d.cities[cid]) d.cities[cid] = this.found(cid, d.mode === 'own' ? whose(p.name) : d.name);
    const first = d.mode === 'own' ? !this.online().includes(p.id) : !this.clients.size;
    c.world = this; c.view = cid; this.clients.add(c); this.fxCache = null; this.all();
    if (first) this.welcomeBack(c, d.cities[cid]);
    c.send({ t: 'enter', id: d.id, me: p.id, chat: d.chat }); this.meta(); this.sendCity(c); this.newTask(); this.say(null, `${p.name} ist da.`, 'sys', false); this.hub.lobbyChanged();
    return true;
  }
  leave(c) {
    if (!this.clients.delete(c)) return; c.world = null; c.view = null; this.cast({ t: 'gone', id: c.profile?.id }); this.fxCache = null; this.all();
    if (this.clients.size) { this.meta(); this.say(null, `${c.profile?.name} macht Pause.`, 'sys', false); } else this.save();
    this.hub.lobbyChanged();
  }
  found(id, name) { const f = generate(cfg, this.d.seed); return { id, name, rank: 1, coins: B.startCoins, gems: B.startGems, pop: 0, ...f, orders: [], orderNo: 0, ideas: [], bubbles: [], last: Date.now() }; }
  welcomeBack(c, city) { // Steuern, die in Abwesenheit angefallen sind, in kleinem Maß
    const h = Math.min(B.away.maxHours, (Date.now() - city.last) / 36e5); city.last = Date.now(); if (h < 0.08) return;
    const v = Math.round(income(cfg, this.get(city).D, city.pop, {}).total * 60 * h * B.away.share); if (v < 1) return; city.coins += v; c.send({ t: 'back', coins: v });
  }
  online() { return [...new Set([...this.clients].map(c => c.profile.id))]; }
  save() { this.dirty = false; this.d.last = Date.now(); this.hub.store.saveWorld(this.d); }
  info() { const d = this.d, cs = Object.values(d.cities); return { id: d.id, name: d.name, mode: d.mode, creator: d.creator, last: d.last, rank: Math.max(1, ...cs.map(c => c.rank)), pop: cs.reduce((s, c) => s + Math.floor(c.pop), 0), cities: cs.length, online: this.online(), members: Object.keys(d.members).map(id => ({ id, name: this.name(id) })) }; }
  name(id) { const p = this.hub.store.profiles[id], m = this.d.members[id]; if (p && m) m.name = p.name; return p?.name || m?.name || 'Jemand'; }

  // ---------- Senden ----------
  cast(o, city) { const s = JSON.stringify(o); for (const c of this.clients) if (!city || c.view === city.id) c.raw(s); }
  meta() { clearTimeout(this.mt); this.mt = null; const d = this.d, on = this.online(); this.cast({ t: 'world', id: d.id, name: d.name, mode: d.mode, creator: d.creator, task: d.task, event: d.event, pause: d.pause, research: d.research, done: d.done, totals: d.totals, fx: this.fx(), coop: this.coop(),
    members: Object.entries(d.members).map(([id, m]) => ({ id, name: this.name(id), look: this.hub.store.profiles[id]?.look, color: this.hub.store.profiles[id]?.color, role: m.role, hearts: m.hearts, helps: m.helps, built: m.built, online: on.includes(id), view: [...this.clients].find(c => c.profile.id === id)?.view })),
    cities: Object.values(d.cities).map(c => ({ id: c.id, name: c.name, rank: c.rank, pop: Math.floor(c.pop) })) }); }
  metaSoon() { this.mt ||= setTimeout(() => this.meta(), 120).unref(); }
  sendCity(c) { const y = this.d.cities[c.view]; c.send({ t: 'city', id: y.id, name: y.name, rank: y.rank, g: y.g.join(''), b: y.b, orders: y.orders, ideas: y.ideas, bubbles: y.bubbles }); c.send(this.stat(y, c)); }
  cmeta(y) { this.cast({ t: 'cmeta', city: y.id, name: y.name, orders: y.orders, ideas: y.ideas, bubbles: y.bubbles }, y); }
  patch(y, p) { this.touch(y); this.cast({ t: 'patch', city: y.id, ...p }, y); this.stats(y); }
  stat(y, c) {
    const D = this.get(y).D, I = income(cfg, D, y.pop, this.fx()), own = this.payer(c), o = { t: 'stat', city: y.id, rank: y.rank, pop: Math.floor(y.pop), cap: D.cap, sat: +D.sat.toFixed(3), tax: Math.round(I.tax), trade: Math.round(I.trade), workers: I.workers, jobs: D.jobs };
    return { ...o, coins: Math.floor(own.coins), gems: own.gems, there: own === y ? undefined : Math.floor(y.coins) };
  }
  stats(y) { for (const c of this.clients) if (c.view === y.id || this.payer(c) === y) c.send(this.stat(this.d.cities[c.view], c)); }
  say(c, text, k = 'chat', keep = true) { const m = { from: c?.profile.id, name: c?.profile.name, text, k, at: Date.now() }; if (keep) { this.d.chat.push(m); if (this.d.chat.length > 60) this.d.chat.shift(); } this.cast({ t: 'chat', m }); }
  fxAt(y, kind, o) { this.cast({ t: 'fx', kind, ...o }, y); }

  // ---------- Abgeleitetes ----------
  get(y) { const r = this.rt[y.id] ||= {}; if (!r.D) { r.occ ||= occupancy(cfg, y.b); r.D = derive(cfg, y, this.fx()); } return r; }
  touch(y) { const r = this.rt[y.id]; if (r) { r.D = null; r.occ = null; } this.dirty = true; }
  all() { for (const k in this.rt) this.rt[k].D = null; }
  coop() { const on = this.online(), roles = new Set(on.map(id => this.d.members[id].role)); if (on.length < 2) return 0; return Math.min(B.coop.max, (on.length - 1) * B.coop.perPlayer + (roles.size - 1) * B.coop.perRole + this.researched('coop')); }
  researched(k) { let s = 0; for (const id in CO.research) if (this.d.research[id] >= CO.research[id].cost) s += CO.research[id].fx[k] || 0; return s; }
  fx() { // alle Boni zusammen: Forschung, Event, Miteinander, Rollen
    if (this.fxCache) return this.fxCache; const f = {}, add = o => { for (const k in o) f[k] = (f[k] || 0) + o[k]; };
    for (const id in CO.research) if (this.d.research[id] >= CO.research[id].cost) add(CO.research[id].fx);
    const e = this.d.event; if (e && e.left > 0) add(CO.events[e.key].fx); const c = this.coop(); add({ tax: c, trade: c });
    if (this.online().some(id => this.d.members[id].role === 'buergermeister')) add({ tax: B.roles.buergermeister.tax });
    return this.fxCache = f;
  }
  payer(c) { return this.d.cities[this.d.mode === 'own' ? c.profile.id : 'stadt']; }
  member(c) { return this.d.members[c.profile.id]; }
  topRank() { return Math.max(...Object.values(this.d.cities).map(c => c.rank)); }

  // ---------- Zähler: Aufträge, Koop-Aufgabe, Event, Erfolge ----------
  count(y, c, metric, n = 1) {
    const d = this.d, by = c?.profile.id; d.totals[metric] = Math.max(0, (d.totals[metric] || 0) + n); let ch = false;
    for (const o of y.orders) if (o.kind === 'metric' && o.key === metric) { o.have = Math.max(0, o.have + n); ch = true; }
    if (d.task && CO.tasks[d.task.i].metric === metric) { d.task.have = Math.max(0, d.task.have + n); if (by) d.task.by[by] = Math.max(0, (d.task.by[by] || 0) + n); if (d.task.have >= d.task.n) this.taskDone(); }
    const e = d.event; if (e && !e.done && CO.events[e.key].metric === metric) { e.have = Math.max(0, e.have + n); if (e.have >= e.n) { e.done = true; this.gems(CO.events[e.key].gems); this.say(null, `${CO.events[e.key].name}: Ziel geschafft! ${CO.events[e.key].gems} Edelsteine für alle.`, 'gem'); this.cast({ t: 'fx', kind: 'party' }); d.totals.event = (d.totals.event || 0) + 1; } }
    if (ch) this.orders(y); this.achieve(); this.metaSoon();
  }
  built(y, c, type, n = 1) { // ein Bau zählt für mehrere Zähler
    const t = T[type]; for (const o of y.orders) if (o.kind === 'build' && o.key === type) o.have = Math.max(0, o.have + n);
    if (t.cat !== 'deko') this.count(y, c, t.cat, n); else { if (t.nature && type !== 'fels') this.count(y, c, 'baum', n); if (type === 'laterne' || type === 'lagerfeuer') this.count(y, c, 'licht', n); if (!t.nature) this.count(y, c, 'deko', n); }
    this.orders(y);
  }
  gems(n) { for (const k in this.d.cities) { this.d.cities[k].gems += n; this.stats(this.d.cities[k]); } }
  achieve() {
    const d = this.d; for (const k in CO.achievements) { const a = CO.achievements[k]; if (d.done[k] || (d.totals[a.metric] || 0) < a.n) continue; d.done[k] = Date.now(); this.gems(a.gems); this.cast({ t: 'fx', kind: 'erfolg', key: k }); this.say(null, `Erfolg „${a.name}“: ${a.gems} ${a.gems === 1 ? 'Edelstein' : 'Edelsteine'} für alle.`, 'gem'); this.metaSoon(); }
  }
  newTask() {
    const d = this.d; if (d.task) return; const r = this.topRank(), l = CO.tasks.map((t, i) => i).filter(i => CO.tasks[i].rank <= r && i !== d.lastTask), i = d.taskNo ? pick(l) : 1, t = CO.tasks[i];
    d.task = { i, have: 0, by: {}, n: Math.round(t.n * (1 + 0.5 * Math.max(0, this.online().length - 1)) * (1 + Math.min(1.5, d.taskNo * 0.08))) }; d.lastTask = i; d.taskNo++; this.metaSoon();
  }
  taskDone() { const d = this.d; d.task = null; d.totals.koop = (d.totals.koop || 0) + 1; this.gems(CO.taskGems); this.say(null, `Koop-Aufgabe geschafft! ${CO.taskGems} Edelsteine für alle.`, 'gem'); this.cast({ t: 'fx', kind: 'koop' }); this.newTask(); }

  order(y) { // neuer Auftrag, passend zum Rang
    const no = y.orderNo++, D = this.get(y).D, base = GRUND[y.rank - 1]; let o;
    if (no < INTRO.length) o = { ...INTRO[no] };
    else {
      const has = new Set(y.orders.map(x => x.kind + (x.key || ''))), l = [], low = y.rank > 2 ? y.rank - 2 : 1;
      for (const k in T) { const t = T[k]; if (t.rank > y.rank || t.rank < low || t.max || t.gems || !t.cost || t.nature || t.water || t.cat === 'landmarken' || t.w * t.d > 6) continue; l.push({ kind: 'build', key: k, n: t.cat === 'wohnen' ? 2 + Math.floor(Math.random() * 2) : t.cost > base * 2.5 ? 1 : 1 + Math.floor(Math.random() * 2), w: t.cat === 'wohnen' ? 3 : t.cat === 'deko' ? 0.5 : 1 }); }
      l.push({ kind: 'metric', key: 'weg', n: 6 + 2 * y.rank, w: 2 }, { kind: 'metric', key: 'baum', n: 3 + y.rank, w: 2 }, { kind: 'metric', key: 'ausbau', n: 1 + Math.ceil(y.rank / 2), w: 4 }, { kind: 'metric', key: 'hilfe', n: 3, w: 1.5 }, { kind: 'pop', n: nice(Math.max(20, D.target, y.pop) * 1.2 + 5), w: 4 });
      if (D.sat < 0.85) l.push({ kind: 'sat', n: Math.min(95, Math.round(D.sat * 20 + 1.5) * 5), w: 3 });
      const free = l.filter(x => !has.has(x.kind + (x.key || ''))); let r = Math.random() * free.reduce((s, x) => s + x.w, 0); o = { ...(free.find(x => (r -= x.w) < 0) || free[0]) }; delete o.w;
    }
    const cost = o.kind === 'build' ? T[o.key].cost * o.n : 0; o.have = 0; o.id = y.nextId++;
    o.coins = nice(o.kind === 'build' ? cost * 0.45 + base * 0.8 : o.kind === 'metric' ? base * (o.key === 'ausbau' ? 1.6 : 1) : base * 1.8); return o;
  }
  orders(y) { // Stand prüfen, Erledigtes auszahlen, auffüllen
    const D = this.get(y).D; let ch = false, guard = 0;
    for (const o of y.orders) { const v = o.kind === 'pop' ? Math.floor(y.pop) : o.kind === 'sat' ? Math.round(D.sat * 100) : o.have; if (v !== o.have) { o.have = v; ch = true; } }
    for (let i = 0; i < y.orders.length; i++) { const o = y.orders[i]; if (o.have < o.n) continue; y.orders.splice(i--, 1); y.coins += o.coins; ch = true; this.fxAt(y, 'auftrag', { order: o }); this.d.totals.auftrag = (this.d.totals.auftrag || 0) + 1; }
    while (y.orders.length < 3 && guard++ < 9) { y.orders.push(this.order(y)); ch = true; }
    if (ch) { this.achieve(); this.cmeta(y); this.dirty = true; }
  }

  // ---------- Takt: einmal je Sekunde ----------
  tick(dt = 1) {
    if (!this.clients.size) return; const d = this.d, on = this.online(); this.dirty = true;
    if (d.event) { if (d.event.left > 0) { d.event.left -= dt; if (d.event.left <= 0) { d.event.left = 0; this.fxCache = null; this.all(); this.metaSoon(); } } if (d.event.done && d.event.left <= 0) this.endEvent(); }
    else if (d.pause > 0) { d.pause -= dt; if (d.pause <= 0) { d.pause = 0; this.metaSoon(); } }
    for (const id in d.cities) {
      const y = d.cities[id]; if (d.mode === 'own' && !on.includes(id)) continue; const { D } = this.get(y), I = income(cfg, D, y.pop, this.fx()); y.last = Date.now();
      y.coins += I.total / 60 * dt; const gap = D.target - y.pop; // Zuzug zügig, Wegzug gemächlich
      if (gap > 0) y.pop = Math.min(D.target, y.pop + Math.max(0.5, gap * 0.05) * dt); else if (gap < 0) y.pop = Math.max(D.target, y.pop + Math.min(-0.2, gap * 0.01) * dt);
      const p = rankProgress(cfg, y, D); if (p?.done) this.rankUp(y); this.orders(y); this.bubble(y, dt); this.stats(y);
    }
  }
  rankUp(y) {
    y.rank++; const r = cfg.ranks[y.rank - 1]; y.gems += r.gems; this.touch(y); this.d.totals.rang = Math.max(this.d.totals.rang || 1, y.rank); for (const o of y.orders) o.coins = Math.max(o.coins, nice(GRUND[y.rank - 1] * 0.8)); // alte Aufträge lohnen sich weiter
    this.say(null, `${y.name} ist jetzt ${r.name}! ${r.gems} Edelsteine.`, 'gem'); this.cast({ t: 'rank', city: y.id, rank: y.rank }, y); this.achieve(); this.meta(); this.hub.lobbyChanged();
  }
  bubble(y, dt) { // Sprechblasen über Gebäuden: antippen bringt etwas
    const fest = this.d.event?.key === 'stadtfest' && !this.d.event.done, r = this.rt[y.id], max = fest ? 7 : B.bubbles.max; if (![...this.clients].some(c => c.view === y.id)) return;
    r.next = (r.next ?? 6) - dt; if (r.next > 0 || y.bubbles.length >= max) return; r.next = (fest ? B.bubbles.fair : B.bubbles.seconds) * (0.7 + Math.random() * 0.6);
    const l = Object.keys(y.b).filter(id => { const t = T[y.b[id].t]; return !t.nature && t.cat !== 'deko' && t.cat !== 'parks' && !y.bubbles.some(q => q.b === +id) && inArea(cfg, y.rank, y.b[id].x, y.b[id].y); }); if (!l.length) return;
    const k = Math.random(); y.bubbles.push({ id: y.nextId++, b: +pick(l), k: fest ? 'ballon' : k < 0.06 ? 'gem' : k < 0.3 ? 'herz' : 'coin' }); this.cmeta(y);
  }
  endEvent() { this.d.event = null; this.d.pause = CO.eventPauseSeconds; this.fxCache = null; this.all(); this.metaSoon(); }

  // ---------- Aktionen ----------
  act(c, m) { const f = Object.hasOwn(ACT, m.t) && ACT[m.t], y = this.d.cities[c.view]; if (f && y) f.call(this, c, m, y, this.payer(c)); }
  no(c, msg) { if (msg) c.send({ t: 'toast', msg, bad: true }); }
  pay(c, purse, p) { if (purse.coins < p.coins) { this.no(c, `Dafür fehlen noch ${Math.ceil(p.coins - purse.coins)} Münzen.`); return false; } if (purse.gems < p.gems) { this.no(c, `Dafür fehlen noch ${p.gems - purse.gems} Edelsteine.`); return false; } purse.coins -= p.coins; purse.gems -= p.gems; return true; }
  mine(c, y, own) { if (y === own) return true; this.no(c, 'Hier bist du zu Besuch. Parks und Deko kannst du schenken.'); return false; }
  clear(y, occ, list) { const del = []; for (const [x, yy] of list) { const o = occ[at(x, yy)]; if (o && y.b[o]) { delete y.b[o]; del.push(o); } } return del; }
  ideas(y, c, x, yy, want) { // Idee einer anderen Person umgesetzt?
    for (const i of [...y.ideas]) { if (Math.hypot(i.x - x, i.y - yy) > 2.3 || i.want && i.want !== want) continue; if (!i.want) continue; y.ideas.splice(y.ideas.indexOf(i), 1); this.cmeta(y); if (i.by === c.profile.id) continue;
      const v = GRUND[y.rank - 1]; y.coins += v; const a = this.d.members[i.by]; if (a) a.hearts++; this.member(c).hearts++; this.say(null, `Gemeinsam gebaut: Idee von ${this.name(i.by)}, umgesetzt von ${c.profile.name}. ${v} Münzen extra.`, 'herz'); this.fxAt(y, 'gemeinsam', { x, y: yy, coins: v }); this.count(y, c, 'idee'); }
  }
}
export const wantOf = t => t.cat === 'versorgung' || t.cat === 'arbeit' || t.cat === 'landmarken' ? 'stadtleben' : t.cat;

const ACT = {
  build(c, m, y, own) {
    const t = typeof m.type === 'string' && Object.hasOwn(T, m.type) && T[m.type], x = int(m.x), yy = int(m.y), r = int(m.r) & 3, gift = y !== own; if (!t || !(x >= 0 && yy >= 0 && x < N && yy < N)) return;
    if (gift && t.cat !== 'parks' && t.cat !== 'deko') return this.mine(c, y, own); if (gift && t.rank > own.rank) return this.no(c, 'Das ist in deiner eigenen Stadt noch nicht freigeschaltet.');
    const { occ } = this.get(y), why = whyNot(cfg, y, occ, m.type, x, yy, r); if (why) return this.no(c, why);
    const p = price(cfg, m.type, this.fx(), this.member(c).role); if (!this.pay(c, own, p)) return;
    const del = this.clear(y, occ, cells(t, x, yy, r)), id = y.nextId++, b = y.b[id] = { t: m.type, x, y: yy, r, lv: 1, by: c.profile.id, at: Date.now(), p: p.coins, pg: p.gems }; if (gift) b.gift = c.profile.id;
    this.patch(y, { add: { [id]: b }, del, by: c.profile.id }); this.member(c).built++; this.built(y, c, m.type); this.ideas(y, c, x, yy, wantOf(t));
    if (gift) { this.member(c).hearts++; this.say(null, `${c.profile.name} schenkt ${y.name}: ${t.name}.`, 'herz'); this.count(y, c, 'geschenk'); }
  },
  way(c, m, y, own) {
    if (!this.mine(c, y, own) || !Object.hasOwn(B.ways, m.kind) || !Array.isArray(m.cells)) return; const { occ } = this.get(y), role = this.member(c).role, g = [], del = []; let why = null, broke = false, last;
    for (const e of m.cells.slice(0, 120)) {
      const x = int(e?.[0]), yy = int(e?.[1]); if (!(x >= 0 && yy >= 0 && x < N && yy < N)) continue; const w = whyNotWay(cfg, y, occ, m.kind, x, yy); if (w) { why = w; continue; }
      const i = at(x, yy), p = wayPrice(cfg, m.kind, isWater(y.g[i]), role); if (y.coins < p) { broke = true; break; } y.coins -= p; del.push(...this.clear(y, occ, [[x, yy]])); y.g[i] = wayCode(y.g[i], m.kind); g.push([i, y.g[i]]); last = [x, yy];
    }
    if (broke) this.no(c, 'Die Münzen reichen nicht weiter.'); if (!g.length) { if (m.cells.length < 2) this.no(c, why); return; }
    this.patch(y, { g, del, by: c.profile.id }); if (m.kind !== 'water') { this.count(y, c, 'weg', g.length); this.ideas(y, c, ...last, 'weg'); }
  },
  erase(c, m, y, own) { // Wege, Wasser und Natur entfernen
    if (!this.mine(c, y, own) || !Array.isArray(m.cells)) return; const { occ } = this.get(y), g = [], del = [];
    for (const e of m.cells.slice(0, 120)) {
      const x = int(e?.[0]), yy = int(e?.[1]); if (!(x >= 0 && yy >= 0) || !inArea(cfg, y.rank, x, yy)) continue; const i = at(x, yy), v = y.g[i], o = occ[i];
      if (o && y.b[o] && T[y.b[o].t].nature) { delete y.b[o]; del.push(o); }
      if (v) { if (isWay(v)) y.coins += Math.floor(B.ways[['', 'path', 'road', 'walk'][v % 4]].cost * B.refund); y.g[i] = v > G.WATER ? G.WATER : G.GRASS; g.push([i, y.g[i]]); }
    }
    if (g.length || del.length) this.patch(y, { g, del, by: c.profile.id });
  },
  demolish(c, m, y, own) {
    const b = Object.hasOwn(y.b, m.id) && y.b[m.id]; if (!b || !this.mine(c, y, own)) return; const undo = b.at && Date.now() - b.at < B.undoSeconds * 1000, v = Math.floor((b.p || 0) * (undo ? 1 : B.refund));
    if (!b.gift) { y.coins += v; y.gems += b.pg || 0; } delete y.b[m.id]; y.bubbles = y.bubbles.filter(q => q.b !== +m.id); this.patch(y, { del: [+m.id], by: c.profile.id }); if (v) this.fxAt(y, 'coins', { x: b.x, y: b.y, v }); if (undo && !T[b.t].nature) this.built(y, c, b.t, -1); this.cmeta(y);
  },
  upgrade(c, m, y, own) {
    const b = Object.hasOwn(y.b, m.id) && y.b[m.id]; if (!b || !this.mine(c, y, own)) return; const p = upgradePrice(cfg, b, this.fx(), this.member(c).role); if (!p) return this.no(c, 'Schon voll ausgebaut.'); if (!this.pay(c, own, p)) return;
    b.lv++; b.p = (b.p || 0) + p.coins; b.at = Date.now(); this.patch(y, { add: { [m.id]: b }, up: +m.id, by: c.profile.id }); this.count(y, c, 'ausbau');
  },
  move(c, m, y, own) {
    const b = Object.hasOwn(y.b, m.id) && y.b[m.id], x = int(m.x), yy = int(m.y), r = int(m.r) & 3; if (!b || !this.mine(c, y, own) || !(x >= 0 && yy >= 0 && x < N && yy < N)) return; const t = T[b.t]; if (t.nature) return;
    const { occ } = this.get(y), why = t.cat === 'start' ? cells(t, x, yy, r).some(([a, q]) => !inArea(cfg, y.rank, a, q) || y.g[at(a, q)] || occ[at(a, q)] && occ[at(a, q)] !== +m.id) && 'Hier ist kein Platz.' : whyNot(cfg, y, occ, b.t, x, yy, r, +m.id); if (why) return this.no(c, why);
    const del = this.clear(y, occ, cells(t, x, yy, r).filter(([a, q]) => occ[at(a, q)] !== +m.id)); Object.assign(b, { x, y: yy, r }); this.patch(y, { add: { [m.id]: b }, del, by: c.profile.id });
  },
  tap(c, m, y, own) {
    const i = y.bubbles.findIndex(q => q.id === m.id); if (i < 0) return; const [q] = y.bubbles.splice(i, 1), b = y.b[q.b], fx = this.fx(), I = income(cfg, this.get(y).D, y.pop, fx); let v = Math.round((8 + I.total * 0.12) * (1 + (fx.help || 0) / 100));
    if (q.k === 'herz') { v *= 2; const by = this.d.members[b?.by]; if (by) by.hearts++; } if (q.k === 'gem') { y.gems++; v = 0; } y.coins += v; if (own !== y) { if (q.k === 'gem') own.gems++; else own.coins += v; }
    this.member(c).helps++; this.cmeta(y); if (b) this.fxAt(y, 'tap', { x: b.x, y: b.y, k: q.k, v, by: c.profile.id }); this.stats(y); if (q.k === 'ballon') this.count(y, c, 'ballon'); this.count(y, c, 'hilfe'); this.orders(y);
  },
  heart(c, m, y) {
    const b = Object.hasOwn(y.b, m.id) && y.b[m.id]; if (!b || T[b.t].nature) return; b.h ||= []; if (b.h.includes(c.profile.id)) return this.no(c, 'Hier hast du schon ein Herz verteilt.'); b.h.push(c.profile.id);
    if (b.by && b.by !== c.profile.id && this.d.members[b.by]) { this.d.members[b.by].hearts++; this.say(null, `${c.profile.name} mag ${T[b.t].name} von ${this.name(b.by)}.`, 'herz'); }
    this.cast({ t: 'patch', city: y.id, add: { [m.id]: b }, quiet: true }, y); this.fxAt(y, 'herz', { x: b.x, y: b.y }); this.count(y, c, 'herz');
  },
  idea(c, m, y) {
    const x = int(m.x), yy = int(m.y), text = clean(m.text, 60); if (!text || !(x >= 0 && yy >= 0) || !inArea(cfg, y.rank, x, yy)) return; y.ideas = y.ideas.filter(i => !(i.x === x && i.y === yy)); if (y.ideas.length >= 12) y.ideas.shift();
    y.ideas.push({ id: y.nextId++, x, y: yy, text, by: c.profile.id, name: c.profile.name, want: ['wohnen', 'stadtleben', 'parks', 'deko', 'weg'].includes(m.want) ? m.want : null }); this.dirty = true; this.cmeta(y); this.say(c, text);
  },
  unidea(c, m, y, own) { const i = y.ideas.find(q => q.id === m.id); if (i && (i.by === c.profile.id || y === own)) { y.ideas.splice(y.ideas.indexOf(i), 1); this.cmeta(y); } },
  swap(c, m, y, own) { if (!this.mine(c, y, own)) return; const i = y.orders.findIndex(o => o.id === m.id); if (i < 0) return; y.orderNo = Math.max(y.orderNo, INTRO.length); const o = this.order(y); y.orders[i] = o; this.cmeta(y); },
  chat(c, m) { const s = clean(m.text, 160), n = Date.now(); if (!s || n - (c.lastChat || 0) < 400) return; c.lastChat = n; this.say(c, s); },
  emote(c, m, y) { if (['herz', 'stern', 'daumen', 'lachen'].includes(m.k)) this.cast({ t: 'fx', kind: 'emote', id: c.profile.id, k: m.k }, y); },
  role(c, m) { if (!Object.hasOwn(B.roles, m.role)) return; this.member(c).role = m.role; this.fxCache = null; this.all(); this.meta(); },
  view(c, m) { if (typeof m.city !== 'string' || !Object.hasOwn(this.d.cities, m.city) || m.city === c.view) return; c.view = m.city; this.cast({ t: 'gone', id: c.profile.id }); this.sendCity(c); this.meta(); if (m.city !== c.profile.id && this.d.mode === 'own') for (const o of this.clients) if (o.profile.id === m.city) o.send({ t: 'toast', msg: `${c.profile.name} besucht deine Stadt.` }); },
  rename(c, m, y, own) { const s = clean(m.name, 24); if (!s || !this.mine(c, y, own)) return; y.name = s; if (this.d.mode === 'shared') this.d.name = s; this.cmeta(y); this.meta(); this.hub.lobbyChanged(); },
  gift(c, m, y, own) {
    const to = this.d.mode === 'own' && typeof m.city === 'string' && Object.hasOwn(this.d.cities, m.city) && this.d.cities[m.city]; if (!to || to === own) return; const p = m.gem ? { coins: 0, gems: 1 } : { coins: B.gifts.includes(m.coins) ? m.coins : 0, gems: 0 }; if (!p.coins && !p.gems || !this.pay(c, own, p)) return;
    to.coins += p.coins; to.gems += p.gems; this.member(c).hearts++; this.dirty = true; this.say(null, `${c.profile.name} schenkt ${to.name} ${p.gems ? '1 Edelstein' : p.coins + ' Münzen'}.`, 'herz'); this.stats(to); this.stats(own); this.count(own, c, 'geschenk');
  },
  research(c, m, y, own) {
    const r = typeof m.id === 'string' && Object.hasOwn(CO.research, m.id) && CO.research[m.id], d = this.d; if (!r) return; const have = d.research[m.id] || 0; if (have >= r.cost) return; if (r.needs && (d.research[r.needs] || 0) < CO.research[r.needs].cost) return this.no(c, `Erst kommt: ${CO.research[r.needs].name}.`);
    const v = Math.min(r.cost - have, Math.floor(own.coins), Number.isInteger(m.coins) && m.coins > 0 ? m.coins : 0); if (v < 1) return this.no(c, 'Dafür fehlen gerade die Münzen.'); own.coins -= v; d.research[m.id] = have + v; this.stats(own);
    if (have + v >= r.cost) { this.fxCache = null; this.all(); this.say(null, `Erforscht: ${r.name}. ${r.text}.`, 'gem'); this.cast({ t: 'fx', kind: 'forschung', key: m.id }); } this.meta();
  },
  event(c, m) {
    const e = typeof m.key === 'string' && Object.hasOwn(CO.events, m.key) && CO.events[m.key], d = this.d; if (!e || d.event) return; if (d.pause > 0) return this.no(c, 'Das nächste Event ist noch in Vorbereitung.'); if (e.rank > this.topRank()) return this.no(c, `Ab Rang ${cfg.ranks[e.rank - 1].name}.`);
    d.event = { key: m.key, left: Math.round(e.seconds * (1 + (this.fx().event || 0) / 100)), have: 0, n: Math.round(e.n * (1 + 0.5 * (this.online().length - 1))), done: false, by: c.profile.id }; this.fxCache = null; this.all(); this.say(null, `${c.profile.name} startet: ${e.name}!`, 'gem'); this.cast({ t: 'fx', kind: 'event', key: m.key }); this.meta();
  },
  endevent() { if (this.d.event && this.d.event.left <= 0) this.endEvent(); },
};

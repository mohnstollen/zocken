// Web-Fassung der Verbindung. Der Spielserver läuft im Tab des Gastgebers; Gäste verbinden sich per WebRTC direkt mit ihm.
// Der öffentliche Vermittler von PeerJS wird nur kontaktiert, wenn jemand online einlädt oder einem Link folgt.
const CODE = new URLSearchParams(location.hash.slice(1)).get('raum')?.toLowerCase().replace(/[^a-z0-9]/g, '') || null;
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } } };
const local = CODE ? null : import('./server.js');
let lib; const loadPeer = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('../lib/peerjs.min.js', import.meta.url); s.onload = () => ok(globalThis.Peer); s.onerror = () => { lib = null; no(new Error('Online-Modul nicht ladbar')); }; document.head.append(s); });
const peer = async id => new (await loadPeer())(id, globalThis.ringfreiPeer); // ringfreiPeer: eigener Vermittler, z. B. für Tests

// Was der Gastgeber schickt, kommt von einem fremden Rechner: kein HTML, keine fremden Skripte
const BUILTIN = new Set(['autopilot', 'hud-display', 'replay']);
const clean = v => typeof v === 'string' ? v.replace(/[<>"]/g, '') : Array.isArray(v) ? v.map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [clean(k), clean(x)])) : v;
const safePlugins = l => (Array.isArray(l) ? l : []).filter(p => BUILTIN.has(p.id)).map(({ local: _, code: __, ...p }) => ({ ...p, rev: String(p.rev).replace(/\W/g, '') }));
const safeSponsors = S => ({ ...S, list: (S?.list || []).filter(s => !s.img || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s.url)) });
const safe = m => { m = clean(m); if (m.t === 'welcome') { m.cfg.plugins = safePlugins(m.cfg.plugins); m.cfg.sponsors = safeSponsors(m.cfg.sponsors); } if (m.t === 'plugins') m.plugins = safePlugins(m.plugins); if (m.t === 'sponsors') m.sponsors = safeSponsors(m.sponsors); return m; };

export class Net {
  constructor(on) {
    this.on = on; this.offset = 0; this.rtt = CODE ? 99 : 0; this.best = 1e9; this.guest = !!CODE; this.profileKey = CODE ? 'gastprofil' : 'profile'; this.wait = new Map(); this.guests = new Set(); this.watch = () => {};
    // Selbst gebaute Strecken gibt es nicht als Datei, die liegen beim Gastgeber
    const orig = globalThis.fetch.bind(globalThis); globalThis.fetch = async (u, o) => { const id = /\/tracks\/(eigen-[0-9a-f]+)\.json/.exec(String(u))?.[1]; return id ? Response.json(await this.file(id)) : orig(u, o); };
    this.open(); setInterval(() => { this.ping(); if (CODE && this.link && performance.now() - this.heard > 15000) this.lost?.('weg'); }, 2000); // Antwortet der Gastgeber nicht mehr, neu verbinden
  }
  async open() {
    if (!CODE) {
      try { const S = await local; this.server = S; this.link = S.connect(s => queueMicrotask(() => this.got(s))); this.ready(); } catch (e) { console.error(e); this.state = 'fehler'; this.on({ t: 'closed' }); } return;
    }
    if (this.p && !this.p.destroyed) this.p.destroy(); this.link = null; this.state = 'suche'; this.watch();
    const again = why => { if (p !== this.p) return; this.p = null; p?.destroy(); this.link = null; this.state = why; this.watch(); this.on({ t: 'closed' }); setTimeout(() => this.open(), 3000); };
    this.lost = again; let p; try { p = this.p = await peer(); } catch { p = this.p = null; again('vermittler'); return; }
    p.on('error', e => again(e.type === 'peer-unavailable' ? 'weg' : 'vermittler'));
    p.on('open', () => { const c = p.connect('ringfrei-' + CODE, { reliable: true }), t = setTimeout(() => again('blockiert'), 20000); c.on('open', () => { clearTimeout(t); this.link = { receive: s => c.send(s) }; this.state = 'da'; this.heard = performance.now(); this.watch(); this.ready(); }); c.on('data', s => { this.heard = performance.now(); if (typeof s === 'string') this.got(s); }); c.on('close', () => again('weg')); });
  }
  ready() { this.best = 1e9; for (let i = 0; i < 6; i++) setTimeout(() => this.ping(), i * 120); this.on({ t: 'open' }); }
  got(s) {
    let m; try { m = JSON.parse(s); } catch { return; }
    if (m.t === 'pong') { const n = performance.now(), r = n - m.c; this.rtt = r; this.best += 0.5; if (r <= this.best) { this.best = r; this.offset = m.s + r / 2 - n; } return; }
    if (m.t === 'datei') { this.wait.get(m.id)?.(m.data); this.wait.delete(m.id); return; }
    if (Array.isArray(m)) { this.on(m); return; }
    if (CODE) m = safe(m);
    // Profile von Gastgeber und Gästen auseinanderhalten
    if (m.t === 'lobby') { const all = m.profiles; m.profiles = all.filter(p => !!p.guest === !!CODE); if (CODE && !this.known) { this.known = true; const id = ls.get('ringfrei.gastprofil'), me = this.mine(); if (me && !all.some(p => p.id === id && p.guest)) this.send({ t: 'profile', create: true, profile: me }); } }
    if (m.t === 'welcome') this.known = false;
    this.on(m);
  }
  mine() { const p = ls.get('ringfrei.fs:/data/profiles.json')?.[ls.get('ringfrei.profile')]; return p && { name: p.name, color: p.color, color2: p.color2, number: p.number, cars: p.cars, setup: p.setup }; } // eigenes Profil zum Mitnehmen
  file(id) { if (!CODE) return this.server.trackFile(id); return new Promise((ok, no) => { this.wait.set(id, d => d ? ok(d) : no(new Error('Strecke fehlt'))); this.send({ t: 'datei', id }); setTimeout(() => no(new Error('Zeitüberschreitung')), 30000); }); }
  time() { return performance.now() + this.offset; }
  send(o) { this.link?.receive(JSON.stringify(o)); }
  ping() { this.send({ t: 'ping', c: performance.now() }); }

  // ---------- Gastgeber ----------
  async invite() {
    if (this.host) return; const S = await local, abc = 'abcdefghjkmnpqrstuvwxyz23456789', fresh = () => [...crypto.getRandomValues(new Uint8Array(10))].map(b => abc[b % abc.length]).join('');
    let code = sessionStorage.getItem('ringfrei.raum') || fresh(), tries = 0;
    const start = async () => {
      const p = this.host = await peer('ringfrei-' + code);
      p.on('open', () => { sessionStorage.setItem('ringfrei.raum', code); this.code = code; this.err = ''; this.watch(); });
      p.on('disconnected', () => { if (!p.destroyed && this.host === p) setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 3000); });
      p.on('error', e => { console.warn('Online:', e.type); if (e.type === 'unavailable-id') { p.destroy(); if (++tries > 3) code = fresh(); setTimeout(start, 1500); } else if (!this.code) { p.destroy(); this.host = null; this.err = 'Der Vermittlungsdienst ist nicht erreichbar. Versuch es später noch einmal.'; this.watch(); } });
      p.on('connection', c => {
        if (this.guests.size >= 23) { c.close(); return; }
        c.on('open', () => { const l = S.connect(s => c.open && c.send(s), () => c.dataChannel?.bufferedAmount || 0, true), end = () => { clearInterval(iv); l.close(); this.guests.delete(c); this.watch(); }; let seen = performance.now(); const iv = setInterval(() => { if (performance.now() - seen > 75000) { c.close(); end(); } }, 5000); this.guests.add(c); this.watch(); c.on('data', s => { seen = performance.now(); l.receive(s); }); c.on('close', end); c.on('error', end); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') c.close(); }); });
      });
    };
    try { await start(); } catch (e) { this.host = null; this.err = e.message; this.watch(); }
  }
  stop() { this.host?.destroy(); this.host = null; this.code = null; sessionStorage.removeItem('ringfrei.raum'); this.watch(); }
  get url() { return `${location.origin}${location.pathname}#raum=${this.code}`; }
}
addEventListener('hashchange', () => location.reload());

// Einstieg: Verbindung, Zustand und Bildschleife
import { Net } from './net.js';
import { World3D } from './world.js';
import { Play } from './play.js';
import { UI, fmt } from './ui.js';
import { audio } from './audio.js';
import { icon } from './icons.js';
import { picture } from './look.js';
import { demoCity } from './demo.js';
const $ = id => document.getElementById(id), store = (k, v) => { try { if (v === undefined) return localStorage.getItem('sb-' + k); v === null ? localStorage.removeItem('sb-' + k) : localStorage.setItem('sb-' + k, v); } catch { return null; } };

const app = {
  cfg: null, profile: null, lobby: null, world: null, city: null, stat: null, me: null, news: false, mt: 0,
  prefs: { volume: 0.7, music: 'an', quality: matchMedia('(pointer:coarse)').matches ? 'mittel' : 'hoch', time: 'tag', ...JSON.parse(store('prefs') || '{}') },
  get role() { return this.world?.members.find(m => m.id === this.me)?.role; },
  send(t, o) { this.net.send(t, o); },
  pref(k, v) { this.prefs[k] = v; store('prefs', JSON.stringify(this.prefs)); if (k === 'quality') this.view?.quality(v); audio.set(+this.prefs.volume, this.prefs.music === 'an'); this.dusk(); },
  dusk() { const n = this.prefs.time === 'abend' || this.world?.event?.key === 'lichterfest' && this.world.event.left > 0; if (this.view) this.view.nightTo = n ? 1 : 0; document.body.classList.toggle('night', !!n); },
  left(k) { const v = k === 'pause' ? this.world.pause : this.world.event?.left || 0; return Math.max(0, v - (performance.now() - this.mt) / 1000); },
  title(first) { this.world = this.city = this.stat = null; if (!first) store('world', null); /* nach dem Neuladen geht es in derselben Welt weiter */ document.body.classList.add('menu'); $('hud').hidden = true; this.play?.set(null); this.ui.tool = null; this.ui.close(); this.ui.html = {}; if (this.view) { this.city = demoCity(); this.view.heatFn = null; this.view.set(this.city); this.frameTitle(); } this.dusk(); this.ui.menu(); },
  frameTitle() { const v = this.view, wide = v.w > 900; v.viewTo = v.view = wide ? Math.max(9.2, 14.5 / (v.w / v.h) * 1.32) : 13; if (wide) { v.pan(v.w * 0.2, v.h * 0.02); } },
  leave() { this.net.send('leave'); this.title(); }, logout() { this.profile = null; store('id', null); this.title(); },
};
app.net = new Net(on); app.ui = new UI(app); app.play = new Play(app); audio.set(+app.prefs.volume, app.prefs.music === 'an'); window.app = app; // zum Ausprobieren in der Konsole

function on(m) {
  const { ui, play } = app; if (Array.isArray(m)) { const c = play.cursors.get(m[1]); if (c) { c.gx = m[2]; c.gy = m[3]; } else play.cursors.set(m[1], { x: m[2], y: m[3], gx: m[2], gy: m[3] }); return; }
  const f = H[m.t]; if (f) f(m, ui, play);
}
const H = {
  open() { const id = store('id'); if (app.lost) { app.lost = false; app.ui.toast('Verbindung ist wieder da.'); } if (id) app.net.send('login', { id }); },
  closed() { if (!app.lost) { app.lost = true; app.ui.toast('Verbindung zum Server verloren, versuche es weiter …', true); } },
  welcome(m) { app.cfg = m.cfg; app.skew = m.now - Date.now(); /* Uhren gehen selten gleich */ if (!app.view) { app.view = new World3D($('gl'), m.cfg, app.prefs.quality); clouds(); app.title(true); requestAnimationFrame(loop); } },
  lobby(m) { app.lobby = m; if (!app.world) app.ui.menu(); },
  profile(m) { app.profile = m.profile; store('id', m.profile.id); const w = store('world'); if (w && !app.world) app.net.send('join', { id: w }); else if (app.world) { /* neu verbunden */ if (w) app.net.send('join', { id: w }); } app.ui.menu(); },
  kicked(m) { app.logout(); if (!m.deleted) app.ui.toast('Du bist jetzt auf einem anderen Gerät angemeldet.', true); },
  enter(m) { app.me = m.me; app.world = null; app.city = null; store('world', m.id); app.ui.close(); $('log').innerHTML = ''; m.chat.forEach(c => app.ui.chat(c)); app.play.cursors.clear(); },
  world(m, ui) { const first = !app.world, fx = JSON.stringify(app.world?.fx); app.world = m; app.mt = performance.now(); if (JSON.stringify(m.fx) !== fx) app.play.stale(); app.dusk(); if (first) { document.body.classList.remove('menu'); $('hud').hidden = false; } ui.hud(); if (ui.modal === 'team' || ui.modal === 'staedte') ui.redo(); },
  city(m, ui, play) { app.city = { ...m, g: [...m.g].map(Number), pop: 0 }; app.stat = null; play.stale(true); ui.tool = null; play.mode = null; play.selected = null; app.view.heatFn = null; app.view.set(app.city); play.set(null); },
  patch(m, ui, play) {
    const c = app.city; if (!c || c.id !== m.city) return; const neu = [], G = !!m.g?.length; for (const id in m.add || {}) { const o = c.b[id]; c.b[id] = m.add[id]; if (!m.quiet) neu.push(id); if (o && play.selected === +id) app.view.select(+id); } for (const id of m.del || []) { delete c.b[id]; if (play.selected === id) play.pick(null, true); } for (const [i, v] of m.g || []) c.g[i] = v; play.stale(true);
    if (!m.quiet || m.del?.length) app.view.change({ ids: neu, ground: G }); if (m.up) { audio.up(); const b = c.b[m.up]; if (b) play.float(b.x + 0.5, b.y + 0.5, icon('star') + `Stufe ${b.lv}`, app.view.height(m.up)); } else if (neu.length) app.cfg.buildings[c.b[neu[0]].t].nature ? audio.plant() : audio.build(); else if (G) audio.way(); else if (m.del?.length) audio.off(); play.tint(); play.aim(); if (play.selected) app.view.select(play.selected); ui.hud();
  },
  cmeta(m, ui) { if (app.city?.id !== m.city) return; Object.assign(app.city, { name: m.name, orders: m.orders, ideas: m.ideas, bubbles: m.bubbles }); ui.orders(); },
  stat(m, ui) { if (app.city?.id !== m.city) return; const old = app.stat; app.stat = m; const o = app.city.pop; app.city.pop = m.pop; if (Math.abs(m.pop - (app.crowd ?? -99)) > Math.max(5, m.pop * 0.05) || !old) { app.crowd = m.pop; app.view.populate(); } if (!old) ui.hud(); else { ui.stats(); if (ui.tool || app.play.selected) ui.tray(); } },
  rank(m, ui) { if (app.city?.id !== m.city) return; const old = app.city.rank; app.city.rank = m.rank; app.play.stale(true); app.play.set(null); ui.tool = null; app.view.grow(old); ui.hud(); audio.fanfare(); ui.party(); setTimeout(() => { if (app.world && !ui.modal) ui.show('aufstieg', m.rank); }, 1700); },
  chat({ m }, ui) { ui.chat(m); if (m.k === 'chat' && m.from !== app.me) { audio.chat(); if (!$('side').classList.contains('open') && getComputedStyle($('chat')).display === 'none') ui.toast(`${m.name}: ${m.text}`); } },
  toast(m, ui) { ui.toast(m.msg, m.bad); }, back(m, ui) { ui.toast(`Schön, dass du wieder da bist. ${fmt(m.coins)} Münzen Steuern sind eingegangen.`, false, 'coin'); }, gone(m) { app.play.cursors.delete(m.id); },
  fx(m, ui, play) {
    const v = app.view, E = { herz: 'heart', stern: 'star', daumen: 'thumb', lachen: 'bird' }; switch (m.kind) {
      case 'tap': audio[m.k === 'coin' ? 'coin' : 'heart'](); play.float(m.x + 0.5, m.y + 0.5, m.k === 'gem' ? icon('gem') + '+1' : icon(m.k === 'herz' ? 'heart' : 'coin') + '+' + fmt(m.v)); break; case 'coins': play.float(m.x + 0.5, m.y + 0.5, icon('coin') + '+' + fmt(m.v)); break; case 'herz': audio.heart(); play.float(m.x + 0.5, m.y + 0.5, icon('heart')); break;
      case 'gemeinsam': audio.order(); play.float(m.x + 0.5, m.y + 0.5, icon('heart') + 'Gemeinsam gebaut +' + fmt(m.coins)); break; case 'auftrag': audio.order(); ui.toast(`Auftrag erledigt: ${ui.orderText(m.order)}. ${fmt(m.order.coins)} Münzen.`, false, 'coin'); break;
      case 'emote': { const c = m.id === app.me ? (() => { const t = v.tile(v.w / 2, v.h / 2); return { x: t.fx, y: t.fy }; })() : play.cursors.get(m.id); if (c) play.float(c.x, c.y, icon(E[m.k]), 1); audio.heart(); break; }
      case 'erfolg': audio.order(); ui.toast(`Erfolg „${app.cfg.coop.achievements[m.key].name}“`, false, 'cup'); break; case 'koop': ui.party(50); audio.order(); ui.toast('Koop-Aufgabe geschafft!', false, 'gem'); app.news = true; ui.tools(); break; case 'party': ui.party(); audio.fanfare(); break;
      case 'event': ui.party(m.key === 'stadtfest' ? 120 : 40); audio.fanfare(); ui.toast(`${app.cfg.coop.events[m.key].name}! ${app.cfg.coop.events[m.key].text}`, false, 'cal'); app.news = true; ui.tools(); break; case 'forschung': audio.up(); ui.toast(`Erforscht: ${app.cfg.coop.research[m.key].name}`, false, 'flask'); break;
    }
  },
};
function clouds() { const C = [[4, 9, 210, 0], [16, 6, 150, 1], [30, 12, 120, 2], [10, 20, 170, 1]]; $('sky').innerHTML = '<div>' + C.map(([t, , w, v], i) => `<img alt="" src="${picture('wolke' + v, [['x_wolke', 0, 0, 0, 1, v]], 1.8, { bare: true, w: 260, h: 150 })}" style="top:${t}%;width:${w}px;animation-duration:${150 + i * 45}s;animation-delay:${-40 - i * 57}s">`).join('') + '</div>'; }
let last = performance.now(); function loop(t) { requestAnimationFrame(loop); const dt = Math.min(0.25, (t - last) / 1000); last = t; if (document.hidden) return; app.view.frame(dt); app.play.frame(dt); }
addEventListener('resize', () => { if (!app.world && app.view) { app.view.fit(); app.frameTitle(); } }); addEventListener('pointerdown', () => audio.init(), { passive: true });

import * as THREE from 'three';
import { Net } from './net.js';
import { UI } from './ui.js';
import { Game } from './game.js';
import { QUALITY } from './world.js';
import { Showroom } from './showroom.js';
import { audio } from './audio.js';
import { Editor } from './editor.js';
import { PluginHost } from './plugins.js';
import { setSponsors, preload } from './sponsors.js';

const $ = id => document.getElementById(id), mobile = matchMedia('(pointer:coarse)').matches;
const store = { get(k) { try { return JSON.parse(localStorage.getItem('ringfrei.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('ringfrei.' + k, JSON.stringify(v)); } catch { /* privater Modus */ } } };
class App {
  constructor() {
    this.prefs = { quality: mobile ? 'niedrig' : 'mittel', cam: 'nah', volume: 0.7, assist: 2, manual: false, line: true, names: true, signs: true, ghost: true, shake: true, autoGas: false, ...store.get('prefs') };
    this.renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' }); this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    if (mobile) document.body.classList.add('touch'); addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true }); addEventListener('keydown', () => document.body.classList.remove('touch'));
    addEventListener('resize', () => this.resize()); const wake = () => audio.init(this.prefs.volume); addEventListener('pointerdown', wake); addEventListener('keydown', wake); document.addEventListener('visibilitychange', () => audio.suspend(document.hidden));
    this.plugins = new PluginHost(this); this.ui = new UI(this); this.editor = new Editor(this); this.show = new Showroom(this); this.net = new Net(m => this.on(m)); this.resize(); this.renderer.setAnimationLoop(t => this.frame(t));
  }
  setPref(k, v) { this.prefs[k] = v; store.set('prefs', this.prefs); if (k === 'volume') audio.volume(v); if (k === 'quality') this.resize(); }
  resize() { const q = QUALITY[this.prefs.quality] || QUALITY.mittel; this.renderer.setPixelRatio(Math.min(devicePixelRatio, q.px)); this.renderer.setSize(innerWidth, innerHeight, false); for (const c of [this.game?.cam, this.show?.cam]) if (c) { c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); } }
  frame() { const t = performance.now(); try { if (this.game?.ready) this.game.frame(t); else if (!this.game && !this.editor.on) this.show.frame(t); } catch (e) { console.error(e); if (!this.err) { this.err = 1; this.ui.toast('Grafikfehler: ' + e.message); } } }
  on(m) {
    const live = this.game?.replay ? null : this.game; if (Array.isArray(m)) { live?.handle(m); return; }
    switch (m.t) {
      case 'open': this.ui.offline(false); break;
      case 'closed': this.ui.offline(true); this.editor.failed(); this.endGame(); this.room = null; break;
      case 'welcome': this.cfg = m.cfg; this.sponsors(m.cfg.sponsors); this.plugins.sync(m.cfg.plugins); this.records = m.records; { const p = store.get(this.net.profileKey); if (p) this.net.send({ t: 'login', id: p }); if (this.rejoin) setTimeout(() => { this.net.send({ t: 'join', id: this.rejoin }); this.rejoin = null; }, 300); } this.ui.render(); break;
      case 'lobby': this.lobby = m; if (!this.room) this.ui.render(); break;
      case 'tracks': this.cfg.tracks = m.tracks; this.cfg.outline = m.outline; this.ui.render(); break;
      case 'sponsors': this.sponsors(m.sponsors); this.ui.render(); break;
      case 'plugins': this.cfg.plugins = m.plugins; this.plugins.sync(m.plugins); this.ui.render(); break;
      case 'plugin': this.plugins.message(m); break;
      case 'trackSpec': this.editor.open(m.spec, m.mine ? m.id : null, m.mine ? '' : `Strecke von ${m.by}: Beim Speichern entsteht deine eigene Kopie. Gib ihr einen neuen Namen.`); break;
      case 'trackSaved': this.editor.savedAs(m.id); break;
      case 'sponsorSaved': this.ui.closeModal(); break;
      case 'workshopError': this.editor.failed(); break;
      case 'records': this.records = m.records; break;
      case 'profile': this.profile = m.profile; store.set(this.net.profileKey, m.profile.id); this.ui.render(); break;
      case 'kicked': this.profile = null; this.room = null; store.set(this.net.profileKey, null); this.endGame(); this.ui.view = null; this.ui.render(); this.ui.toast('Abgemeldet – Profil wird woanders benutzt oder wurde gelöscht.'); break;
      case 'toast': this.ui.toast(m.msg); break;
      case 'room': this.room = m; if (m.phase !== 'race' && live) this.endGame(); else live?.handle(m); this.ui.render(); break;
      case 'race': if (live && this.game.m.track === m.track && this.game.m.class === m.class && Math.abs(this.game.m.startAt - m.startAt) < 1) this.game.handle(m); else this.startGame(m); break;
      default: live?.handle(m);
    }
  }
  sponsors(S) { this.cfg.sponsors = S; setSponsors(S); this.adRev = (this.adRev || 0) + 1; preload().then(() => { this.adRev++; this.ui.last = null; if (!document.activeElement?.closest?.('#ui input')) this.ui.render(); }); }
  async startGame(m, replay = null) {
    if (this.editor.on) this.editor.close(); this.endGame(); const g = this.game = new Game(this, m, replay); this.ui.render(); const L = $('load'); L.hidden = false; L.querySelector('h2').textContent = this.cfg.tracks[m.track].name;
    try { await document.fonts?.ready; await g.init((t, p) => { L.querySelector('p').textContent = t + ' …'; L.querySelector('i').style.width = p * 100 + '%'; }); this.resize(); if (this.game === g) this.plugins.emit('start', g); }
    catch (e) { console.error(e); this.ui.toast('Strecke konnte nicht geladen werden: ' + e.message); if (this.game === g) replay ? replay.close() : this.leave(); }
    if (this.game === g) L.hidden = true;
  }
  endGame() { if (this.game?.ready) this.plugins.emit('end', this.game); this.game?.dispose(); this.game = null; $('load').hidden = true; this.ui.closeModal(); }
  leave() { this.net.send({ t: 'leave' }); this.endGame(); this.room = null; this.ui.view = null; this.ui.render(); }
}
window.app = new App();
addEventListener('storage', e => { if (e.key === 'ringfrei.mods' && window.app.cfg) window.app.plugins.sync(); });

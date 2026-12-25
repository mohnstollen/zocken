import * as THREE from 'three';
import { Net } from './net.js';
import { UI } from './ui.js';
import { Game } from './game.js';
import { QUALITY } from './world.js';
import { audio } from './audio.js';

const $ = id => document.getElementById(id), mobile = matchMedia('(pointer:coarse)').matches;
const store = { get(k) { try { return JSON.parse(localStorage.getItem('kurvenkratzer.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('kurvenkratzer.' + k, JSON.stringify(v)); } catch { /* privater Modus */ } } };
class App {
  constructor() {
    this.prefs = { quality: mobile ? 'niedrig' : 'mittel', cam: 'nah', volume: 0.7, assist: 1, autoPush: mobile, names: true, ghost: true, shake: !matchMedia('(prefers-reduced-motion:reduce)').matches, ...store.get('prefs') }; this.records = {};
    this.renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' }); this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    if (mobile) document.body.classList.add('touch'); addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true }); addEventListener('keydown', () => document.body.classList.remove('touch'));
    const wake = () => audio.init(this.prefs.volume); addEventListener('pointerdown', wake); addEventListener('keydown', wake); document.addEventListener('visibilitychange', () => audio.suspend(document.hidden)); addEventListener('resize', () => this.resize());
    this.ui = new UI(this); this.net = new Net(m => this.on(m)); this.resize(); this.renderer.setAnimationLoop(() => this.frame());
  }
  setPref(k, v) { this.prefs[k] = v; store.set('prefs', this.prefs); if (k === 'volume') audio.volume(v); if (k === 'quality') this.resize(); if (k === 'ghost' && this.game?.ready) this.game.setGhost(this.game.rec); }
  resize() { const q = QUALITY[this.prefs.quality] || QUALITY.mittel; this.renderer.setPixelRatio(Math.min(devicePixelRatio, q.px)); this.renderer.setSize(innerWidth, innerHeight, false); }
  frame() { const g = this.game || this.demo; if (!g?.ready) return; try { g.frame(performance.now()); } catch (e) { console.error(e); if (!this.err) { this.err = true; this.ui.toast('Grafikfehler: ' + e.message); } } }
  on(m) {
    if (Array.isArray(m)) { this.game?.handle(m); return; }
    switch (m.t) {
      case 'open': this.ui.offline(false); break;
      case 'closed': this.ui.offline(true); if (this.room) this.rejoin = this.room.id; this.room = null; this.endGame(); this.ui.render(); break;
      case 'welcome': this.cfg = m.cfg; this.records = m.records; { const p = store.get('profile'); if (p) { this.net.send({ t: 'login', id: p }); if (this.rejoin) this.net.send({ t: 'join', id: this.rejoin }); } this.rejoin = null; } this.backdrop(); this.ui.render(); break;
      case 'lobby': this.lobby = m; if (!this.room) this.ui.render(); break;
      case 'records': this.records = m.records; this.ui.render(); break;
      case 'profile': this.profile = m.profile; store.set('profile', m.profile.id); this.ui.render(); break;
      case 'kicked': this.logout(); this.ui.toast(m.deleted ? 'Profil gelöscht.' : 'Dein Profil wird jetzt auf einem anderen Gerät benutzt.'); break;
      case 'toast': this.ui.toast(m.msg); break;
      case 'room': this.room = m; if (m.phase !== 'race' && this.game) this.endGame(); this.ui.render(); this.backdrop(); break;
      case 'race': if (this.game && Math.abs(this.game.m.startAt - m.startAt) < 1) this.game.handle(m); else this.start(m); break;
      default: this.game?.handle(m);
    }
  }
  // Menübild: KI-Fahrer auf der gewählten Strecke
  async backdrop() {
    if (this.game || !this.cfg) return; const track = this.room?.settings.track || this.demo?.m.track || this.cfg.tracks[Math.floor(Math.random() * this.cfg.tracks.length)].id; if (this.demo?.m.track === track) return;
    clearTimeout(this.bt); this.bt = setTimeout(async () => { if (this.game) return; const old = this.demo, d = new Game(this, { mode: 'demo', track, riders: [] }); this.demo = d; old?.dispose(); try { await d.init(); } catch (e) { console.error(e); } if (!d.alive) d.dispose(); }, this.demo ? 250 : 0);
  }
  async start(m) {
    clearTimeout(this.bt); this.endGame(true); this.demo?.dispose(); this.demo = null; const g = this.game = new Game(this, m), L = $('load'); L.hidden = false; L.querySelector('h2').textContent = this.cfg.tracks.find(t => t.id === m.track)?.name || this.room?.track.name || 'Zufallsstrecke'; document.activeElement?.blur();
    try { await g.init(); } catch (e) { console.error(e); if (this.game === g) { this.ui.toast('Strecke konnte nicht geladen werden: ' + e.message); this.leave(); } }
    if (!g.alive) g.dispose(); if (this.game === g) L.hidden = true;
  }
  endGame(next) { this.game?.dispose(); this.game = null; $('load').hidden = true; this.ui.close(); if (!next) this.backdrop(); }
  leave() { this.net.send({ t: 'leave' }); this.room = null; this.ui.view = null; this.endGame(); this.ui.render(); }
  logout() { this.profile = null; this.room = null; store.set('profile', null); this.ui.view = null; this.endGame(); this.ui.render(true); }
}
window.app = new App();

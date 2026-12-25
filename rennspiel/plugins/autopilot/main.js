// Autopilot: lässt das eigene Auto von derselben KI fahren wie die Gegner
import { drive, newBrain } from '/shared/ai.js';
const TEMPO = { ruhig: 0.8, flott: 0.92, schnell: 1 };

export default api => {
  let on = false, brain = null, since = 0;
  const box = api.hud(); box.textContent = 'Autopilot'; box.hidden = true;
  api.css('.plug-autopilot{position:absolute;left:50%;top:64px;transform:translateX(-50%);background:var(--flag);color:var(--tar);font:italic 800 22px/1 "Barlow Condensed";padding:6px 16px;text-shadow:none;text-transform:uppercase}.mir .plug-autopilot{top:calc(17vh + 54px)}.touch .plug-autopilot{top:100px}');
  const set = (v, g, msg) => { on = v; box.hidden = !v; brain = newBrain(() => 0.5); since = performance.now(); if (msg) g?.hud.say(msg); };
  const allowed = g => g.me && !(api.settings.wo === 'training' && g.m.mode !== 'training');
  api.key('KeyO', 'Autopilot', g => { if (g.replay || !g.me) return; if (!on && !allowed(g)) return g.hud.say('Autopilot ist nur im Training erlaubt'); set(!on, g, on ? 'Autopilot aus' : 'Autopilot fährt'); }, 'Autopilot');
  api.on('start', g => set(false, g)); api.on('end', g => set(false, g));
  api.on('settings', () => { const g = api.game; if (on && g && !allowed(g)) set(false, g, 'Autopilot ist nur im Training erlaubt'); });
  api.on('frame', g => { if (on && !g.me) set(false, g); else if (on && performance.now() - since > 700 && (Math.abs(g.raw.steer) > 0.45 || g.raw.brk > 0.5)) set(false, g, 'Du fährst wieder selbst'); });
  api.on('input', (c, g) => {
    if (!on) return; const others = []; for (const e of g.cars.values()) if (e !== g.me) others.push(Object.assign(e.st, { spec: e.spec }));
    const stuck = drive(g.cur, brain, g.tr, g.m.collisions ? others : [], TEMPO[api.settings.stil], g.m.wet, c.dt, c.inp); c.opt.assist = 2; c.auto = true;
    if (stuck) { g.reset(); brain = newBrain(() => 0.5); }
  });
};

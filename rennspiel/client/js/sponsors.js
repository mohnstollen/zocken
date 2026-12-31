// Sponsoren zeichnen: für Banden, Autos und Menüs
import { BUILTIN } from '/shared/sponsors.js';
const imgs = new Map(); let own = [];
const src = s => s.url || `/sponsors/${s.id}.${s.img}?v=${s.rev}`;
export const setSponsors = S => { own = S?.list || []; };
export const allSponsors = () => [...own, ...BUILTIN];
export const sponsor = id => allSponsors().find(s => s.id === id);
export function preload(list = own) { // Logos laden, damit das Zeichnen danach synchron klappt
  return Promise.all(list.filter(s => s.img).map(s => { const k = src(s); if (!imgs.has(k)) imgs.set(k, new Promise(ok => { const i = new Image(); i.onload = () => { i.ok = true; ok(i); }; i.onerror = () => { imgs.delete(k); ok(null); }; i.src = k; imgs.set(k + '#', i); })); return imgs.get(k); }));
}
export function drawSponsor(g, s, x, y, w, h, img = s.img && imgs.get(src(s) + '#')) {
  g.save(); g.fillStyle = s.bg; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (img && (img.ok || img.complete && img.naturalWidth)) { const k = Math.min(w * 0.94 / img.naturalWidth, h * 0.86 / img.naturalHeight), a = img.naturalWidth * k, b = img.naturalHeight * k; g.drawImage(img, x + (w - a) / 2, y + (h - b) / 2, a, b); }
  else { g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = h * 0.8; g.font = `italic 800 ${f}px "Barlow Condensed",sans-serif`; const m = g.measureText(s.text).width; if (m > w * 0.92) { f *= w * 0.92 / m; g.font = `italic 800 ${f}px "Barlow Condensed",sans-serif`; } g.fillText(s.text, x + w / 2, y + h * 0.53); }
  g.restore();
}
export function badge(s, img) { const c = document.createElement('canvas'); c.width = 320; c.height = 80; drawSponsor(c.getContext('2d'), s, 0, 0, 320, 80, img); return c.toDataURL(); }

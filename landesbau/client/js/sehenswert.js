// Kurze Texte zu bekannten Bauwerken, die man auf der Karte antippen kann. Ohne Grafik, damit die Tests sie prüfen können.
// Die Texte selbst stehen je Land in laender/<Land>/sehenswert.js.
// Schlüssel: Ort:Modell. Der Text ist einer für alle Epochen oder je Epoche einer (m, i, d, g).
import { groesse, name } from './karte.js';
import { sehenswertes } from './land.js';

const { DA, NUR_SPIEL } = await sehenswertes();
/** Name und Text zu einem Bauwerk oder null. o: Ort aus orte.json, art: Modell, ep: Epoche. Orte ohne Häuser (Berge, Brücken) erzählen notfalls ihren eigenen Text. */
export function sehenswert(o, art, ep) {
  const e = DA[`${o.id}:${art}`], text = e && (e[ep] || e.text); if (text) return { name: e.name, text }; if (!o.punkt || !(o.bau?.[ep] || '').split(' ').includes(art)) return null; const t = o.text?.[ep] || Object.values(o.text || {})[0]; return t ? { name: o.namen?.[ep] || o.name, text: t } : null;
}
export const alle = Object.keys(DA);
/** Alle Bauwerke einer Epoche fürs Sammelalbum: [{ k: 'ort:modell', o, art, name, text, ort?, spiel? }]. ort: eine frühe Burg oder ein Kloster, gefunden ist sie, sobald man den Ort ansieht. */
export function sammlung(orte, ep) {
  const L = [], da = (o, art, mehr) => { const w = sehenswert(o, art, ep), k = `${o.id}:${art}`; if (w && !L.some(e => e.k === k)) L.push({ k, o, art, ...w, ...mehr }); };
  for (const o of orte) {
    if (!o.ep.includes(ep)) continue; const b = o.bau?.[ep] || '', B = b.split(' ').filter(a => a && a !== 'dorf' && a !== 'mauer'); for (const a of o.punkt ? B.slice(0, 1) : B) da(o, a);
    const t = o.text?.[ep], alt = !o.punkt && t && B.find(a => /^(wall|langhaus|steingrab|burg|kloster)$/.test(a)); if (alt && !L.some(e => e.o === o && !DA[e.k]?.neben)) { const n = name(o, ep); L.push({ k: `${o.id}:${alt}`, o, art: alt, name: /wall|langhaus|steingrab/.test(alt) || /burg|kloster/i.test(n) ? n : `${alt === 'burg' ? 'Burg' : 'Kloster'} ${n}`, text: t, ort: true }); }
    if (!o.punkt && groesse(o, ep).n > 26 && !/kirche|dom/.test(b)) da(o, 'kirche');
  }
  for (const k of NUR_SPIEL[ep] || []) { const [id, art] = k.split(':'); da(orte.find(o => o.id === id), art, { spiel: true }); } return L;
}

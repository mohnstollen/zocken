// Mods: wie Plugins, aber nur für dich. Sie liegen im Browser (localStorage) und werden nicht an Server oder Mitspieler verteilt.
// Kein Schutz vor bösem Code: Über api.app kann eine Mod alles, was das Spiel kann, auch Nachrichten an den Server schicken.
const KEY = 'ringfrei.mods';
export const MAX = 512 * 1024;

export function loadMods() {
  try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch { return []; }
}
// wirft, wenn der Browser-Speicher voll oder gesperrt ist
export function saveMods(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

// „_“ kommt in Plugin-Kennungen nicht vor, darum kann eine Mod nie mit einem Server-Plugin zusammenfallen
const UML = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };
const modId = name => 'mod_' + (name.normalize('NFC').toLowerCase().replace(/[äöüß]/g, c => UML[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ohne-name');

export function addMod(list, file, code, rev = Date.now()) {
  const name = file.replace(/\.m?js$/i, ''), id = modId(name);
  if (!/\.m?js$/i.test(file)) throw new Error('Eine Mod ist eine .js-Datei.');
  if (code.length > MAX) throw new Error('Die Mod ist größer als 512 KB.');
  if (!/export\s+default/.test(code)) throw new Error('Es fehlt „export default function (api) { … }“.');
  const info = (code.match(/^\s*\/\/[ \t]*(.*)/) || [])[1] || '';
  return [...list.filter(m => m.id !== id), { id, name, info: info.slice(0, 160), code, rev, on: true }];
}

// Einträge im Format des PluginHost; ?ohnemods in der Adresse schaltet alle ab, falls eine Mod die Seite stört
export function activeMods() {
  if (new URLSearchParams(location.search).has('ohnemods')) return [];
  return loadMods().filter(m => m.on).map(m => ({ id: m.id, name: m.name, rev: m.rev, code: m.code, values: {}, active: true, local: true }));
}

// Kurze Texte zu bekannten Bauwerken, die man auf der Karte antippen kann. Ohne Grafik, damit die Tests sie prüfen können.
// Schlüssel: Ort:Modell. Der Text ist einer für alle Epochen oder je Epoche einer (m, i, d, g).
import { groesse, name } from './karte.js';

const DA = {
  'dresden:frauenkirche': { name: 'Frauenkirche', i: 'George Bähr baute sie von 1726 bis 1743. Ihre Kuppel ganz aus Stein ist das Wahrzeichen der Stadt, 91 Meter hoch.', g: '1945 zerstört, lag sie fast fünfzig Jahre in Trümmern. Von 1993 bis 2005 wurde sie neu gebaut. Die dunklen Steine in der Wand stammen noch von der alten Kirche.' },
  'dresden:ruine': { name: 'Ruine der Frauenkirche', d: 'Im Februar 1945 brannte die Kirche aus, danach stürzte die Kuppel ein. Der Trümmerberg bleibt als Mahnmal gegen den Krieg liegen.', g: 'Seit 1945 liegt die Kirche in Trümmern. 1993 beginnt der Wiederaufbau, im Oktober 2005 ist sie fertig.' },
  'dresden:kulturpalast': { name: 'Kulturpalast', text: '1969 am Altmarkt eröffnet. Im großen Saal gibt es Konzerte, Tanz und Kongresse.' },
  'chemnitz:kulturpalast': { name: 'Stadthalle', text: '1974 eröffnet. Außen ist sie mit rotem Porphyr aus Rochlitz verkleidet.' },
  'chemnitz:marx': { name: 'Karl-Marx-Monument', d: 'Der Kopf ist 7 Meter hoch, wiegt rund 40 Tonnen und steht hier seit 1971. Entworfen hat ihn der sowjetische Künstler Lew Kerbel.', g: 'Der Kopf ist 7 Meter hoch und wiegt rund 40 Tonnen. Die Stadt heißt seit 1990 wieder Chemnitz, das Denkmal von 1971 ist geblieben.' },
  'leipzig:voelki': { name: 'Völkerschlachtdenkmal', text: 'Es erinnert an die Schlacht gegen Napoleon im Oktober 1813. Gebaut wurde es von 1898 bis 1913, und es ist rund 91 Meter hoch.' },
  'leipzig:uniriese': { name: 'City-Hochhaus', d: '1972 fertig, 142 Meter hoch. Hier arbeitet die Universität, darum sagen alle „Uniriese“. Die Form erinnert an ein offenes Buch.', g: 'Früher gehörte es der Universität, darum sagen viele noch „Uniriese“. Mit 142 Metern ist es das höchste Haus in Leipzig.' },
  'leipzig:kirche': { name: 'Nikolaikirche', m: 'Kaum hat Leipzig das Stadtrecht, wird ab 1165 diese Kirche gebaut. Sie ist die älteste in der Innenstadt.', i: 'Die größte Kirche der Innenstadt. Johann Sebastian Bach hat hier 1724 seine Johannespassion zum ersten Mal aufgeführt.', d: 'Ab 1982 gibt es hier Friedensgebete. Im Herbst 1989 beginnen an dieser Kirche die Montagsdemonstrationen.', text: 'Seit 1982 gab es hier Friedensgebete. Im Herbst 1989 begannen an dieser Kirche die Montagsdemonstrationen.' },
  'meissen:dom': { name: 'Dom und Albrechtsburg', m: 'Seit 968 hat Meißen einen Bischof. Neben seiner Kirche steht auf dem Felsen die Burg des Markgrafen.', text: 'Oben auf dem Felsen stehen Dom und Albrechtsburg. Ab 1471 gebaut, gilt sie als erstes Schloss in Deutschland. Die beiden hohen Domtürme sind erst seit 1909 fertig.' },
  'freiberg:kirche': { name: 'Dom St. Marien', m: 'Das Silber macht es möglich: Um 1180 bekommt Freiberg diese große Kirche. Um 1230 folgt die Goldene Pforte, ein Tor voller Figuren.', text: 'Berühmt ist die Goldene Pforte, ein Tor voller Figuren von etwa 1230. Drinnen stehen Orgeln von Gottfried Silbermann.' },
  'zwickau:kirche': { name: 'Marienkirche', m: 'Um 1180 als kleine Kirche gebaut. Später wird daraus eine der wichtigsten Kirchen im Land.', text: 'Der Turm ist 87 Meter hoch und prägt das Bild der Stadt. 1520 predigte hier Thomas Müntzer.' },
  'goerlitz:kirche': { name: 'Peterskirche', text: 'Ihre zwei Türme sieht man weit über die Neiße. Drinnen steht die Sonnenorgel von 1703, mit vielen goldenen Sonnen.' },
  'bautzen:kirche': { name: 'Dom St. Petri', text: 'Hier feiern zwei Konfessionen unter einem Dach: katholisch und evangelisch. Der Dom ist das höchste Bauwerk der Stadt.' },
  'bautzen:burg': { name: 'Ortenburg', text: 'Die Burg steht auf einem Felsen etwa 20 Meter über der Spree. Auf Sorbisch heißt sie Hród, das bedeutet einfach Burg.' },
  'plauen:kirche': { name: 'Johanniskirche', text: 'Als hier 1122 die erste Kirche geweiht wurde, stand auch der Name Plauen zum ersten Mal in einer Urkunde.' },
  'wurzen:kirche': { name: 'Dom St. Marien', text: 'Die Kirche gibt es seit 1114. Dom heißt sie, weil die Bischöfe von Meißen später in Wurzen wohnten.' },
  'rochlitz:burg': { name: 'Burg Rochlitz', text: 'Im 10. Jahrhundert als Burg des Königs angelegt. Sie steht über der Zwickauer Mulde, und später wird daraus ein Schloss.' },
  'leisnig:burg': { name: 'Burg Mildenstein', text: 'Sie steht über der Freiberger Mulde. Auf den 32 Meter hohen Turm kann man heute noch steigen.' },
  'colditz:burg': { name: 'Burg Colditz', text: 'Die Burg steht auf einem Felsen über der Mulde. Im Zweiten Weltkrieg waren hier Offiziere gefangen, und einige sind geflohen.' },
  'schellenberg:schloss': { name: 'Schloss Augustusburg', text: 'Von 1568 bis 1572 ließ Kurfürst August hier sein Jagdschloss bauen. Man sieht es von weitem, darum heißt es auch „Krone des Erzgebirges“.' },
  'muskau:schloss': { name: 'Schloss Muskau', text: 'Ab 1815 legte Fürst Pückler rund um das Schloss einen riesigen Park an. Heute liegt er in Deutschland und in Polen und gehört zum Welterbe.' },
  'moritzburg:schloss': { name: 'Schloss Moritzburg', i: 'Ein Jagdschloss mitten im Teich, 1542 begonnen. Bis 1730 ließ August der Starke es prächtig umbauen.', text: 'Ein Jagdschloss mitten im Teich. Viele kennen es aus dem Film „Drei Haselnüsse für Aschenbrödel“ von 1973.' },
  'koenigstein:festung': { name: 'Festung Königstein', text: 'Die Festung wurde nie erobert. Nur der Schornsteinfeger Sebastian Abratzky kletterte 1848 die senkrechte Felswand hinauf.' },
  'goeltzsch:bruecke': { name: 'Göltzschtalbrücke', text: 'Die größte Ziegelbrücke der Welt: 98 Bögen, 78 Meter hoch, rund 26 Millionen Ziegel. Seit 1851 fahren Züge darüber.' },
};
/** Name und Text zu einem Bauwerk oder null. o: Ort aus orte.json, art: Modell, ep: Epoche. Orte ohne Häuser (Berge, Brücken) erzählen notfalls ihren eigenen Text. */
export function sehenswert(o, art, ep) {
  const e = DA[`${o.id}:${art}`], text = e && (e[ep] || e.text); if (text) return { name: e.name, text }; if (!o.punkt || !(o.bau?.[ep] || '').split(' ').includes(art)) return null; const t = o.text?.[ep] || Object.values(o.text || {})[0]; return t ? { name: o.namen?.[ep] || o.name, text: t } : null;
}
export const alle = Object.keys(DA);
/** Bauwerke, die nur im Spiel vorkommen, nicht auf der Karte der Epoche */
const NUR_SPIEL = { g: ['dresden:ruine'] };
/** Alle Bauwerke einer Epoche fürs Sammelalbum: [{ k: 'ort:modell', o, art, name, text, ort?, spiel? }]. ort: eine frühe Burg oder ein Kloster, gefunden ist sie, sobald man den Ort ansieht. */
export function sammlung(orte, ep) {
  const L = [], da = (o, art, mehr) => { const w = sehenswert(o, art, ep), k = `${o.id}:${art}`; if (w && !L.some(e => e.k === k)) L.push({ k, o, art, ...w, ...mehr }); };
  for (const o of orte) {
    if (!o.ep.includes(ep)) continue; const b = o.bau?.[ep] || '', B = b.split(' ').filter(a => a && a !== 'dorf' && a !== 'mauer'); for (const a of o.punkt ? B.slice(0, 1) : B) da(o, a);
    const t = o.text?.[ep], alt = !o.punkt && t && B.find(a => a === 'wall' || a === 'burg' || a === 'kloster'); if (alt && !L.some(e => e.o === o)) { const n = name(o, ep); L.push({ k: `${o.id}:${alt}`, o, art: alt, name: alt === 'wall' || /burg|kloster/i.test(n) ? n : `${alt === 'burg' ? 'Burg' : 'Kloster'} ${n}`, text: t, ort: true }); }
    if (!o.punkt && groesse(o, ep).n > 26 && !/kirche|dom/.test(b)) da(o, 'kirche');
  }
  for (const k of NUR_SPIEL[ep] || []) { const [id, art] = k.split(':'); da(orte.find(o => o.id === id), art, { spiel: true }); } return L;
}

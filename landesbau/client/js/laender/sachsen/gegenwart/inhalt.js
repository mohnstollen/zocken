// Inhalte für die Gegenwart: Regionen, alte Tagebaue und Kraftwerke, Hochwasser, neue Fabriken
import { am } from './kalender.js';
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Region Leipzig', orte: ['leipzig', 'delitzsch', 'eilenburg', 'dueben', 'torgau', 'wurzen', 'oschatz', 'grimma', 'colditz', 'leisnig', 'doebeln', 'borna', 'zwenkau'], schild: [12.85, 51.32], text: 'Messestadt mit grauen Häusern, im Süden stehen riesige Tagebaue.' },
  { name: 'Dresden und Elbland', orte: ['dresden', 'freital', 'radebeul', 'moritzburg', 'meissen', 'riesa', 'strehla', 'grossenhain', 'radeberg', 'pirna', 'sebnitz', 'bastei', 'dippoldiswalde', 'glashuette', 'altenberg'], schild: [13.7, 51.17], text: 'Dresden ist wieder Hauptstadt eines Landes. Die Elbe ist schön, kann aber gefährlich werden.', art: 'Auch für Dresden und das Elbland planen' },
  { name: 'Erzgebirge und Vogtland', orte: ['chemnitz', 'freiberg', 'mittweida', 'rochlitz', 'schellenberg', 'zschopau', 'annaberg', 'marienberg', 'olbernhau', 'seiffen', 'oberwiesenthal', 'oelsnitz', 'aue', 'schneeberg', 'johanngeorgenstadt', 'zwickau', 'crimmitschau', 'meerane', 'glauchau', 'werdau', 'reichenbach', 'plauen', 'auerbach', 'klingenthal'], schild: [12.9, 50.7], text: 'Hier standen die meisten Fabriken, und hier schließen auch die meisten. Auf den Bergen weht viel Wind.', art: 'Auch für diese Region planen' },
  { name: 'Lausitz', orte: ['kamenz', 'bischofswerda', 'bautzen', 'loebau', 'herrnhut', 'zittau', 'goerlitz', 'niesky', 'hoyerswerda', 'weisswasser', 'muskau'], schild: [14.6, 51.25], text: 'Viele leben hier von der Kohle. Aus den Tagebauen soll eine Seenlandschaft werden.', art: 'Auch für die Lausitz planen' },
];
/** Stehen auf der Karte und werden nicht gespielt */
export const WAHRZEICHEN = [['moritzburg', 'schloss'], ['koenigstein', 'festung'], ['bastei', 'felsen'], ['fichtelberg', 'turm'], ['goeltzsch', 'bruecke']];
/** Kraftwerke, die 1990 schon laufen */
export const KRAFTWERKE = [
  { k: 'lippendorf', name: 'Kraftwerk Lippendorf', lon: 12.37, lat: 51.18, text: 'Der Neubau von 1999/2000 ersetzte ein altes Kraftwerk. Ende 2035 soll er abgeschaltet werden.' },
  { k: 'boxberg', name: 'Kraftwerk Boxberg', lon: 14.57, lat: 51.42, text: 'Zwei Blöcke sollen Ende 2029 vom Netz gehen, die letzten Ende 2038.' },
  { k: 'hagenwerder', name: 'Kraftwerk Hagenwerder', lon: 14.95, lat: 51.06, text: 'Es stand südlich von Görlitz und wurde in den Neunzigerjahren stillgelegt.' },
];
/** Tagebaue von 1990: see nennt den heutigen See, seine Lage kommt aus der Karte. bis: Spielmonat, ab dem keine Kohle mehr gefördert wird; kw: läuft so lange wie dieses Kraftwerk. */
export const TAGEBAUE = [
  { name: 'Cospuden', see: 'Cospudener See', bis: 0 }, { name: 'Zwenkau', see: 'Zwenkauer See', bis: am(1999, 9) }, { name: 'Espenhain', see: 'Störmthaler See', bis: am(1996, 6) }, { name: 'Witznitz', see: 'Hainer See', bis: am(1993, 1) }, { name: 'Breitenfeld', see: 'Schladitzer See', bis: am(1991, 6) }, { name: 'Delitzsch-Südwest', see: 'Werbeliner See', bis: am(1993, 1) },
  { name: 'Schleenhain', lon: 12.36, lat: 51.11, kw: 'lippendorf' }, { name: 'Nochten', lon: 14.6, lat: 51.45, kw: 'boxberg' },
  { name: 'Berzdorf', see: 'Berzdorfer See', bis: am(1997, 12) }, { name: 'Olbersdorf', see: 'Olbersdorfer See', bis: am(1991, 9) }, { name: 'Bärwalde', see: 'Bärwalder See', bis: am(1992, 12) }, { name: 'Scheibe', see: 'Scheibesee', bis: am(1996, 9) }, { name: 'Dreiweibern', see: 'Dreiweibernsee', bis: 0 }, { name: 'Skado', see: 'Partwitzer See', bis: 0 },
];
/** Giftige Reste vom Bergbau, aus denen ein Park werden kann */
export const HALDEN = [];
/** Städte an Flüssen, die über die Ufer treten können */
export const FLUTORTE = ['dresden', 'meissen', 'pirna', 'riesa', 'strehla', 'torgau', 'grimma', 'colditz', 'leisnig', 'doebeln', 'eilenburg', 'wurzen', 'freital', 'glashuette', 'zschopau', 'olbernhau', 'aue', 'zwickau', 'chemnitz'];
/** Diese Städte haben große Neubaugebiete aus der DDR */
export const PLATTE = ['leipzig', 'dresden', 'chemnitz', 'zwickau', 'plauen', 'goerlitz', 'freiberg', 'bautzen', 'riesa', 'pirna', 'hoyerswerda', 'weisswasser'];
/** Was heute wirklich aus der Stadt kommt */
export const PRODUKT = { leipzig: 'Autos', dresden: 'Computerchips', chemnitz: 'Maschinen', zwickau: 'Elektroautos', freiberg: 'Material für Computerchips', kamenz: 'Batterien', goerlitz: 'Züge und Turbinen', bautzen: 'Züge', riesa: 'Stahl und Nudeln', meissen: 'Porzellan', glashuette: 'Uhren', seiffen: 'Holzspielzeug', niesky: 'Wagen für Güterzüge', freital: 'Edelstahl' };

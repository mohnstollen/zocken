// Alle Texte und Werte der Gegenwart, die nur zu Brandenburg passen. Die Regeln in gegenwart/ sind für alle Länder gleich.
import { am } from './kalender.js';
import { STADTTEILE } from '../berlin.js';
export const TEXTE = {
  art: {
    park: { name: 'Naturpark', knopf: 'Natur', kosten: { geld: 75 }, kurz: 'heilt einen Übungsplatz', tipp: 'Tippe auf einen alten Übungsplatz der Armee. Die Munition wird weggeräumt, dann gehört er der Natur.' },
    aue: { name: 'Auwald', knopf: 'Auwald', kosten: { geld: 85 }, kurz: 'gibt dem Fluss Platz', tipp: 'Tippe auf ein Feld an einem großen Fluss, weit weg von Häusern. Der Kreis zeigt, welche Städte er schützt.' },
    wind: { name: 'Windpark', knopf: 'Wind', kosten: { geld: 60, wissen: 5 }, kurz: 'sauberer Strom', tipp: 'Tippe auf ein freies Feld mit Abstand zu den Städten. Auf den Hügeln weht mehr Wind.' },
  },
  bahn: 'Straßenbahn', beginn: 'Deutschland ist wieder ein Land, und Brandenburg gibt es auch wieder.',
  /** So viele Menschen müssen von neuer Arbeit leben, bevor die nächste Region dazukommt. kraft: Strom je Kohlekraftwerk im Jahr. windhoch: Auf so vielen Metern Höhe weht der beste Wind */
  gebietab: [25000, 75000, 130000], kraft: 35, ohne: ['berlin'], windhoch: 180, windtipp: 'Auf den Hügeln wäre es mehr.',
  /** In dieser Reihenfolge schlägt die Karte neue Regionen vor; seen: dort liegen die Tagebaue */
  reihe: [1, 2, 3], seen: 0, gaeste: 'Gäste an Seen und in der Heide',
  /** Die große Stadt in der Mitte: Wer höchstens weit Felder entfernt wohnt und eine Autobahn hat, findet dort Arbeit (pendler: Anteil der Menschen) */
  haupt: { ort: 'berlin', name: 'Berlin', weit: 17, pendler: 0.3, titel: 'Hauptstadt von Deutschland und ein eigenes Bundesland', text: 'Hier baust du nicht selbst. Aber viele aus deinen Städten arbeiten in Berlin. Dafür brauchen sie eine Autobahn in der Nähe.', tabu: 'Das ist Berlin. Es ist ein eigenes Bundesland und plant selbst.', teile: STADTTEILE },
  /** Alles über die alten Übungsplätze */
  halde: { nur: 'Ein Naturpark entsteht nur auf einem alten Übungsplatz.', keine: 'In deinen Regionen ist kein alter Übungsplatz mehr übrig.', notiz: 'Die Munition wird weggeräumt. Jetzt gehört der Platz der Natur.', fertig: 'Statt Panzern summen hier jetzt die Bienen. Der Zaun kommt weg.' },
  werkbild: { halde: 'sperrzone', park: 'heide' },
  /** Mitte der Stadt (sonst eine Kirche; ein Paar wechselt im Monat wechsel), Wahrzeichen [Ort, Modell, Größe, ab Monat] */
  bauten: { berlin: 'bertor', potsdam: ['sanssouci', 'landtag'], brandenburg: 'havelmark', cottbus: 'spremturm', frankfurt: 'frankmarien', prenzlau: 'prenzmarien', oranienburg: 'oranschloss', rheinsberg: 'rheinsbergschloss', doberlug: 'schlossdob', wilsnack: 'wunderblut', belzig: 'eisenhardt', luebbenau: 'schloss', luebben: 'schloss', finsterwalde: 'schloss', freienwalde: 'schloss', altlandsberg: 'schloss', senftenberg: 'festung', ziesar: 'bischofsburg', perleberg: 'roland', herzberg: 'sternwarte', neustadt: 'gestuet', buckow: 'brecht' }, wechsel: am(2014, 1),
  vorn: [['berlin', 'fernsehturm', 1.1], ['frankfurt', 'oderturm', 1], ['schwedt', 'erdoel', 0.9], ['eisenhuettenstadt', 'eko', 0.9], ['lauchhammer', 'biotuerme', 0.8], ['ruedersdorf', 'zement', 0.8], ['eberswalde', 'eberkran', 0.8], ['wittenberge', 'uhrenturm', 0.9], ['luckenwalde', 'hutfabrik', 0.75], ['koenigswusterhausen', 'funkturm', 0.9], ['potsdam', 'filmstadt', 0.8], ['templin', 'mauer', 0.8], ['grossraeschen', 'seebruecke', 0.8, am(2005, 6)], ['schoenefeld', 'ber', 0.95, am(2011, 11)], ['gruenheide', 'tesla', 0.95, am(2021, 6)]],
  start: { bild: 'altwerk', titel: 'Alles wird anders', lage: [14.15, 51.68], nah: 25, film: ['Es ist der Herbst 1990. Seit ein paar Tagen ist Deutschland wieder ein Land. Alle dürfen reisen, wählen und sagen, was sie denken.', 'Aber in der Lausitz stehen immer mehr Bagger still, und viele ziehen fort. Du planst Cottbus und den Spreewald und sorgst dafür, dass es sich lohnt zu bleiben.'] },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Die Autobahn ist frei. Bitte anschnallen!', gebietknopf: 'Region übernehmen', gebietda: n => `${n}: Hier planst du jetzt auch.`, menschen: 'Menschen mit neuer Arbeit', kauf: 'Strom und Wissen kannst du jetzt auch zukaufen. Tippe dafür oben auf den Vorrat.', fremd: 'Hier planst du noch nicht' },
  gut: { geld: 'Geld kommt aus Steuern, Firmen und von Gästen an Seen und in der Heide. Strom und Wissen, die nicht mehr in den Speicher passen, werden verkauft.', strom: 'Strom kommt aus Kohlekraftwerken, Windparks und Solarparks. Ist er alle, laufen die Fabriken nur halb.', wissen: 'Wissen kommt aus Forschungsinstituten. Du brauchst es für moderne Fabriken, Windparks, Solarparks und schnelles Internet.' },
  /** Alles über die Löcher, aus denen Seen werden */
  loch: {
    nur: 'Ein Badesee entsteht nur in einem leeren Tagebau.', noch: jahr => `Hier wird noch Kohle gefördert, etwa bis ${jahr}.`, leer: name => `${name}: Hier wird keine Kohle mehr gefördert. Aus dem Loch kann ein See werden.`, see: name => `Der ${name} läuft voll Wasser.`, sonne: name => `Im ${name} entsteht ein Solarpark.`, keinsee: 'Der leere Tagebau wird dann kein See mehr.',
    keins: 'Gerade ist kein Tagebau leer. Tippe auf einen Tagebau, um zu sehen, wie lange er noch läuft, oder übernimm die nächste Region.', was: 'Kohle', alle: 'wird nicht mehr gebraucht', still: 'stillgelegter Tagebau', offen: 'hier wird Braunkohle gefördert',
  },
  sieg: (datum, staedte, ew, arbeit, stat, ohnekohle) => ['Du bist in der Gegenwart', `<p>Es ist der ${datum}. In deinen ${staedte} Städten leben ${ew} Menschen, ${arbeit} davon von neuer Arbeit. Aus Tagebauen sind ${stat.seen} Seen geworden und aus Übungsplätzen ${stat.parks} Naturparks${ohnekohle ? ', und kein Kohlekraftwerk läuft mehr' : ''}.</p><p class="wissen">Was als Nächstes kommt, steht in keinem Geschichtsbuch. Das entscheiden die Menschen, die jetzt hier leben.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

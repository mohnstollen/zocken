// Alle Texte und Werte der DDR-Zeit, die nur zu Sachsen passen. Die Regeln in ddr/ sind für alle Länder gleich.
import { am } from './kalender.js';
export const TEXTE = {
  art: {}, beginn: 'Das Land Sachsen wird aufgelöst. An seine Stelle treten Bezirke.',
  /** So viele Menschen müssen in neuen Wohnungen leben, bevor der nächste Bezirk dazukommt. Ab gross Einwohnern gibt es schon eine Kaufhalle, ab truemmer stehen nach dem Krieg noch Ruinen */
  gebietab: [20000, 70000, 150000], gross: 250000, truemmer: 50000, sperrhoehe: 290, ohne: ['moritzburg'], schaetzung: {},
  /** In dieser Reihenfolge schlägt die Karte neue Bezirke vor; berge: dort gibt es Flüsse im Bergland */
  reihe: [2, 3, 1], berge: [2, 1], ohnesperre: 'Dafür fehlt ein Fluss im Bergland. Übernimm den Bezirk Karl-Marx-Stadt oder Dresden.',
  /** Mitte der Stadt (sonst eine Kirche), neues Zentrum, Wahrzeichen [Ort, Modell, Größe, ab Monat]. autobahn: Ab dann ist das letzte Stück offen */
  bauten: { dresden: 'ruine', meissen: 'dom', schellenberg: 'schloss', muskau: 'schloss' }, zentrum: { leipzig: ['uniriese', 1] }, vorn: [['chemnitz', 'marx', 0.8, am(1971, 10)]], hinten: [['leipzig', 'voelki', 0.8]], autobahn: am(1972, 1),
  start: { bild: 'neubau', titel: 'Wohnungen fehlen überall', lage: [12.45, 51.27], nah: 26, text: 'Es ist der Sommer 1952. Der Krieg ist sieben Jahre vorbei, und seit knapp drei Jahren gibt es die DDR. Eine einzige Partei bestimmt, frei wählen darf niemand. Du planst den Bezirk Leipzig und sorgst für Wohnungen, Strom und volle Läden.', tipp: '<b>Tippe</b> dann auf ein leuchtendes Feld oder, für Straßen, auf zwei Städte.' },
  text: { zweiter: 'Tippe auf die zweite Stadt.', wegfertig: 'Die Straße ist frei. Die ersten Lastwagen rollen.', gebietknopf: 'Bezirk übernehmen', gebietda: n => `${n}: Hier planst du jetzt auch.`, menschen: 'Menschen in neuen Wohnungen', kauf: 'Kohle, Beton und Waren kannst du jetzt auch zukaufen. Tippe dafür oben auf den Vorrat.', fremd: 'Hier planst du noch nicht' },
  gut: { geld: 'Geld kommt aus Betrieben und Abgaben. Mieten bringen nichts ein, sie sind zu billig. Was nicht mehr ins Lager passt, wird verkauft.', kohle: 'Braunkohle kommt aus Tagebauen. Kraftwerke, Betriebe und Öfen verbrennen sie. Ist sie alle, laufen die Betriebe nur halb.', beton: 'Beton kommt aus Betonwerken. Du brauchst ihn für Wohnungen, Straßen und fast alle großen Bauten.', waren: 'Waren kommen aus Betrieben und füllen die Läden. Sind die Regale leer, werden die Menschen unzufrieden.' },
  sieg: (datum, staedte, ew, neubau, doerfer) => ['Die Mauer ist offen', `<p>Es ist der ${datum}. In deinen ${staedte} Städten leben ${ew} Menschen, ${neubau} davon in neuen Wohnungen. Für die Kohle mussten ${doerfer} verschwinden.</p><p class="wissen">Am 3. Oktober 1990 wurde Deutschland wieder ein Land. Sachsen gab es ab da auch wieder, mit Dresden als Hauptstadt.</p><p>Du kannst weiterbauen, so lange du magst.</p>`],
};

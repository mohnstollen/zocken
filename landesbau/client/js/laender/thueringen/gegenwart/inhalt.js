// Inhalte für die Gegenwart in Thüringen: Regionen, alte Gruben, Halden und Kraftwerke, Hochwasser, neue Fabriken
import { am } from './kalender.js';
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Mittelthüringen', orte: ['erfurt', 'weimar', 'gotha', 'arnstadt', 'ilmenau', 'apolda', 'soemmerda', 'koelleda', 'buttstaedt', 'badberka', 'ohrdruf', 'waltershausen', 'friedrichroda', 'tambach'], schild: [11.02, 51.1], text: 'Erfurt, Weimar und Gotha liegen an einer Autobahn. Vor Erfurt baggert man Kies, daraus werden Seen.' },
  { name: 'Ostthüringen', orte: ['gera', 'jena', 'altenburg', 'meuselwitz', 'schmoelln', 'ronneburg', 'greiz', 'zeulenroda', 'weida', 'eisenberg', 'hermsdorf', 'stadtroda', 'kahla', 'neustadtorla', 'poessneck', 'saalfeld', 'unterwellenborn', 'rudolstadt', 'badblankenburg', 'schleiz', 'lobenstein'], schild: [11.85, 50.72], text: 'Jena forscht, Gera sucht neue Arbeit. Bei Ronneburg liegen riesige Halden aus dem Uranbergbau.', art: 'Auch für Ostthüringen planen' },
  { name: 'Südwestthüringen', orte: ['suhl', 'zellamehlis', 'oberhof', 'eisenach', 'ruhla', 'meiningen', 'schmalkalden', 'steinbach', 'badsalzungen', 'vacha', 'geisa', 'hildburghausen', 'schleusingen', 'eisfeld', 'sonneberg', 'lauscha', 'neuhaus', [10.75, 50.3]], schild: [10.5, 50.53], text: 'Wald, Wintersport und Autos aus Eisenach. Wo der Grenzzaun stand, wachsen jetzt Orchideen.', art: 'Auch für den Südwesten planen' },
  { name: 'Nordthüringen', orte: ['nordhausen', 'sondershausen', 'frankenhausen', 'artern', 'bleicherode', 'bischofferode', 'leinefelde', 'heiligenstadt', 'muehlhausen', 'langensalza', 'treffurt'], schild: [10.62, 51.36], text: 'Die Kalischächte schließen. Dafür gibt es hier viel Wind und einen Wald, der wieder Urwald werden darf.', art: 'Auch für den Norden planen' },
];
/** Stehen auf der Karte und werden nicht gespielt */
export const WAHRZEICHEN = [['wartburg', 'wartburg'], ['leuchtenburg', 'festung'], ['kyffhaeuser', 'kyffhaeuser'], ['inselsberg', 'turm'], ['buchenwald', 'mahnmal'], ['pointalpha', 'grenze'], ['moedlareuth', 'grenze']];
/** Kraftwerke, die 1990 schon laufen */
export const KRAFTWERKE = [
  { k: 'erfurt', name: 'Heizkraftwerk Erfurt', lon: 11.11, lat: 51.02, text: 'Es macht Strom und heizt zugleich viele Wohnungen. Heute verbrennt man hier Erdgas statt Kohle.' },
  { k: 'jena', name: 'Heizkraftwerk Jena', lon: 11.6, lat: 50.86, text: 'Bis 1994 kam die Braunkohle mit der Bahn, seitdem läuft es mit Erdgas. Der 225 Meter hohe Schornstein verschwand 2019.' },
  { k: 'gera', name: 'Heizkraftwerk Gera', lon: 12.06, lat: 50.95, text: 'Seine drei Schornsteine sah man von Weitem. Heute steht keiner mehr.' },
];
/** Gruben von 1990: see nennt den heutigen See, seine Lage kommt aus der Karte. bis: Spielmonat, ab dem nicht mehr gebaggert wird (für das Spiel geschätzt) */
export const TAGEBAUE = [
  { name: 'Alperstedt', titel: 'Kiesgrube Alperstedt', see: 'Alperstedter See', bis: 0 }, { name: 'Stotternheim', titel: 'Kiesgrube Stotternheim', see: 'Stotternheimer See', bis: am(1996, 6) }, { name: 'Haselbach', see: 'Haselbacher See', bis: 0 },
  { name: 'Nordhausen', titel: 'Kiesgrube Nordhausen', see: 'Sundhäuser See', bis: am(1994, 6) }, { name: 'Oldisleben', titel: 'Kiesgrube Oldisleben', see: 'Neuer Baggersee Oldisleben', bis: am(1998, 3) }, { name: 'Immelborn', titel: 'Kiesgrube Immelborn', see: 'Kiessee Immelborn', bis: am(1995, 3) },
];
/** Giftige Reste vom Bergbau, aus denen ein Park werden kann */
export const HALDEN = [
  { name: 'Halden von Ronneburg', park: 'Neue Landschaft Ronneburg', was: 'Geröll aus dem Uranbergbau', lon: 12.155, lat: 50.845, text: 'Lastwagen kippten die Halden zurück in den alten Tagebau, bis er voll war. 2007 war hier Bundesgartenschau.' },
  { name: 'Uranschlamm Culmitzsch', park: 'Grüne Hügel Culmitzsch', was: 'Schlamm aus der Uranfabrik', lon: 12.18, lat: 50.79, text: 'Für das Uran musste das ganze Dorf Culmitzsch weichen. Die Reste werden bis heute mit Erde zugedeckt.' },
  { name: 'Teersee Rositz', park: 'Wiese Neue Sorge', was: 'Teer aus einer Kohlefabrik', lon: 12.37, lat: 51.02, text: 'Das Teerwerk ließ einen See aus schwarzem Schlamm zurück. Ab 1998 wurde er Stück für Stück ausgebaggert.' },
  { name: 'Kalihalde Menteroda', park: 'Grüner Berg Menteroda', was: 'Salz und Geröll aus dem Kalischacht', lon: 10.56, lat: 51.31, text: 'Auf reinem Salz wächst nichts. Erst unter einer dicken Schicht Erde werden die weißen Berge grün.' },
];
/** Städte an Flüssen, die über die Ufer treten können */
export const FLUTORTE = ['erfurt', 'arnstadt', 'weimar', 'soemmerda', 'gera', 'greiz', 'weida', 'jena', 'kahla', 'rudolstadt', 'saalfeld', 'altenburg', 'meiningen', 'hildburghausen', 'badsalzungen', 'eisenach', 'muehlhausen', 'langensalza', 'nordhausen', 'artern'];
/** Diese Städte haben große Neubaugebiete aus der DDR */
export const PLATTE = ['erfurt', 'gera', 'jena', 'weimar', 'gotha', 'suhl', 'leinefelde', 'nordhausen', 'eisenach', 'altenburg', 'saalfeld', 'soemmerda', 'ilmenau', 'muehlhausen'];
/** Was heute wirklich aus der Stadt kommt */
export const PRODUKT = { jena: 'Laser, Linsen und Messgeräte', erfurt: 'Mikrochips und große Pressen', eisenach: 'Autos', arnstadt: 'Batterien für Elektroautos', koelleda: 'Motoren', unterwellenborn: 'Stahlträger', hermsdorf: 'Keramik für Technik', kahla: 'Porzellan', waltershausen: 'der Multicar', lauscha: 'Christbaumschmuck', sonneberg: 'Modelleisenbahnen', ilmenau: 'Glas', poessneck: 'Bücher', apolda: 'Pullover', schmalkalden: 'Werkzeuge', nordhausen: 'Maschinen und Brücken aus Stahl', saalfeld: 'Schokolade', altenburg: 'Spielkarten', gotha: 'Anhänger für Lastwagen', badblankenburg: 'Antennen für Autos' };

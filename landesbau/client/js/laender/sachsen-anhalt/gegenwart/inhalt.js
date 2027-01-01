// Inhalte für die Gegenwart in Sachsen-Anhalt: Regionen, alte Gruben, Giftiges und Kraftwerke, Hochwasser, neue Fabriken
import { am } from './kalender.js';
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Halle und der Süden', orte: ['halle', 'merseburg', 'leuna', 'schkopau', 'badduerrenberg', 'braunsbedra', 'muecheln', 'weissenfels', 'hohenmoelsen', 'zeitz', 'naumburg', 'badkoesen', 'freyburg', 'nebra', 'querfurt', 'eisleben', 'hettstedt', 'sangerhausen', 'kelbra'], schild: [11.72, 51.27], text: 'Hier standen die riesigen Chemiewerke. Im Geiseltal klaffen Löcher, in die eine ganze Stadt passt.' },
  { name: 'Anhalt und Wittenberg', orte: ['dessau', 'bitterfeld', 'wolfen', 'zoerbig', 'koethen', 'bernburg', 'koennern', 'aken', 'wittenberg', 'graefenhainichen', 'jessen', 'zerbst'], schild: [12.3, 51.76], text: 'Giftige Reste in Bitterfeld, Welterbe in Dessau, Wörlitz und Wittenberg. Mulde und Elbe können gefährlich steigen.', art: 'Auch für Anhalt planen' },
  { name: 'Harz und Vorland', orte: ['halberstadt', 'quedlinburg', 'wernigerode', 'thale', 'blankenburg', 'ballenstedt', 'harzgerode', 'elbingerode', 'stolberg', 'ilsenburg', 'osterwieck', 'aschersleben', 'nachterstedt', 'oschersleben'], schild: [10.98, 51.75], text: 'Der Brocken ist wieder frei. Tausende Fachwerkhäuser warten auf neue Dächer.', art: 'Auch für den Harz planen' },
  { name: 'Magdeburg und die Altmark', orte: ['magdeburg', 'schoenebeck', 'calbe', 'stassfurt', 'egeln', 'wanzleben', 'haldensleben', 'zielitz', 'burg', 'moeckern', 'genthin', 'stendal', 'tangermuende', 'tangerhuette', 'havelberg', 'osterburg', 'seehausen', 'arendsee', 'salzwedel', 'kalbe', 'kloetze', 'oebisfelde', 'gardelegen', 'letzlingen'], schild: [11.5, 52.5], text: 'Die neue Landeshauptstadt und viel freies Land. Hier weht ein guter Wind, und die Elbe braucht Platz.', art: 'Auch für den Norden planen' },
];
/** Stehen auf der Karte und werden nicht gespielt */
export const WAHRZEICHEN = [['brocken', 'brockenmast'], ['woerlitz', 'woerlitz'], ['mittelberg', 'arche'], ['teufelsmauer', 'felsen'], ['petersberg', 'peterskirche'], ['rappbode', 'talsperre'], ['marienborn', 'grenze'], ['hoetensleben', 'grenze'], ['kkw', 'kkwruine'], ['wasserkreuz', 'trogbruecke'], ['poemmelte', 'kreis']];
/** Kraftwerke, die 1990 schon laufen */
export const KRAFTWERKE = [
  { k: 'hohenmoelsen', name: 'Kraftwerk Deuben', lon: 12.07, lat: 51.11, text: 'Es lief seit 1936 und war am Ende das älteste Braunkohlekraftwerk in Deutschland. Im Dezember 2021 ging es vom Netz.' },
  { k: 'graefenhainichen', name: 'Kraftwerk Zschornewitz', lon: 12.4, lat: 51.718, text: '1915 war es das größte der Welt. Im Sommer 1992 blieb die letzte Turbine stehen. Seitdem ist es ein Denkmal.' },
  { k: 'schkopau', name: 'Kraftwerk Schkopau', lon: 11.94, lat: 51.4, text: 'Erst standen hier die alten Kessel der Buna-Werke, seit 1996 läuft ein neues Kraftwerk. Spätestens Ende 2034 soll auch dort Schluss sein.' },
  { k: 'dessau', name: 'Kraftwerk Vockerode', lon: 12.35, lat: 51.845, text: '1994 ging es aus. Die vier hohen Schornsteine an der Autobahn wurden 2001 gesprengt, alle an einem Tag.' },
];
/** Gruben von 1990: see nennt den heutigen See, seine Lage kommt aus der Karte. bis: Spielmonat, ab dem nicht mehr gebaggert wird. kw: fördert, solange dieses Kraftwerk läuft */
export const TAGEBAUE = [
  { name: 'Großkayna', see: 'Runstedter See', bis: 0 }, { name: 'Geiseltal', see: 'Geiseltalsee', bis: am(1993, 6) }, { name: 'Merseburg-Ost', see: 'Raßnitzer See', bis: am(1991, 9) }, { name: 'Profen', kw: 'hohenmoelsen', lon: 12.175, lat: 51.132 },
  { name: 'Goitzsche', see: 'Großer Goitzschesee', bis: am(1991, 6) }, { name: 'Golpa-Nord', see: 'Gremminer See', bis: am(1991, 9) }, { name: 'Gröbern', see: 'Gröberner See', bis: am(1993, 9) }, { name: 'Nachterstedt', see: 'Concordia See', bis: am(1991, 3) },
];
/** Giftige Reste von Chemie und Bergbau, aus denen ein Park werden kann */
export const HALDEN = [
  { name: 'Silbersee bei Wolfen', park: 'Grünes Ufer Wolfen', was: 'Schlamm aus der Filmfabrik', lon: 12.255, lat: 51.64, text: 'In eine alte Kohlegrube floss jahrzehntelang Abwasser aus der Filmfabrik. Darum nennen ihn alle Silbersee. Schön war er nicht: Der Schlamm stank weit ins Land.' },
  { name: 'Grube Antonie', park: 'Hügel Antonie', was: 'Abfall aus den Chemiewerken', lon: 12.27, lat: 51.61, text: 'In dieser Grube bei Bitterfeld verschwanden Giftfässer und Chemiereste. Bis heute wird das Grundwasser ringsum abgepumpt und sauber gemacht.' },
  { name: 'Teerteiche im Geiseltal', park: 'Wiese Lützkendorf', was: 'Säure und Teer aus dem Ölwerk', lon: 11.835, lat: 51.275, text: 'Das Mineralölwerk Lützkendorf machte Öl für Motoren. Was übrig blieb, war schwarz, klebrig und giftig.' },
  { name: 'Halde bei Helbra', park: 'Kupferpark Helbra', was: 'Schlacke und Schlamm aus der Kupferhütte', lon: 11.49, lat: 51.56, text: 'Über 800 Jahre lang grub man im Mansfelder Land nach Kupfer, bis 1990. Im Schlamm der Hütten stecken Blei und andere Gifte.' },
];
/** Städte an Flüssen, die über die Ufer treten können */
export const FLUTORTE = ['halle', 'merseburg', 'weissenfels', 'naumburg', 'zeitz', 'badduerrenberg', 'bernburg', 'calbe', 'dessau', 'bitterfeld', 'wittenberg', 'aken', 'jessen', 'schoenebeck', 'magdeburg', 'tangermuende', 'havelberg', 'stassfurt', 'quedlinburg', 'wernigerode'];
/** Diese Städte haben große Neubaugebiete aus der DDR */
export const PLATTE = ['halle', 'magdeburg', 'dessau', 'wolfen', 'bitterfeld', 'wittenberg', 'stendal', 'merseburg', 'halberstadt', 'wernigerode', 'sangerhausen', 'weissenfels', 'zeitz', 'schoenebeck', 'bernburg', 'koethen', 'eisleben', 'salzwedel', 'burg', 'aschersleben'];
/** Was heute wirklich aus der Stadt kommt */
export const PRODUKT = { halle: 'Halloren-Kugeln und Computerprogramme', magdeburg: 'Maschinen und Teile für Windräder', leuna: 'Benzin und Kunststoff', schkopau: 'Kunststoff', bitterfeld: 'Kopfschmerztabletten', wolfen: 'Filme und Folien', wittenberg: 'Dünger', dessau: 'Impfstoffe', bernburg: 'Salz, Soda und Zement', zeitz: 'Zucker', freyburg: 'Sekt', hettstedt: 'Kupferdraht', quedlinburg: 'Saatgut', aschersleben: 'Vlies für Tücher', halberstadt: 'Würstchen', ilsenburg: 'dicke Stahlbleche', haldensleben: 'Pakete für ganz Deutschland', zielitz: 'Kalisalz', burg: 'Knäckebrot', salzwedel: 'Baumkuchen', kloetze: 'Algen aus Glasröhren', wanzleben: 'Zucker', koennern: 'Zucker', zoerbig: 'Rübensaft', zerbst: 'Werkzeugmaschinen', badkoesen: 'Kuscheltiere', elbingerode: 'Kalk', harzgerode: 'Teile aus Leichtmetall', thale: 'Teile aus Metallpulver' };

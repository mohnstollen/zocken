// Inhalte für die Industriezeit in Sachsen-Anhalt: Gebiete, Städte um 1838, Kohlefelder, Wahrzeichen
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Magdeburg, Köthen und Halle', orte: ['magdeburg', 'schoenebeck', 'calbe', 'burg', 'gommern', 'wolmirstedt', 'haldensleben', 'wanzleben', 'egeln', 'stassfurt', 'bernburg', 'koethen', 'koennern', 'loebejuen', 'wettin', 'halle'], schild: [11.62, 51.95], text: 'Hier entsteht die erste Eisenbahn. Magdeburg und Halle sind preußisch, dazwischen liegen zwei kleine Herzogtümer.' },
  { name: 'Anhalt und Wittenberg', orte: ['dessau', 'zerbst', 'coswig', 'aken', 'wittenberg', 'graefenhainichen', 'bitterfeld', 'wolfen', 'zoerbig', 'jessen', 'annaburg', 'moeckern'], schild: [12.45, 51.76], text: 'Die Residenz Dessau, die Lutherstadt Wittenberg und viel Heide. Unter Bitterfeld liegt Kohle.', art: 'Mit dem Herzog von Anhalt verhandeln' },
  { name: 'Harz', orte: ['halberstadt', 'quedlinburg', 'wernigerode', 'aschersleben', 'blankenburg', 'thale', 'ballenstedt', 'harzgerode', 'elbingerode', 'stolberg', 'ilsenburg', 'osterwieck', 'oschersleben'], schild: [10.98, 51.72], text: 'Fachwerk, Erz und steile Berge. Hier treffen sich Preußen, Braunschweig und Anhalt.', art: 'Mit Preußen, Braunschweig und Anhalt verhandeln' },
  { name: 'Saale, Unstrut und Mansfeld', orte: ['merseburg', 'weissenfels', 'naumburg', 'zeitz', 'eisleben', 'hettstedt', 'mansfeld', 'sangerhausen', 'allstedt', 'querfurt', 'nebra', 'freyburg', 'badkoesen', 'hohenmoelsen', 'teuchern', 'badduerrenberg', 'muecheln'], schild: [11.68, 51.3], text: 'Kupfer im Mansfelder Land, Wein an der Unstrut und Braunkohle bis zum Horizont.', art: 'Die Strecken im Süden genehmigen lassen' },
  { name: 'Altmark', orte: ['stendal', 'salzwedel', 'gardelegen', 'tangermuende', 'havelberg', 'osterburg', 'seehausen', 'kloetze', 'kalbe', 'letzlingen', 'tangerhuette', 'oebisfelde', 'genthin'], schild: [11.45, 52.68], text: 'Weites Land mit Kühen, Kiefern und Backsteinstädten. Die Strecke von Berlin nach Hannover führt mitten hindurch.', art: 'Die Strecken im Norden genehmigen lassen' },
];
/** Die ältesten Zahlen stehen in orte.json. Für diese Orte fehlen sie, das hier sind grobe Schätzungen. */
export const SCHAETZUNG = { kalbe: 1700, letzlingen: 900 };
/** Werden nicht gespielt: Ort, Modell, steht ab diesem Jahr, davor steht dort etwas anderes */
export const WAHRZEICHEN = [['brocken', 'brocken'], ['teufelsmauer', 'felsen'], ['woerlitz', 'woerlitz'], ['petersberg', 'peterskirche', 1902, 'ruine']];
export const KOHLE = [
  { name: 'Wettin und Löbejün', was: 'Steinkohle', lon: 11.86, lat: 51.612, r: 2.6, text: 'Hier grub man schon 1382 nach Kohle, zuerst für die Salzsieder von Halle. Die Flöze waren dünn und bald leer.' },
  { name: 'Egeln und Staßfurt', was: 'Braunkohle', lon: 11.45, lat: 51.88, r: 3, text: 'Die Braunkohle aus der Börde heizte vor allem die Kessel der Zuckerfabriken.' },
  { name: 'Bitterfeld', was: 'Braunkohle', lon: 12.36, lat: 51.63, r: 3, text: 'Seit 1839 wird bei Bitterfeld Kohle gefördert. Sie lag so dicht unter der Erde, dass man einfach ein großes Loch graben konnte.' },
  { name: 'Nachterstedt', was: 'Braunkohle', lon: 11.35, lat: 51.805, r: 2.4, text: 'Bei Nachterstedt lag die Kohle dicht unter den Wiesen. Wo früher gegraben wurde, liegt heute der Concordiasee.' },
  { name: 'Geiseltal', was: 'Braunkohle', lon: 11.86, lat: 51.31, r: 2.8, text: 'Im Geiseltal lag die Kohle bis zu 120 Meter dick. Zwischen den Schichten fand man versteinerte Urpferde, kaum größer als ein Fuchs.' },
  { name: 'Weißenfels und Zeitz', was: 'Braunkohle', lon: 12.09, lat: 51.12, r: 3.4, text: 'Aus der Kohle bei Zeitz machte man Teer, Kerzen und Lampenöl. Bei Profen wird bis heute Braunkohle gefördert.' },
  { name: 'Oberröblingen', was: 'Braunkohle', lon: 11.68, lat: 51.43, r: 2.4, text: 'Diese Kohle enthält besonders viel Wachs. In Amsdorf macht man daraus noch heute Wachs für Schuhcreme und Kerzen.' },
];

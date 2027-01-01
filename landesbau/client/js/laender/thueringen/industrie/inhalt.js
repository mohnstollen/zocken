// Inhalte für die Industriezeit in Thüringen: Gebiete, Städte um 1835, Kohlefelder, Wahrzeichen
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Erfurt und Weimar', orte: ['erfurt', 'weimar', 'gotha', 'eisenach', 'apolda', 'arnstadt', 'ilmenau', 'soemmerda', 'langensalza', 'koelleda', 'buttstaedt', 'badberka', 'waltershausen', 'friedrichroda', 'ohrdruf', 'ruhla', 'tambach'], schild: [10.98, 51.13], text: 'Hier beginnt die Thüringer Eisenbahn.' },
  { name: 'Saaletal', orte: ['jena', 'kahla', 'stadtroda', 'neustadtorla', 'poessneck', 'saalfeld', 'rudolstadt', 'badblankenburg', 'unterwellenborn', 'lobenstein'], schild: [11.5, 50.77], text: 'Kleine Residenzen, Porzellan und eine Werkstatt für Mikroskope in Jena. Die Bahn folgt dem Fluss.', art: 'Die Saalbahn genehmigen lassen' },
  { name: 'Thüringer Wald und Werra', orte: ['suhl', 'zellamehlis', 'oberhof', 'meiningen', 'schmalkalden', 'steinbach', 'badsalzungen', 'vacha', 'geisa', 'hildburghausen', 'schleusingen', 'eisfeld', 'sonneberg', 'lauscha', 'neuhaus', [10.75, 50.3]], schild: [10.45, 50.53], text: 'Gewehre, Spielzeug und Glas, oft zu Hause am Küchentisch gemacht. Zwischen hier und Erfurt liegt ein Gebirge.', art: 'Die Bahn durchs Gebirge genehmigen lassen' },
  { name: 'Gera, Greiz und Altenburg', orte: ['gera', 'greiz', 'zeulenroda', 'weida', 'ronneburg', 'schmoelln', 'altenburg', 'meuselwitz', 'eisenberg', 'hermsdorf', 'schleiz'], schild: [12.1, 50.82], text: 'Weberstädte und das größte Kohlenfeld im Land. Hier regieren zwei Fürsten von Reuß und ein Herzog.', art: 'Mit zwei Fürsten und einem Herzog verhandeln' },
  { name: 'Norden', orte: ['nordhausen', 'muehlhausen', 'heiligenstadt', 'leinefelde', 'bleicherode', 'sondershausen', 'frankenhausen', 'artern', 'treffurt'], schild: [10.62, 51.4], text: 'Mühlhausen und Nordhausen gehören seit 1802 zu Preußen, mit einer Pause unter Napoleon. Dazwischen liegt ein Stück vom Fürstentum Schwarzburg.', art: 'Einen Vertrag mit Preußen schließen' },
];
/** Die ältesten Zahlen stehen in orte.json. Für diese Orte fehlen sie, das hier sind grobe Schätzungen. */
export const SCHAETZUNG = { zeulenroda: 5200, frankenhausen: 4700, ruhla: 3200, zellamehlis: 3000, bleicherode: 2800, vacha: 2000, tambach: 1600, badberka: 1300, leinefelde: 900, lauscha: 900, neuhaus: 600, unterwellenborn: 500, oberhof: 320 };
/** Werden nicht gespielt: Ort, Modell, steht ab diesem Jahr, davor steht dort etwas anderes */
export const WAHRZEICHEN = [['wartburg', 'wartburg'], ['leuchtenburg', 'festung'], ['kyffhaeuser', 'kyffhaeuser', 1896, 'ruine']];
export const KOHLE = [
  { name: 'Manebach', was: 'Steinkohle', lon: 10.86, lat: 50.68, r: 2, text: 'Ein kleines Revier im Tal der Ilm. Hier grub man schon 1691 nach Kohle, doch die Flöze waren dünn.' },
  { name: 'Meuselwitz und Rositz', was: 'Braunkohle', lon: 12.33, lat: 51.025, r: 3.4, text: 'Braunkohle heizt schwächer als Steinkohle, liegt dafür aber dicht unter der Erde. Ab 1860 ging es hier richtig los.' },
  { name: 'Neuhaus und Stockheim', was: 'Steinkohle', lon: 11.24, lat: 50.335, r: 2, text: 'Das Revier liegt quer über der Grenze nach Bayern. Auf der Thüringer Seite war 1912 Schluss.' },
  { name: 'Crock', was: 'Steinkohle', lon: 10.87, lat: 50.455, r: 1.8, text: 'Ein kleines Kohlenfeld am Südrand des Gebirges.' },
  { name: 'Ilfeld', was: 'Steinkohle', lon: 10.79, lat: 51.56, r: 2, text: 'Am Rand des Harzes liegt ein Flöz, das höchstens zwei Meter dick ist. Ein alter Stollen ist heute ein Museum.' },
];

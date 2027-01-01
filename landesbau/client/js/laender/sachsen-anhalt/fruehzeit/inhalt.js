// Inhalte für die Frühzeit in Sachsen-Anhalt: Landschaften, Startorte, der Mittelberg, Namen für neue Weiler
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste. Wie die Menschen ihr Land nannten, weiß niemand. */
export const GEBIETE = [
  { name: 'Salzland', orte: ['dieskau', 'halle', 'merseburg', 'bornhoeck', 'landsberg', 'querfurt', 'mittelberg', 'nebra', 'freyburg', 'naumburg', 'weissenfels', 'zeitz', 'hohenmoelsen', 'goseck', 'badduerrenberg', 'muecheln', 'eckartsberga', 'seeburg', 'wettin', 'petersberg', 'zoerbig'], schild: [11.93, 51.33], text: 'Dein Land. Hier quillt salziges Wasser aus der Erde, und hier wohnt der mächtigste Fürst weit und breit.' },
  { name: 'Elbland', orte: ['magdeburg', 'schoenebeck', 'calbe', 'bernburg', 'koethen', 'poemmelte', 'aken', 'dessau', 'rosslau', 'zerbst', 'coswig', 'wittenberg', 'graefenhainichen', 'bitterfeld', 'jessen', 'gommern', 'burg', 'moeckern', 'koennern'], schild: [12.15, 51.86], text: 'Das Land zu beiden Seiten der Elbe. Am Fluss steht ein Heiligtum aus Ringen von Pfosten, das schon die Urgroßeltern kannten.', art: 'Ein Bündnis mit den Leuten an der Elbe' },
  { name: 'Land am Harz', orte: ['halberstadt', 'quedlinburg', 'aschersleben', 'stassfurt', 'egeln', 'hettstedt', 'helmsdorf', 'eisleben', 'sangerhausen', 'schalkenburg', 'oschersleben', 'wanzleben', 'hamersleben', 'osterwieck', 'huysburg', 'nachterstedt'], schild: [11.2, 51.93], text: 'Schwarze, fette Erde und überall Grabhügel. Die Leute hier sind stolz auf ihre Ahnen.', art: 'Ein Bündnis mit den Leuten am Harz' },
  { name: 'Land der Riesengräber', orte: ['haldensleben', 'luedelsen', 'stendal', 'salzwedel', 'gardelegen', 'osterburg', 'tangermuende', 'havelberg', 'kloetze', 'kalbe', 'arendsee', 'genthin', 'jerichow', 'wolmirstedt', 'oebisfelde', 'tangerhuette'], schild: [11.4, 52.62], text: 'Sandiges Land im Norden, durch das der Bernstein kommt. Im Wald stehen Gräber aus Steinen, die kein Mensch heben kann.', art: 'Ein Bündnis mit den Leuten im Norden' },
  { name: 'Der dunkle Berg', orte: ['brocken', 'elbingerode', 'harzgerode', 'stolberg', 'rappbode', 'ilsenburg', 'blankenburg', 'gernrode', 'ballenstedt', 'falkenstein', 'kelbra', [11.25, 51.58], [11.33, 51.63]], schild: [10.95, 51.69], text: 'Ein Gebirge voller Wald und Nebel. Hier wohnt niemand, aber es gibt Honig, Felle und vielleicht sogar Kupfer.', art: 'Honigsammler ziehen in den Urwald' },
];
export const START = {
  namen: { dieskau: 'Fürstenhof', seeburg: 'Seedorf', schalkenburg: 'Schalkenburg' },
  // Ort, Stufe, Menschen: frei geschätzt. Dass hier damals Menschen lebten, zeigen viele Funde. Wie ihre Dörfer hießen, weiß niemand, darum stehen hier die Namen von heute.
  burgen: [['dieskau', 2, 360], ['querfurt', 1, 150], ['naumburg', 1, 170], ['halle', 0, 110], ['seeburg', 0, 90], ['magdeburg', 1, 170], ['bernburg', 1, 160], ['koethen', 0, 100], ['zerbst', 1, 140], ['quedlinburg', 1, 170], ['halberstadt', 1, 160], ['aschersleben', 0, 100], ['eisleben', 2, 400], ['schalkenburg', 1, 130], ['stendal', 1, 170], ['salzwedel', 1, 150], ['osterburg', 1, 140], ['tangermuende', 0, 90], ['gardelegen', 0, 80]],
  doerfer: [['Burgliebenau', 70], ['Kröllwitz', 60], ['Brachwitz', 70], ['Kloschwitz', 60], ['Uichteritz', 60], ['Balgstädt', 60], ['Wennungen', 70], ['Memleben', 55], ['Gerbitz', 60], ['Werkleitz', 65], ['Randau', 55], ['Chörau', 60], ['Rodleben', 55], ['Pratau', 55], ['Gröningen', 65], ['Wegeleben', 60], ['Hecklingen', 60], ['Freckleben', 60], ['Hadmersleben', 60], ['Edersleben', 55], ['Hillersleben', 60], ['Walsleben', 55], ['Dambeck', 55], ['Uenglingen', 55], ['Wernstedt', 55], ['Bülstringen', 55]],
};
/** Der Berg, auf dem 1999 die Himmelsscheibe gefunden wurde */
export const QUELLE = { name: 'Mittelberg', lon: 11.52, lat: 51.2839 };
/** Hier bauen nach 1600 die neuen Herren */
export const FELSEN = 'freyburg';
/** Heutige Städte, die neue Weiler bekommen können (zusätzlich zu namen.js) */
export const STAEDTE = ['merseburg', 'weissenfels', 'zeitz', 'calbe', 'egeln', 'oschersleben', 'dessau', 'wittenberg', 'sangerhausen', 'havelberg', 'seehausen', 'kalbe', 'burg', 'hettstedt', 'stassfurt', 'aken'];
/** Falls in der Nähe kein Ort von heute mehr frei ist */
export const NAMEN = [['Erlen', 'Birken', 'Otter', 'Biber', 'Kranich', 'Schilf', 'Weiden', 'Hasel', 'Eichen', 'Linden', 'Reiher', 'Dachs', 'Falken', 'Sonnen', 'Stern', 'Mond', 'Lehm', 'Stein', 'Schlehen', 'Honig'], ['hof', 'furt', 'bach', 'grund', 'bühl']];

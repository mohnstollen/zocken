// Inhalte fürs Mittelalter in Sachsen-Anhalt: Gebiete, Startorte, Erzfunde, Dorfnamen
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Erzstift Magdeburg', orte: ['magdeburg', 'schoenebeck', 'calbe', 'burg', 'stassfurt', 'haldensleben', 'wolmirstedt', 'hillersleben', 'wanzleben', 'egeln', 'oschersleben', 'koennern', 'wettin', 'loebejuen', 'petersberg', 'halle', 'eisleben', 'mansfeld'], schild: [11.47, 52.17], text: 'Dein Kernland: Magdeburg, die fruchtbare Börde und Halle mit seinen Salzbrunnen. Die Bürger hätten am liebsten gar keinen Herrn.' },
  { name: 'Harz und Halberstadt', orte: ['halberstadt', 'quedlinburg', 'wernigerode', 'aschersleben', 'blankenburg', 'ballenstedt', 'gernrode', 'falkenstein', 'ilsenburg', 'huysburg', 'hamersleben', 'stolberg', 'brocken'], schild: [10.98, 51.72], text: 'Ein Bischof in Halberstadt, eine Äbtissin in Quedlinburg und Grafen auf jedem zweiten Berg. In den Wäldern steckt Eisen und Silber.', art: 'Ein Vertrag mit dem Bischof und den Grafen am Harz' },
  { name: 'Anhalt und Wittenberg', orte: ['koethen', 'bernburg', 'zerbst', 'dessau', 'coswig', 'rosslau', 'wittenberg', 'zoerbig', 'leitzkau', [12.33, 51.64], [12.95, 51.78]], schild: [12.35, 51.75], text: 'Hier herrschen die Askanier, die Nachfahren von Albrecht dem Bären. Auf dem Fläming siedeln Bauern aus Flandern.', art: 'Ein Bündnis mit den Askaniern' },
  { name: 'Saale und Unstrut', orte: ['merseburg', 'naumburg', 'zeitz', 'weissenfels', 'freyburg', 'querfurt', 'muecheln', 'eckartsberga', 'landsberg', 'allstedt', 'sangerhausen', 'kelbra', 'pforta', 'memleben'], schild: [11.72, 51.26], text: 'Zwei Bischöfe, viele Burgen und der beste Wein weit und breit. Die Via Regia führt mitten hindurch.', art: 'Ein Bündnis mit den Bischöfen an der Saale' },
  { name: 'Altmark', orte: ['stendal', 'salzwedel', 'gardelegen', 'tangermuende', 'osterburg', 'seehausen', 'havelberg', 'werben', 'kalbe', 'jerichow', 'arendsee', 'diesdorf'], schild: [11.5, 52.68], text: 'Das Land der Markgrafen von Brandenburg. Steine gibt es hier kaum, darum baut man mit Ziegeln.', art: 'Ein Vertrag mit den Markgrafen von Brandenburg' },
];
export const START = {
  // Ort, Stufe, Menschen: grobe Schätzungen, genaue Zahlen gibt es für 1200 nicht
  orte: [['magdeburg', 2, 4800], ['halle', 2, 2800], ['burg', 1, 800], ['haldensleben', 1, 500], ['eisleben', 1, 600], ['schoenebeck', 0, 280], ['calbe', 0, 260], ['stassfurt', 0, 260], ['wolmirstedt', 0, 220], ['wanzleben', 0, 240], ['egeln', 0, 220], ['oschersleben', 0, 220], ['koennern', 0, 220], ['wettin', 0, 200], ['loebejuen', 0, 220], ['mansfeld', 0, 240],
    ['halberstadt', 2, 2200], ['quedlinburg', 2, 1900], ['aschersleben', 1, 700], ['wernigerode', 0, 260], ['blankenburg', 0, 240], ['stolberg', 0, 260],
    ['zerbst', 1, 900], ['bernburg', 1, 600], ['koethen', 1, 500], ['dessau', 0, 260], ['coswig', 0, 200], ['rosslau', 0, 160], ['wittenberg', 0, 260], ['zoerbig', 0, 220],
    ['naumburg', 2, 1900], ['merseburg', 2, 1700], ['zeitz', 1, 900], ['weissenfels', 1, 500], ['sangerhausen', 1, 700], ['freyburg', 0, 240], ['querfurt', 0, 260], ['muecheln', 0, 200], ['eckartsberga', 0, 180], ['landsberg', 0, 200], ['allstedt', 0, 240], ['kelbra', 0, 200],
    ['stendal', 2, 1800], ['salzwedel', 2, 1500], ['gardelegen', 1, 700], ['tangermuende', 1, 500], ['werben', 1, 400], ['osterburg', 0, 260], ['seehausen', 0, 260], ['havelberg', 0, 300], ['kalbe', 0, 200]],
  doerfer: [['Ottersleben', 11.555, 52.085, 220], ['Ammendorf', 12.005, 51.427, 200]], kloester: ['petersberg', 'hillersleben', 'ballenstedt', 'gernrode', 'ilsenburg', 'huysburg', 'hamersleben', 'leitzkau', 'pforta', 'memleben', 'jerichow', 'arendsee', 'diesdorf'],
  burgen: ['falkenstein'],
};
export const ERZ = [
  { id: 'hettstedt', name: 'Hettstedt', was: 'Kupfer', lon: 11.487, lat: 51.645, ertrag: 36, text: 'Der Sage nach fanden die Bergleute Nappian und Neucke hier 1199 das erste Kupfererz. Aus dem schwarzen Schiefer holte man fast 800 Jahre lang Kupfer und Silber, bis 1990.' },
  { id: 'wimmelburg', name: 'Wimmelburg', was: 'Kupfer', lon: 11.487, lat: 51.515, ertrag: 32, text: 'Die Schicht mit dem Erz ist nur etwa so hoch wie deine Hand lang ist. Darum mussten die Bergleute im Liegen hacken.' },
  { id: 'sangerhausen', name: 'Sangerhausen', was: 'Kupfer', lon: 11.245, lat: 51.515, ertrag: 32, text: 'Auch bei Sangerhausen steckt Kupferschiefer im Berg. Im Röhrigschacht in Wettelrode kannst du heute mit dem Förderkorb 283 Meter tief fahren.' },
  { id: 'harzgerode', name: 'Harzgerode', was: 'Silber', lon: 11.1, lat: 51.645, ertrag: 36, text: 'Ein Ortsteil von Harzgerode heißt bis heute Silberhütte. Schon 993 durfte man hier eigene Münzen prägen.' },
  { id: 'stolberg', name: 'Stolberg', was: 'Silber', lon: 10.985, lat: 51.61, ertrag: 34, text: 'Stolberg entstand um das Jahr 1000 als Siedlung von Bergleuten. Eisen, Kupfer, Silber und sogar etwas Gold holten sie aus dem Berg.' },
  { id: 'elbingerode', name: 'Elbingerode', was: 'Eisen', lon: 10.81, lat: 51.77, ertrag: 28, text: 'An der Bode rauchten viele Eisenhütten. Das Erz lag dicht unter dem Waldboden.' },
  { id: 'thale', name: 'Thale', was: 'Eisen', lon: 11.02, lat: 51.735, ertrag: 24, text: 'Eine Eisenhütte ist hier erst 1445 belegt. Viel später entstand daraus das große Hüttenwerk.' },
];
/** Typische Dorfnamen: im Wald nach dem Roden benannt, im offenen Land älter klingend */
export const NAMEN = {
  wald: [['Harz', 'Ried', 'Wolfs', 'Abbe', 'Günters', 'Friedrichs', 'Hassel', 'Wieder', 'Elber', 'Sieges', 'Alten', 'Neuen', 'Birken', 'Eichen', 'Dietrichs', 'Königs', 'Bären', 'Gersten', 'Almers', 'Volkmars'], ['rode', 'hagen', 'walde', 'berg', 'dorf']],
  offen: [['Otters', 'Eils', 'Groß', 'Klein', 'Nieder', 'Hohen', 'Irx', 'Erx', 'Hunder', 'Wolmers', 'Ellen', 'Hakens', 'Wester', 'Oster', 'Uhrs', 'Ebers', 'Günthers', 'Hadmers', 'Alve', 'Gers'], ['leben', 'stedt', 'dorf', 'hausen', 'burg']],
};

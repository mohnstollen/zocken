// Inhalte fürs Mittelalter in Berlin: Gebiete, Startorte, Dorfnamen
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Land an der Spree', orte: ['mitte', 'spandau', 'charlottenburg', 'wedding', 'staaken', 'stralau', 'schoeneberg', 'tempelhof', 'wilmersdorf', 'schmargendorf', 'reinickendorf', 'pankow', 'lichtenberg', 'weissensee', 'tiergarten', 'kreuzberg', 'siemensstadt', 'westend', 'falkenhagenerfeld', [13.44, 52.50]], schild: [13.35, 52.51], text: 'Dein Kernland von Spandau bis Berlin. In der Mitte fließt die Spree, und an ihrer schmalsten Stelle wollen alle hinüber.' },
  { name: 'Barnim', orte: ['luebars', 'wittenau', 'rosenthal', 'blankenfelde', 'buchholz', 'blankenburg', 'karow', 'buch', 'heinersdorf', 'malchow', 'wartenberg', 'falkenberg', 'hohenschoenhausen', 'marzahn', 'niederschoenhausen', 'hellersdorf', 'maerkisches'], schild: [13.47, 52.6], text: 'Gutes Land auf der Höhe im Norden. Hier lassen sich viele Siedler nieder, jeder Hof bekommt gleich große Felder.', art: 'Ein Vertrag mit den Herren auf dem Barnim' },
  { name: 'Teltow', orte: ['neukoelln', 'britz', 'buckow', 'rudow', 'mariendorf', 'marienfelde', 'lichtenrade', 'steglitz', 'lichterfelde', 'lankwitz', 'dahlem', 'zehlendorf', 'gropiusstadt'], schild: [13.37, 52.435], text: 'Die Höhe im Süden mit ihren vielen Teichen. Auch die Ritter vom Templerorden haben hier Dörfer, darum heißt eines Marienfelde und eines Mariendorf.', art: 'Ein Vertrag mit den Templern' },
  { name: 'Köpenick', orte: ['koepenick', 'schmoeckwitz', 'rahnsdorf', 'altglienicke', 'bohnsdorf', 'friedrichsfelde', 'biesdorf', 'kaulsdorf', 'mahlsdorf', 'karlshorst', 'adlershof', 'friedrichshagen', 'mueggelheim', 'gruenau'], schild: [13.63, 52.42], text: 'Die alte Burg auf der Insel. Die Markgrafen aus Meißen und aus Brandenburg streiten sich seit Jahren darum.', art: 'Ein Friede mit dem Markgrafen von Meißen' },
  { name: 'Havelseen', orte: ['gatow', 'kladow', 'wannsee', 'heiligensee', 'tegel', 'hermsdorf', 'frohnau', 'grunewald', 'schildhorn', 'pfaueninsel', 'eiskeller', [13.235, 52.56]], schild: [13.17, 52.46], text: 'Wald, Wasser und fast nur Fischer. Viele Dörfer hier gehören den Nonnen von Spandau.', art: 'Ein Vertrag mit den Nonnen von Spandau' },
];
export const START = {
  // Ort, Stufe, Menschen: frei geschätzt, genaue Zahlen gibt es für 1240 nicht
  orte: [['mitte', 1, 900], ['spandau', 2, 1100], ['charlottenburg', 0, 170], ['wedding', 0, 160], ['staaken', 0, 180], ['stralau', 0, 170], ['schoeneberg', 0, 220], ['tempelhof', 0, 240], ['wilmersdorf', 0, 180], ['reinickendorf', 0, 200], ['pankow', 0, 240], ['lichtenberg', 0, 220], ['weissensee', 0, 200],
    ['luebars', 0, 220], ['rosenthal', 0, 200], ['blankenfelde', 0, 200], ['buchholz', 0, 240], ['blankenburg', 0, 220], ['karow', 0, 200], ['buch', 0, 180], ['malchow', 0, 200], ['wartenberg', 0, 200], ['hohenschoenhausen', 0, 220], ['marzahn', 1, 420],
    ['neukoelln', 0, 180], ['britz', 0, 240], ['buckow', 0, 220], ['rudow', 0, 220], ['mariendorf', 0, 240], ['marienfelde', 0, 240], ['lichtenrade', 0, 200], ['steglitz', 0, 200], ['lichterfelde', 0, 200], ['lankwitz', 0, 220], ['dahlem', 0, 180], ['zehlendorf', 1, 420],
    ['koepenick', 2, 900], ['schmoeckwitz', 0, 160], ['rahnsdorf', 0, 160], ['altglienicke', 0, 180], ['bohnsdorf', 0, 180], ['friedrichsfelde', 0, 220], ['biesdorf', 0, 200], ['kaulsdorf', 0, 200], ['mahlsdorf', 0, 220],
    ['gatow', 0, 180], ['kladow', 0, 180], ['wannsee', 0, 160], ['heiligensee', 0, 180], ['tegel', 1, 400], ['hermsdorf', 0, 180]],
  doerfer: [], kloester: ['nonnen'],
};
/** Silber und Erz gibt es in Berlin nicht, jedenfalls nicht im Boden */
export const ERZ = [];
/** Typische Dorfnamen: im Wald nach dem Roden benannt, im offenen Land oft nach dem Mann, der die Siedler anführte */
export const NAMEN = {
  wald: [['Schön', 'Grün', 'Blumen', 'Fürsten', 'Birken', 'Hohen', 'Neuen', 'Alten', 'Krummen', 'Buchen', 'Eichen', 'Wolfs', 'Linden', 'Kiefern', 'Hirsch', 'Kranich', 'Fuchs', 'Mönch', 'Biber', 'Ritter'], ['walde', 'hagen', 'berg', 'horst', 'heide']],
  offen: [['Peters', 'Hermers', 'Arnims', 'Gers', 'Rudolfs', 'Dieters', 'Otters', 'Jakobs', 'Ditmanns', 'Konrads', 'Ahrens', 'Ludwigs', 'Gisels', 'Herings', 'Kuners', 'Symeons', 'Wilhelms', 'Rixens', 'Marsils', 'Bertrams'], ['dorf', 'felde', 'hof']],
};

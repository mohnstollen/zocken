// Inhalte fürs Mittelalter in Mecklenburg und Vorpommern: Gebiete, Startorte, Dorfnamen
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Rostock und Mecklenburg', orte: ['rostock', 'warnemuende', 'wismar', 'poel', 'mecklenburg', 'doberan', 'neubukow', 'kroepelin', 'neukloster', 'warin', 'brueel', 'sternberg', 'grevesmuehlen', 'kluetz', 'schoenberg', 'rehna', 'gadebusch', 'buetzow', 'schwaan', 'laage', 'tessin', 'gnoien', 'marlow', 'suelze', 'ribnitz'], schild: [11.95, 53.97], text: 'Dein Land an der Küste. Die Erde ist schwer und gut, und die Ostsee liegt vor der Tür.' },
  { name: 'Grafschaft Schwerin', orte: ['schwerin', 'crivitz', 'wittenburg', 'hagenow', 'boizenburg', 'zarrentin', 'neustadtglewe', 'grabow', 'doemitz', [11.08, 53.3], [11.5, 53.32]], schild: [11.25, 53.42], text: 'Ein Graf und ein Bischof teilen sich eine Stadt mitten im See. Im Süden beginnt der Sand.', art: 'Ein Vertrag mit dem Grafen von Schwerin' },
  { name: 'Land Werle', orte: ['guestrow', 'parchim', 'luebz', 'plau', 'goldberg', 'krakow', 'malchow', 'waren', 'roebel', 'teterow', 'malchin', 'stavenhagen', 'penzlin'], schild: [12.4, 53.62], text: 'Hügel, Buchen und mehr Seen, als man zählen kann. Im Süden sprechen noch viele Leute Slawisch.', art: 'Ein Bündnis unter Brüdern' },
  { name: 'Fürstentum Rügen', orte: ['stralsund', 'barth', 'franzburg', 'tribsees', 'grimmen', 'loitz', 'bergen', 'garz', 'ralswiek', 'arkona', 'hiddensee', [12.55, 54.42], [13.6, 54.36]], schild: [13.0, 54.22], text: 'Die Ranen sind jetzt Christen, und ihr Fürst gehört zum König von Dänemark. Am Strelasund wächst eine neue Stadt.', art: 'Ein Vertrag mit Fürst Wizlaw' },
  { name: 'Pommern und Stargard', orte: ['greifswald', 'eldena', 'demmin', 'dargun', 'guetzkow', 'jarmen', 'anklam', 'wolgast', 'lassan', 'usedom', 'ueckermuende', 'torgelow', 'pasewalk', 'loecknitz', 'penkun', 'strasburg', 'treptow', 'friedland', 'neubrandenburg', 'stargard', 'woldegk', 'feldberg', 'wesenberg', 'mirow', [13.06, 53.38]], schild: [13.62, 53.72], text: 'Das Land zwischen Peene, Haff und den Seen bei Stargard. Drei Fürsten hätten es gern.', art: 'Ein Vertrag mit Pommern und Brandenburg' },
];
export const START = {
  // Ort, Stufe, Menschen: grobe Schätzungen, genaue Zahlen gibt es für 1218 nicht
  orte: [['rostock', 1, 2000], ['gadebusch', 1, 560], ['wismar', 0, 290], ['grevesmuehlen', 1, 460], ['doberan', 0, 250], ['mecklenburg', 0, 250], ['buetzow', 1, 420], ['kroepelin', 0, 220], ['neubukow', 0, 200], ['warnemuende', 0, 160], ['poel', 0, 180], ['kluetz', 0, 230], ['schoenberg', 0, 210], ['rehna', 0, 190], ['schwaan', 0, 220], ['laage', 0, 200], ['tessin', 0, 190], ['gnoien', 0, 210], ['marlow', 0, 220], ['suelze', 0, 200], ['ribnitz', 1, 400], ['sternberg', 0, 240], ['brueel', 0, 180], ['warin', 0, 190],
    ['schwerin', 2, 1500], ['wittenburg', 1, 450], ['boizenburg', 1, 500], ['hagenow', 0, 220], ['crivitz', 0, 200], ['zarrentin', 0, 180], ['neustadtglewe', 1, 350], ['grabow', 1, 380], ['doemitz', 0, 240],
    ['guestrow', 1, 900], ['parchim', 1, 800], ['plau', 1, 400], ['luebz', 0, 220], ['goldberg', 0, 240], ['krakow', 0, 200], ['malchow', 1, 350], ['waren', 0, 260], ['roebel', 1, 450], ['teterow', 0, 260], ['malchin', 1, 450], ['stavenhagen', 0, 230], ['penzlin', 0, 240],
    ['stralsund', 1, 900], ['barth', 0, 280], ['franzburg', 0, 160], ['tribsees', 0, 260], ['grimmen', 0, 200], ['loitz', 0, 240], ['bergen', 0, 300], ['garz', 0, 280], ['ralswiek', 0, 160], ['hiddensee', 0, 120], ['arkona', 0, 120],
    ['greifswald', 1, 700], ['demmin', 2, 1500], ['anklam', 1, 700], ['wolgast', 1, 900], ['usedom', 1, 500], ['lassan', 0, 200], ['ueckermuende', 1, 400], ['torgelow', 0, 180], ['pasewalk', 1, 900], ['loecknitz', 0, 200], ['penkun', 0, 220], ['strasburg', 0, 260], ['treptow', 1, 450], ['friedland', 1, 450], ['neubrandenburg', 1, 500], ['stargard', 0, 280], ['woldegk', 0, 240], ['feldberg', 0, 160], ['wesenberg', 0, 200], ['mirow', 0, 160], ['guetzkow', 0, 260], ['jarmen', 0, 160]],
  doerfer: [['Parkentin', 11.985, 54.072, 190], ['Cammin', 12.35, 53.99, 180], ['Kavelstorf', 12.18, 53.99, 190], ['Hohenkirchen', 11.3, 53.925, 180]], kloester: ['neukloster', 'dargun', 'eldena'],
};
/** Erz, das sich lohnt, gibt es hier nicht */
export const ERZ = [];
/** Typische Dorfnamen: -hagen für Dörfer, die man in den Wald schlug, sonst oft nach dem Mann, der die Siedler anführte */
export const NAMEN = {
  wald: [['Diedrichs', 'Johannis', 'Evers', 'Lüders', 'Bartels', 'Volkens', 'Hinrichs', 'Wilms', 'Gerds', 'Klaus', 'Reimers', 'Buchen', 'Eichen', 'Hirsch', 'Wolfs', 'Kranich', 'Roggen', 'Hohen', 'Langen', 'Mönch'], ['hagen', 'rade', 'horst', 'wohld']],
  offen: [['Ludwigs', 'Petschows', 'Martens', 'Jürgens', 'Harms', 'Hansens', 'Carls', 'Bernds', 'Arends', 'Karstens', 'Friedrichs', 'Lütten', 'Groten', 'Gaarzen', 'Steffens', 'Peters', 'Heins', 'Detmers', 'Albrechts', 'Strand'], ['dorf', 'felde', 'hof']],
};

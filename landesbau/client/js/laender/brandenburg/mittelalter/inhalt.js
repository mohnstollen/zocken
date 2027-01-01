// Inhalte fürs Mittelalter in Brandenburg: Gebiete, Startorte, Dorfnamen
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Havelland und Zauche', orte: ['brandenburg', 'pritzerbe', 'rathenow', 'rhinow', 'friesack', 'nauen', 'spandau', 'potsdam', 'ketzin', 'werder', 'lehnin', 'ziesar', 'beelitz', 'belzig', 'rabenstein', 'treuenbrietzen'], schild: [12.72, 52.4], text: 'Dein Kernland rund um die Stadt Brandenburg. Überall ist Wasser, und wo keines ist, ist Sand.' },
  { name: 'Teltow und Barnim', orte: ['berlin', 'koepenick', 'teltow', 'mittenwalde', 'trebbin', 'luckenwalde', 'jueterbog', 'zinna', 'baruth', 'bernau', 'biesenthal', 'altlandsberg', 'strausberg', 'ruedersdorf', 'oranienburg', [13.5, 52.3]], schild: [13.6, 52.33], text: 'Viel Wald und viele Herren, die alle etwas davon haben wollen. An einer Furt durch die Spree wohnen Händler in zwei kleinen Orten.', art: 'Ein Vertrag mit Meißen und Magdeburg' },
  { name: 'Prignitz und Ruppin', orte: ['perleberg', 'pritzwalk', 'kyritz', 'wittstock', 'lenzen', 'wittenberge', 'putlitz', 'meyenburg', 'plattenburg', 'heiligengrabe', 'neuruppin', 'altruppin', 'wusterhausen', 'fehrbellin', 'gransee', 'fuerstenberg', [13.1, 53.1]], schild: [12.25, 53.07], text: 'Hier sitzen stolze Adlige wie die Herren von Putlitz und die Grafen von Ruppin. Durch das Land führt die Straße nach Hamburg.', art: 'Ein Bündnis mit den Herren im Nordwesten' },
  { name: 'Uckermark', orte: ['prenzlau', 'angermuende', 'templin', 'schwedt', 'vierraden', 'gartz', 'lychen', 'zehdenick', 'himmelpfort', 'oderberg', 'eberswalde', 'chorin', 'freienwalde', [13.55, 53.1]], schild: [13.85, 53.16], text: 'Schwerer, fruchtbarer Boden zwischen vielen Seen. Noch gehört das Land den Herzögen von Pommern.', art: 'Ein Vertrag mit den Herzögen von Pommern' },
  { name: 'Oder und Lausitz', orte: ['frankfurt', 'lebus', 'seelow', 'wriezen', 'muencheberg', 'fuerstenwalde', 'beeskow', 'storkow', 'muellrose', 'eisenhuettenstadt', 'neuzelle', 'guben', 'cottbus', 'peitz', 'forst', 'spremberg', 'luebben', 'luebbenau', 'luckau', 'calau', 'finsterwalde', 'senftenberg', 'doberlug', 'dahme', 'herzberg', 'elsterwerda', 'liebenwerda', 'muehlberg'], schild: [14.1, 52.0], text: 'Burgen an der Oder, Sorben im Spreewald und reiche Märkte an der Straße nach Leipzig.', art: 'Ein Vertrag mit den Herren an Oder und Neiße' },
];
export const START = {
  // Ort, Stufe, Menschen: grobe Schätzungen, genaue Zahlen gibt es für 1225 nicht
  orte: [['brandenburg', 2, 3000], ['spandau', 1, 800], ['treuenbrietzen', 1, 650], ['rathenow', 1, 450], ['nauen', 0, 280], ['potsdam', 1, 400], ['belzig', 0, 260], ['beelitz', 0, 260], ['ziesar', 1, 420], ['pritzerbe', 0, 200], ['ketzin', 0, 200], ['friesack', 0, 200], ['rhinow', 0, 180], ['werder', 0, 160],
    ['jueterbog', 1, 900], ['berlin', 1, 500], ['koepenick', 0, 260], ['mittenwalde', 0, 240], ['trebbin', 0, 220], ['luckenwalde', 0, 180], ['baruth', 0, 160], ['bernau', 0, 240], ['biesenthal', 0, 180], ['altlandsberg', 0, 180], ['strausberg', 1, 400], ['oranienburg', 0, 180],
    ['perleberg', 1, 600], ['pritzwalk', 0, 280], ['kyritz', 1, 500], ['wittstock', 1, 600], ['lenzen', 1, 400], ['putlitz', 0, 220], ['wittenberge', 0, 160], ['meyenburg', 0, 160], ['neuruppin', 1, 600], ['altruppin', 0, 220], ['wusterhausen', 0, 260], ['fehrbellin', 0, 180], ['gransee', 0, 240],
    ['prenzlau', 2, 1900], ['angermuende', 1, 500], ['templin', 1, 450], ['schwedt', 0, 220], ['gartz', 1, 450], ['lychen', 0, 200], ['zehdenick', 0, 220], ['oderberg', 0, 240], ['eberswalde', 0, 240], ['freienwalde', 0, 180],
    ['frankfurt', 1, 700], ['lebus', 0, 300], ['seelow', 0, 180], ['wriezen', 0, 240], ['muencheberg', 1, 450], ['fuerstenwalde', 1, 400], ['beeskow', 0, 260], ['storkow', 0, 200], ['guben', 1, 800], ['cottbus', 1, 900], ['luckau', 1, 800], ['luebben', 0, 300], ['calau', 0, 260], ['spremberg', 0, 220], ['forst', 0, 200], ['peitz', 0, 180], ['finsterwalde', 0, 200], ['senftenberg', 0, 200], ['doberlug', 0, 240], ['dahme', 1, 400], ['herzberg', 1, 400], ['liebenwerda', 0, 200], ['muehlberg', 0, 240]],
  doerfer: [['Bagow', 12.72, 52.455, 190], ['Ribbeck', 12.757, 52.617, 170], ['Groß Kreutz', 12.78, 52.40, 190], ['Niemegk', 12.69, 52.075, 220], ['Fahrland', 13.02, 52.468, 170]], kloester: ['lehnin', 'zinna'],
  burgen: ['rabenstein'],
};
/** Erz, das sich lohnt, gibt es in der Mark nicht */
export const ERZ = [];
/** Typische Dorfnamen: im Wald nach dem Roden benannt, im offenen Land oft nach dem Mann, der die Siedler anführte */
export const NAMEN = {
  wald: [['Schön', 'Grün', 'Blumen', 'Fürsten', 'Lichten', 'Hohen', 'Neuen', 'Alten', 'Krummen', 'Buchen', 'Eichen', 'Birken', 'Linden', 'Wolfs', 'Hirsch', 'Kranich', 'Falken', 'Mönch', 'Bären', 'Ritter'], ['walde', 'hagen', 'berg', 'horst', 'heide']],
  offen: [['Wilmers', 'Peters', 'Hermers', 'Arnims', 'Gers', 'Rudolfs', 'Dieters', 'Heiners', 'Jakobs', 'Ditmanns', 'Wustrows', 'Ahrens', 'Ludwigs', 'Seges', 'Herings', 'Kuners', 'Tempels', 'Reinickens', 'Rixens', 'Zehlen'], ['dorf', 'felde', 'hof']],
};

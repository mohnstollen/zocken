// Inhalte fürs Mittelalter in Thüringen: Gebiete, Startorte, Erzfunde, Dorfnamen
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Landgrafschaft', orte: ['eisenach', 'creuzburg', 'treffurt', 'gotha', 'erfurt', 'arnstadt', 'ilmenau', 'langensalza', 'muehlhausen', 'volkenroda', 'weissensee', 'soemmerda', 'koelleda', 'reinhardsbrunn', 'georgenthal', 'ohrdruf', 'waltershausen', 'ruhla', 'tambach'], schild: [10.68, 51.08], text: 'Dein Kernland zwischen Wartburg und Unstrut. Erfurt gehört eigentlich dem Erzbischof von Mainz, hält aber gern seine eigene Meinung hoch.' },
  { name: 'Saaletal', orte: ['weimar', 'jena', 'apolda', 'camburg', 'dornburg', 'buttstaedt', 'badberka', 'kahla', 'orlamuende', 'rudolstadt', 'saalfeld', 'poessneck', 'neustadtorla', 'badblankenburg', 'paulinzella', 'stadtroda', 'buergel', 'ranis', 'neuhaus'], schild: [11.45, 50.83], text: 'Grafen in Weimar, Orlamünde und Schwarzburg teilen sich das Land. An den Hängen der Saale wächst Wein.', art: 'Ein Vertrag mit den Grafen an der Saale' },
  { name: 'Nordthüringen', orte: ['nordhausen', 'heiligenstadt', 'sondershausen', 'frankenhausen', 'artern', 'bleicherode', 'leinefelde', 'hanstein', 'kyffhaeuser', 'oldisleben', 'bischofferode'], schild: [10.62, 51.42], text: 'Eichsfeld, Goldene Aue und der Kyffhäuser mit seiner Reichsburg. Aus den Quellen bei Frankenhausen kommt Salz.', art: 'Ein Bündnis mit dem Norden' },
  { name: 'Osterland und Vogtland', orte: ['altenburg', 'schmoelln', 'meuselwitz', 'ronneburg', 'gera', 'eisenberg', 'hermsdorf', 'weida', 'mildenfurth', 'greiz', 'zeulenroda', 'schleiz', 'lobenstein', 'moedlareuth'], schild: [12.03, 50.8], text: 'Altenburg gehört dem König, das Vogtland seinen Vögten. Hier sprechen viele Menschen noch Slawisch.', art: 'Ein Bündnis mit dem König und den Vögten' },
  { name: 'Henneberger Land', orte: ['meiningen', 'schmalkalden', 'steinbach', 'wasungen', 'themar', 'vessra', 'hildburghausen', 'schleusingen', 'suhl', 'zellamehlis', 'oberhof', 'eisfeld', 'sonneberg', 'lauscha', 'badsalzungen', 'vacha', 'geisa', 'steinsburg', [10.75, 50.3]], schild: [10.42, 50.57], text: 'Das Land südlich vom Rennsteig. In den Bergen steckt Eisen, und in Salzungen kocht man Salz.', art: 'Ein Vertrag mit den Grafen von Henneberg' },
];
export const START = {
  // Ort, Stufe, Menschen: grobe Schätzungen, genaue Zahlen gibt es für 1200 nicht
  orte: [['erfurt', 2, 4600], ['eisenach', 2, 2000], ['gotha', 1, 800], ['muehlhausen', 1, 1100], ['langensalza', 1, 500], ['weissensee', 1, 500], ['creuzburg', 0, 260], ['arnstadt', 1, 600], ['koelleda', 0, 260], ['ohrdruf', 0, 220], ['treffurt', 0, 240],
    ['weimar', 0, 280], ['jena', 0, 260], ['apolda', 0, 220], ['camburg', 0, 220], ['dornburg', 0, 180], ['orlamuende', 1, 450], ['rudolstadt', 0, 240], ['saalfeld', 1, 900], ['kahla', 0, 240], ['buttstaedt', 0, 240],
    ['nordhausen', 2, 2000], ['heiligenstadt', 1, 700], ['sondershausen', 0, 240], ['frankenhausen', 1, 600], ['artern', 0, 260],
    ['altenburg', 2, 1900], ['schmoelln', 0, 260], ['gera', 1, 500], ['weida', 1, 600],
    ['meiningen', 1, 700], ['schmalkalden', 1, 900], ['badsalzungen', 1, 500], ['vacha', 1, 500], ['wasungen', 0, 260], ['themar', 0, 200], ['eisfeld', 0, 240], ['sonneberg', 0, 200], ['geisa', 0, 200]],
  doerfer: [['Goldbach', 10.66, 51.0, 220], ['Vieselbach', 11.14, 51.0, 200]], kloester: ['reinhardsbrunn', 'georgenthal', 'volkenroda', 'paulinzella', 'buergel', 'mildenfurth', 'vessra', 'oldisleben'],
  burgen: ['wartburg', 'gleichen', 'kyffhaeuser', 'hanstein', 'ranis'],
};
export const ERZ = [
  { id: 'ilmenau', name: 'Ilmenau', was: 'Silber', lon: 10.914, lat: 50.687, ertrag: 34, text: 'Bei Ilmenau grub man Jahrhunderte lang nach Silber und Kupfer. 1739 brach ein Damm, das Wasser überflutete die Stollen. Später versuchte es der Dichter Goethe als Minister noch einmal, ohne Erfolg.' },
  { id: 'ruhla', name: 'Ruhla', was: 'Eisen', lon: 10.367, lat: 50.892, ertrag: 24, text: 'Die Leute von Ruhla waren Bergleute, Köhler und Schmiede zugleich. Hier spielt auch die Sage vom Schmied, der den Landgrafen hart machte.' },
  { id: 'saalfeld', name: 'Saalfeld', was: 'Silber', lon: 11.335, lat: 50.635, ertrag: 36, text: 'In den Bergen bei Saalfeld wurde seit dem 13. Jahrhundert nach Silber und Kupfer gegraben. Aus einem alten Bergwerk entstanden viel später die Feengrotten.' },
  { id: 'stahlberg', name: 'Stahlberg', was: 'Eisen', lon: 10.5, lat: 50.765, ertrag: 30, text: 'Mit dem Eisen aus den Bergen bei Schmalkalden schmiedete man Messer, Sägen und Ahlen, die man in halb Europa kannte.' },
  { id: 'suhl', name: 'Suhl', was: 'Eisen', lon: 10.692, lat: 50.61, ertrag: 26, text: 'Mit Eisen fing in Suhl alles an. Später baute man hier Rüstungen und Gewehre für viele Länder.' },
  { id: 'goldlauter', name: 'Goldlauter', was: 'Silber', lon: 10.734, lat: 50.66, ertrag: 32, text: 'In Wirklichkeit fand man dieses Silber erst im 16. Jahrhundert.' },
  { id: 'steinheid', name: 'Steinheid', was: 'Gold', lon: 11.083, lat: 50.467, ertrag: 42, text: 'Bei Steinheid gab es wirklich Goldbergwerke. 1430 wurden sie im Krieg geplündert.' },
];
/** Typische Dorfnamen: im Wald nach den Gründern benannt, im offenen Land älter klingend */
export const NAMEN = {
  wald: [['Hermanns', 'Dittmanns', 'Katzen', 'Eckers', 'Walters', 'Ebers', 'Reinholds', 'Ottos', 'Bertels', 'Meusel', 'Arns', 'Gerolds', 'Ruperts', 'Gers', 'Friedrichs', 'Rudels', 'Heiners', 'Albrechts', 'Winters', 'Lichten'], ['dorf', 'bach', 'hain', 'berg', 'feld']],
  offen: [['Burk', 'Wolfs', 'Hohen', 'Neuen', 'Groß', 'Ottern', 'Frohn', 'Oster', 'Wester', 'Schaf', 'Mittel', 'Rein', 'Günters', 'Wenigen', 'Kirch', 'Linden', 'Erlen', 'Brunn', 'Sieben', 'Langen'], ['hausen', 'dorf', 'heim', 'felden', 'roda']],
};

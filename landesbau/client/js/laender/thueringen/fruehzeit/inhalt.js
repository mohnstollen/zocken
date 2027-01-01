// Inhalte für die Frühzeit in Thüringen: Landschaften, Startorte, das Opfermoor, Namen für neue Weiler
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste. Genaue Grenzen kennt niemand, die Namen sind von heute. */
export const GEBIETE = [
  { name: 'Unstrutland', orte: ['tretenburg', 'hassleben', 'erfurt', 'soemmerda', 'weissensee', 'langensalza', 'muehlhausen', 'opfermoor', 'volkenroda', 'gotha', 'muehlberg', 'alteburg', 'koelleda', 'monraburg', 'hainich'], schild: [10.78, 51.14], text: 'Dein Land. Nirgends ist der Boden besser als hier, mitten im Königreich.' },
  { name: 'Saaleland', orte: ['weimar', 'ossmannstedt', 'apolda', 'buttstaedt', 'jenzig', 'jena', 'dornburg', 'camburg', 'kahla', 'rudolstadt', 'orlamuende', 'badberka', 'saalfeld', 'eisenberg', 'gera', 'altenburg', 'schmoelln', 'meuselwitz'], schild: [11.55, 50.9], text: 'Das Land an Ilm und Saale, bis hinüber zur Elster. Hier leben Leute, die Freunde bei den Goten haben.', art: 'Ein Bündnis mit den Leuten an der Saale' },
  { name: 'Nordland', orte: ['nordhausen', 'hasenburg', 'woebelsburg', 'frauenberg', 'sondershausen', 'frankenhausen', 'artern', 'oldisleben', 'bleicherode', 'leinefelde', 'heiligenstadt', 'kyffhaeuser'], schild: [10.72, 51.45], text: 'Das Land an Helme und Wipper, zwischen Harz und Hainleite. Später nennt man einen Teil davon Goldene Aue, weil dort so viel wächst.', art: 'Ein Bündnis mit den Leuten an Helme und Wipper' },
  { name: 'Werraland', orte: ['oechsen', 'vacha', 'badsalzungen', 'geisa', 'diesburg', 'dolmar', 'meiningen', 'wasungen', 'themar', 'steinsburg', 'hildburghausen', 'eisenach', 'creuzburg', 'treffurt', [10.75, 50.3]], schild: [10.35, 50.6], text: 'Das Land hinter dem großen Wald. Auf den Bergen liegen Wälle, die noch von den Kelten stammen.', art: 'Ein Bündnis mit den Leuten an der Werra' },
  { name: 'Der große Wald', orte: ['ruhla', 'friedrichroda', 'tambach', 'oberhof', 'suhl', 'zellamehlis', 'ilmenau', 'schleusingen', 'neuhaus', 'sonneberg', 'lauscha', 'lobenstein', 'schleiz', 'zeulenroda', 'greiz', 'badblankenburg', 'paulinzella', 'beerberg', 'moedlareuth', 'hohenwarte'], schild: [11.05, 50.58], text: 'Wie eine dunkle Wand steht das Gebirge im Süden. Hier wohnt fast niemand. Aber es gibt Honig, Wachs und Felle, und ein Pfad führt hinüber zu den Alamannen.', art: 'Zeidler ziehen in den Urwald' },
];
export const START = {
  namen: { erfurt: 'Dorf an der Gera' },
  // Ort, Stufe, Menschen: frei geschätzt. Die Wälle gab es, sie sind oft viel älter. Die Dörfer tragen heutige Namen aus der Gegend.
  burgen: [['tretenburg', 2, 360], ['alteburg', 1, 150], ['monraburg', 1, 140], ['erfurt', 0, 90], ['jenzig', 1, 170], ['ossmannstedt', 0, 100], ['frauenberg', 2, 400], ['hasenburg', 1, 160], ['woebelsburg', 1, 130], ['steinsburg', 1, 180], ['dolmar', 1, 160], ['diesburg', 1, 140], ['oechsen', 1, 150]],
  doerfer: [['Haßleben', 70], ['Walschleben', 70], ['Herbsleben', 60], ['Bösleben', 60], ['Hemleben', 55], ['Gispersleben', 80], ['Merxleben', 55], ['Isserstedt', 60], ['Wormstedt', 60], ['Weimar', 70], ['Rüxleben', 70], ['Pustleben', 60], ['Uthleben', 60], ['Sollstedt', 55], ['Ringleben', 55], ['Bretleben', 55], ['Dillstädt', 60], ['Wasungen', 60], ['Themar', 60], ['Gerstungen', 55]],
};
/** Der heilige See bei Niederdorla */
export const QUELLE = { name: 'Opfermoor', lon: 10.4453, lat: 51.1653 };
/** Hier lassen sich nach 531 die Franken nieder */
export const FELSEN = 'arnstadt';
/** Heutige Städte mit sehr altem Namen, die neue Weiler bekommen können (zusätzlich zu namen.js) */
export const STAEDTE = ['gotha', 'koelleda', 'rudolstadt', 'apolda', 'themar', 'wasungen', 'geisa', 'vacha', 'artern', 'kahla'];
/** Falls in der Nähe kein echter Name mehr frei ist */
export const NAMEN = [['Amals', 'Berths', 'Erms', 'Gunds', 'Herms', 'Irms', 'Rads', 'Sigs', 'Theuds', 'Walds', 'Wigs', 'Hugs', 'Gers', 'Ans', 'Alds', 'Frids', 'Ings', 'Ecks', 'Ulfs', 'Wolfs'], ['leben', 'leben', 'tedt', 'ungen', 'ingen']];

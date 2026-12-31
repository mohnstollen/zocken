// Inhalte fürs Mittelalter: Gebiete, Startorte, Erzfunde, Dorfnamen
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Mark Meißen', orte: ['meissen', 'dresden', 'grossenhain', 'riesa', 'strehla', 'altzella', 'doebeln', 'oschatz', 'dohna', 'freiberg', 'pirna', 'sebnitz', 'dippoldiswalde', 'altenberg', 'radeberg', 'moritzburg'], schild: [13.42, 51.1], text: 'Dein Kernland an der Elbe.' },
  { name: 'Osterland', orte: ['leipzig', 'grimma', 'wurzen', 'puechau', 'pegau', 'zwenkau', 'colditz', 'leisnig', 'rochlitz', 'geithain', 'delitzsch', 'eilenburg', 'dueben', 'torgau', 'belgern', 'borna'], schild: [12.62, 51.3], text: 'Fruchtbare Äcker und die Märkte von Leipzig. Hier kreuzen sich Via Regia und Via Imperii.', art: 'Ein Vertrag mit den Herren des Osterlands' },
  { name: 'Erzgebirge', orte: ['chemnitz', 'schellenberg', 'sayda', 'annaberg', 'marienberg', 'olbernhau', 'zschopau', 'seiffen', 'oberwiesenthal', 'aue', 'schneeberg', 'johanngeorgenstadt', 'mittweida', 'oelsnitz'], schild: [13.05, 50.7], text: 'Der alte Urwald Miriquidi. Karger Boden, aber viel Holz, und in den Bergen steckt Erz.', art: 'Siedler dürfen in den Wald ziehen' },
  { name: 'Pleißenland und Vogtland', orte: ['zwickau', 'plauen', 'reichenbach', 'werdau', 'crimmitschau', 'glauchau', 'meerane', 'auerbach', 'klingenthal', [12.52, 50.62]], schild: [12.36, 50.6], text: 'Das Pleißenland gehört dem König, das Vogtland seinen Vögten. Die Straße nach Süden führt hindurch.', art: 'Ein Bündnis mit dem König und den Vögten' },
  { name: 'Land Budissin', orte: ['bautzen', 'goerlitz', 'kamenz', 'loebau', 'zittau', 'herrnhut', 'hoyerswerda', 'weisswasser', 'niesky', 'muskau', 'bischofswerda'], schild: [14.6, 51.25], text: 'Heute heißt es Oberlausitz. Das Land gehört zu Böhmen, Slawen und Deutsche leben hier nebeneinander.', art: 'Ein Handelsvertrag mit Böhmen' },
];
export const START = {
  // Ort, Stufe, Menschen: grobe Schätzungen, genaue Zahlen gibt es für 1200 nicht
  orte: [['freiberg', 2, 4200], ['meissen', 2, 2000], ['dresden', 1, 700], ['grossenhain', 1, 700], ['doebeln', 1, 500], ['oschatz', 1, 700], ['riesa', 0, 260], ['strehla', 0, 260], ['dohna', 0, 280],
    ['leipzig', 2, 2800], ['grimma', 1, 700], ['wurzen', 1, 800], ['leisnig', 1, 500], ['colditz', 0, 280], ['rochlitz', 1, 600], ['eilenburg', 1, 600], ['delitzsch', 1, 500], ['pegau', 1, 600], ['zwenkau', 0, 280], ['puechau', 0, 200], ['geithain', 1, 450], ['torgau', 1, 800], ['belgern', 0, 240], ['dueben', 0, 240],
    ['chemnitz', 1, 600], ['schellenberg', 0, 160], ['sayda', 0, 180], ['zwickau', 1, 900], ['plauen', 1, 600], ['bautzen', 2, 2200], ['goerlitz', 1, 900]],
  doerfer: [['Zehren', 13.41, 51.2, 220], ['Cossebaude', 13.63, 51.09, 200]], kloester: ['altzella', 'wechselburg'],
};
export const ERZ = [
  { id: 'dippo', name: 'Dippoldiswalde', was: 'Silber', lon: 13.667, lat: 50.893, ertrag: 34, text: 'Hier wurde wirklich schon im 12. Jahrhundert Silber abgebaut. Die vergessenen Stollen fand man erst nach 2000 wieder.' },
  { id: 'altenberg', name: 'Altenberg', was: 'Zinn', lon: 13.757, lat: 50.765, ertrag: 20, text: 'In Wirklichkeit begann der Zinnbergbau hier erst im 15. Jahrhundert.' },
  { id: 'bleiberg', name: 'Bleiberg', was: 'Silber', lon: 13.02, lat: 50.95, ertrag: 32, text: 'Die Bergstadt Bleiberg auf dem Treppenhauer gab es im 13. Jahrhundert wirklich. Heute ist dort Wald.' },
  { id: 'ehren', name: 'Ehrenfriedersdorf', was: 'Zinn', lon: 12.97, lat: 50.648, ertrag: 22, text: 'Zinn wurde hier vermutlich schon um 1240 gewonnen.' },
  { id: 'annaberg', name: 'Annaberg', was: 'Silber', lon: 13.0, lat: 50.56, ertrag: 40, text: 'In Wirklichkeit fand man dieses Silber erst Ende des 15. Jahrhunderts.' },
  { id: 'marienberg', name: 'Marienberg', was: 'Silber', lon: 13.18, lat: 50.65, ertrag: 36, text: 'In Wirklichkeit entstand hier erst 1521 eine Bergstadt.' },
  { id: 'schneeberg', name: 'Schneeberg', was: 'Silber', lon: 12.64, lat: 50.595, ertrag: 40, text: 'In Wirklichkeit begann das große Silberfieber hier erst im 15. Jahrhundert.' },
  { id: 'hohenforst', name: 'Fürstenberg', was: 'Silber', lon: 12.5, lat: 50.63, ertrag: 28, text: 'Im Hohen Forst bei Kirchberg lag im 13. und 14. Jahrhundert wirklich ein Bergbaustädtchen.' },
];
/** Typische Dorfnamen: im Wald nach den Gründern benannt, im offenen Land slawisch geprägt */
export const NAMEN = {
  wald: [['Hermanns', 'Dittmanns', 'Kunners', 'Eckers', 'Walters', 'Ebers', 'Reinholds', 'Ottos', 'Bertels', 'Seiferts', 'Arns', 'Cunners', 'Ruperts', 'Gers', 'Friedrichs', 'Rudels', 'Heiners', 'Albrechts', 'Ulbers', 'Leuters'], ['dorf', 'dorf', 'walde', 'bach', 'hain', 'grün', 'berg']],
  offen: [['Lom', 'Zad', 'Stau', 'Kreb', 'Ostr', 'Mehl', 'Sero', 'Gol', 'Leu', 'Pros', 'Dob', 'Trep', 'Klep', 'Zscho', 'Nim', 'Rad', 'Sör', 'Lub', 'Gröb', 'Pau'], ['itz', 'nitz', 'witz', 'schütz', 'litz', 'ritz']],
};

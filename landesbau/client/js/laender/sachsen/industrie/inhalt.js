// Inhalte für die Industriezeit: Gebiete, Städte von 1834, Kohlefelder, Wahrzeichen
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Leipzig und Elbland', orte: ['leipzig', 'borna', 'wurzen', 'grimma', 'colditz', 'leisnig', 'doebeln', 'oschatz', 'strehla', 'riesa', 'grossenhain', 'meissen', 'radebeul', 'moritzburg', 'dresden', 'radeberg', 'pirna', 'dippoldiswalde', 'glashuette', 'altenberg', 'sebnitz', 'bastei'], schild: [13.2, 51.2], text: 'Hier beginnt die Eisenbahn.' },
  { name: 'Chemnitz und Erzgebirge', orte: ['chemnitz', 'freiberg', 'mittweida', 'rochlitz', 'schellenberg', 'zschopau', 'annaberg', 'marienberg', 'olbernhau', 'seiffen', 'oberwiesenthal', 'oelsnitz', 'aue', 'schneeberg', 'johanngeorgenstadt'], schild: [13.05, 50.72], text: 'Spinnereien, Webereien und Maschinenbau, dazu Steinkohle bei Lugau und Oelsnitz. Steile Täler machen die Strecken teuer.', art: 'Bahnen ins Gebirge genehmigen lassen' },
  { name: 'Zwickau und Vogtland', orte: ['zwickau', 'crimmitschau', 'meerane', 'glauchau', 'werdau', 'reichenbach', 'plauen', 'auerbach', 'klingenthal'], schild: [12.36, 50.6], text: 'Das größte Steinkohlenrevier des Landes und viele Weberstädte. Auf dem Weg nach Plauen liegt das tiefe Göltzschtal.', art: 'Die Bahn nach Bayern genehmigen lassen' },
  { name: 'Oberlausitz', orte: ['bischofswerda', 'kamenz', 'bautzen', 'loebau', 'herrnhut', 'zittau'], schild: [14.45, 51.12], text: 'Leinen und Damast aus der Lausitz sind weithin gefragt. In vielen Häusern steht ein Webstuhl.', art: 'Die Bahn nach Schlesien genehmigen lassen' },
  { name: 'Preußisches Gebiet', orte: ['delitzsch', 'eilenburg', 'torgau', 'hoyerswerda', 'weisswasser', 'muskau', 'niesky', 'goerlitz'], schild: [14.5, 51.4], auch: [[12.75, 51.5]], text: 'Seit 1815 gehören der Norden und die Gegend um Görlitz zu Preußen. Für jede Bahn über die Grenze braucht es einen Vertrag.', art: 'Einen Staatsvertrag mit Preußen schließen' },
];
/** Die Zahlen von 1834 stehen in orte.json. Für die preußischen Städte fehlen sie, das hier sind grobe Schätzungen. */
export const SCHAETZUNG = { goerlitz: 12000, torgau: 6500, eilenburg: 6000, delitzsch: 4300, hoyerswerda: 2000, weisswasser: 500, niesky: 600, muskau: 1600 };
/** Stehen von Anfang an und werden nicht gespielt */
export const WAHRZEICHEN = [['moritzburg', 'schloss'], ['koenigstein', 'festung'], ['bastei', 'felsen']];
export const KOHLE = [
  { name: 'Plauenscher Grund', was: 'Steinkohle', lon: 13.64, lat: 50.99, r: 1.8, text: 'Im Tal der Weißeritz vor Dresden. Aus den Grubenorten wurde 1921 die Stadt Freital.' },
  { name: 'Zwickauer Revier', was: 'Steinkohle', lon: 12.51, lat: 50.71, r: 3.2, text: 'Hier ist Bergbau auf Kohle seit 1348 belegt. Im großen Stil ging es erst mit Dampfmaschinen.' },
  { name: 'Lugau und Oelsnitz', was: 'Steinkohle', lon: 12.73, lat: 50.73, r: 2.4, text: 'Von dieser Kohle wusste man lange nichts. Erst im 19. Jahrhundert wurde sie entdeckt.' },
  { name: 'Borna', was: 'Braunkohle', lon: 12.49, lat: 51.13, r: 3.4, text: 'Braunkohle heizt schwächer als Steinkohle, liegt dafür aber dicht unter der Erde.' },
  { name: 'Zittauer Becken', was: 'Braunkohle', lon: 14.8, lat: 50.885, r: 3.2, text: 'Braunkohle heizt schwächer als Steinkohle, liegt dafür aber dicht unter der Erde.' },
  { name: 'Muskauer Heide', was: 'Braunkohle', lon: 14.65, lat: 51.5, r: 3.4, text: 'Hier kommt beides zusammen: Kohle für die Öfen und Sand für die Glashütten.' },
];

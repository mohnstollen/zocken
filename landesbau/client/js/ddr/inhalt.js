// Inhalte für die DDR-Zeit: Bezirke, Zustand der Städte 1952, Braunkohle, Betriebe
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste */
export const GEBIETE = [
  { name: 'Bezirk Leipzig', orte: ['leipzig', 'delitzsch', 'eilenburg', 'torgau', 'wurzen', 'oschatz', 'grimma', 'colditz', 'leisnig', 'doebeln', 'borna', 'zwenkau'], schild: [12.85, 51.32], text: 'Messestadt, Maschinenbau und viel Braunkohle.' },
  { name: 'Bezirk Dresden', orte: ['dresden', 'freital', 'radebeul', 'moritzburg', 'meissen', 'riesa', 'strehla', 'grossenhain', 'radeberg', 'kamenz', 'bischofswerda', 'pirna', 'sebnitz', 'bastei', 'dippoldiswalde', 'glashuette', 'altenberg', 'bautzen', 'loebau', 'herrnhut', 'zittau', 'goerlitz', 'niesky'], schild: [13.95, 51.17], text: 'Dresden ist noch voller Trümmer. An der Neiße liegt Braunkohle, in den Bergen ist Platz für Talsperren.', art: 'Auch für den Bezirk Dresden planen' },
  { name: 'Bezirk Karl-Marx-Stadt', orte: ['chemnitz', 'freiberg', 'mittweida', 'rochlitz', 'schellenberg', 'zschopau', 'annaberg', 'marienberg', 'olbernhau', 'seiffen', 'oberwiesenthal', 'oelsnitz', 'aue', 'schneeberg', 'johanngeorgenstadt', 'zwickau', 'crimmitschau', 'meerane', 'glauchau', 'werdau', 'reichenbach', 'plauen', 'auerbach', 'klingenthal'], schild: [12.9, 50.7], text: 'Hier stehen die meisten Fabriken. Braunkohle gibt es keine, sie muss aus den anderen Bezirken kommen.', art: 'Auch für diesen Bezirk planen' },
  { name: 'Bezirk Cottbus', orte: ['hoyerswerda', 'weisswasser', 'muskau'], schild: [14.45, 51.45], text: 'Wenige Menschen, viel Wald und darunter sehr viel Braunkohle. Der Norden der Lausitz gehört seit 1952 zum Bezirk Cottbus.', art: 'Auch für den Bezirk Cottbus planen' },
];
/** Für wie viele Menschen (Anteil) die Wohnungen 1952 reichen. Grobe Schätzung; im Krieg schwer zerstörte Städte liegen tiefer. */
export const WOHNRAUM = { dresden: 0.64, chemnitz: 0.7, plauen: 0.66, leipzig: 0.76, johanngeorgenstadt: 0.66, aue: 0.7 }, WOHNRAUM_SONST = 0.8;
/** Stehen auf der Karte und werden nicht gespielt */
export const WAHRZEICHEN = [['moritzburg', 'schloss'], ['koenigstein', 'festung'], ['bastei', 'felsen'], ['fichtelberg', 'turm'], ['goeltzsch', 'bruecke'], ['a4', 'hallen'], ['schlema', 'zeche']];
export const KOHLE = [
  { name: 'Südraum Leipzig', was: 'Braunkohle', lon: 12.47, lat: 51.18, r: 3.2, text: 'Zwischen Leipzig und Borna liegt die Kohle dicht unter den Feldern. Rund 60 Orte mussten den Baggern weichen.' },
  { name: 'Delitzsch', was: 'Braunkohle', lon: 12.36, lat: 51.47, r: 1.7, text: 'Auch nördlich von Leipzig wurde nach Kohle gegraben. Heute sind dort Seen.' },
  { name: 'Nochten', was: 'Braunkohle', lon: 14.58, lat: 51.45, r: 3, text: 'Riesige Bagger holen hier Kohle für das Kraftwerk Boxberg aus der Heide.' },
  { name: 'Hoyerswerda', was: 'Braunkohle', lon: 14.33, lat: 51.4, r: 2.2, text: 'Die Kohle fuhr mit der Bahn in die Kraftwerke. Viele Gruben sind heute Seen.' },
  { name: 'Berzdorf', was: 'Braunkohle', lon: 14.93, lat: 51.09, r: 1.6, text: 'Der Tagebau südlich von Görlitz ist heute der Berzdorfer See.' },
  { name: 'Olbersdorf', was: 'Braunkohle', lon: 14.78, lat: 50.89, r: 1.3, text: 'Direkt neben Zittau wurde Kohle gefördert. Heute kann man hier baden.' },
];
/** Was in den Städten wirklich hergestellt wurde */
export const PRODUKT = { leipzig: 'Kräne und Bagger', dresden: 'Kameras', chemnitz: 'Werkzeugmaschinen', zwickau: 'Trabant', plauen: 'Gardinen und Spitze', goerlitz: 'Eisenbahnwagen', bautzen: 'Eisenbahnwagen', meissen: 'Porzellan', riesa: 'Stahl und Reifen', freital: 'Edelstahl', zittau: 'Lastwagen', zschopau: 'Motorräder', loebau: 'Klaviere', glashuette: 'Uhren', radeberg: 'Fernseher', klingenthal: 'Akkordeons', seiffen: 'Holzspielzeug', weisswasser: 'Glas', sebnitz: 'Kunstblumen', crimmitschau: 'Stoffe', werdau: 'Stoffe', reichenbach: 'Stoffe', glauchau: 'Stoffe', meerane: 'Stoffe' };

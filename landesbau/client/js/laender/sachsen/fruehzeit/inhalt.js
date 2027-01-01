// Inhalte für die Frühzeit: Stammesgebiete, Startorte, die heilige Quelle, Namen für neue Weiler
/** Gebiete; die Felder gehören jeweils zum nächstgelegenen Ort der Liste. Genaue Grenzen kennt niemand. */
export const GEBIETE = [
  { name: 'Daleminzier', orte: ['gana', 'zschaitz', 'loebsal', 'oschatz', 'riesa', 'strehla', 'doebeln', 'meissen', 'grossenhain', 'altzella'], schild: [13.3, 51.33], text: 'Dein Stamm. Ihr selbst nennt euch Glomaci, nach eurer heiligen Quelle.' },
  { name: 'Nisan', orte: ['coschuetz', 'pirna', 'dresden', 'dohna', 'sebnitz', 'dippoldiswalde', 'radeberg', 'moritzburg'], schild: [13.86, 51.06], text: 'Das warme Elbtal, wo heute Dresden liegt. Der Name bedeutet etwa: Leute in der Niederung.', art: 'Ein Bündnis mit den Leuten im Elbtal' },
  { name: 'Chutizi', orte: ['leipzig', 'puechau', 'koellmichen', 'doeben', 'rochlitz', 'delitzsch', 'eilenburg', 'torgau', 'borna', 'pegau', 'geithain', 'dueben', 'belgern', 'colditz'], schild: [12.62, 51.33], text: 'Das Land an Mulde, Pleiße und Elster. Im Westen beginnt das Reich der Franken und Sachsen.', art: 'Ein Bündnis mit den Dörfern an der Mulde' },
  { name: 'Milzener und Besunzane', orte: ['bautzen', 'goeda', 'ostro', 'landeskrone', 'zittau', 'hoyerswerda', 'weisswasser', 'niesky', 'muskau', 'kamenz', 'loebau', 'bischofswerda'], schild: [14.6, 51.27], text: 'Starke Nachbarn im Osten mit der Burg auf dem Felsen über der Spree. Ein Schreiber aus dem 9. Jahrhundert zählt bei den Milzenern 30 Burgbezirke, bei den Besunzanen zwei.', art: 'Ein Bündnis mit den Milzenern' },
  { name: 'Miriquidi', orte: ['chemnitz', 'freiberg', 'annaberg', 'aue', 'plauen', 'zwickau', 'reichenbach', 'klingenthal', 'marienberg', 'altenberg', 'sayda', 'crimmitschau', 'oelsnitz', 'mittweida', 'schellenberg', 'seiffen', [12.52, 50.62]], schild: [13.05, 50.7], text: 'Ein riesiger dunkler Wald bis hinüber nach Böhmen. Hier wohnt fast niemand. Aber es gibt Honig, Wachs und Felle, und ein Pfad führt nach Böhmen.', art: 'Zeidler ziehen in den Urwald' },
];
export const START = {
  namen: { leipzig: 'Dorf an der Parthe' },
  // Ort, Stufe, Menschen: frei geschätzt. Die Burgen gab es, die Dörfer tragen heutige Namen aus der Gegend.
  burgen: [['gana', 2, 360], ['zschaitz', 1, 150], ['loebsal', 1, 140], ['coschuetz', 1, 170], ['leipzig', 0, 110], ['puechau', 1, 160], ['koellmichen', 1, 130], ['doeben', 1, 150], ['rochlitz', 1, 170], ['bautzen', 2, 420], ['goeda', 1, 180], ['ostro', 1, 150], ['landeskrone', 1, 180]],
  doerfer: [['Canitz', 70], ['Pulsitz', 60], ['Lonnewitz', 55], ['Technitz', 55], ['Boritz', 70], ['Lommatzsch', 80], ['Loschwitz', 60], ['Birkwitz', 60], ['Nischwitz', 60], ['Kaditzsch', 60], ['Bockelwitz', 55], ['Zetteritz', 50], ['Connewitz', 60], ['Kreckwitz', 70], ['Singwitz', 60], ['Medewitz', 60], ['Schmerlitz', 60], ['Räckelwitz', 60], ['Tauchritz', 55]],
};
/** Die heilige Quelle der Glomaci bei Lommatzsch; bis ins 19. Jahrhundert lag dort ein See */
export const QUELLE = { name: 'Quelle Glomuci', lon: 13.2977, lat: 51.2224 };
/** Der Felsen, auf dem 929 die Burg Meißen entsteht */
export const FELSEN = 'meissen';
/** Heutige Städte mit slawischem Namen, die neue Weiler bekommen können (zusätzlich zu namen.js) */
export const STAEDTE = ['riesa', 'strehla', 'doebeln', 'oschatz', 'torgau', 'belgern', 'dueben', 'pegau', 'zwenkau', 'leisnig', 'colditz', 'dohna', 'pirna', 'dresden', 'kamenz', 'loebau', 'goerlitz', 'zittau'];
/** Falls in der Nähe kein echter Name mehr frei ist */
export const NAMEN = [['Lub', 'Rad', 'Dob', 'Mil', 'Bor', 'Gol', 'Nem', 'Trep', 'Klep', 'Zad', 'Stau', 'Kreb', 'Ostr', 'Leu', 'Pros', 'Gröb', 'Pau', 'Sör', 'Kos', 'Wils'], ['itz', 'nitz', 'witz', 'schütz', 'litz', 'ritz']];

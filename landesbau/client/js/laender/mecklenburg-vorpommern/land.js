// Mecklenburg-Vorpommern: Lage der Karte, Beschriftung und Texte, die keine Epoche betreffen. Hier gehört ein Streifen Ostsee zur Karte, mit allen Inseln.
export const LAND = {
  id: 'mecklenburg-vorpommern', name: 'Mecklenburg-Vorpommern', vorsatz: 'mecklenburg-vorpommern.',
  /** UTM-Zone und linke obere Ecke der Karte in Metern, wie in werkzeug/laender.py */
  netz: { meridian: 15, ost: 202500, nord: 6070000 },
  /** Das Land ist breit: So viel weiter weg steht die Kamera beim Blick auf die ganze Karte */
  weit: 1.17,
  /** Meer und Bodden liegen auf Höhe null, ein paar Wiesen sogar darunter */
  sockel: -5,
  /** So viele Jahre darf eine Einwohnerzahl neben 1910, 1990 und 2024 liegen */
  spanne: { i: 15, d: 5, g: 4 },
  /** Flüsse mit Namen auf der Karte. strom: der Fluss, auf dem Schiffe fahren */
  fluss: { Elbe: 'Elbe', Warnow: 'Warnow', Peene: 'Peene', Elde: 'Elde', Recknitz: 'Recknitz', Trebel: 'Trebel', Tollense: 'Tollense', Uecker: 'Uecker', Nebel: 'Nebel', Sude: 'Sude', Stepenitz: 'Stepenitz' }, strom: 'Warnow',
  /** Das Meer bei seinem Namen [Name, Länge, Breite] */
  meer: [['Ostsee', 12.74, 54.54], ['Wismarbucht', 11.33, 53.98], ['Greifswalder Bodden', 13.55, 54.24], ['Stettiner Haff', 14.1, 53.81]],
  /** Auf diesen Linien fahren Schiffe über das Meer [Länge, Breite] */
  seeweg: [[11.38, 53.94], [11.32, 54.02], [11.56, 54.17], [11.95, 54.22], [12.17, 54.27], [12.32, 54.35], [12.38, 54.44], [12.54, 54.52], [12.78, 54.5], [12.98, 54.53], [13.01, 54.61], [13.14, 54.66], [13.28, 54.72], [13.45, 54.71], [13.55, 54.62], [13.72, 54.58], [13.7, 54.5], [13.74, 54.4]],
  /** Wo die Namen der Nachbarn neben der Karte stehen */
  nachbarn: { s: [44, 77], o: [114, 46], n: [36, 2], w: [-7, 25] },
  /** Kiefern wachsen im Sand: in der Griesen Gegend, an der Müritz, am Haff und in den Dünen; sonst stehen Buchen */
  kiefern: (x, y) => x < 32 && y > 47 || x > 50 && x < 74 && y > 47 || x > 90 && y > 32 || x > 42 && x < 62 && y < 20,
  /** Ab dieser Höhe stehen heute Windräder ohne Namen auf den Feldern */
  windhoch: 38,
  /** Die Seen sind aus der Eiszeit und immer da */
  seen: 1700,
  /** Besonders guter Boden ab dem Mittelalter: Klützer Winkel und Poel, das Land um Teterow und Malchin, Nordvorpommern, das Land um Strasburg [Länge, Breite, Stauchung x, y, Radius] */
  gutboden: [[11.3, 53.93, 0.8, 1, 7], [12.7, 53.78, 0.8, 1, 6.5], [13.1, 54.22, 0.8, 1, 6], [13.65, 53.5, 1, 0.9, 5], [13.25, 54.42, 1, 1, 4]],
  quellen: '<h3>Überliefert</h3><p>Erste Erwähnungen: <a href="https://de.wikipedia.org/wiki/Mecklenburg-Vorpommern" target="_blank" rel="noopener">Wikipedia</a> (CC BY-SA 4.0). Einwohnerzahlen: Wikipedia, die Deutsche Verwaltungsgeschichte von Michael Rademacher, das Statistische Bundesamt über citypopulation.de und das BKG. Wo eine Zahl fehlte, steht „geschätzt“ dabei. Jahreszahlen zu den Bauwerken: Wikipedia, neu formuliert.</p><h3>Die Ostsee</h3><p>Vor der Küste zeigt die Karte einen Streifen Meer, damit die Inseln nicht in der Luft hängen. Die Küste ist die von heute. Früher verlief sie anders: Arkona war viel größer, und der Darß war noch eine Insel.</p><h3>Geschätzt</h3><p>Aus der Frühzeit gibt es nur wenige Berichte, und die schrieben Fremde. Wo die Burgen standen, weiß man aus Grabungen. Wie die Dörfer hießen, ist oft unbekannt, darum tragen sie im Spiel die Namen von heute. Auch die Wege sind vermutet. Wie viel Wald es um 1150, 1300 und 1910 gab, ist aus Höhe, Boden und Besiedlung hergeleitet. Kleine Dörfer und Windräder ohne Namen sind frei gesetzt. Bahnen um 1910 und 1980 sind aus dem heutigen Netz abgeleitet.</p>',
};

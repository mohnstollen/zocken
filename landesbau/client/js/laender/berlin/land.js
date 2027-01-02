// Berlin: Lage der Karte, Beschriftung und Texte, die keine Epoche betreffen. Die Stadt ist klein, darum misst ein Feld hier nur 500 Meter.
export const LAND = {
  id: 'berlin', name: 'Berlin', vorsatz: 'berlin.',
  /** UTM-Zone und linke obere Ecke der Karte in Metern, wie in werkzeug/laender.py. km: So breit ist ein Feld */
  netz: { meridian: 15, ost: 369250, nord: 5838000 }, km: 0.5,
  /** Berlin ist flach: Die Hügel sind viereinhalbfach überhöht. Die Havel liegt knapp 30 Meter über dem Meer. */
  hoch: 9, sockel: 20,
  /** Die Stadt ist breit: So viel weiter weg steht die Kamera beim Blick auf die ganze Karte */
  weit: 1.1,
  /** Einige Bauwerke aus Brandenburg stehen hier dicht beieinander, darum sind sie etwas kleiner */
  groesse: { bertor: 0.34, glienicke: 0.4 },
  /** Bauwerke, die sonst im Wasser stünden: Abstand vom Ort in Feldern */
  versatz: { 'koepenick:muenzen': [-0.88, 0.29], 'koepenick:koepenickrathaus': [-0.88, 0.29], 'heiligensee:feldkirche': [0.53, 0.42], 'weissensee:feldkirche': [-0.34, -0.35], 'weissensee:friedhof': [-0.34, -0.35], 'stralau:feldkirche': [0.15, -0.41], 'britz:feldkirche': [0.2, -0.2], 'britz:gutshaus': [0.2, -0.2], 'gatow:windmuehle': [-1, -0.3], 'rummelsburg:fabrik': [-0.61, 0.7], 'marienfelde:notaufnahme': [0.16, 0.56] },
  /** So viele Jahre darf eine Einwohnerzahl neben 1910, 1990 und 2024 liegen */
  spanne: { i: 15, d: 5, g: 4 },
  /** Flüsse mit Namen auf der Karte. strom: der Fluss, auf dem Schiffe fahren */
  fluss: { Spree: 'Spree', Havel: 'Havel', Dahme: 'Dahme', Panke: 'Panke', Wuhle: 'Wuhle', 'Tegeler Fließ': 'Tegeler Fließ', Erpe: 'Erpe' }, strom: 'Spree',
  /** Wo die Namen der Nachbarn neben der Karte stehen */
  nachbarn: { s: [38, 75], o: [92, 28], n: [34, 1], w: [2, 30] },
  /** Im Grunewald, in Köpenick und bei Spandau wachsen Kiefern im Sand, im Norden stehen auch Buchen und Eichen */
  kiefern: (x, y) => y > 26 || x < 26,
  /** Nur ganz im Norden drehen sich heute ein paar Windräder, die stehen schon bei ihrem Ort */
  windhoch: 999,
  /** Seen aus der Eiszeit sind immer da */
  seen: 1700,
  /** Besonders guter Boden ab dem Mittelalter: die Lehmböden auf dem Barnim und dem Teltow [Länge, Breite, Stauchung x, y, Radius] */
  gutboden: [[13.5, 52.6, 0.8, 1, 13], [13.38, 52.42, 0.6, 1, 9], [13.6, 52.52, 1, 0.9, 7]],
  quellen: '<h3>Überliefert</h3><p>Erste Erwähnungen: <a href="https://de.wikipedia.org/wiki/Berlin" target="_blank" rel="noopener">Wikipedia</a> (CC BY-SA 4.0). Einwohnerzahlen der Ortsteile: Wikipedia, Statistische Jahrbücher von Berlin und das Amt für Statistik Berlin-Brandenburg. Wo eine Zahl fehlte, steht „geschätzt“ dabei. Jahreszahlen zu den Bauwerken: Wikipedia, neu formuliert.</p><h3>Die Mauer</h3><p>Der Verlauf der Mauer und die Ortsteile stammen aus dem Geoportal Berlin (Datenlizenz Deutschland, Zero, Version 2.0). Um 1987 siehst du die Mauer selbst, heute zeigt eine gestrichelte Linie, wo sie stand.</p><h3>Die Karte</h3><p>Ein Kästchen ist hier nur 500 Meter breit, fünfmal feiner als bei den anderen Ländern. Die Hügel sind stark überhöht, sonst sähe man sie nicht.</p><h3>Geschätzt</h3><p>Aus der Frühzeit gibt es kaum Berichte. Wo die Burgen standen, weiß man aus Grabungen. Wie die Dörfer hießen, ist oft unbekannt, darum tragen sie im Spiel die Namen von heute. Auch die Wege sind vermutet. Wie viel Wald es um 1130, 1300 und 1910 gab, ist aus Höhe, Boden und Besiedlung hergeleitet. Die kleinen Häuser zwischen den Orten sind frei gesetzt. Bahnen um 1910 und 1987 sind aus dem heutigen Netz abgeleitet.</p>',
};

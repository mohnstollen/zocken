// Brandenburg: Lage der Karte, Beschriftung und Texte, die keine Epoche betreffen. Berlin liegt mittendrin und gehört auf der Karte dazu.
export const LAND = {
  id: 'brandenburg', name: 'Brandenburg', vorsatz: 'brandenburg.',
  /** UTM-Zone und linke obere Ecke der Karte in Metern, wie in werkzeug/laender.py */
  netz: { meridian: 15, ost: 247500, nord: 5937500 },
  /** Das Land ist breit und hoch zugleich: So viel weiter weg steht die Kamera beim Blick auf die ganze Karte */
  weit: 1.17,
  /** An der unteren Oder liegt das Land kaum höher als das Meer */
  sockel: -5,
  /** So viele Jahre darf eine Einwohnerzahl neben 1910, 1990 und 2024 liegen */
  spanne: { i: 15, d: 5, g: 4 },
  /** Flüsse mit Namen auf der Karte. strom: der Fluss, auf dem Schiffe fahren */
  fluss: { Elbe: 'Elbe', Oder: 'Oder', Havel: 'Havel', Spree: 'Spree', 'Lausitzer Neiße': 'Neiße', Dahme: 'Dahme', 'Schwarze Elster': 'Schwarze Elster', Rhin: 'Rhin', Dosse: 'Dosse', Nuthe: 'Nuthe', Ucker: 'Ucker', Stepenitz: 'Stepenitz', Randow: 'Randow', Plane: 'Plane' }, strom: 'Havel',
  /** Wo die Namen der Nachbarn neben der Karte stehen */
  nachbarn: { s: [43, 92], o: [96, 36], n: [46, 7], w: [13, 46] },
  /** Im Sand der Mark stehen fast überall Kiefern, nur in der Uckermark wachsen Buchen */
  kiefern: (x, y) => !(y < 31 && x > 46),
  /** Ab dieser Höhe stehen heute Windräder ohne Namen auf den Feldern */
  windhoch: 45,
  /** Die Seen der Eiszeit und alte Fischteiche: Bis zu diesem Jahr entstandene Seen sind auch im Spiel von Anfang an da */
  seen: 1700,
  /** Die Mauer mitten durch Berlin von Nord nach Süd [Länge, Breite]; der Rest der Linie folgt der Stadtgrenze */
  mauer: [[13.386, 52.634], [13.372, 52.592], [13.385, 52.573], [13.398, 52.5545], [13.389, 52.537], [13.373, 52.527], [13.3777, 52.5163], [13.3904, 52.5075], [13.412, 52.505], [13.428, 52.510], [13.4456, 52.5018], [13.453, 52.489], [13.474, 52.468], [13.49, 52.452], [13.515, 52.428], [13.525, 52.402]],
  /** Besonders guter Boden ab dem Mittelalter: Uckermark, Nauener Platte, Oderbruch und Luckauer Becken als Ellipsen [Länge, Breite, Stauchung x, y, Radius] */
  gutboden: [[13.88, 53.30, 0.9, 1, 9], [12.85, 52.56, 0.7, 1, 4.2], [14.28, 52.66, 1, 0.75, 6.2], [13.72, 51.87, 0.8, 1, 3.6]],
  quellen: '<h3>Überliefert</h3><p>Erste Erwähnungen und Einwohnerzahlen: <a href="https://de.wikipedia.org/wiki/Brandenburg" target="_blank" rel="noopener">Wikipedia</a> (CC BY-SA 4.0), je nach Ort aus Zählungen zwischen 1800 und 2025. Wo eine Zahl fehlte, steht „geschätzt“ dabei. Jahreszahlen zu den Bauwerken: Wikipedia, neu formuliert.</p><h3>Berlin</h3><p>Berlin ist heute ein eigenes Land. Es liegt aber mitten in Brandenburg, und lange gehörte beides zusammen. Darum ist es auf der Karte dabei. Um 1980 zeigt die Linie die Mauer um Westberlin.</p><h3>Geschätzt</h3><p>Aus der Frühzeit gibt es nur wenige Berichte, und die schrieben Fremde. Wo die Burgen standen, weiß man aus Grabungen. Wie die Dörfer hießen, ist oft unbekannt, darum tragen sie im Spiel die Namen von heute. Auch die Wege sind vermutet. Wie viel Wald es um 940, 1300 und 1910 gab, ist aus Höhe, Boden und Besiedlung hergeleitet. Kleine Dörfer und Windräder ohne Namen sind frei gesetzt. Bahnen um 1910 und 1980 sind aus dem heutigen Netz abgeleitet. Wo heute Tagebauseen liegen, ist der alte Flusslauf ergänzt.</p>',
};

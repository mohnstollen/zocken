// Sachsen-Anhalt: Lage der Karte, Beschriftung und Texte, die keine Epoche betreffen
export const LAND = {
  id: 'sachsen-anhalt', name: 'Sachsen-Anhalt', vorsatz: 'sachsen-anhalt.',
  /** UTM-Zone und linke obere Ecke der Karte in Metern, wie in werkzeug/laender.py */
  netz: { meridian: 9, ost: 602500, nord: 5885000 },
  /** Die Altmark liegt nur 15 Meter über dem Meer */
  sockel: 10,
  /** So viele Jahre darf eine Einwohnerzahl neben 1910, 1990 und 2024 liegen */
  spanne: { i: 15, d: 5, g: 4 },
  /** Flüsse mit Namen auf der Karte. strom: der größte, auf ihm fahren Schiffe */
  fluss: { Elbe: 'Elbe', Saale: 'Saale', Bode: 'Bode', Unstrut: 'Unstrut', Mulde: 'Mulde', Ohre: 'Ohre', Havel: 'Havel', Jeetze: 'Jeetze', Selke: 'Selke', Wipper: 'Wipper', Aller: 'Aller', 'Weiße Elster': 'Weiße Elster', 'Schwarze Elster': 'Schwarze Elster' }, strom: 'Elbe',
  /** Wo die Namen der Nachbarn neben der Karte stehen */
  nachbarn: { s: [18.5, 84], o: [62, 38], n: [67, 76], w: [3, 42] },
  /** Sand statt Lehm: In der Altmark, in den Heiden und im Fläming stehen Kiefern */
  kiefern: (x, y) => y < 44 || x > 50 && y < 74,
  /** Besonders guter Boden ab dem Mittelalter: Börde, Köthener Land, Querfurter Platte und die Wische als Ellipsen [Länge, Breite, Stauchung x, y, Radius] */
  gutboden: [[11.40, 52.00, 0.6, 1, 6.5], [11.92, 51.70, 0.7, 1, 6], [11.70, 51.38, 0.6, 1, 5], [11.80, 52.84, 1, 0.9, 2.6]],
  /** Orte mit salzigem Wasser [Länge, Breite]: Halle, Bad Dürrenberg, Bad Kösen, Salziger See, Staßfurt, Salzelmen, Sülldorf, Kötzschau, Artern */
  solquellen: [[11.967, 51.480], [12.066, 51.300], [11.722, 51.135], [11.700, 51.480], [11.585, 51.855], [11.720, 51.995], [11.545, 52.030], [12.130, 51.310], [11.330, 51.415]],
  quellen: '<h3>Überliefert</h3><p>Erste Erwähnungen und Einwohnerzahlen: <a href="https://de.wikipedia.org/wiki/Sachsen-Anhalt" target="_blank" rel="noopener">Wikipedia</a> (CC BY-SA 4.0), je nach Ort aus Zählungen zwischen 1837 und 2025. Wo eine Zahl fehlte, steht „geschätzt“ dabei. Jahreszahlen zu den Bauwerken: Wikipedia, neu formuliert.</p><h3>Geschätzt</h3><p>Die Frühzeit spielt zur Zeit der Himmelsscheibe von Nebra. Aufgeschrieben hat damals niemand etwas. Wie die Dörfer hießen, ist unbekannt, darum tragen sie im Spiel die Namen von heute. Auch die Wege sind vermutet. Gräber und Kreise stehen dort, wo man sie gefunden hat. Wie viel Wald es um 1650 vor Christus, 1200 und 1910 gab, ist aus Höhe, Boden und Besiedlung hergeleitet. Kleine Dörfer und Windräder ohne Namen sind frei gesetzt. Bahnen um 1910 und 1980 sind aus dem heutigen Netz abgeleitet. Wo heute Stauseen und Tagebauseen liegen, ist der alte Flusslauf ergänzt.</p>',
};

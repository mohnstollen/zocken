// Sachsen: Lage der Karte, Beschriftung und Texte, die keine Epoche betreffen
export const LAND = {
  id: 'sachsen', name: 'Sachsen', vorsatz: '',
  /** UTM-Zone und linke obere Ecke der Karte in Metern, wie in werkzeug/laender.py */
  netz: { meridian: 15, ost: 275000, nord: 5730000 },
  /** So viele Jahre darf eine Einwohnerzahl neben 1910, 1990 und 2024 liegen */
  spanne: { i: 5, d: 5, g: 4 },
  /** Flüsse mit Namen auf der Karte. strom: der größte, auf ihm fahren Schiffe */
  fluss: { Elbe: 'Elbe', 'Vereinigte Mulde': 'Mulde', 'Zwickauer Mulde': 'Zwickauer Mulde', 'Freiberger Mulde': 'Freiberger Mulde', Spree: 'Spree', 'Lausitzer Neiße': 'Neiße', 'Weiße Elster': 'Weiße Elster', Pleiße: 'Pleiße', Zschopau: 'Zschopau', 'Schwarze Elster': 'Schwarze Elster', 'Große Röder': 'Röder' }, strom: 'Elbe',
  /** Wo die Namen der Nachbarn neben der Karte stehen */
  nachbarn: { s: [53, 61], o: [98, 40], n: [53, 1], w: [9, 37] },
  /** Kiefernheide der Lausitz: dort wachsen mehr Nadelbäume, als die Höhe erwarten lässt */
  kiefern: (x, y) => y < 26 && x > 55,
  quellen: '<h3>Überliefert</h3><p>Erste Erwähnungen und Einwohnerzahlen bis 1990: Digitales Historisches Ortsverzeichnis von Sachsen, Institut für Sächsische Geschichte und Volkskunde (<a href="https://hov.isgv.de/" target="_blank" rel="noopener">hov.isgv.de</a>). Einwohner heute: Wikidata (CC0). Jahreszahlen zu den Bauwerken: Wikipedia, neu formuliert.</p><h3>Geschätzt</h3><p>Wie viel Wald es um 900, 1200 und 1910 gab, ist aus Höhe, Boden und Besiedlung hergeleitet. Der Verlauf alter Wege folgt dem Gelände zwischen belegten Orten. Kleine Dörfer und Windräder ohne Namen sind frei gesetzt. Bahnen um 1910 und 1980 sind aus dem heutigen Netz abgeleitet.</p>',
};

// Thüringen: Lage der Karte, Beschriftung und Texte, die keine Epoche betreffen
export const LAND = {
  id: 'thueringen', name: 'Thüringen', vorsatz: 'thueringen.',
  /** UTM-Zone und linke obere Ecke der Karte in Metern, wie in werkzeug/laender.py */
  netz: { meridian: 9, ost: 556500, nord: 5728000 },
  /** So viele Jahre darf eine Einwohnerzahl neben 1910, 1990 und 2024 liegen: Für viele kleine Städte gibt es nur die Zählungen von 1900 oder 1925 */
  spanne: { i: 15, d: 5, g: 4 },
  /** Flüsse mit Namen auf der Karte. strom: der größte, auf ihm fahren Schiffe */
  fluss: { Saale: 'Saale', Unstrut: 'Unstrut', Werra: 'Werra', Ilm: 'Ilm', Gera: 'Gera', 'Weiße Elster': 'Weiße Elster', Schwarza: 'Schwarza', Wipper: 'Wipper', Helme: 'Helme', Hörsel: 'Hörsel', Pleiße: 'Pleiße', Leine: 'Leine' }, strom: 'Saale',
  /** Wo die Namen der Nachbarn neben der Karte stehen */
  nachbarn: { s: [45, 65], o: [77, 46], n: [59, 11], w: [1.9, 21.5] },
  kiefern: () => false,
  quellen: '<h3>Überliefert</h3><p>Erste Erwähnungen und Einwohnerzahlen: <a href="https://de.wikipedia.org/wiki/Th%C3%BCringen" target="_blank" rel="noopener">Wikipedia</a> (CC BY-SA 4.0) und Wikidata (CC0), je nach Ort aus Zählungen zwischen 1825 und 2025. Wo eine Zahl fehlte, steht „geschätzt“ dabei. Jahreszahlen zu den Bauwerken: Wikipedia, neu formuliert.</p><h3>Geschätzt</h3><p>Wie viel Wald es um 500, 1200 und 1910 gab, ist aus Höhe, Boden und Besiedlung hergeleitet. Der Verlauf alter Wege folgt dem Gelände zwischen belegten Orten. Kleine Dörfer und Windräder ohne Namen sind frei gesetzt. Die Wartburg steht ein kleines Stück zu weit südwestlich, sonst verschwände sie zwischen den Häusern von Eisenach. Bahnen um 1910 und 1980 sind aus dem heutigen Netz abgeleitet. Wo heute Stauseen liegen, ist der alte Flusslauf ergänzt.</p>',
};

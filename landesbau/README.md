# Landesbau

Sachsen als drehbare 3D-Landkarte in fünf Epochen: **Frühzeit** (um 900), **Mittelalter** (um 1200), **Industriezeit** (um 1910), **DDR** (um 1980) und **Gegenwart**. Das ist der erste Prototyp für ein Aufbauspiel, in dem ein ganzes Land wächst. Bauen kann man noch nicht, nur anschauen, vergleichen und durch die Zeit springen.

- Gelände, Flüsse, Seen und Grenze aus amtlichen Geodaten, Orte an ihrer echten Stelle
- Städte wachsen mit ihrer Einwohnerzahl, Wälder, Wege, Tagebaue und Stauseen passen zur Epoche
- Rund 90 Orte zum Antippen, mit kurzer Geschichte und Einwohnern von 1834 bis heute
- Läuft im Browser auf PC, Tablet und Handy. Nach der Installation ist kein Internet nötig.

## Starten

```bash
cd landesbau && npm ci && npm start
```

Dann im Browser `http://localhost:8500` öffnen, im Heimnetz `http://<name-des-pi>.local:8500`. Ein anderer Port geht mit `PORT=8501 npm start`. Der Server liefert nur Dateien aus und braucht kaum Leistung, gezeichnet wird auf dem Gerät, das die Karte zeigt. Einen Dienst, der beim Booten startet, gibt es für den Prototyp noch nicht.

| Bedienung | Maus und Tasten | Finger |
| --- | --- | --- |
| Schieben | ziehen, Pfeiltasten | ein Finger |
| Vergrößern | Mausrad, `+` `-` | zwei Finger |
| Drehen | rechte Maustaste, `Q` `E` | zwei Finger drehen |
| Epoche wechseln | Zeitleiste, `,` `.` | Zeitleiste |

Die Epochen haben eigene Adressen, zum Beispiel `http://localhost:8500/#mittelalter`.

## Was stimmt und was geschätzt ist

| Inhalt | Herkunft |
| --- | --- |
| Gelände, Grenze, Flüsse, Seen, Straßen, Bahnen, heutiger Wald | © GeoBasis-DE / BKG (2026), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), Daten verändert |
| Erste Erwähnungen, Einwohner bis 1990 | [Digitales Historisches Ortsverzeichnis von Sachsen](https://hov.isgv.de/), ISGV |
| Einwohner heute | [Wikidata](https://www.wikidata.org/) (CC0) |
| Texte, Bauwerke, Jahreszahlen der Seen und Autobahnen | von Hand zusammengetragen |

Vereinfacht oder geschätzt sind:

- **Wald vor heute:** aus Höhe, Bewuchs und Besiedlung hergeleitet, nicht überliefert.
- **Alte Wege:** suchen sich den bequemsten Weg über das Gelände zwischen belegten Orten.
- **Frühzeit:** Aus der Zeit um 900 gibt es kaum Schriftquellen. Der Weg nach Osten und die Lage der Burg Gana sind vermutet.
- **Dörfer und Windräder ohne Namen:** frei verteilt.
- **Bahnen um 1910 und 1980:** aus dem heutigen Netz abgeleitet, stillgelegte Strecken fehlen.
- **Einwohner:** Um 1980 zeigt die Karte die Zahl von 1990. Bei einigen früher preußischen Orten ist 1910 die Zahl von 1905.
- **Umriss:** immer der heutige Freistaat. Um 1910 gehörten der Norden und der Osten zu Preußen.
- **Höhen:** etwa achtfach übertrieben, sonst sähe man das Erzgebirge kaum.

## Ändern und erweitern

| Datei | Inhalt |
| --- | --- |
| `client/karte/epochen.json` | Texte, Gebietsnamen, Nachbarn und Handelswege je Epoche |
| `client/karte/orte.json` | Orte: Lage, Epochen, Namen, Bauten, Texte, Einwohner. Epochen heißen kurz `f` `m` `i` `d` `g`. |
| `client/karte/karte.json` | fertige Karte, wird von `werkzeug/karte.py` erzeugt |
| `client/js/modelle.js` | alle Häuser, Wahrzeichen und Fahrzeuge |
| `client/js/welt.js` | Gelände, Epochenwechsel, Bewegung, Kamera |

Neue Orte und Texte brauchen nur einen Eintrag in `orte.json`. Handelswege, Seen oder Tagebaue stehen in der fertigen Karte. Sie entstehen neu mit:

```bash
pip install numpy shapely rasterio pyproj
```

```bash
python3 werkzeug/karte.py <Ordner-für-Rohdaten>
```

Das Skript lädt fehlende Rohdaten selbst. `npm test` prüft Kartendaten und Server.

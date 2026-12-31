# Landesbau

Ein ruhiges Aufbauspiel, in dem ein ganzes Land wächst, auf einer drehbaren 3D-Landkarte von Sachsen. Das **Mittelalter** (ab 1200) ist spielbar. **Frühzeit** (um 900), **Industriezeit** (um 1910), **DDR** (um 1980) und **Gegenwart** kann man bisher ansehen, vergleichen und durch die Zeit springen.

- 17 Aufträge führen vom ersten Dorf bis zum Land mit 80.000 Menschen, danach geht es frei weiter
- Wald roden, Dörfer und Städte gründen, Erz suchen, Handelswege, Burgen, Klöster und Mühlen bauen
- Verlieren kann man nicht, der Spielstand sichert sich selbst
- Gelände, Flüsse, Seen und Grenze aus amtlichen Geodaten, Orte an ihrer echten Stelle
- Städte wachsen mit ihrer Einwohnerzahl, Wälder, Wege, Tagebaue und Stauseen passen zur Epoche
- Rund 90 Orte zum Antippen, mit kurzer Geschichte und Einwohnern von 1834 bis heute
- Läuft im Browser auf PC, Tablet und Handy. Nach der Installation ist kein Internet nötig.

## Starten

```bash
cd landesbau && npm ci && npm start
```

Dann im Browser `http://localhost:8500` öffnen, im Heimnetz `http://<name-des-pi>.local:8500`. Ein anderer Port geht mit `PORT=8501 npm start`. Der Server liefert nur Dateien aus und braucht kaum Leistung, gezeichnet wird auf dem Gerät, das die Karte zeigt. Einen Dienst, der beim Booten startet, gibt es noch nicht.

| Bedienung | Maus und Tasten | Finger |
| --- | --- | --- |
| Schieben | ziehen, Pfeiltasten | ein Finger |
| Vergrößern | Mausrad, `+` `-` | zwei Finger |
| Drehen | rechte Maustaste, `Q` `E` | zwei Finger drehen |
| Epoche wechseln | Zeitleiste, `,` `.` | Zeitleiste |
| Im Spiel: bauen | unten auswählen oder `1` bis `9`, dann Feld anklicken | unten auswählen, Feld antippen |
| Im Spiel: Pause | Leertaste | Pausenknopf |

Die Epochen haben eigene Adressen, zum Beispiel `http://localhost:8500/#mittelalter`.

## Das Mittelalter spielen

Auf dem Startbild bei „Mittelalter“ auf **Spielen** tippen. Oben stehen die Vorräte und der aktuelle Auftrag, „Zeig mir“ führt hin und wählt gleich das passende Werkzeug. Leuchtende Felder sind Bauplätze, kräftiges Gelb ist besonders gut.

| Frage | Antwort |
| --- | --- |
| Woher kommt Nahrung? | Dörfer und Städte ernten auf den bis zu acht Feldern ringsum. Tiefland ist fruchtbarer als Bergland. |
| Woher kommt Silber? | Steuern, Bergwerke und Wege zwischen zwei Städten. Lange Wege zwischen großen Städten bringen am meisten. |
| Warum wächst ein Ort nicht? | Er ist voll (ausbauen), ihm fehlt Schutz (Burg oder Mauer in der Nähe) oder einer Stadt fehlt ein Weg. Antippen zeigt es. |
| Wie werden Dörfer zu Städten? | Ab 300 Menschen und mit einem Weg. Ein grüner Pfeil am Namen heißt: Ausbau ist jetzt möglich. |
| Was tun, wenn etwas fehlt? | Oben auf den Vorrat tippen. Dort steht, woher er kommt, und Händler verkaufen Nachschub. |
| Wie wird das Land größer? | Auf einen Gebietsnamen mit Vorhängeschloss tippen. |

Der Spielstand liegt im Browser des Geräts. Läuft die Seite als Claude-Artifact, liegt er zusätzlich dort und geht auf anderen Geräten weiter. Gemeinsam spielen geht noch nicht. Die Regeln kommen aber ohne Browser aus, damit später ein Server sie nutzen kann.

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
- **Spiel:** Orte, Straßen und Erzlagerstätten liegen an ihrer echten Stelle, dazu steht im Spiel, was wann wirklich geschah. Einwohner um 1200, Kosten, Erträge und die Grenzen der fünf Gebiete sind für das Spiel gesetzt.
- **Höhen:** etwa achtfach übertrieben, sonst sähe man das Erzgebirge kaum.

## Ändern und erweitern

| Datei | Inhalt |
| --- | --- |
| `client/karte/epochen.json` | Texte, Gebietsnamen, Nachbarn und Handelswege je Epoche |
| `client/karte/orte.json` | Orte: Lage, Epochen, Namen, Bauten, Texte, Einwohner. Epochen heißen kurz `f` `m` `i` `d` `g`. |
| `client/karte/karte.json` | fertige Karte, wird von `werkzeug/karte.py` erzeugt |
| `client/js/modelle.js` | alle Häuser, Wahrzeichen und Fahrzeuge |
| `client/js/welt.js` | Gelände, Epochenwechsel, Bewegung, Kamera |
| `client/js/mittelalter/regeln.js` | Spielregeln: Kosten, Erträge, Wachstum, Zeit. Ohne Grafik. |
| `client/js/mittelalter/inhalt.js` | Gebiete, Startorte, Erzfunde, Dorfnamen |
| `client/js/mittelalter/auftraege.js`, `ereignisse.js` | Aufträge und Ereignisse mit ihren Texten |
| `client/js/mittelalter/spiel.js`, `spielwelt.js` | Bedienung und Darstellung des Spiels |

Neue Orte und Texte brauchen nur einen Eintrag in `orte.json`. Handelswege, Seen oder Tagebaue stehen in der fertigen Karte. Sie entstehen neu mit:

```bash
pip install numpy shapely rasterio pyproj
```

```bash
python3 werkzeug/karte.py <Ordner-für-Rohdaten>
```

Das Skript lädt fehlende Rohdaten selbst. `npm test` prüft Kartendaten, Server und Spielregeln. Dabei spielt ein Probespieler das Mittelalter zweimal komplett durch und meldet, wenn ein Auftrag nicht mehr zu schaffen ist.

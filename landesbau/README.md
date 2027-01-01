# Landesbau

Ein ruhiges Aufbauspiel, in dem ein ganzes Land wächst, auf einer drehbaren 3D-Landkarte von Sachsen. Fünf Epochen sind spielbar: die **Frühzeit** (881 bis 929), das **Mittelalter** (ab 1200), die **Industriezeit** (ab 1835), die **DDR** (1952 bis 1989) und die **Gegenwart** (ab 1990). Auf der Karte kann man alle fünf vergleichen und durch die Zeit springen.

- Frühzeit: einen slawischen Stamm führen, Weiler am Wasser gründen, mit Honig und Wachs tauschen, Burgwälle bauen und Verbündete gewinnen. 18 Aufträge führen vom ersten Weiler bis zum Winter 929, in dem die Burg Gana fällt.
- Mittelalter: Wald roden, Dörfer und Städte gründen, Erz suchen, Handelswege, Burgen, Klöster und Mühlen bauen. 17 Aufträge führen vom ersten Dorf bis zum Land mit 80.000 Menschen.
- Industriezeit: Eisenbahnen, Zechen, Webereien und Eisenwerke bauen, Städte mit Gaslicht, Wasser und Strom versorgen. 18 Aufträge führen von der ersten Strecke bis zu zwei Millionen Menschen.
- DDR: Neubaugebiete, Betriebe, Tagebaue und Kraftwerke bauen und die Menschen zufriedener machen. 19 Aufträge führen vom ersten Neubau bis zum Herbst 1989. Aufstand, Mauerbau und Friedliche Revolution kommen zu ihrem echten Datum.
- Gegenwart: neue Arbeit schaffen, graue Städte sanieren, Tagebaue zu Badeseen machen und Kohle durch Wind und Sonne ersetzen. 20 Aufträge führen vom Herbst 1990 bis zur Kulturhauptstadt Chemnitz 2025. Auch die Hochwasser von 2002 und 2013 kommen vor.
- Nach den Aufträgen geht es frei weiter
- Verlieren kann man nicht, der Spielstand sichert sich selbst, für jede Epoche einzeln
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
| Nach Norden ausrichten | Kompass, `N` | Kompass |
| Bauwerk ansehen | anklicken | antippen |
| Im Spiel: letzten Bau zurücknehmen | „Rückgängig“ oder `Z` | „Rückgängig“ |
| Epoche wechseln | Zeitleiste, `,` `.` | Zeitleiste |
| Im Spiel: bauen | unten auswählen oder `1` bis `9`, dann Feld anklicken | unten auswählen, Feld antippen |
| Im Spiel: Pause | Leertaste | Pausenknopf |

Die Epochen haben eigene Adressen, zum Beispiel `http://localhost:8500/#mittelalter`.

## So wird gespielt

Auf dem Startbild bei einer Epoche auf **Spielen** tippen. Jedes neue Spiel beginnt mit einem kurzen Flug über das Land. Beim allerersten Mal folgt eine Einführung in neun Schritten: Karte bewegen, Vorräte, Auftrag, bauen. Sie lässt sich überspringen und steht später im Menü unter „So wird gespielt“.

Oben stehen die Vorräte und der aktuelle Auftrag, „Zeig mir“ führt hin und wählt gleich das passende Werkzeug. Leuchtende Felder sind Bauplätze, kräftiges Gelb ist besonders gut.

**Rückgängig** nimmt den letzten Bau, Ausbau, Abriss oder Einkauf zurück, auch mehrere nacheinander (bis zu zwölf). Das Spiel springt dabei genau zu dem Moment davor, auch das Datum. Der Knopf bleibt zwei Spieljahre lang stehen. Nach einer Entscheidung bei einem Ereignis, einem Erzfund oder einem Neustart der Seite geht es nicht mehr.

Das **Sammelalbum** hat je Epoche eine Seite, zusammen sind es 103 Bauwerke. Wer eines antippt, hat es gefunden, auf der Karte wie im Spiel. Frühe Burgen und Klöster zählen, sobald man ihren Ort ansieht. Das Album gilt für alle Spielstände und bleibt auch nach „Neu anfangen“.

## Die Frühzeit spielen

Das Spiel beginnt im Frühling 881 im Land der Daleminzier zwischen Elbe und Mulde. Geld gibt es nicht, bezahlt wird mit Tauschwaren: Honig, Wachs, Felle, Töpfe.

| Frage | Antwort |
| --- | --- |
| Wo darf ein Weiler stehen? | Auf freiem Land direkt am Wasser. Wald muss man vorher roden. Im Miriquidi, dem Urwald im Süden, siedelt niemand. |
| Was ist ein Burgbezirk? | Eine Burg mit drei Orten im Kreis, der Ort an der Burg zählt mit. Gestrichelte Kreise zeigen, wo noch einer fehlt. |
| Warum ist ein Name rot? | Der Ort hat keinen Burgwall in der Nähe. Er wächst langsamer und wird überfallen. |
| Was sagt die heilige Quelle? | Jeden März zeigt sie ein Zeichen. Weizen und Hafer bedeuten eine gute Ernte, Blut und Asche einen Überfall im Herbst. |
| Woher kommen Tauschwaren? | Von Zeidlern im Wald, aus großen Dörfern, von Tauschplätzen und Pfaden zwischen zwei großen Dörfern. |
| Lohnt es sich, Wald stehen zu lassen? | Ja. Orte am Waldrand holen dort jedes Jahr Holz, und Zeidler brauchen alte Bäume. |
| Wie gewinnt man Nachbarn? | Genug Burgbezirke aufbauen, dann auf einen Namen mit Vorhängeschloss tippen und Geschenke schicken. |
| Kann man Gana retten? | Nein. 929 endet wie in Wirklichkeit. Man entscheidet aber, wie viele Menschen in Sicherheit sind, und kann danach weiterspielen. |

## Das Mittelalter spielen

Das Spiel beginnt im Jahr 1200 in der Mark Meißen.

| Frage | Antwort |
| --- | --- |
| Woher kommt Nahrung? | Dörfer und Städte ernten auf den bis zu acht Feldern ringsum. Tiefland ist fruchtbarer als Bergland. |
| Woher kommt Silber? | Steuern, Bergwerke und Wege zwischen zwei Städten. Lange Wege zwischen großen Städten bringen am meisten. |
| Warum wächst ein Ort nicht? | Er ist voll (ausbauen), ihm fehlt Schutz (Burg oder Mauer in der Nähe) oder einer Stadt fehlt ein Weg. Antippen zeigt es. |
| Wie werden Dörfer zu Städten? | Ab 300 Menschen und mit einem Weg. Ein grüner Pfeil am Namen heißt: Ausbau ist jetzt möglich. |
| Was tun, wenn etwas fehlt? | Oben auf den Vorrat tippen. Dort steht, woher er kommt, und Händler verkaufen Nachschub. |
| Wie wird das Land größer? | Auf einen Gebietsnamen mit Vorhängeschloss tippen. |

## Die Industriezeit spielen

Das Spiel beginnt im Sommer 1835 mit den Städten und Einwohnerzahlen von damals. Für eine Eisenbahn tippt man nacheinander auf zwei Städte, rote Kreise zeigen, welche nah genug sind.

| Frage | Antwort |
| --- | --- |
| Woher kommt Geld? | Fabriken, Fahrkarten und Steuern. Je mehr Menschen am selben Bahnnetz wohnen, desto mehr bringt jede Strecke. |
| Wozu Kohle? | Fabriken, Züge und Öfen verbrauchen sie. Ist sie alle, laufen die Fabriken nur halb. Webereien am Fluss brauchen keine. |
| Wo liegt Kohle? | In sechs Revieren, zum Beispiel bei Dresden, Zwickau und Borna. Das Werkzeug „Zeche“ zeigt sie. |
| Warum wächst eine Stadt nicht? | Es fehlt Arbeit (Fabrik bauen), es fehlen Wohnungen (ausbauen), oder es gibt keine Bahn. Antippen zeigt es. |
| Wo dürfen Fabriken stehen? | Vor der Stadt. Zwischen Wohnhäusern und Fabriken, Zechen, Ziegeleien oder E-Werken bleibt immer ein Feld frei. |
| Wie viele Fabriken passen an eine Stadt? | Das hängt von den Einwohnern ab. Mit jedem Ausbau schaffen die Fabriken mehr. |
| Was bringen Schrebergärten und Talsperren? | Ohne sie wachsen Städte ab 25.000 Menschen nur halb so schnell. |

## Die DDR spielen

Das Spiel beginnt im Sommer 1952 im Bezirk Leipzig, mit den Einwohnerzahlen von 1950. Du planst Wohnungen, Strom und volle Läden. Unter dem Datum steht, wie zufrieden die Menschen sind.

| Frage | Antwort |
| --- | --- |
| Was macht zufrieden? | Genug Wohnungen, volle Läden, etwas los am Abend und saubere Luft. Stadt antippen zeigt, was fehlt. |
| Warum werden es nie 100 Prozent? | Frei reisen und wählen darf bis 1989 niemand. Das kann man mit Bauen nicht ausgleichen. |
| Woher kommt Geld? | Aus Betrieben und Abgaben. Mieten bringen nichts ein. Waren, die nicht mehr ins Lager passen, werden verkauft. |
| Woher kommt Kohle? | Aus Tagebauen. Jeder kostet ein Dorf und ist nach 18 Jahren leer. Danach kann ein Badesee daraus werden. |
| Wozu ein Kraftwerk? | Betriebe im Umkreis schaffen ein Drittel mehr, und nur dort gibt es Fernwärme. Der Rauch stört Städte in der Nähe. |
| Wo darf Industrie stehen? | Mindestens ein Feld entfernt von Städten und Neubaugebieten. Umgekehrt entsteht auch kein Neubaugebiet neben einem Betrieb, Betonwerk, Tagebau oder Kraftwerk. |
| Wie bekommt man weitere Bezirke? | Genug Menschen in neuen Wohnungen unterbringen, dann auf einen Namen mit Vorhängeschloss tippen. |
| Was tun, wenn alle Aufträge vor 1989 fertig sind? | Weiterbauen oder die Zeit mit „Schnell“ vorlaufen lassen. |

## Die Gegenwart spielen

Das Spiel beginnt im Herbst 1990 in der Region Leipzig, mit den Einwohnerzahlen von damals. Alte Autobahnen, Tagebaue und drei Kohlekraftwerke sind schon da. Unter dem Datum steht, wie zufrieden die Menschen sind.

| Frage | Antwort |
| --- | --- |
| Was macht zufrieden? | Vor allem Arbeit, dann sanierte Häuser, etwas für die Freizeit, saubere Luft und eine Autobahn. Stadt antippen zeigt, was fehlt. |
| Warum schrumpfen Städte? | Die alten Fabriken schließen in den ersten vier Jahren. Ohne neue Gewerbeparks und Fabriken ziehen die Menschen fort. |
| Wo entstehen Gewerbeparks und Fabriken? | Vor der Stadt, mit einem Feld Abstand zu den Häusern. Nur was 1990 schon da war, steht manchmal näher. |
| Woher kommt Wissen? | Aus Forschungsinstituten. Moderne Fabriken, Wind- und Solarparks und schnelles Internet brauchen es. |
| Wie entsteht ein Badesee? | Auf einen stillgelegten Tagebau tippen. Er bekommt den Namen des Sees, der heute dort liegt. |
| Wie wird man die Kohle los? | Genug Wind- und Solarparks bauen, dann ein Kraftwerk antippen und abschalten. |
| Wozu Schutzmauern? | 2002 und 2013 kommt Hochwasser. Städte ohne Mauer brauchen danach bis zu zwei Jahre für den Aufbau. |
| Wie bekommt man weitere Regionen? | Genug Menschen Arbeit geben, dann auf einen Namen mit Vorhängeschloss tippen. |

## Spielstand

Der Spielstand liegt im Browser des Geräts. Läuft die Seite als Claude-Artifact, liegt er zusätzlich dort und geht auf anderen Geräten weiter. Gemeinsam spielen geht noch nicht. Die Regeln kommen aber ohne Browser aus, damit später ein Server sie nutzen kann.

## Was stimmt und was geschätzt ist

| Inhalt | Herkunft |
| --- | --- |
| Gelände, Grenze, Flüsse, Seen, Straßen, Bahnen, heutiger Wald | © GeoBasis-DE / BKG (2026), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), Daten verändert |
| Namen und Lage der Orte auf -itz und -tzsch | Geographische Namen GN250, © GeoBasis-DE / BKG (2026), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), Auswahl |
| Erste Erwähnungen, Einwohner bis 1990 | [Digitales Historisches Ortsverzeichnis von Sachsen](https://hov.isgv.de/), ISGV |
| Einwohner heute | [Wikidata](https://www.wikidata.org/) (CC0) |
| Jahreszahlen und Maße in den Texten zu den Bauwerken | [Wikipedia](https://de.wikipedia.org/), nachgelesen und neu formuliert |
| Übrige Texte, Bauwerke, Jahreszahlen der Seen und Autobahnen | von Hand zusammengetragen |

Vereinfacht oder geschätzt sind:

- **Wald vor heute:** aus Höhe, Bewuchs und Besiedlung hergeleitet, nicht überliefert.
- **Alte Wege:** suchen sich den bequemsten Weg über das Gelände zwischen belegten Orten.
- **Frühzeit:** Aus der Zeit um 900 gibt es kaum Schriftquellen. Der Weg nach Osten und die Lage der Burg Gana sind vermutet. Die Burgen im Spiel sind durch Funde oder Berichte bekannt. Die Weiler tragen heutige slawische Ortsnamen aus der Gegend. Ob es den Ort um 900 schon gab, ist meist nicht belegt. Ein Bündnis aller Stämme gab es nie. Die Kämpfe von 906 und 929 und die Flucht des Königs nach Püchau 924 berichten Widukind von Corvey und Thietmar von Merseburg, das Jahr 906 ist unsicher.
- **Dörfer und Windräder ohne Namen:** frei verteilt.
- **Bahnen um 1910 und 1980:** aus dem heutigen Netz abgeleitet, stillgelegte Strecken fehlen.
- **Einwohner:** Um 1980 zeigt die Karte die Zahl von 1990. Bei einigen früher preußischen Orten ist 1910 die Zahl von 1905.
- **Umriss:** immer der heutige Freistaat. Um 1910 gehörten der Norden und der Osten zu Preußen.
- **Spiel:** Orte, Straßen und Erzlagerstätten liegen an ihrer echten Stelle, dazu steht im Spiel, was wann wirklich geschah. Einwohner um 1200, Kosten, Erträge und die Grenzen der fünf Gebiete sind für das Spiel gesetzt. In der Industriezeit starten die Städte mit den Zahlen von 1834. Für acht damals preußische Städte fehlen sie, dort stehen grobe Schätzungen. In der DDR-Zeit sind die Einwohnerzahlen von 1950 echt. Der Zustand der Wohnungen, die Zufriedenheit und alle Mengen sind für das Spiel gesetzt. Die Kohlereviere sind vereinfacht als Kreise eingezeichnet. In der Gegenwart sind die Einwohnerzahlen von 1990 und die Daten der großen Ereignisse echt. Die Tagebaue liegen dort, wo heute ihr See ist. Wann sie schließen, ist nur ungefähr, und das Fluten geht im Spiel sofort statt über Jahre. Arbeitsplätze, Zufriedenheit und alle Mengen sind für das Spiel gesetzt.
- **Höhen:** etwa achtfach übertrieben, sonst sähe man das Erzgebirge kaum.

## Ändern und erweitern

| Datei | Inhalt |
| --- | --- |
| `client/karte/epochen.json` | Texte, Gebietsnamen, Nachbarn und Handelswege je Epoche |
| `client/karte/orte.json` | Orte: Lage, Epochen, Namen, Bauten, Texte, Einwohner. Epochen heißen kurz `f` `m` `i` `d` `g`. |
| `client/karte/karte.json` | fertige Karte, wird von `werkzeug/karte.py` erzeugt |
| `client/js/modelle.js` | alle Häuser, Wahrzeichen und Fahrzeuge |
| `client/js/sehenswert.js` | Namen und kurze Texte der Bauwerke, die man antippen kann, und die Liste fürs Album |
| `client/js/album.js` | Sammelalbum: Funde, Anzeige, Speichern |
| `client/js/welt.js` | Gelände, Epochenwechsel, Bewegung, Kamera |
| `client/js/spiel/` | was die Spiele teilen: Bedienung (`spiel.js`), Darstellung (`spielwelt.js`), Speichern (`stand.js`), Flug und Einführung (`lehre.js`), Rückgängig (`zurueck.js`), Wegsuche und Aufträge (`kern.js`) |
| `client/js/fruehzeit/`, `client/js/mittelalter/`, `client/js/industrie/`, `client/js/ddr/`, `client/js/gegenwart/` | je Epoche ein Ordner mit denselben Dateien: |
| … `regeln.js` | Spielregeln: Kosten, Erträge, Wachstum, Zeit. Ohne Grafik. |
| … `inhalt.js` | Gebiete und Startwerte, dazu Erzfunde, Kohlereviere oder alte Tagebaue |
| … `kalender.js` | Zeitrechnung für feste Ereignisse, wo es sie gibt |
| `client/js/fruehzeit/namen.js` | slawische Ortsnamen mit Lage, erzeugt von `werkzeug/namen.js` |
| … `auftraege.js`, `ereignisse.js` | Aufträge und Ereignisse mit ihren Texten |
| … `spiel.js`, `welt.js` | Texte, Symbole und Infoblätter; Häuser, Wege und Fahrzeuge |

Neue Orte und Texte brauchen nur einen Eintrag in `orte.json`. Handelswege, Seen oder Tagebaue stehen in der fertigen Karte. Sie entstehen neu mit:

```bash
pip install numpy shapely rasterio pyproj
```

```bash
python3 werkzeug/karte.py <Ordner-für-Rohdaten>
```

Das Skript lädt fehlende Rohdaten selbst. `npm test` prüft Kartendaten, Server und Spielregeln. Dabei spielt ein Probespieler alle vier spielbaren Epochen je zweimal komplett durch und meldet, wenn ein Auftrag nicht mehr zu schaffen ist.

# Städtebau

Gemeinsames Aufbauspiel fürs Heimnetz: Aus einem Zelt in der Einöde wird eine Hauptstadt. Der Server läuft auf dem Raspberry Pi 4, gespielt wird im Browser auf PC oder Tablet, allein oder mit bis zu acht Leuten. Zum Spielen ist kein Internet nötig.

- Isometrische Stadt aus einfachen Bausteinen: platzieren, drehen, versetzen, in drei Stufen ausbauen
- **6 Ränge** von der Einöde bis zur Hauptstadt mit 15.000 Einwohner:innen. Jeder schaltet Gebäude, Deko und mehr Gelände frei.
- 50 Gebäude, Parks und Dekorationen, dazu Verkehr, Fußgänger:innen, Brücken und beleuchtete Fenster am Abend
- **Zwei Spielarten**: zusammen an einer Stadt bauen, oder jede Person baut eine eigene und besucht die anderen
- Aufträge, Koop-Aufgaben, Forschung und vier Events, zum Beispiel Stadtfest und Baum-Pflanzaktion
- Kein Gegeneinander, keine Rangliste, kein Zeitdruck, und verlieren kann man auch nicht

## Installation auf dem Raspberry Pi

Nötig sind Raspberry Pi OS Bookworm oder neuer und einmalig Internet. Im vorhandenen Ordner `zocken`:

```bash
git pull
```

```bash
cd staedtebau && ./install.sh
```

Das Skript richtet den Dienst `staedtebau` ein, der beim Booten startet und neben den anderen Spielen laufen kann. Danach im Browser `http://<name-des-pi>.local:8490` öffnen. Ist der Port schon vergeben, nimmt das Skript den nächsten freien und zeigt am Ende die richtige Adresse an. Nach jedem `git pull` das Skript noch einmal aufrufen.

```bash
journalctl -u staedtebau -f
```

zeigt das Protokoll. Ohne Dienst, auch auf dem PC zum Ausprobieren:

```bash
npm ci && npm start
```

## Zusammen spielen

Jede Person öffnet die Adresse auf ihrem Gerät und legt ein Profil an. Eine gründet eine Welt, die anderen finden sie in der Liste und tippen auf *Mitbauen*. Die Welt bleibt gespeichert, auch wenn alle gehen.

| Spielart | So läuft es |
|---|---|
| **Gemeinsam eine Stadt bauen** | Alle bauen gleichzeitig, Münzen und Edelsteine gehören allen. |
| **Jeder baut seine eigene Stadt** | Gleiches Gelände für alle, jede Stadt hat ihre eigene Kasse. Bei Besuchen kann man helfen, Parks und Deko schenken und Ideen hinterlassen. Aufgaben, Events, Forschung und Erfolge zählen für alle zusammen. |

Helfen lohnt sich: Sind mehrere da, gibt es für alle mehr Münzen, mit verschiedenen Rollen noch etwas mehr. Wer eine angepinnte Idee von jemand anderem umsetzt, bekommt einen Bonus. Die Rolle wechselt man mit einem Tipp auf den eigenen Namen.

Ruckelt es auf einem Gerät, dort im Menü *Grafik* „Niedrig“ wählen. Die Grafik rechnet das Gerät, nicht der Pi.

## So wächst die Stadt

1. **Wege** anlegen. Fast jedes Gebäude braucht einen Weg direkt daneben, größere eine Straße.
2. **Häuser** bauen. Wer einzieht, zahlt Steuern: Ein Wohnhaus auf Stufe 1 bringt bis zu 12 Münzen pro Minute.
3. **Betriebe** bringen zusätzlich Münzen, brauchen aber genug Leute, die dort arbeiten. Werkstatt, Fabrik und Hafen sind laut und gehören nicht neben Wohnhäuser.
4. **Zufriedenheit** entsteht durch Natur, später auch durch Versorgung, Freizeit, Bildung, Gesundheit und Nahverkehr in der Nähe. Unter *Info* sieht man, welchem Haus was fehlt.
5. Reichen Einwohner:innen, Zufriedenheit und Zahl der Gebäude, steigt die Stadt auf. Ein Rang geht nie wieder verloren.

Edelsteine gibt es für neue Ränge, Koop-Aufgaben, Events und Erfolge. Man braucht sie nur für besondere Deko und Sonderbauten. Kaufen kann man nichts.

Wer zügig baut, wird in zwei bis drei Stunden Hauptstadt, gemütlich dauert es deutlich länger. Ist niemand da, steht die Welt still. Beim Wiederkommen gibt es ein paar Steuern extra.

## Steuerung

| Aktion | Maus und Tastatur | Tablet |
|---|---|---|
| Karte verschieben | Ziehen, W A S D | Mit einem Finger ziehen |
| Zoomen | Mausrad, + − | Mit zwei Fingern |
| Karte drehen | Q, E | Knöpfe unten links |
| Bauen | Karte wählen, Stelle anklicken | Karte wählen, Stelle antippen, *Bauen* |
| Wege, Bäume, Radierer | Über die Karte ziehen | Über die Karte ziehen |
| Gebäude drehen | R | Knopf neben *Bauen* |
| Bauen, Wege, Parks, Deko, Info | 1 bis 5 | Leiste links |
| Ausbauen, abreißen | Gebäude anklicken; U, Entf | Gebäude antippen |
| Idee anpinnen, Chat | I, Enter | *Idee*, Textfeld |
| Abbrechen, Menü | Esc, Rechtsklick | ✕, Menü oben links |

Wer sich verbaut hat: In den ersten 90 Sekunden gibt es beim Abreißen alles zurück, danach die Hälfte. Versetzen ist immer kostenlos.

## Einstellen

Alles liegt in `config/`. Nach Änderungen `sudo systemctl restart staedtebau`, danach die Seite neu laden.

| Datei | Inhalt |
|---|---|
| `server.json` | Port, Zahl der Personen und Welten, Speichertakt |
| `ranks.json` | Ränge: Bedingungen, Geländegröße, Edelsteine |
| `balance.json` | Startgeld, Wege, Rollen, Miteinander-Bonus, Gewicht der Bedürfnisse |
| `buildings.json` | Gebäude: Preis, Wohnplätze, Münzen, Arbeitsplätze, Wirkung und Reichweite |
| `coop.json` | Forschung, Koop-Aufgaben, Events, Erfolge |

Geht es zu schnell oder zu langsam, sind `cost` und `coins` in `buildings.json` die besten Stellschrauben. `npm test` lässt einen Bot eine ganze Partie spielen und zeigt, nach wie vielen Minuten er aufsteigt. Ein neues Gebäude braucht außerdem ein Modell in `client/js/models.js`.

## Spielstände

Profile und Welten liegen auf dem Server in `data/` (nicht in Git), gespeichert wird alle 45 Sekunden und wenn alle gehen. Zum Sichern den Ordner kopieren. Eine Welt löschen kann nur, wer sie angelegt hat. Profile haben kein Passwort; der Server gehört deshalb nur ins Heimnetz.

## Aufbau

- `shared/` – Spielregeln, von Server und Browser gemeinsam genutzt
- `server/` – Webserver, Welten, Speicher
- `client/` – Darstellung (three.js), Bedienung, Menüs, Ton
- `test/` – `npm test`

Der Server rechnet alles aus und prüft jede Handlung, die Browser zeigen nur an. Alle Modelle, Symbole und Töne entstehen im Programm, es gibt keine Bild- oder Tondateien.

3D: [three.js](https://threejs.org) (MIT). Schriften: Fira Sans und Tomorrow (OFL).

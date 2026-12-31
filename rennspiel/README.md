# Ring Frei!

Autorennspiel fürs Heimnetz. Der Server läuft auf einem Raspberry Pi 4, gespielt wird im Browser auf PC, Tablet oder Handy. Zum Spielen ist kein Internet nötig.

- **7 Strecken** nach echten Kartendaten: Nürburgring GP, Grüne Hölle, Le Mans, Spa, Monaco, Norisring, Sachsenring
- **24 Autos in 7 Klassen**; jede Strecke lässt nur passende Klassen zu
- **Training** (mit Rekord-Geist), **Rennen** und **Meisterschaft** (Punkte, jederzeit fortsetzbar)
- **Trabant P601 Cup**: Meisterschaft mit Zweitaktern auf Sachsenring, Norisring, Nürburgring und Grüner Hölle
- **Strecken-Editor**: eigene Strecken im Browser bauen und mit allen im Netz fahren
- **Eigene Sponsoren** auf Banden und Autos, mit Schriftzug oder Logo
- **Bremsschilder** vor den Kurven
- **Plugins**: Autopilot, Replay und HUD-Display zum Einschalten, eigene lassen sich installieren
- KI-Gegner füllen das Feld auf mindestens 8 Autos auf
- Tag, Abend, Nacht und Regen
- Kameras: Fahrer, Haube, nah, fern, Helikopter, TV

## Installation auf dem Raspberry Pi

Nötig sind Raspberry Pi OS Bookworm oder neuer und einmalig Internet.

```bash
git clone https://github.com/mohnstollen/zocken.git
```

```bash
cd zocken/rennspiel && ./install.sh
```

Das Skript installiert Node.js (falls nötig) und die Pakete und richtet den Dienst `ringfrei` ein, der beim Booten startet. Danach im Browser `http://<name-des-pi>.local:8470` öffnen. Ist der Port schon vergeben, nimmt das Skript den nächsten freien und zeigt am Ende die richtige Adresse an.

```bash
journalctl -u ringfrei -f
```

zeigt das Protokoll. Nach einem `git pull` das Skript einfach noch einmal aufrufen.

Ohne Dienst, auch auf dem PC zum Ausprobieren:

```bash
npm ci && npm start
```

Der Pi berechnet nur KI, Regeln und Spielstände. Die Grafik rechnet das Gerät, auf dem gespielt wird. Ruckelt es, unter *Optionen → Grafik* „Niedrig“ wählen.

## Im Browser spielen, ohne Raspberry Pi

Die Web-Fassung braucht keinen Server und läuft auf GitHub Pages. Allein fährt man sofort los; Profile, Bestzeiten und eigene Strecken liegen im Browser.

**Mit Freunden:** *Mit Freunden fahren → Einladung erstellen* und den Link verschicken. Der Browser des Gastgebers übernimmt die Rolle des Servers: Er muss offen bleiben, und das Gerät darf nicht einschlafen. Gäste fahren mit, können aber an Strecken, Sponsoren und Plugins des Gastgebers nichts ändern.

Die Browser verbinden sich direkt miteinander (WebRTC) und sehen dabei gegenseitig ihre IP-Adresse. Nur den ersten Kontakt vermittelt der öffentliche Dienst [PeerJS](https://peerjs.com). In manchen Firmen- und Mobilfunknetzen kommt keine Verbindung zustande.

```bash
npm ci && npm run build:web -- ../../mohnstollen.github.io/ringfrei /ringfrei/
```

baut die Seite in den angegebenen Ordner. Der zweite Wert ist der Pfad, unter dem sie später erreichbar ist. Nach Änderungen am Spiel neu bauen und den Ordner committen.

## Steuerung

| Aktion | Tastatur | Gamepad |
|---|---|---|
| Lenken, Gas, Bremse | Pfeiltasten oder WASD | Stick, RT, LT |
| Handbremse | Leertaste | B |
| Kamera / Blick zurück | C / V | Y / – |
| Zurück auf die Strecke | R | Back |
| Schalten (bei manuell) | E, Q | RB, LB |
| Ideallinie / HUD / Menü | L / H / Esc | – / – / Start |

Auf Touchgeräten erscheinen Knöpfe. Die Fahrhilfen lassen sich in den Optionen in drei Stufen einstellen.

**Gamepad wird nicht erkannt?** Manche Browser geben Gamepads nur über HTTPS frei. Dann `https://<name-des-pi>.local:8473` öffnen (oder die Adresse, die das Skript anzeigt) und die Warnung zum selbst erstellten Zertifikat bestätigen.

## Strecken-Editor

*Startseite → Strecken-Editor → Neue Strecke bauen.* Eine Vorlage oder „Zufall“ wählen und die Punkte ziehen. Auf die Strecke tippen setzt einen neuen Punkt, `Entf` löscht den gewählten, `Strg+Z` macht rückgängig. Der grüne Punkt ist Start und Ziel. Höhen lassen sich im Profil unter der Karte ziehen. Dazu kommen Breite, Auslauf, Landschaft und die erlaubten Klassen. Rot eingekreiste Stellen sind so nicht fahrbar.

„Probefahrt“ speichert und startet sofort ein Training. Gespeicherte Strecken sehen alle Spieler, für Training und Rennen. Ändern und löschen kann sie nur das Profil, das sie gebaut hat; andere können sie als Vorlage nehmen. Ändert sich der Verlauf, werden die Bestzeiten dieser Strecke gelöscht.

## Sponsoren

*Startseite → Sponsoren.* Name und Farben eingeben oder ein Logo hochladen (am besten Querformat 4:1). „Nur eigene“ zeigt an Banden und KI-Autos ausschließlich eure Sponsoren. Die Liste gilt für alle Spieler. Werbung fürs eigene Auto wählt jeder in der *Garage* für Seite, Haube und Heck.

## Bremsschilder

Die weißen Schilder am Außenrand zeigen die Meter bis zur Kurve. Das rote Schild „BREMSEN“ steht am berechneten Bremspunkt für das eigene Auto und das Wetter. Abschalten: *Optionen → Bremsschilder*.

## Plugins

*Startseite → Plugins.* Anfangs ist alles aus. Was jemand einschaltet, gilt sofort für alle Mitspieler.

- **Autopilot**: Taste `O` (am Handy ein Knopf) übergibt das Steuer, kräftig lenken oder bremsen holt es zurück. Solche Runden zählen nicht als Bestzeit, Platzierung und Punkte schon. Wer das nicht will, stellt „Erlaubt“ auf „Nur im Training“.
- **Replay**: nach dem Rennen „Replay ansehen“, später *Startseite → Replays*. Alle Kameras außer dem Cockpit, Zeitlupe, Spulen. Die Aufnahmen liegen im jeweiligen Browser.
- **HUD-Display**: Tempo und Bremshinweis auf der Frontscheibe (Kamera Cockpit oder Haube), dazu Pedale, G-Kräfte und Abstände.

Eigene Plugins kommen als Ordner nach `data/plugins/`. Anleitung mit Beispiel: [plugins/README.md](plugins/README.md).

## Einstellen

Alles liegt in `config/`. Nach Änderungen den Server neu starten (`sudo systemctl restart ringfrei`).

| Datei | Inhalt |
|---|---|
| `server.json` | Ports, Mindest-, Höchst- und Standardzahl der Autos, Zahl der Räume |
| `vehicles.json` | Autos: Masse (kg), Leistung (kW), Höchsttempo, Grip `mu`, Abtrieb `aero`, Antrieb, Farben, Klang |
| `classes.json` | Fahrzeugklassen |
| `tracks.json` | erlaubte Klassen und Rundenzahlen (kurz/normal/lang) je Strecke |
| `championships.json` | Punkte und Meisterschaften |

Neues Auto: einen Eintrag in `vehicles.json` kopieren, `id` und Werte ändern. Im Spiel lassen sich in der Garage Auto, Farben, Startnummer, Abtrieb, Übersetzung und Fahrwerk wählen.

## Spielstände

Profile, Bestzeiten, Geister, Meisterschaften, eigene Strecken, Sponsoren und eigene Plugins liegen auf dem Server in `data/` (nicht in Git). Zum Sichern genügt es, diesen Ordner zu kopieren. Profile haben kein Passwort; der Server gehört deshalb nur ins Heimnetz, nicht ins Internet.

## Neue Strecke nach echten Kartendaten

Für Fantasiestrecken gibt es den Editor. Die fertigen Strecken liegen in `tracks/`. Für eine weitere (Internet nötig):

1. In `tools/areas.mjs` Kartenausschnitt und Strecke eintragen (Vorlage: `spa`).
2. `node tools/fetch-osm.mjs <cache-ordner> <gegend>` lädt die Daten.
3. `node tools/bake.mjs <cache-ordner> <strecke>` erzeugt `tracks/<strecke>.json`.
4. In `config/tracks.json` Name, Klassen und Runden ergänzen.

## Aufbau

- `shared/` – Physik, Strecke und KI, von Server und Browser gemeinsam genutzt
- `server/` – Webserver, Räume, Rennregeln, Speicher
- `client/` – Darstellung (three.js), Ton, Eingabe, Menüs
- `web/` – Web-Fassung: ersetzt Node im Browser, damit `server/` dort unverändert läuft; Einladungen
- `plugins/` – mitgelieferte Plugins und Anleitung
- `test/` – `npm test`

Das eigene Auto wird im Browser berechnet, damit es verzögerungsfrei reagiert. Der Server vertraut den Positionen der Mitspieler; Schummelschutz gibt es nicht.

## Quellen

Strecken, Gebäude und Landnutzung: © [OpenStreetMap](https://www.openstreetmap.org/copyright)-Mitwirkende, ODbL. Die Dateien in `tracks/` sind davon abgeleitet und stehen ebenfalls unter der ODbL. Höhendaten: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen/AWS). 3D: [three.js](https://threejs.org) (MIT). Online-Verbindung: [PeerJS](https://peerjs.com) (MIT). Schrift: Barlow Condensed (OFL).

Die Autos sind an echte angelehnt, aber erfunden; nur der Trabant heißt wie sein Vorbild, ist hier aber eine stärkere Rennversion. Die mitgelieferten Sponsoren sind ausgedacht. Mit Herstellern oder Streckenbetreibern besteht keine Verbindung.

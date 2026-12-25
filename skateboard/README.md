# Kurvenkratzer

Skateboard-Abfahrten fürs Heimnetz. Der Server läuft auf dem Raspberry Pi 4, gespielt wird im Browser auf PC, Tablet oder Handy. Zum Spielen ist kein Internet nötig.

- **6 kurvige Strecken**: Weinberge, Herbstwald, Inselstraße, Roter Canyon, Altstadt bei Nacht, Alpenpass
- **Zufallsstrecken**: 9999 weitere auf Knopfdruck; dieselbe Nummer ergibt immer dieselbe Strecke
- **Training** (mit Rekord-Geist), **Rennen** und **Tour** (mehrere Strecken mit Punkten)
- Bis zu 12 Fahrer; freie Plätze füllt die KI in drei Stärken
- Slides, Sprünge, Tricks, Rampen und Windschatten
- Vier Boards mit unterschiedlichem Fahrverhalten
- **Fahrhilfe** in drei Stufen, einstellbar je Gerät. Mit „Stark“ lenkt und bremst das Spiel mit, damit auch kleine Kinder ankommen.

## Installation auf dem Raspberry Pi

Nötig sind Raspberry Pi OS Bookworm oder neuer und einmalig Internet. Im vorhandenen Ordner `zocken`:

```bash
git pull
```

```bash
cd skateboard && ./install.sh
```

Das Skript richtet den Dienst `kurvenkratzer` ein, der beim Booten startet und neben „Ring Frei!“ laufen kann. Danach im Browser `http://<name-des-pi>.local:8480` öffnen. Ist der Port schon vergeben, nimmt das Skript den nächsten freien und zeigt am Ende die richtige Adresse an. Nach jedem `git pull` das Skript noch einmal aufrufen.

```bash
journalctl -u kurvenkratzer -f
```

zeigt das Protokoll. Ohne Dienst, auch auf dem PC zum Ausprobieren:

```bash
npm ci && npm start
```

## Zusammen spielen

Jeder öffnet die Adresse auf seinem Gerät und wählt sein Profil. Einer legt einen Raum an, die anderen sehen ihn unter *Mitfahren*. Der Gastgeber wählt Strecke und Gegner und startet.

Ruckelt es auf einem Gerät, dort unter *Optionen → Grafik* „Niedrig“ wählen. Die Grafik rechnet das Gerät, nicht der Pi.

## Steuerung

| Aktion | Tastatur | Gamepad |
|---|---|---|
| Lenken | ← → oder A D | Linker Stick |
| Anschieben, bei Tempo ducken | ↑ oder W | RT |
| Bremsen | ↓ oder S | LT |
| Slide | Leertaste | RB oder X |
| Springen, in der Luft: Trick | X, J oder Enter | A |
| Kamera | C | Y |
| Von vorn (Training) | R | Back |
| Zuschauen: nächster Fahrer | Tab | – |
| Menü | Esc | Start |

Auf Touchgeräten erscheinen Knöpfe, angeschoben wird dort von selbst.

- **Slide:** In der Kurve halten und lenken. Damit kommt man enger herum. Wird der Balken rot, bringt Loslassen einen Schub.
- **Trick:** Im Sprung noch einmal springen, mit Links oder Rechts wird es ein anderer. Gelandet gibt er Schwung, zu spät begonnen endet er im Sturz.
- **Straße:** Pfeile geben Schwung. Kies, Schlaglöcher und Hütchen kosten Tempo, darüber springen hilft.

**Gamepad wird nicht erkannt?** Manche Browser geben Gamepads nur über HTTPS frei. Dann `https://<name-des-pi>.local:8483` öffnen (oder die Adresse, die das Skript anzeigt) und die Warnung zum selbst erstellten Zertifikat bestätigen.

## Einstellen

Alles liegt in `config/`. Nach Änderungen `sudo systemctl restart kurvenkratzer`.

| Datei | Inhalt |
|---|---|
| `server.json` | Ports, Zahl der Fahrer und Räume, Wartezeit nach dem Ersten im Ziel |
| `boards.json` | Boards: Tempo, Grip, Wendigkeit, Verhalten neben der Straße |
| `tours.json` | Punkte und Touren |
| `tracks.json` | Strecken |

**Eigene Strecke:** Einen Eintrag in `tracks.json` kopieren und `id`, `name` und `segs` ändern. Jedes Stück in `segs` heißt `[Gerade in m, Kurvenradius in m, neue Richtung in Grad]`. 0 ist geradeaus bergab, positiv links, negativ rechts. Bleiben die Richtungen zwischen −85 und 85 und die Radien ab 14, kreuzt sich die Strecke nicht; `npm test` prüft das. `grade` ist das Gefälle (0.09 = 9 %), `half` die halbe Straßenbreite, `theme` eines von `wein`, `insel`, `herbst`, `canyon`, `stadt`, `alpen`. Wer eine gefahrene Strecke ändert, sollte ihre alten Zeiten aus `data/records.json` und `data/ghosts/` löschen.

## Spielstände

Profile, Bestzeiten und Geister liegen auf dem Server in `data/` (nicht in Git). Zum Sichern den Ordner kopieren. Eine laufende Tour wird nicht gespeichert: Verlassen alle den Raum, ist sie weg. Profile haben kein Passwort; der Server gehört deshalb nur ins Heimnetz.

## Aufbau

- `shared/` – Strecke, Physik und KI, von Server und Browser gemeinsam genutzt
- `server/` – Webserver, Räume, Speicher
- `client/` – Darstellung (three.js), Ton, Eingabe, Menüs
- `test/` – `npm test`

Das eigene Board wird im Browser berechnet, damit es verzögerungsfrei reagiert. Der Server vertraut den Positionen der Mitspieler weitgehend.

3D: [three.js](https://threejs.org) (MIT). Schriften: Bungee und Rubik (OFL).

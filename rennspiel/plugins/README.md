# Plugins

Mitgeliefert und anfangs ausgeschaltet: **Autopilot**, **Replay**, **HUD-Display**. Ein- und Ausschalten geht im Spiel unter *Startseite → Plugins* und gilt sofort für alle Mitspieler.

## Installieren

Den Ordner des Plugins auf dem Pi nach `rennspiel/data/plugins/` kopieren, dann im Spiel *Plugins → Neu einlesen* und einschalten. Ein Update des Spiels ändert diesen Ordner nicht. Zum Entfernen den Ordner löschen und neu einlesen.

Plugins laufen im Browser aller Mitspieler und dürfen dort alles, was das Spiel darf. Deshalb nur welche installieren, denen ihr vertraut. Hochladen über den Browser geht absichtlich nicht. Auf dem Pi selbst wird kein Plugin-Code ausgeführt.

## Selbst schreiben

Ein Plugin ist ein Ordner mit zwei Dateien. Der Ordnername besteht aus Kleinbuchstaben, Ziffern und Bindestrichen. Beispiel `hupe`:

`plugin.json`

```json
{
  "name": "Hupe",
  "version": "1.0",
  "author": "Du",
  "info": "Taste T hupt, die anderen hören und sehen es.",
  "settings": [
    { "id": "ton", "name": "Ton", "options": { "hoch": "Hoch", "tief": "Tief" }, "default": "hoch" }
  ]
}
```

`main.js`

```js
export default function (api) {
  const hupen = () => api.audio.beep(api.settings.ton === 'hoch' ? 660 : 330, 0.4);
  api.key('KeyT', 'Hupe', () => { hupen(); api.send({ hup: true }); }, 'Hupe');
  api.on('message', (daten, von) => { if (daten.hup) { hupen(); api.game?.hud.say(`${von.name} hupt!`); } });
}
```

Nach einer Änderung im Spiel *Neu einlesen*. Fehler stehen in der Browser-Konsole (F12). Ein Plugin mit Fehler pausiert, das Rennen läuft weiter.

### Einstellungen in `plugin.json`

| Art | Felder |
|---|---|
| Schalter | `id`, `name`, `default: true` oder `false` |
| Auswahl | `id`, `name`, `options: { wert: "Text" }`, `default` |
| Zahl | `id`, `name`, `default`, `min`, `max`, `step` |

### Schnittstelle `api`

| Aufruf | Wirkung |
|---|---|
| `api.settings` | aktuelle Werte der Einstellungen |
| `api.on(ereignis, fn)` | auf ein Ereignis reagieren, siehe unten |
| `api.hud(klasse)` | Anzeige über dem Rennbild; liefert ein `<div>` |
| `api.css(text)` | eigenes CSS, das `<div>` hat die Klasse `plug-<id>` |
| `api.key(code, name, fn, touch)` | Taste belegen; `touch` ist die Beschriftung für einen Knopf auf dem Handy |
| `api.action(ort, titel, info, fn, zeigen)` | Eintrag im Menü; Ort: `home`, `room`, `results` |
| `api.send(daten)` | Nachricht an die Plugins der anderen im Raum, höchstens 4 KB und 30 pro Sekunde |
| `api.toast(text)`, `api.modal(html)`, `api.closeModal()` | Meldung und Dialog |
| `api.load(name, ersatz)`, `api.save(name, wert)` | im Browser speichern |
| `api.esc(text)`, `api.fmt(sekunden)` | Text für HTML entschärfen, Rundenzeit formatieren |
| `api.game` | laufendes Rennen oder `null`, siehe `client/js/game.js` |
| `api.audio`, `api.THREE`, `api.app` | Ton, 3D-Bibliothek, das ganze Spiel |
| `api.cleanup(fn)` | beim Ausschalten aufräumen; alles oben wird automatisch entfernt |

| Ereignis | Argumente | Wann |
|---|---|---|
| `start`, `end` | `game` | Rennen, Training oder Replay beginnt, endet |
| `frame` | `game, dt, zeit` | jedes Bild |
| `input` | `{ inp, dt, opt, auto }, game` | vor jedem Rechenschritt des eigenen Autos; `inp.steer`, `inp.thr`, `inp.brk` sind änderbar. Wer eingreift, setzt `auto = true`, dann zählt die Runde nicht als Bestzeit |
| `lap`, `finish` | `nachricht, game` | ein Auto beendet eine Runde, das Rennen |
| `timing` | `zeilen, game` | Zwischenstand, etwa alle 0,4 s |
| `message` | `daten, { id, name }` | Nachricht von `api.send` |
| `settings` | `werte` | Einstellung geändert |

Belegte Tasten: Pfeile, WASD, Leertaste, C, V, R, E, Q, L, H, P, Esc, Tab, Umschalt, Strg; mit den mitgelieferten Plugins auch O.

## Mods (nur für dich)

Eine Mod ist eine einzelne `.js`-Datei mit derselben Schnittstelle wie ein Plugin (`export default function (api)`). Du lädst sie im Spiel unter *Startseite → Mods* (`/mods.html`) hoch. Sie bleibt in deinem Browser und wird nicht an Server oder Mitspieler verteilt. Eine Mod darf aber alles, was das Spiel darf, über `api.app` auch Nachrichten an den Server schicken. Installiere nur Mods, denen du vertraust.

Unterschiede zu Plugins: keine `plugin.json` und keine Einstellungen, `api.send` tut nichts, `import` anderer Dateien geht nicht (`api.THREE` steht bereit). Die erste Kommentarzeile ist die Beschreibung. Stört eine Mod die Seite, öffne das Spiel mit `?ohnemods`. Beispiel: `mods-beispiele/tempo-gross.js`.

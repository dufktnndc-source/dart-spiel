# Dartiverse

**Dein Handy zählt mit.** Kostenlose Dart-App im Browser: Das Handy filmt die Scheibe, erkennt die Darts und zählt von selbst. Alleine, gegen Bots, mit bis zu zehn Spielern oder in vier Trainingsspielen. Dazu eine Karriere von der Kneipe bis zur Nummer 1 der Welt, eine Online-Lobby für bis zu vier Freunde und eine Statistik mit Trefferkarte. Ein zweites Gerät kann das Scoreboard sein.

*Free, non-commercial darts scoring web app. Your phone films the board and the score is counted automatically, right in the browser. UI in German.*

## Benutzen

Seite öffnen und auswählen, ob das Gerät filmt, das Scoreboard ist oder beides. Filmt ein anderes Gerät, zeigt das Scoreboard einen Code, der dort eingetippt wird.

Kamerabilder werden nur auf dem Gerät ausgewertet, nicht gespeichert und nicht verschickt. Einzige Ausnahme: Wer freiwillig ein Sammelwort eingibt, lädt nach jeder Aufnahme ein Bild fürs Training hoch. Spieler, Spiele und Rekorde bleiben im Browser.

**Online spielen:** Unter „Freunde“, dann „Online“ eine Lobby erstellen und den sechsstelligen Code oder den Link verschicken. Die Geräte verbinden sich direkt miteinander, es gibt kein Konto und keine öffentliche Liste. Übertragen werden Name, Darts und Punkte. Ein Live-Bild der Scheibe sehen die anderen nur, wenn man es selbst einschaltet; es zeigt nur die Scheibe, ohne Ton, und wird nicht gespeichert.

**Sicherung:** Unter „Statistik“ lassen sich Spieler, Rekorde, Statistik und Karriere als Datei sichern und auf einem anderen Gerät einspielen.

## Aufbau

Kein Build-Schritt, alles sind einfache Dateien. Lokal starten: `python3 -m http.server`, dann http://localhost:8000 öffnen. Nach Änderungen in `index.html` und `manifest.webmanifest` überall `?v=` hochzählen, damit Browser keine alten Dateien mischen.

- `manifest.webmanifest`, `icons/`: Name und Symbol für den Home-Bildschirm
- `index.html`, `style.css`, `app.js`: Bildschirme und Spielablauf
- `disc.js`: gezeichnete Dartscheibe; `flights.js`: alle Flights; `rules.js`: Regeln; `train.js`: Trainingsspiele; `bot.js`: Bots; `voice.js`, `caller/`: Ansagen
- `camera.js`, `board.js`, `engine.js`, `worker.js`: Kamera, Geometrie der Scheibe, Modell; `hilfe.js`: Aufbauhilfe, wenn die Scheibe nicht erkannt wird
- `link.js`: Verbindung zweier Geräte über WebRTC, vermittelt vom öffentlichen PeerJS-Dienst
- `plakat.js`, `plakat.css`: Plakate für Start, Alleine, Freunde und Lobby; `sieg.js`: Siegesbild mit dem letzten Dart und Siegerfoto zum Teilen
- `online.js`, `online-ui.js`: Online-Lobby. Wer sie erstellt, hält den Spielstand, alle anderen schicken ihre Aufnahmen dorthin
- `karriere.js`: Ablauf der Karriere ohne Oberfläche; `karriere-daten.js`, `karriere-texte.js`: Gegner, Turniere, Laden, Nachrichten; `karriere-figur.js`: Figuren und Baukasten; `karriere-oberteile.js`: die Oberteile aus dem Shop und die Andenken; `karriere-pokale.js`: Pokale; `karriere-bild.js`: Bühnen, Konfetti, Logos; `karriere-ui.js`: Bildschirme; `kstart.js` und `kstart.css`: der allererste Karriere-Start; `story-ui.js` und `story.css`: Story, vor und nach dem Spiel, Turnierverlauf, Rangliste. Alle Personen, Turniere und Firmen darin sind erfunden
- `tor.js`, `tor-ui.js`: „Tor 3“, geheime Geldspiele neben dem Turnier, höchstens einmal pro Turnier; berührt Rangliste und Bilanz nicht
- `orte.js`: die zehn Spielorte der Karriere (Bühne, Farben, Publikum)
- `statistik.js`, `statistik-ui.js`: Entwicklung, Trefferkarte, Sicherung
- `store.js`: Speichern im Browser
- `sammeln.js`, `sammeln/einrichten.sql`: freiwilliges Hochladen von Bildern fürs Training, nur mit Sammelwort (Speicher bei Supabase)
- `model/`: Erkennungsmodell; `training/`: wie es nachtrainiert wurde

## Lizenzen und Dank

- **Erkennungsmodell** (`model/darts.onnx`): [Dart Sense](https://github.com/bnww/dart-sense) von **Ben Willshaw**, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), mit eigenen Fotos nachtrainiert und nach ONNX umgewandelt. Nur nicht kommerziell nutzbar.
- Das Modell baut auf [YOLOv8 von Ultralytics](https://github.com/ultralytics/ultralytics) auf (AGPL-3.0).
- **Code dieser App und Trainingsskripte**: AGPL-3.0, siehe `LICENSE`.
- **Caller** (`caller/`): KI-Stimme, erstellt mit [Clippie](https://clippie.ai). Die Aufnahmen stehen nicht unter der AGPL und dürfen nur als Teil dieser App verwendet werden. Ohne sie läuft die App mit der Gerätestimme (`RECORDED = false` in `voice.js`).
- `lib/`: [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.20.1 und [PeerJS](https://github.com/peers/peerjs) 1.5.5, beide MIT
- `fonts/`: Outfit, SIL Open Font License 1.1

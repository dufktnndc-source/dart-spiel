# Dart-Spiel

Kostenlose Dart-App im Browser: Das Handy filmt die Scheibe, erkennt die Darts und zählt von selbst. Alleine, gegen Bots, mit bis zu zehn Spielern oder in vier Trainingsspielen. Ein zweites Gerät kann das Scoreboard sein.

*Free, non-commercial darts scoring web app. Your phone films the board and the score is counted automatically, right in the browser. UI in German.*

## Benutzen

Seite öffnen und auswählen, ob das Gerät filmt, das Scoreboard ist oder beides. Filmt ein anderes Gerät, zeigt das Scoreboard einen Code, der dort eingetippt wird.

Kamerabilder werden nur auf dem Gerät ausgewertet, nicht gespeichert und nicht verschickt. Einzige Ausnahme: Wer freiwillig ein Sammelwort eingibt, lädt nach jeder Aufnahme ein Bild fürs Training hoch. Spieler, Spiele und Rekorde bleiben im Browser.

## Aufbau

Kein Build-Schritt, alles sind einfache Dateien. Lokal starten: `python3 -m http.server`, dann http://localhost:8000 öffnen.

- `index.html`, `style.css`, `app.js`: Bildschirme und Spielablauf
- `disc.js`: gezeichnete Dartscheibe; `rules.js`: Regeln; `train.js`: Trainingsspiele; `bot.js`: Bots; `voice.js`, `caller/`: Ansagen
- `camera.js`, `board.js`, `engine.js`, `worker.js`: Kamera, Geometrie der Scheibe, Modell
- `link.js`: Verbindung zweier Geräte über WebRTC, vermittelt vom öffentlichen PeerJS-Dienst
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

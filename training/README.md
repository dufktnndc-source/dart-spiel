# Training

So ist `model/darts.onnx` entstanden: Ausgangspunkt sind die Gewichte `weights.pt` aus [Dart Sense](https://github.com/bnww/dart-sense) von Ben Willshaw. Sie wurden erst mit 43 eigenen Fotos nachtrainiert, danach in einer zweiten Runde mit 390 (Modell `n390`). Dafür wurden die Gewichte der ersten und zweiten Runde im Verhältnis 1 : 3 gemittelt.

1. `reg.py`: richtet alle Fotos auf ein Referenzfoto aus
2. `labels.py`: Lage der Dartspitzen im Referenzfoto
3. `train.py` mit `data.py` und `common.py`: `python train.py 9 220 6 ziel.pt 2`
4. `export.py`: Umwandlung nach ONNX, `python export.py ziel.pt ../model/darts.onnx`

Erwartet werden `basis/weights.pt` aus Dart Sense und der Ordner `fotos/` mit den Fotos und ihren Angaben. Die Fotos sind privat und nicht enthalten.

Benutzt wurden Python mit ultralytics 8.4.253, torch 2.16.0, onnx 1.24.0, onnxslim 0.1.101 und opencv-python.

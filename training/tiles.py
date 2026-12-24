# Liest die Angaben zu den Fotos (eine JSON-Zeile je Aufnahme)
import json
R=sorted([json.loads(l) for l in open('fotos/rows.txt') if l.startswith('{') and '"data"' in l],key=lambda d:d['data']['t'])

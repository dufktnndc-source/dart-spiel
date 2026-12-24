// Karriere: Schlagzeilen und Geschichte. {ich} = dein Name, {gegner}, {gnick}, {stand}, {avg}, {event}, {ort}, {rang}, {finish}
(function (root) {
  const BLATT = { bar: 'Kreidetafel', liga: 'Kreisblatt', quali: 'Dart-Kurier', tour: 'Dart-Kurier', wm: 'Dart-Kurier' };
  const NEWS = {
    sieg: [
      ['{ich} schlägt {gegner} {stand}', 'Ein sauberer Auftritt mit {avg} Punkten im Schnitt.'],
      ['{stand}: {ich} ist eine Runde weiter', '{gegner} fand kein Mittel und gratulierte fair.'],
      ['{gegner} ausgebremst', '{ich} gewinnt {stand} und wirkt dabei immer sicherer.'],
      ['Ruhige Hand, klarer Kopf', '{ich} lässt sich von {gnick} nicht aus der Ruhe bringen. Endstand {stand}.'],
      ['{ich} liefert', 'Kein Spektakel, aber ein verdientes {stand} gegen {gegner}.'],
      ['Wieder ein Haken dran', '{gegner} ist geschlagen, der Weg geht weiter.'],
    ],
    klar: [
      ['Zu null! {ich} macht kurzen Prozess', '{gegner} kam kaum zum Trinken, da war es schon vorbei.'],
      ['{gnick} chancenlos', '{stand}. Mehr muss man dazu nicht schreiben.'],
      ['Durchmarsch', '{ich} gibt gegen {gegner} kein einziges Leg ab.'],
      ['Das ging schnell', '{ich} fegt {gegner} mit {stand} von der Bühne.'],
    ],
    knapp: [
      ['Krimi bis zum letzten Doppel', '{ich} behält im letzten Leg die Nerven und schlägt {gegner} {stand}.'],
      ['Puh! {ich} zittert sich weiter', '{stand} gegen {gegner}. Im Saal war es so still, dass man die Flights hörte.'],
      ['Ein Dart Unterschied', '{gegner} war dran. {ich} war schneller.'],
      ['Herzklopfen inklusive', 'Entscheidungsleg, volle Halle, {ich} trifft. {gegner} schüttelt den Kopf.'],
    ],
    wende: [
      ['Schon abgeschrieben, dann das!', '{ich} dreht das Spiel gegen {gegner} noch zum {stand}.'],
      ['Comeback des Tages', 'Nach dem Rückstand holt {ich} Leg um Leg auf. {gegner} ist sprachlos.'],
      ['Totgesagte werfen länger', '{gegner} hatte die Hand am Sieg. {ich} hatte die besseren Nerven.'],
    ],
    riese: [
      ['Sensation! {gnick} ist raus', '{ich} wirft {gegner} aus dem Turnier. Damit hat niemand gerechnet.'],
      ['Wer ist {ich}?', 'Das fragt sich seit heute auch {gegner}. {stand} gegen einen der Großen.'],
      ['David trifft Doppel', '{ich} stürzt mit {gegner} jemanden, der meilenweit vorne stand.'],
    ],
    tobi: [
      ['Blitz abgeleitet', 'Im ewigen Duell mit Tobi Reimann hat diesmal {ich} das letzte Wort: {stand}.'],
      ['{ich} gewinnt das Duell der alten Freunde', 'Tobi Reimann nimmt es sportlich. Fast.'],
      ['Reimann muss zuschauen', '{ich} schlägt den alten Rivalen {stand}. Die Revanche ist schon angekündigt.'],
    ],
    tobiweg: [
      ['Reimann schlägt zu', 'Im Duell der alten Freunde jubelt diesmal Tobi: {stand} gegen {ich}.'],
      ['Der Blitz trifft', 'Tobi Reimann gewinnt gegen {ich} und postet noch auf der Bühne ein Foto.'],
    ],
    thorne: [
      ['Die Krone wackelt', '{ich} besiegt Alistair Thorne mit {stand}. In der Halle steht niemand mehr auf seinem Platz, alle stehen darauf.'],
      ['Thorne geschlagen!', 'Der große Alistair Thorne verbeugt sich vor {ich}. So etwas hat man lange nicht gesehen.'],
    ],
    weg: [
      ['Aus für {ich}', '{gegner} war an diesem Tag einfach besser. Endstand {stand}.'],
      ['{gegner} beendet den Lauf', '{ich} findet nicht ins Spiel und verliert {stand}.'],
      ['Heute nicht', '{ich} scheitert an {gnick}. Der Blick geht schon zum nächsten Termin.'],
      ['Koffer packen', '{stand} gegen {gegner}. {ich} verlässt die Halle durch den Hinterausgang.'],
      ['Kein Glück am Doppel', '{ich} hatte Chancen, {gegner} hatte das Ende.'],
    ],
    wegknapp: [
      ['Bitter! Ein Doppel fehlt', '{ich} verliert gegen {gegner} erst im letzten Leg.'],
      ['Ganz nah dran', '{stand}. {gegner} atmet auf, {ich} ärgert sich.'],
      ['Nur ein Leg', 'So wenig fehlte {ich} gegen {gegner}. Beide bekamen Applaus.'],
    ],
    finalweg: [
      ['Im Finale gestoppt', '{ich} verliert gegen {gegner}. Der zweite Platz glänzt trotzdem.'],
      ['Silber für {ich}', '{gegner} holt den Titel beim {event}. Ein großer Abend war es für beide.'],
    ],
    titel: [
      ['{ich} gewinnt: {event}', 'Der Pokal geht nach {stand} gegen {gegner} an {ich}. {ort} feiert.'],
      ['Titel!', '{ich} hebt in {ort} den Pokal. Finalgegner {gegner} klatscht am längsten.'],
      ['Ein Abend für die Vitrine', '{event}: {ich} bleibt als Letztes übrig.'],
    ],
    major: [
      ['Ganz großer Wurf in {ort}', '{ich} gewinnt „{event}“ und gehört jetzt zu den ganz Großen.'],
      ['Die Dartwelt kennt einen neuen Namen', '{ich} schlägt {gegner} {stand} und gewinnt den Titel in {ort}.'],
    ],
    wm: [
      ['WELTMEISTER!', '{ich} gewinnt in der Sternhalle das Finale gegen {gegner}. In einer kleinen Kneipe im Norden fallen sich alle in die Arme.'],
    ],
    barmeister: [['Neuer Name am Balken', '{ich} gewinnt die Kneipenmeisterschaft. Manni schnitzt noch heute Nacht.'], ['Krone aus Bierdeckeln', '{ich} ist Meister im Goldenen Dart. {gegner} spendiert die Limo.']],
    aufstieg: [['Aufstieg!', '{ich} verlässt die Kreisliga nach oben. Der Bus zur Qualifikation fährt um sechs.']],
    karte: [['Die Karte ist da', '{ich} darf auf die Tour. 128 Plätze gibt es auf der Welt, einer gehört jetzt {ich}.']],
    max: [['180!', '{ich} trifft dreimal die Triple 20. Der Caller holt extra Luft.'], ['Drei Pfeile, ein Loch', '{ich} wirft gegen {gegner} die 180.']],
    finish: [['{finish} auf einen Streich', '{ich} macht gegen {gegner} ein Finish, das man sich zweimal ansieht.'], ['Finish des Tages: {finish}', 'Alle warten auf einen Fehler. {ich} wartet nicht.']],
    rang: [
      ['{ich} klettert auf Platz {rang}', 'Die neue Weltrangliste ist da. Der Pfeil zeigt nach oben.'],
      ['Platz {rang} für {ich}', 'In den Büros der anderen Profis wird der Name jetzt notiert.'],
    ],
    rangweg: [['{ich} rutscht auf Platz {rang}', 'Die Punkte vom letzten Jahr sind weg. Jetzt müssen neue her.'], ['Es geht abwärts', '{ich} steht nur noch auf Platz {rang}. Die Tour verzeiht wenig.']],
    eins: [['Nummer 1 der Welt', 'Von der Kneipe bis ganz nach oben: {ich} führt die Weltrangliste an.']],
    andere: [
      ['{gegner} gewinnt: {event}', 'In {ort} gab es für {gnick} am Ende kein Halten mehr.'],
      ['{event} geht an {gegner}', 'Ein souveräner Auftritt bis zum letzten Doppel.'],
      ['Pokal für {gegner}', '{ort} erlebt ein Finale mit allem, was dazugehört.'],
    ],
    klatsch: [
      ['Hale misst nach', 'Duncan Hale hat sich beschwert, der Caller habe 0,3 Sekunden zu früh gerufen.'],
      ['Mori eröffnet Faltkurs', 'Kenji Mori zeigt Fans, wie man Flights faltet. Nach zwei Stunden hat jemand einen Kranich.'],
      ['Ibarra verschläft Interview', 'Rafael Ibarra kam 40 Minuten zu spät und sagte: „Ich war die ganze Zeit da. Innerlich.“'],
      ['Thorne bekommt eigene Briefmarke', 'Alistair Thorne findet sein Kinn darauf „etwas bescheiden geraten“.'],
      ['Okoye wirft Scheibe von der Wand', 'Im Training. Mit dem ersten Dart. Der Hausmeister verlangt ein Autogramm.'],
      ['Falk meditiert jetzt', 'Linus Falk sitzt vor jedem Spiel zehn Minuten still. Sein Trainer sagt: „Es waren vier.“'],
      ['Aasen badet im Fjord', 'Ingvild Aasen schwört auf Eisbaden vor dem Turnier. Ihr Hotelnachbar schwört dagegen.'],
      ['Wolny verliert Wette', 'Marek Wolny muss eine Woche lang nur auf Doppel werfen. „Schlimmer geht’s nicht“, sagt er.'],
      ['Van Doorn sucht Gegner', 'Lieke van Doorn hat beim Kneipensport in Utrecht 41 Gäste besiegt. Dann war Sperrstunde.'],
      ['Der Teppich ist länger geworden', 'Die Tour verlegt neue Teppiche. Sechs Profis messen heimlich die Wurflinie nach.'],
    ],
  };

  // Personen, die dir schreiben
  const WHO = { manni: { n: 'Manni', was: 'Wirt im Goldenen Dart', look: { h: 'kranz', c: 4, k: 1, b: 'voll', s: 3, m: 'latz' } }, rike: { n: 'Rike Sommer', was: 'Dart-Kurier', look: { h: 'bob', c: 6, k: 0, g: 1, s: 8, m: 'glatt' } }, tobi: { n: 'Tobi', was: 'Der Blitz' }, thorne: { n: 'Alistair Thorne', was: 'Nummer 1 der Welt' }, gerda: { n: 'Gerda', was: 'Oma Doppel' } };

  // Nachrichten. a = Antworten [Text, Punkte für Tobi/Manni, Reaktion]
  const MAIL = {
    start: { von: 'manni', t: ['Na, auch mal werfen? Die Scheibe da hinten hängt seit 1987. Die 20 ist ein bisschen durchgeworfen, der Rest geht noch.', 'Freitag ist Feierabend-Runde. Kalle sucht wen zum Verlieren. Er weiß nur noch nicht, dass er selbst gemeint ist.'] },
    barSieg: { von: 'manni', t: ['Du hast Kalle vom Hocker geholt! Das hat seit dem Rohrbruch 2011 keiner geschafft.', 'Nächste Woche ist kleiner Pokalabend. Vier Leute, zwei Siege, ein Schnitzel.'] },
    barWeg: { von: 'manni', t: ['Kopf hoch. Kalle hat auch mal verloren. Einmal.', 'Nächste Woche ist kleiner Pokalabend. Komm vorbei, die Scheibe läuft nicht weg.'] },
    tobi1: { von: 'tobi', t: ['Hey! Wir haben am selben Abend angefangen, erinnerst du dich? Ich spiel bei der Kneipenmeisterschaft auch mit. Mach dir keine Hoffnungen auf den Balken.'], a: [['Wir sehen uns im Finale.', 1, 'Haha, abgemacht! Ich halt dir einen Platz frei.'], ['Wer war noch mal Tobi?', -1, 'Autsch. Das wirst du bereuen. Mit Ansage.']] },
    meister: { von: 'manni', t: ['Acht Leute, drei Runden, ein Name am Balken. So geht Kneipenmeisterschaft.', 'Und hör zu: Am Freitag sitzt einer von der Kreisliga am Tresen. Wer ins Finale kommt, den nimmt er mit.'] },
    meisterWeg: { von: 'manni', t: ['Der Mann von der Liga hat gefragt, wann du wieder spielst. Ich hab gesagt: nächsten Freitag.', 'Also spielst du nächsten Freitag. Neue Meisterschaft, neues Glück. Ist ja meine Kneipe.'] },
    ligaStart: { von: 'manni', t: ['Kreisliga! Ich hab dir ein Trikot rausgesucht. Es ist von 1994 und riecht auch so.', 'Sieben Spieltage. Die ersten zwei steigen auf, Platz 3 bis 8 müssen in die Relegation. Eine Niederlage wirft dich hier noch nicht raus.'] },
    ligaTobi: { von: 'tobi', t: ['Rate mal, wer auch in der Kreisliga ist. Ich hab denen gesagt, ich bin der aus der Kneipe mit Talent.'], a: [['Schön, dass du da bist.', 1, 'Hm. Darauf war ich nicht vorbereitet. Danke!'], ['Dann haben sie uns verwechselt.', -1, 'Du bist so witzig. Spieltag kommt.']] },
    ligaMitte: { von: 'gerda', t: ['Schätzchen, ich hab dich in der Zeitung gesehen. Du ziehst beim letzten Dart die Schulter hoch. Lass das.', 'Und iss was Warmes.'] },
    relegation: { von: 'manni', t: ['Relegation. Ein Spiel, alles oder nichts. Ich hab die Kneipe zugemacht und fahre mit.'] },
    relegationWeg: { von: 'manni', t: ['Noch ist nichts verloren, es gibt einen zweiten Termin. Ich hab extra nachgefragt. Dreimal.'] },
    qualiStart: { von: 'manni', t: ['Die Qualifikation. Jeden Tag 16 Leute, jeder Sieg bringt einen Punkt. Mit fünf Punkten hast du die Karte, oder du gewinnst gleich einen ganzen Tag.', 'Ich war 1993 selbst dort. Vier Punkte hatte ich. Rest 32, drei Darts. Ich red nicht so gern drüber.'], a: [['Was ist passiert?', 1, 'Doppel 16. Dreimal Draht. Am nächsten Tag hab ich die Kneipe gekauft. Und jetzt geh werfen.'], ['Ich hol die Karte für uns beide.', 1, 'Jetzt muss ich mal kurz Gläser spülen. Im Nebenraum. Allein.']] },
    qualiWeg: { von: 'manni', t: ['Deine Punkte bleiben stehen. Morgen ist wieder ein Tag, wörtlich.', 'Schlaf was. Und nicht mehr an die Doppel denken.'] },
    karte: { von: 'manni', t: ['DU HAST SIE. Du hast sie wirklich.', 'Ich hab hier gerade eine Lokalrunde geworfen. Das mach ich sonst nur bei Rohrbruch.'] },
    tourStart: { von: 'rike', t: ['Hallo! Rike Sommer vom Dart-Kurier. Ich schreibe über alle, die neu auf der Tour sind. Die meisten sind nach einem Jahr wieder weg.', 'Dein erster Platz in der Weltrangliste: 128 von 128. Was soll ich schreiben?'], a: [['Schreib: Es kann nur aufwärts gehen.', 1, 'Bescheiden und richtig. Das nehme ich.'], ['Schreib: Platz 1 ist bald frei.', -1, 'Mutig! Alistair Thorne liest das Blatt übrigens jeden Morgen.']] },
    tourTobi: { von: 'tobi', t: ['Tourkarte, Baby! Ich hab jetzt einen Manager. Er heißt Sven und sagt, ich soll nicht mehr mit Leuten aus der Kneipe schreiben. Ich schreib dir trotzdem. Noch.'], a: [['Glückwunsch, ehrlich.', 1, 'Danke. Das hat sonst keiner gesagt. Außer Sven, aber den bezahl ich.'], ['Grüß Sven von mir.', -1, 'Sven sagt, er kennt dich nicht.']] },
    tourErste: { von: 'manni', t: ['Ich hab das ganze Spiel hier auf dem großen Fernseher gezeigt. Kalle hat dreimal geklatscht. Dreimal!'] },
    wien: { von: 'rike', t: ['Wien ist das erste große Turnier des Jahres: doppelte Punkte, dreifaches Preisgeld, eine Krone statt Pokal. Wer hier weit kommt, macht einen Sprung.'] },
    tobiOben: { von: 'tobi', t: ['Hast du die Rangliste gesehen? Mein Name steht da jetzt in Fett. Sven sagt, ich bin eine Marke. Eine Marke wirft übrigens nicht mehr gegen jeden.'], a: [['Freut mich für dich.', 1, 'Das klingt, als würdest du es ernst meinen. Sven sagt, das ist ein Trick.'], ['Marken kann man auch anlecken.', -1, 'Ich blockier dich. Morgen. Vielleicht.']] },
    thorneKennt: { von: 'thorne', t: ['Man hat mir von dir erzählt. Ich habe nachgeschlagen, wo dein Ort liegt. Er ist auf meiner Karte nicht verzeichnet.', 'Weiter so. A.T.'] },
    wmStart: { von: 'manni', t: ['Die Sternhalle. Früher hab ich das mit meinem Vater im Radio gehört. Ja, Darts im Radio. Man hörte vor allem Klatschen.', '64 Spieler, sechs Runden. Ich hab ein Ticket. Block C, ganz oben, hinter der Säule. Ich seh nichts, aber ich bin da.'] },
    wmPech: { von: 'manni', t: ['Nur die ersten 64 dürfen direkt rein. Aber es gibt die Letzte Chance: ein einziges Spiel um den letzten Platz. Du hast schon Schlimmeres gewonnen.'] },
    wmZu: { von: 'manni', t: ['Dann schauen wir die WM dieses Jahr zusammen. Hier, am Tresen. Und nächstes Jahr schau ich dir zu.'] },
    wmHalb: { von: 'tobi', t: ['Ich weiß, wir haben uns eine Weile nicht gut geschrieben. Ich hab Sven gefeuert. Und ich sitze gerade im Goldenen Dart, zwischen Kalle und Gerda, und drücke dir die Daumen. So. Jetzt ist es raus.'], a: [['Danke, Tobi. Das bedeutet mir was.', 2, 'Gewinn das Ding. Für die Scheibe von 1987.'], ['Halt mir einen Hocker frei.', 1, 'Schon erledigt. Kalle steht. Kalle!!']] },
    wmFinale: { von: 'manni', t: ['Ich war heute früh an deiner Umkleide. In der Schachtel sind meine Darts von 1993. Du musst sie nicht werfen. Aber nimm die Flights.', 'Falls 32 übrig sind: Doppel 16. Du weißt schon. Nicht an den Draht denken.'] },
    wmTitel: { von: 'manni', t: ['Weltmeister. Ich schreib das noch mal: Weltmeister.', 'Ich hab das Schild draußen geändert. Da steht jetzt: „Zum Goldenen Dart. Hier fing alles an.“'] },
    neueSaison: { von: 'rike', t: ['Neue Saison, alte Regel: Deine Punkte vom letzten Jahr fallen Turnier für Turnier weg. Wer oben bleiben will, muss sie sich neu verdienen.'] },
    tobiTief: { von: 'tobi', t: ['Sven hat gekündigt. Also: Ich hab ihm gekündigt, aber er war schneller. Seitdem treff ich nicht mal die Wand. Wie machst du das eigentlich, dass du ruhig bleibst?'], a: [['Komm am Freitag in die Kneipe. Wir werfen eine Runde.', 2, 'Freitag. Ich bring die Erdnüsse mit.'], ['Weniger Fotos, mehr Doppel.', 0, 'Das hat Gerda auch gesagt. Wörtlich.']] },
    top10: { von: 'rike', t: ['Einstellig in der Weltrangliste! In unserem Archiv habe ich deinen ersten Artikel gefunden. Er war vier Zeilen lang. Dein Name war falsch geschrieben. Entschuldigung dafür.'] },
    zwei: { von: 'thorne', t: ['Ich höre deine Schritte auf der Treppe. Komm ruhig herauf. Aber klopf an. A.T.'] },
    eins: { von: 'thorne', t: ['Der Stuhl gehört dir. Er ist unbequemer, als er aussieht. Ich werde dich jagen. Mit Vergnügen. A.T.'] },
    einsManni: { von: 'manni', t: ['Nummer 1 der Welt. An meiner Scheibe hat das angefangen. Ich hab sie heute abgehängt und eingerahmt. Kalle wirft jetzt auf einen Bierdeckel.', 'Komm bald vorbei. Dein Name steht am Balken, und dein Hocker ist frei.'] },
    endlos: { von: 'rike', t: ['Und jetzt? Jetzt kommen alle anderen. Die Karriere geht weiter, solange du willst: neue Saison, neue Gegner, und der Platz ganz oben muss jedes Jahr neu verdient werden.'] },
  };

  root.KTexte = { BLATT, NEWS, WHO, MAIL };
  if (typeof module !== 'undefined') module.exports = root.KTexte;
})(typeof self !== 'undefined' ? self : globalThis);

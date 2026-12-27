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

  // ---------- Die zehn Orte ----------
  // n = Name im Dart-Haus, da = so ist es hier, an / sieg / weg = Stammtisch beim Ankommen, nach einem Sieg, nach einer Niederlage [wer, was]
  // vor, gw, gl = Gegner vor dem Spiel, nach deinem Sieg, nach deiner Niederlage, t = Überschriften für deine Geschichte
  const ORT = {
    bar: {
      n: 'Bar', da: 'Holz, Limo und eine Scheibe, die schon alles gesehen hat. Hier kennt jeder jeden.',
      an: [['gerda', 'Ein neues Gesicht am Tresen! Kuchen steht hinten, Darts hängen vorne.'], ['kalle', 'Mein Hocker ist mein Hocker. Sonst darfst du alles.']],
      sieg: [['gerda', 'Das neue Gesicht räumt auf! Ich back einen Kuchen in Scheibenform.'], ['pit', 'Dein Name kommt an den Balken. Ich halt die Leiter.']],
      weg: [['gerda', 'Kopf hoch. Verlieren kann man bei uns gut, das üben alle.'], ['kalle', 'Die Scheibe hing schief. Ich hab es gesehen.']],
      vor: ['Heute Abend zahlst du die Runde.', 'Ich hab den Tisch am Fenster frei gemacht. Für deine Tränen.', 'Erst wir zwei, dann Erdnüsse.'],
      gw: ['Gut geworfen. Die Limo geht auf mich.', 'Das erzählst du bitte keinem.'], gl: ['Hausrecht. So ist das hier.', 'Nicht traurig sein. Hier verliert jeder mal gegen mich.'],
      t: ['Der erste Abend', 'Am Tresen', 'Der Balken'],
    },
    liga: {
      n: 'Kreisliga', da: 'Grüne Wände, Wimpel und Filterkaffee. Sieben Spieltage, acht Leute, eine Tabelle.',
      an: [['jens', 'Liga! Nimm eine Jacke mit, im Vereinsheim geht die Heizung nur freitags.'], ['gerda', 'Kreisliga, mein Gott. Ich hab dir Brote geschmiert.']],
      sieg: [['rolf', 'Aufgestiegen! Ich hab die Tabelle ausgedruckt und über die Kasse gehängt.'], ['jens', 'Raus aus der Kreisliga! Kalle hat kurz gelächelt. Es gibt Zeugen.']],
      weg: [['gerda', 'Dann eben die Relegation. Umwege sind auch Wege.'], ['pit', 'Nur die Harten kommen in die Relegation. Oder so ähnlich.']],
      vor: ['Spieltag! Der Kaffee ist schon fertig. Du auch?', 'Punkte gibt es hier nur gegen Unterschrift.', 'Ich hab die Tabelle auswendig gelernt. Du stehst zu hoch.'],
      gw: ['Zwei Punkte für dich. Trag sie bitte leserlich ein.', 'Gut gemacht. Die Tabelle lügt leider nicht.'], gl: ['Zwei Punkte für mich. Danke fürs Mitmachen.', 'Fahr langsam heim, dann hast du mehr vom Abend.'],
      t: ['Der erste Spieltag', 'Auswärts', 'Die Tabelle'],
    },
    quali: {
      n: 'Qualifikation', da: 'Eine kalte Halle, Scheibe neben Scheibe, und alle wollen dasselbe: die Tourkarte.',
      an: [['aylin', 'Messehalle! Da war ich mal wegen einer Küche. Viel Glück!'], ['kalle', 'Da hängen 16 Scheiben. Such dir eine, die gerade hängt.']],
      sieg: [['gerda', 'Die Tourkarte! Manni hat sie zweimal umgedreht und nichts gesagt. Das ist viel.'], ['jens', 'Tourkarte! Ab heute sagst du bitte trotzdem noch Hallo.']],
      weg: [['rolf', 'Morgen ist auch noch ein Tag. Hier stimmt das sogar.'], ['gerda', 'Deine Punkte bleiben stehen. Mein Kuchen auch.']],
      vor: ['Scheibe 7, gleich nach der Durchsage.', 'Ich hab die Karte schon fast in der Tasche.', 'Fünf Punkte brauch ich. Einer davon bist du.'],
      gw: ['Viel Glück mit der Karte. Ich versuch es morgen wieder.', 'Sauber. Ich geh dann mal zum Kaffeeautomaten.'], gl: ['Ein Punkt näher an der Karte. Tut mir leid. Nicht sehr.', 'Morgen ist wieder ein Tag. Für mich noch heute.'],
      t: ['Scheibe 7', 'Die Durchsage', 'Die Karte'],
    },
    nebel: {
      n: 'Nebelhorn Open', da: 'Hafen, Nebel und ein Leuchtturm neben der Bühne. Hier beginnt jede Saison.',
      an: [['pit', 'Hamburg! Bring Fischbrötchen mit. Sechs. Nein, acht.'], ['gerda', 'Zieh was Warmes an, am Hafen zieht es.']],
      sieg: [['pit', 'Sieg am Hafen! Ich hab so laut getutet, dass die Nachbarn wach waren.'], ['gerda', 'Ein Leuchtturm als Pokal! Passt der überhaupt ins Regal?']],
      weg: [['kalle', 'Nebel. Da trifft keiner was.'], ['gerda', 'Hauptsache, du hast ein Fischbrötchen gehabt.']],
      vor: ['Die Scheibe sieht man auch bei Nebel. Schade für dich.', 'Ich war vor dir am Hafen. Das wird so bleiben.', 'Hörst du das Horn? Das ist für dich.'],
      gw: ['Volle Fahrt voraus, du bist weiter.', 'Ich geh jetzt Schiffe gucken. Gutes Spiel.'], gl: ['Leinen los. Ich bleib noch ein bisschen.', 'Der Nebel war schuld. Sag das ruhig allen.'],
      t: ['Der erste Auftritt', 'Die Nacht am Hafen', 'Der Leuchtturm'],
    },
    tulpe: {
      n: 'Tulpen Masters', da: 'Windmühlen, Tulpen und ein Saal in Orange. Hier singt das Publikum bei jedem Treffer.',
      an: [['gerda', 'Holland! Bring mir Zwiebeln mit. Die für den Garten.'], ['jens', 'Fahr mit dem Rad zur Halle, das machen da alle.']],
      sieg: [['gerda', 'Eine Tulpe, die nie verwelkt! Ich bin ganz gerührt.'], ['rolf', 'Utrecht gewonnen! Wir haben hier alle Orange getragen. Ich eine Warnweste.']],
      weg: [['gerda', 'Dann blüht es eben woanders.'], ['aylin', 'Gegen so viel Orange kommt man schwer an.']],
      vor: ['Hier singen alle mit. Nur nicht für dich.', 'Ich hab den Saal im Rücken. Und Rückenwind.', 'Fahrrad abgeschlossen? Gut, es dauert länger.'],
      gw: ['Blumen für dich. Die ganz großen.', 'Der Saal singt deinen Namen. Unverschämt.'], gl: ['Tulpen gibt es am Ausgang.', 'Der Wind hat gedreht. Zu mir.'],
      t: ['Orange überall', 'Der Wind dreht', 'Die Tulpe'],
    },
    hoch: {
      n: 'Highland Classic', da: 'Eine Burg, zwei Feuerschalen und ein Dudelsack, der erst beim ersten Dart aufhört.',
      an: [['kalle', 'Schottland. Da ist das Wetter wie meine Laune. Fühl dich wohl.'], ['aylin', 'Bitte ein Foto im Rock! Für die Pinnwand.']],
      sieg: [['kalle', 'Eine Burg erobert. Nicht schlecht mit nur drei Darts.'], ['gerda', 'Eine Distel im Regal. Ich staub vorsichtig ab.']],
      weg: [['jens', 'Der Dudelsack war zu laut. Eindeutig.'], ['gerda', 'Komm heim, hier ist es wenigstens warm.']],
      vor: ['Diese Burg hat schon andere kommen und gehen sehen.', 'Wenn der Dudelsack spielt, ist es für dich zu spät.', 'Such dir ein Feuer. Es wird kalt für dich.'],
      gw: ['Die Burg gehört dir. Mach das Tor zu, wenn du gehst.', 'Respekt. Das sagt man hier oben nur einmal.'], gl: ['Die Mauer hat gehalten.', 'Nimm den Dudelsack nicht persönlich.'],
      t: ['Vor der Burg', 'Zwischen den Feuern', 'Die Distel'],
    },
    krone: {
      n: 'Preis von Wien', da: 'Kronleuchter, roter Samt und ein Publikum im Abendkleid. Zwischen den Würfen wird geflüstert.',
      an: [['gerda', 'Wien! Kämm dich bitte. Und bring Torte mit.'], ['rolf', 'Ich schau im Anzug zu. Er passt noch. Oben.']],
      sieg: [['gerda', 'Wien gewonnen! Rolf hat Tränen in den Augen und Torte am Kinn.'], ['pit', 'Eine Krone im Regal. Müssen wir jetzt Sie sagen?']],
      weg: [['gerda', 'Nach Wien fährt man sowieso wegen der Torte.'], ['rolf', 'Ich lass den Anzug an. Vielleicht wird er noch gebraucht.']],
      vor: ['Schönes Hemd. Wird dir nicht helfen.', 'Beim Walzer führt immer einer. Rate, wer.', 'Bitte leise verlieren, hier hört man alles.'],
      gw: ['Verbeugung. Das war eine schöne Vorstellung.', 'Der Walzer ging an dich.'], gl: ['Der Vorhang fällt. Bis bald.', 'Applaus für uns beide. Für mich ein bisschen mehr.'],
      t: ['Roter Samt', 'Im Walzertakt', 'Die Krone'],
    },
    iberia: {
      n: 'Iberia Open', da: 'Sonne, Orangen und Kacheln bis unters Dach. Gespielt wird erst, wenn es dunkel ist.',
      an: [['aylin', 'Valencia! Eincremen, auch auf der Bühne.'], ['pit', 'Bring Orangen mit. Kalle glaubt nicht, dass die da an Bäumen hängen.']],
      sieg: [['aylin', 'Sieg in Spanien! Heizung an, Sonnenbrillen auf, alle tanzen.'], ['kalle', 'Eine Sonne als Pokal. Jetzt blendet es am Stammplatz.']],
      weg: [['pit', 'Immerhin braun geworden?'], ['gerda', 'Dann iss noch was Gutes und komm heim.']],
      vor: ['Erst Siesta, dann du.', 'Hier wird es heiß. Und zwar für dich.', 'Ich hab die Sonne im Rücken.'],
      gw: ['Olé. Heute für dich.', 'Ich leg mich in die Sonne. Du darfst weiterspielen.'], gl: ['Olé. Für mich, nicht für dich.', 'Nimm dir eine Orange mit. Oder zwei.'],
      t: ['Nach der Siesta', 'Unter Orangenbäumen', 'Die Sonne'],
    },
    lichter: {
      n: 'Lichter-Pokal', da: 'Schnee, Lichterketten und grünes Licht am Himmel. Vor der Halle riecht es nach Zimt.',
      an: [['jens', 'Kopenhagen! Im Schnee! Zieh zwei Paar Socken an.'], ['gerda', 'Ich hab dir Handschuhe gestrickt. Zum Werfen bitte ausziehen.']],
      sieg: [['gerda', 'Der Pokal leuchtet! Wir haben das Licht ausgemacht und nur geguckt.'], ['jens', 'Kopenhagen gehört dir! Hier schneit es jetzt auch. Bierdeckel.']],
      weg: [['aylin', 'Nimm eine Zimtschnecke. Dann nimm noch eine.'], ['gerda', 'Kalte Hände! Ich hab dir doch Handschuhe mitgegeben.']],
      vor: ['Kalte Halle, ruhige Hand. Meine.', 'Nach dir gibt es Zimtschnecken.', 'Das grüne Licht da oben? Das ist für mich.'],
      gw: ['Du leuchtest heute. Ich geh Schnee schieben.', 'Warm gespielt. Gut gespielt.'], gl: ['Winterpause für dich.', 'Ich schick dir eine Zimtschnecke ins Hotel.'],
      t: ['Schnee vor der Halle', 'Lichterketten', 'Das grüne Licht'],
    },
    wm: {
      n: 'Weltmeisterschaft', da: 'Die Sternhalle. Tausende Menschen, ein goldener Stern und der größte Pokal der Welt.',
      an: [['gerda', 'WM! Der Fernseher steht auf zwei Kisten. Alle schauen zu.'], ['kalle', 'Sternhalle. Ich steh sogar auf. Einmal.']],
      sieg: [['gerda', 'WELTMEISTER! Kalle hat getanzt. Auf dem Tisch. KALLE!'], ['rolf', 'Ich weine nicht, ich hab einen Dart im Auge. Weltmeister!']],
      weg: [['gerda', 'Du warst bei der WM im Fernsehen. Das reicht mir fürs ganze Jahr.'], ['kalle', 'Nächstes Jahr. Ich räum den Fernseher gar nicht erst weg.']],
      vor: ['So weit oben ist die Luft dünn. Atme langsam.', 'Die ganze Welt schaut zu. Kein Druck.', 'Der Stern da oben hat Platz für einen Namen.'],
      gw: ['Hol das Ding. Dann hat sich mein Abend wenigstens gelohnt.', 'Die Halle gehört dir. Pass gut auf sie auf.'], gl: ['Der Stern bleibt noch hängen. Bis nächstes Jahr.', 'Es war mir eine Ehre. Und ein Vergnügen.'],
      t: ['Die Sternhalle', 'Kein Druck', 'Der goldene Stern'],
    },
  };
  const OHNEWM = ['gerda', 'Dann schauen wir die WM eben zusammen. Ich mach Suppe.'];
  // Je nachdem, wie du bisher geantwortet hast: f = freundlich, r = Rivale
  const TON = {
    f: { vor: ['Schön, dass du es bist. Viel Glück uns beiden.', 'Wir zwei wieder. Ich freu mich drauf.'], gw: ['Gegen dich verlier ich fast gern. Fast.', 'Verdient. Schreib mir, wenn du im Finale stehst.'], gl: ['Tut mir fast leid. Kopf hoch, du triffst wieder.', 'Das war eng. Gern bald wieder so.'] },
    r: { vor: ['Ich hab nichts vergessen.', 'Diesmal reden nur die Darts.'], gw: ['Genieß es. Ich hab mir jeden Dart gemerkt.', 'Das kommt auf die Liste. Ganz oben.'], gl: ['Heute ganz still bei dir. Gefällt mir.', 'Ich hab noch deine letzte Nachricht. Schön, oder?'] },
  };
  // Antworten: [was du schreibst, freundlich oder frech, was zurückkommt]
  const REDE = {
    vor: [
      [['Viel Glück.', 1, 'Dir auch. Fast ehrlich gemeint.'], ['Heb dir die Luft für das Spiel auf.', -1, 'Ha! Das wird ein Abend.']],
      [['Ich freu mich drauf.', 1, 'Ich mich auch. Bis gleich.'], ['Zieh dich warm an.', -1, 'Ich bin schon warm.']],
      [['Danach eine Limo zusammen?', 1, 'Die Limo geht auf mich.'], ['Pack schon mal den Koffer.', -1, 'Der Koffer bleibt zu.']],
    ],
    gw: [
      [['Danke, du warst aber nah dran.', 1, 'Nett gelogen. Danke.'], ['Üben hilft.', -1, 'Das merk ich mir.']],
      [['Gutes Spiel, jederzeit wieder.', 1, 'Abgemacht. Ich bring Kekse mit.'], ['War das schon alles?', -1, 'Wir sehen uns wieder.']],
      [['Du hattest Pech am Doppel.', 1, 'Genau das erzähl ich auch allen.'], ['Tja.', -1, 'Tja? Na warte.']],
    ],
    gl: [
      [['Verdient gewonnen.', 1, 'Stark von dir. Respekt.'], ['Nächstes Mal bist du dran.', -1, 'Dann bring Zeit mit.']],
      [['Wie machst du das mit den Doppeln?', 1, 'Ausatmen, dann werfen. Mehr ist es nicht.'], ['Reines Glück.', -1, 'Glück trainiere ich täglich.']],
      [['Glückwunsch, viel Erfolg noch.', 1, 'Danke dir. Kopf hoch.'], ['Meine Darts waren stumpf.', -1, 'Klar. Und die Scheibe zu weit weg.']],
    ],
    an: [
      [['Grüßt alle von mir!', 1, 'Gemacht. Kalle hat genickt.'], ['Haltet mir den Hocker frei.', 1, 'Der steht hier. Keiner traut sich.']],
      [['Ich denk an euch.', 1, 'Rolf muss kurz an die frische Luft.'], ['Drückt mir die Daumen.', 1, 'Alle vierzehn. Pit hat eine Hand voll Erdnüsse.']],
    ],
  };
  const FIRMA = {
    angebot: ['{firma} hier. Wir mögen deinen Wurf und haben ein Angebot. Es liegt im Shop unter Sponsoren.', 'Guten Tag von {firma}! Auf deinem Trikot ist noch Platz. Schau mal im Shop unter Sponsoren.'],
    start: ['Willkommen bei {firma}! Das Handgeld ist auf deinem Konto. Dein Ziel: {ziel}.'], fast: ['Noch ein Sieg, dann kommt dein Bonus.'],
    ziel: ['Ziel erreicht! Der Bonus ist auf deinem Konto. Danke, sagt {firma}.'], ende: ['Unser Vertrag ist ausgelaufen. Alles Gute für dich, sagt {firma}.'],
  };
  // Deine Geschichte an einem Ort: {g} = Gegner, {stand}, {fin}
  const SATZ = {
    max: ['Eine 180 gegen {g}! Am Ende steht es {stand}.'], fin: ['Du checkst {fin} und schlägst {g} {stand}.'], back: ['Erst liegst du hinten, dann drehst du das Spiel gegen {g}: {stand}.'],
    null: ['{g} holt kein einziges Leg. {stand} für dich.'], last: ['Entscheidungsleg gegen {g}. Du triffst zuerst, {stand}.'],
    sieg: ['Du gewinnst {stand} gegen {g}.', '{stand} gegen {g}. Sauber durchgespielt.', '{g} gibt dir die Hand: {stand} für dich.'],
    titel: ['Finale gegen {g}, {stand}. Der Pokal gehört dir.'], titelfin: ['Im Finale gegen {g} checkst du {fin}. Der Pokal gehört dir.'],
    weg: ['{g} ist diesmal besser. {stand}.', '{stand} gegen {g}. Heute nicht.'], finalweg: ['Im Finale ist {g} stärker, {stand}. Der zweite Platz glänzt trotzdem.'],
  };

  root.KTexte = { BLATT, NEWS, WHO, MAIL, ORT, OHNEWM, TON, REDE, FIRMA, SATZ };
  if (typeof module !== 'undefined') module.exports = root.KTexte;
})(typeof self !== 'undefined' ? self : globalThis);

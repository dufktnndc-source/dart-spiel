// Karriere: Personen, Turniere, Texte. Alle Namen, Firmen und Turniere sind erfunden.
(function (root) {
  // Stärken und Schwächen. s = Faktor auf die Streuung beim Punkten, d = auf dem letzten Dart (größer = ungenauer)
  const TRAITS = {
    solide: { plus: 'Macht kaum Fehler', minus: 'Selten eine Glanzaufnahme' },
    scorer: { plus: 'Punktet stark', minus: 'Zittert auf den Doppeln', s: 0.93, d: 1.42 },
    finish: { plus: 'Eiskalt auf den Doppeln', minus: 'Punktet eher schwach', s: 1.06, d: 0.74 },
    nerven: { plus: 'Stark, solange es locker läuft', minus: 'Wackelt im letzten Leg', s: 0.97, d: 0.97 },
    spaet: { plus: 'Wird mit jedem Leg besser', minus: 'Verschläft oft den Anfang' },
    frueh: { plus: 'Legt sofort los', minus: 'Lässt später nach' },
    kampf: { plus: 'Kämpft sich zurück', minus: 'Wird in Führung leichtsinnig' },
    wechsel: { plus: 'An guten Tagen kaum zu schlagen', minus: 'Mal top, mal völlig daneben' },
  };

  // look: h = Haare, c = Haarfarbe, k = Haut, b = Bart, g = Brille, s = Trikotfarbe, m = Muster, x = eigene Teile aus dem Baukasten
  const CAST = {
    kalle: { n: 'Kalle Brömmer', nick: 'Der Stammtisch', w: 30, t: 'nerven', v: 'langsam', nat: 'GER', look: { h: 'glatze', c: 3, k: 1, b: 'schnauz', s: 5, m: 'karo', x: { kopf: 'rund', auge: 'cool', nase: 'knolle', mund: 'ernst', braue: 'dick' } }, bio: 'Sitzt seit 22 Jahren auf demselben Hocker. Trifft besser, wenn keiner zuschaut.', vor: ['Verlierer holt die Erdnüsse.', 'Ich hab heute meinen guten Pulli an. Pass auf.'], sieg: ['Siehste. Erfahrung schlägt Jugend.'], pleite: ['Die Scheibe hängt schief. Immer schon.'] },
    gerda: { n: 'Gerda Pohl', nick: 'Oma Doppel', w: 36, t: 'finish', v: 'langsam', nat: 'GER', look: { h: 'dutt', c: 4, k: 0, g: 1, s: 2, m: 'punkte', x: { kopf: 'rund', auge: 'rund', mund: 'lippen', nase: 'klein', extra: ['rouge'], kleid: 'hoodie' } }, bio: '71 Jahre alt, wirft seit 50 davon. Auf Doppel 8 hat noch niemand eine Wette gegen sie gewonnen.', vor: ['Nimm dir ruhig Zeit, Schätzchen. Ich tu’s auch.', 'Doppel 8. Du wirst es noch sehen.'], sieg: ['Nicht traurig sein. Das üben wir.'], pleite: ['Schön geworfen. Nächste Woche wieder?'] },
    jens: { n: 'Jens Wittke', nick: 'Thekensturm', w: 33, t: 'frueh', v: 'schnell', nat: 'GER', look: { h: 'kurz', c: 1, k: 1, b: 'stoppel', s: 6, m: 'streifen', x: { auge: 'rund', mund: 'lachen', braue: 'hoch', nase: 'lang' } }, bio: 'Redet schnell, wirft schnell, ist schnell müde.', vor: ['Machen wir’s kurz, ich muss früh raus.'], sieg: ['Zack, fertig, tschüss!'], pleite: ['Ich war mit dem Kopf schon im Bett.'] },
    aylin: { n: 'Aylin Demir', nick: 'Volltreffer', w: 40, t: 'spaet', v: 'normal', nat: 'GER', look: { h: 'lang', c: 0, k: 2, s: 3, m: 'zack', x: { kopf: 'herz', auge: 'wimpern', mund: 'laecheln', nase: 'klein' } }, bio: 'Studiert tagsüber Statik und rechnet Wurfbahnen im Kopf.', vor: ['Ich brauche ein Leg zum Warmwerden. Danach wird’s eng für dich.'], sieg: ['Reine Physik.'], pleite: ['Da stimmt was mit meiner Rechnung nicht.'] },
    pit: { n: 'Pit Harmsen', nick: 'Der Deichgraf', w: 35, t: 'scorer', v: 'normal', nat: 'GER', look: { h: 'kappe', c: 2, k: 0, b: 'voll', s: 1, m: 'glatt', x: { auge: 'cool', mund: 'schief', nase: 'knolle', braue: 'dick' } }, bio: 'Kommt von der Küste, wirft wie gegen den Wind.', vor: ['Moin. Mehr sag ich nicht.'], sieg: ['Jo.'], pleite: ['Nee. Das war nix.'] },
    rolf: { n: 'Rolf Kessel', nick: 'Der Klempner', w: 38, t: 'solide', v: 'normal', nat: 'GER', look: { h: 'kranz', c: 3, k: 1, b: 'schnauz', s: 7, m: 'latz', x: { kopf: 'kantig', auge: 'rund', mund: 'laecheln', nase: 'breit' } }, bio: 'Macht seine Arbeit sauber. An der Scheibe wie im Bad.', vor: ['Ich dichte hier gleich alles ab.'], sieg: ['Sitzt, passt, läuft.'], pleite: ['Da war wohl ein Leck.'] },
    tobi: { n: 'Tobi Reimann', nick: 'Der Blitz', w: 42, t: 'wechsel', v: 'schnell', nat: 'GER', look: { h: 'tolle', c: 5, k: 0, s: 4, m: 'blitz', x: { kopf: 'oval', auge: 'zwinker', mund: 'lachen', nase: 'klein', braue: 'hoch', hs: '#fff0b8' } }, bio: 'Hat am selben Abend mit Darts angefangen wie du und will überall schneller sein.', vor: ['Du und ich, wie am ersten Abend. Nur dass ich besser geworden bin.', 'Ich hab schon mal ein Foto für die Siegerwand gemacht.', 'Heute wird’s ernst. Sogar für mich.'], sieg: ['Blitz schlägt ein. Sorry!', 'Einer muss ja vorneweg gehen.'], pleite: ['Okay. Der ging an dich. Revanche!', 'Glück. Na gut, kein Glück.'] },

    yvonne: { n: 'Yvonne Adler', nick: 'Die Rechnerin', w: 56, t: 'finish', v: 'normal', nat: 'GER', look: { h: 'bob', c: 1, k: 0, g: 1, s: 0, m: 'karo', x: { kopf: 'lang', auge: 'mandel', mund: 'ernst', nase: 'spitz', braue: 'normal' } }, bio: 'Steuerberaterin. Kennt jeden Weg von 170 bis 2 auswendig.', vor: ['121? Triple 20, Triple 11, Doppel 14. Nur falls du fragst.'], sieg: ['Das geht genau auf.'], pleite: ['Ich prüfe das noch mal nach.'] },
    sascha: { n: 'Sascha Volk', nick: 'Der Schweiger', w: 54, t: 'kampf', v: 'langsam', nat: 'GER', look: { h: 'zopf', c: 0, k: 1, b: 'voll', s: 8, m: 'glatt', x: { kopf: 'kantig', auge: 'cool', mund: 'ernst', braue: 'dick', kleid: 'leder' } }, bio: 'Hat in drei Jahren Liga elf Wörter gesagt. Drei davon waren „Game Shot“.', vor: ['…'], sieg: ['Gut.'], pleite: ['Hm.'] },
    dieter: { n: 'Dieter Lohmann', nick: 'Die Eiche', w: 48, t: 'solide', v: 'langsam', nat: 'GER', look: { h: 'kranz', c: 4, k: 0, b: 'voll', s: 7, m: 'streifen', x: { kopf: 'kantig', auge: 'rund', mund: 'ernst', nase: 'knolle', braue: 'dick' } }, bio: 'Förster. Steht am Oche wie ein Baum, und das zwei Minuten lang.', vor: ['Nur keine Hektik.'], sieg: ['Gut Ding will Weile haben.'], pleite: ['Heute war Wind im Wald.'] },
    mira: { n: 'Mira Kovac', nick: 'Quecksilber', w: 52, t: 'wechsel', v: 'schnell', nat: 'CRO', look: { h: 'locken', c: 6, k: 1, s: 2, m: 'zack', x: { kopf: 'herz', auge: 'wimpern', mund: 'schief', nase: 'klein', extra: ['sprossen'] } }, bio: 'An einem Tag 140 am Stück, am nächsten kein Doppel. Weiß es vorher selbst nicht.', vor: ['Welche Mira kommt heute? Lassen wir uns überraschen.'], sieg: ['Es war die gute Mira!'], pleite: ['Es war die andere Mira.'] },
    holger: { n: 'Holger Brandt', nick: 'Nachtschicht', w: 47, t: 'spaet', v: 'normal', nat: 'GER', look: { h: 'kurz', c: 3, k: 0, b: 'stoppel', s: 5, m: 'glatt', x: { kopf: 'lang', auge: 'cool', mund: 'ernst', nase: 'lang', kleid: 'hoodie' } }, bio: 'Arbeitet nachts und wird erst wach, wenn andere gähnen.', vor: ['Wenn’s länger dauert, gewinn ich.'], sieg: ['Guten Morgen!'], pleite: ['Zu früh für mich.'] },
    emre: { n: 'Emre Yildiz', nick: 'Der Kurier', w: 50, t: 'frueh', v: 'schnell', nat: 'GER', look: { h: 'kappe', c: 0, k: 2, b: 'stoppel', s: 6, m: 'streifen', x: { auge: 'mandel', mund: 'lachen', braue: 'schlitz', nase: 'breit' } }, bio: 'Liefert Pakete aus und Darts gleich mit. Nie zu spät.', vor: ['Express-Sieg, kommt sofort.'], sieg: ['Zugestellt!'], pleite: ['Empfänger nicht angetroffen.'] },

    marek: { n: 'Marek Wolny', nick: 'Kometa', w: 71, t: 'scorer', v: 'schnell', nat: 'POL', look: { h: 'iro', c: 0, k: 0, s: 6, m: 'blitz', x: { kopf: 'kantig', auge: 'rund', mund: 'zunge', braue: 'boese', hs: '#7de3ff', kleid: 'leder' } }, bio: 'Zieht mit hohen Aufnahmen davon und muss dann am Doppel warten, bis alle wieder da sind.', vor: ['Ich mache viele Punkte. Und dann schauen wir.'], sieg: ['Kometa fliegt!'], pleite: ['Diese Doppel. Immer diese Doppel.'] },
    ingvild: { n: 'Ingvild Aasen', nick: 'Nordwind', w: 69, t: 'spaet', v: 'normal', nat: 'NOR', look: { h: 'zoepfe', c: 5, k: 0, s: 0, m: 'zack', x: { kopf: 'oval', auge: 'rund', af: '#2fb8a6', mund: 'laecheln', extra: ['sprossen'] } }, bio: 'Hat das Werfen im Winter gelernt, als sonst nichts los war. Also acht Monate im Jahr.', vor: ['Es fängt immer leise an. Dann kommt der Sturm.'], sieg: ['Kalt geworden, oder?'], pleite: ['Windstille heute.'] },

    thorne: { n: 'Alistair Thorne', nick: 'Die Krone', w: 101, t: 'kampf', v: 'normal', nat: 'ENG', look: { h: 'scheitel', c: 4, k: 0, b: 'spitz', s: 8, m: 'krone', x: { kopf: 'lang', auge: 'cool', mund: 'ernst', nase: 'spitz', braue: 'hoch' } }, bio: 'Seit vier Jahren die Nummer 1. Bedankt sich nach jedem Sieg beim Publikum, bevor es klatscht.', vor: ['Ich kenne deinen Namen noch nicht. Das ist kein gutes Zeichen für dich.', 'Du bist also der Mensch, von dem alle reden.', 'Komm und hol sie dir. Viele haben es versucht.'], sieg: ['Oben ist die Luft dünn. Man gewöhnt sich daran.'], pleite: ['Genieß es. Ab jetzt jagen sie dich.'] },
    hale: { n: 'Duncan Hale', nick: 'Das Metronom', w: 97, t: 'solide', v: 'normal', nat: 'SCO', look: { h: 'kurz', c: 6, k: 0, b: 'voll', s: 1, m: 'karo', x: { kopf: 'kantig', auge: 'mandel', mund: 'ernst', braue: 'normal', nase: 'breit' } }, bio: 'Jeder Wurf dauert genau 2,4 Sekunden. Angeblich hat er noch nie geschwitzt.', vor: ['Tick. Tack.'], sieg: ['Wie immer.'], pleite: ['Aus dem Takt. Das passiert mir selten.'] },
    lieke: { n: 'Lieke van Doorn', nick: 'Die Klinge', w: 95, t: 'finish', v: 'schnell', nat: 'NED', look: { h: 'bob', c: 5, k: 0, s: 6, m: 'zack', x: { kopf: 'herz', auge: 'mandel', mund: 'schief', braue: 'boese', nase: 'spitz' } }, bio: 'Lässt dich punkten, so viel du willst. Dann nimmt sie dir das Leg weg.', vor: ['Du darfst gern vorne liegen. Bis zum Doppel.'], sieg: ['Ein Dart reicht.'], pleite: ['Sauber geschnitten. Respekt.'] },
    amara: { n: 'Amara Okoye', nick: 'Donnerschlag', w: 93, t: 'scorer', v: 'normal', nat: 'NGA', look: { h: 'afro', c: 0, k: 4, s: 4, m: 'blitz', x: { kopf: 'rund', auge: 'wimpern', mund: 'lachen', nase: 'breit', extra: ['blitz'] } }, bio: 'Wenn sie trifft, wackelt die Scheibe. Und sie trifft oft.', vor: ['Hörst du das? Das bin ich.'], sieg: ['Bumm.'], pleite: ['Heute war’s nur Regen.'] },
    rafa: { n: 'Rafael Ibarra', nick: 'Siesta', w: 91, t: 'kampf', v: 'langsam', nat: 'ESP', look: { h: 'lang', c: 0, k: 2, b: 'stoppel', s: 2, m: 'punkte', x: { auge: 'cool', mund: 'schief', nase: 'lang', kleid: 'hawaii', kf: '#ff8a6e' } }, bio: 'Schaut beim Stand von 0:2 gern auf die Uhr. Dann gewinnt er.', vor: ['Tranquilo. Der Abend ist lang.'], sieg: ['Siehst du? Keine Eile.'], pleite: ['Zu lange geschlafen.'] },
    mori: { n: 'Kenji Mori', nick: 'Origami', w: 90, t: 'finish', v: 'normal', nat: 'JPN', look: { h: 'scheitel', c: 0, k: 1, g: 1, s: 0, m: 'falt', x: { kopf: 'lang', auge: 'mandel', mund: 'laecheln', nase: 'klein', braue: 'normal' } }, bio: 'Faltet seine Flights selbst. Jeden Abend neu.', vor: ['Ein gerader Wurf beginnt mit einem ruhigen Atemzug.'], sieg: ['Danke für das Spiel.'], pleite: ['Ich habe heute etwas gelernt.'] },
    linus: { n: 'Linus Falk', nick: 'Polarlicht', w: 87, t: 'nerven', v: 'schnell', nat: 'SWE', look: { h: 'zopf', c: 5, k: 0, s: 3, m: 'zack', x: { kopf: 'oval', auge: 'rund', af: '#46d18b', mund: 'laecheln', nase: 'klein', hs: '#7de3ff' } }, bio: 'Spielt im Training alle schwindlig. Auf der großen Bühne manchmal auch sich selbst.', vor: ['Heute bleib ich ruhig. Ganz ruhig. Ruhig!'], sieg: ['Hast du das gesehen? Ich blieb ruhig!'], pleite: ['Meine Hände waren schneller als ich.'] },
  };
  const BAR = ['kalle', 'jens', 'pit', 'gerda', 'rolf', 'aylin', 'tobi'];
  const LIGA = ['holger', 'dieter', 'emre', 'mira', 'sascha', 'tobi', 'yvonne'];
  const QUALI = ['tobi', 'marek', 'ingvild'];
  const TOUR = ['thorne', 'hale', 'lieke', 'amara', 'rafa', 'mori', 'linus', 'ingvild', 'marek', 'tobi'];
  // Wer sich entwickelt: Stärke in Kneipe, Liga, Qualifikation, 1., 2., ab 3. Saison
  const GROW = { tobi: [42, 55, 68, 79, 87, 94], marek: [0, 0, 71, 80, 85, 88], ingvild: [0, 0, 69, 81, 86, 90] };

  const NATIONS = {
    ENG: ['Harvey|Oscar|Callum|Reece|Gemma|Holly|Alfie|Toby', 'Ashdown|Whitlow|Pembry|Cresswell|Harrowgate|Tilbury|Marchbank|Oakhurst|Fenwick|Lockyer'],
    SCO: ['Ewan|Rory|Isla|Fergus|Calum', 'Strachan|Kinnaird|Abercorn|Dunmore|Lochhead'],
    WAL: ['Rhys|Dylan|Carys|Owain', 'Prosser|Bevan|Maddock|Tudor'],
    IRL: ['Cian|Declan|Aoife|Padraig|Ronan', 'Kilbride|Mulvaney|Scanlon|Geraghty'],
    NED: ['Bram|Daan|Femke|Joost|Sanne|Ruben|Teun', 'Hoekstra|van Aken|Terpstra|de Lange|Schouten|van Wijk|Boersma|Kuipers|Zandstra'],
    BEL: ['Wout|Lars|Noor|Matthias', 'Claessens|Van Hove|Peeters|Desmet'],
    GER: ['Moritz|Lena|Hannes|Jannik|Svenja|Torben|Ole', 'Bruckner|Hagedorn|Lindemann|Petersen|Vogt|Seidel|Kranz|Thalberg'],
    AUT: ['Lukas|Magdalena|Severin', 'Gruber|Hofstätter|Ziegler'],
    SUI: ['Reto|Seraina|Urs', 'Ammann|Bühler|Zurbriggen'],
    POL: ['Piotr|Kasia|Tomek|Jakub', 'Nowicki|Zielonka|Borowiec|Kamyk'],
    CZE: ['Ondrej|Vit|Katerina', 'Hruska|Dolezal|Vesely'],
    SWE: ['Elin|Viktor|Axel|Hedda', 'Nyberg|Sandell|Ekholm'],
    DEN: ['Mads|Rasmus|Freja', 'Lundgaard|Overgaard|Bech'],
    FIN: ['Mika|Aino|Eero', 'Salonen|Virta|Koski'],
    ESP: ['Iker|Lucia|Mateo', 'Carrasco|Montero|Vidal'],
    POR: ['Duarte|Ines|Tiago', 'Cardoso|Figueira|Matos'],
    ITA: ['Davide|Chiara|Matteo', 'Bellandi|Moretto|Galli'],
    FRA: ['Bastien|Camille|Thibault', 'Delorme|Lacroix|Fournel'],
    USA: ['Wyatt|Dakota|Mason|Skyler', 'Hollister|Redfield|Calloway'],
    CAN: ['Noah|Avery|Liam', 'Beaumont|Ridgeway|Tremblay'],
    AUS: ['Lachlan|Matilda|Jarrah', 'Wentworth|Kirribee|Barlow'],
    NZL: ['Nikau|Aroha', 'Tamihana|Westbrook'],
    JPN: ['Haruki|Yui|Sota', 'Nakahara|Ishida|Fujimori'],
    PHI: ['Paolo|Althea', 'Magsino|Villareal'],
    RSA: ['Thabo|Annika', 'Nkosi|Steenkamp'],
    BRA: ['Caio|Marina', 'Azevedo|Teles'],
  };
  const WOMEN = new Set('Gemma|Holly|Isla|Carys|Aoife|Femke|Sanne|Noor|Lena|Svenja|Magdalena|Seraina|Kasia|Katerina|Elin|Hedda|Freja|Aino|Lucia|Ines|Chiara|Camille|Dakota|Skyler|Avery|Matilda|Aroha|Yui|Althea|Annika|Marina'.split('|'));
  const NICKS = 'Der Anker|Holzfäller|Papierflieger|Kaktus|Der Uhrmacher|Wirbelwind|Seitenwind|Die Lupe|Funkenflug|Der Gärtner|Feuerstein|Kompass|Der Pilot|Nebelhorn|Die Murmel|Leuchtturm|Der Zauberlehrling|Goldfisch|Sandsturm|Der Steuermann|Federleicht|Kirschkern|Der Maulwurf|Sternschnuppe|Dampflok|Der Professor|Zugvogel|Paukenschlag|Die Welle|Bernstein|Der Eisbrecher|Windmühle|Kieselstein|Der Falke|Schneekugel|Die Spinne|Kanonenkugel|Mondschein|Der Dachs|Glühwürmchen|Der Lotse|Regenbogen|Der Fuchsbau|Die Libelle|Kettenreaktion|Der Trommler|Hagelkorn|Die Nadel|Morgenrot|Tannenzapfen'.split('|');

  // Kapitel. ort = gezeichnete Bühne
  const CHAPTERS = [
    { k: 'bar', name: 'Die Bar', sub: 'Zum Goldenen Dart', ziel: 'Komm ins Finale der Kneipenmeisterschaft' },
    { k: 'liga', name: 'Die Liga', sub: 'Kreisliga Nord', ziel: 'Steig auf: Platz 1 oder 2, sonst über die Relegation' },
    { k: 'quali', name: 'Die Qualifikation', sub: 'Kampf um die Tourkarte', ziel: 'Hol 5 Punkte oder gewinn einen Tag' },
    { k: 'tour', name: 'Die Tour', sub: 'Unter den besten 128 der Welt', ziel: 'Klettere in der Weltrangliste' },
    { k: 'wm', name: 'Die Weltmeisterschaft', sub: 'Sternhalle, London', ziel: 'Werde Nummer 1 der Welt' },
  ];
  // Turniere der Tour. x = Gewicht der Punkte, geld = Preis für den Sieg
  const EVENTS = [
    { k: 'nebel', name: 'Nebelhorn Open', ort: 'Hamburg', x: 1, geld: 15000, cup: 'horn' },
    { k: 'tulpe', name: 'Tulpen Masters', ort: 'Utrecht', x: 1, geld: 15000, cup: 'kelch' },
    { k: 'hoch', name: 'Highland Classic', ort: 'Inverness', x: 1, geld: 18000, cup: 'schild' },
    { k: 'krone', name: 'Großer Preis von Wien', ort: 'Wien', x: 2, geld: 50000, cup: 'teller', major: true },
    { k: 'iberia', name: 'Iberia Open', ort: 'Valencia', x: 1, geld: 18000, cup: 'kelch' },
    { k: 'lichter', name: 'Lichter-Pokal', ort: 'Kopenhagen', x: 1.5, geld: 30000, cup: 'stern', major: true },
    { k: 'wm', name: 'Weltmeisterschaft', ort: 'London', x: 4, geld: 500000, cup: 'wm', n: 64 },
  ];

  const SPONSORS = {
    zisch: { n: 'Zisch', was: 'Limonade', c: 3, z: 'blase' }, bolzen: { n: 'Bolzen & Söhne', was: 'Baumarkt', c: 6, z: 'mutter' },
    mampf: { n: 'Mampf', was: 'Burger', c: 5, z: 'burger' }, klar: { n: 'Klarblick', was: 'Brillen', c: 0, z: 'brille' },
    wolke: { n: 'Wolke Sieben', was: 'Matratzen', c: 1, z: 'wolke' }, flitz: { n: 'Flitz', was: 'Fahrräder', c: 4, z: 'rad' },
    pfeil: { n: 'Pfeil & Fein', was: 'Dartladen', c: 2, z: 'pfeil' }, astra: { n: 'Astralis', was: 'Fluglinie', c: 8, z: 'stern' },
    donner: { n: 'Donnerbohne', was: 'Kaffee', c: 7, z: 'bohne' },
  };

  // Besondere Teile für die eigene Figur. Alles andere im Baukasten ist von Anfang an frei. ach = nötiger Erfolg
  const TEILE = [
    { k: 'hut:scheibe', n: 'Dartscheibe als Hut', ach: 'ligaeins', wie: 'Meister der Kreisliga' }, { k: 'kette:1', n: 'Goldkette', ach: 'max', wie: 'Wirf eine 180' },
    { k: 'hut:krone', n: 'Krone', ach: 'wm', wie: 'Werde Weltmeister' }, { k: 'kleid:koenig', n: 'Königsmantel', ach: 'wm', wie: 'Werde Weltmeister' },
  ];

  // Was man freischalten kann. p = Preis, nur = nötiger Titel
  const SHOP = {
    board: [
      { k: 'klassik', n: 'Klassiker', p: 0 }, { k: 'blau', n: 'Mitternacht', p: 150 }, { k: 'kneipe', n: 'Goldener Dart', p: 0, nur: 'bar', wie: 'Gewinn die Kneipenmeisterschaft' },
      { k: 'eis', n: 'Nordlicht', p: 1200 }, { k: 'lava', n: 'Lava', p: 5000 }, { k: 'wald', n: 'Tannenwald', p: 12000 },
      { k: 'nacht', n: 'Neonnacht', p: 40000 }, { k: 'gold', n: 'Weltmeister', p: 0, nur: 'wm', wie: 'Gewinn die Weltmeisterschaft' },
    ],
    flight: [
      { k: 'weiss', n: 'Weiß', p: 0 }, { k: 'koralle', n: 'Koralle', p: 60 }, { k: 'minze', n: 'Minze', p: 200 }, { k: 'sonne', n: 'Sonne', p: 600 },
      { k: 'beere', n: 'Beere', p: 2500 }, { k: 'karo', n: 'Zielflagge', p: 8000 }, { k: 'mannis', n: 'Mannis alte Flights', p: 0, nur: 'manni', wie: 'Teil der Geschichte' }, { k: 'gold', n: 'Gold', p: 100000 },
    ],
    shirt: [
      { k: 'start', n: 'Standard', p: 0 }, { k: 'glatt', n: 'Schlicht', p: 40 }, { k: 'streifen', n: 'Streifen', p: 80 }, { k: 'karo', n: 'Karo', p: 250 }, { k: 'punkte', n: 'Punkte', p: 700 },
      { k: 'zack', n: 'Zickzack', p: 3000 }, { k: 'blitz', n: 'Blitz', p: 10000 }, { k: 'falt', n: 'Kristall', p: 30000 }, { k: 'krone', n: 'Krone', p: 0, nur: 'eins', wie: 'Werde Nummer 1 der Welt' },
      // top = eigenes Oberteil statt Trikot (karriere-oberteile.js), an = Andenken: geschenkt, sobald das Turnier an diesem Ort vorbei ist
      { k: 'feuer', n: 'Feuer', p: 80, top: 1 }, { k: 'neon', n: 'Neon', p: 400, top: 1 }, { k: 'comic', n: 'Comic', p: 1500, top: 1 }, { k: 'weltall', n: 'Weltall', p: 4000, top: 1 },
      { k: 'leopard', n: 'Leopardenmantel', p: 10000, top: 1 }, { k: 'disco', n: 'Discokugel', p: 25000, top: 1 }, { k: 'drache', n: 'Drachenhaut', p: 50000, top: 1 }, { k: 'goldkoenig', n: 'Goldkönig', p: 100000, top: 1 },
      ...[['kneipe', 'Kneipenhemd', 'bar', 'aus der Kneipe', 'bei der Kneipenmeisterschaft', 'Nach der Kneipenmeisterschaft'], ['manni', 'Mannis Jacke von 1994', 'liga', 'aus der Kreisliga', 'in der Kreisliga', 'Nach der Kreisliga'],
        ['polo', 'Tour-Polo', 'quali', 'aus der Qualifikation', 'bei der Qualifikation', 'Nach der Qualifikation'], ['nerz', 'Friesennerz', 'nebel', 'aus Hamburg', 'bei den Nebelhorn Open', 'Nach Hamburg'],
        ['tulpen', 'Tulpenbomber', 'tulpe', 'aus Utrecht', 'bei den Tulpen Masters', 'Nach Utrecht'], ['schotte', 'Schottenkaro', 'hoch', 'aus Inverness', 'bei der Highland Classic', 'Nach Inverness'],
        ['frack', 'Samtfrack', 'krone', 'aus Wien', 'beim Großen Preis von Wien', 'Nach Wien'], ['fliesen', 'Fliesenhemd', 'iberia', 'aus Valencia', 'bei den Iberia Open', 'Nach Valencia'],
        ['pulli', 'Lichterpulli', 'lichter', 'aus Kopenhagen', 'beim Lichter-Pokal', 'Nach Kopenhagen'], ['einlauf', 'Einlaufjacke', 'wm', 'aus London', 'bei der Weltmeisterschaft', 'Nach der WM'],
      ].flatMap(([k, n, an, aus, bei, wie]) => { // sieg = goldene Version, nur für den Sieg an diesem Ort
        const [fuer, gold] = { bar: ['deinen Sieg bei der Kneipenmeisterschaft', 'Werde Kneipenmeister'], liga: ['deine Meisterschaft in der Kreisliga', 'Werde Meister der Liga'], quali: ['deine Tourkarte', 'Hol dir die Tourkarte'], wm: ['deinen Sieg bei der Weltmeisterschaft', 'Werde Weltmeister'] }[an] || [`deinen Sieg ${bei}`, `Gewinn ${aus.replace('aus', 'in')}`];
        return [{ k, n, p: 0, nur: 'an', top: 1, an, aus, bei, wie }, { k: `g_${k}`, n: `${n.replace(' von 1994', '')} in Gold`, p: 0, nur: 'sieg', top: 1, sieg: an, aus, fuer, wie: gold }];
      }),
    ],
  };

  // Erfolge: Name, Beschreibung
  const ACH = {
    sieg: ['Der Anfang ist gemacht', 'Gewinn dein erstes Spiel'], bar: ['König der Kneipe', 'Gewinn die Kneipenmeisterschaft'], liga: ['Aufsteiger', 'Schaff den Sprung aus der Liga'],
    ligaeins: ['Tabellenführer', 'Schließ die Liga auf Platz 1 ab'], karte: ['Profi mit Karte', 'Hol dir die Tourkarte'], tag: ['Tagessieger', 'Gewinn einen Qualifikationstag'],
    titel: ['Der erste Pokal', 'Gewinn ein Turnier auf der Tour'], major: ['Ganz groß', 'Gewinn ein großes Turnier'], wmdabei: ['Bei den Besten', 'Spiel bei der Weltmeisterschaft'], wm: ['Weltmeister', 'Gewinn die Weltmeisterschaft'],
    top64: ['Obere Hälfte', 'Steh unter den ersten 64'], top32: ['Gesetzt', 'Steh unter den ersten 32'], top10: ['Einstellig', 'Steh unter den ersten 9'], eins: ['Ganz oben', 'Werde Nummer 1 der Welt'], halten: ['Gekommen, um zu bleiben', 'Bleib eine ganze Saison lang Nummer 1'],
    hundert: ['Dreistellig', 'Wirf eine Aufnahme mit 100 oder mehr'], hundert40: ['Fast perfekt', 'Wirf eine Aufnahme mit 140 oder mehr'], max: ['One hundred and eighty!', 'Wirf eine 180'],
    fin60: ['Sauber beendet', 'Beende ein Leg mit 60 oder mehr'], fin100: ['Großes Finish', 'Beende ein Leg mit 100 oder mehr'], bull: ['Mitten ins Schwarze', 'Beende ein Leg mit Bull'],
    zunull: ['Zu null', 'Gewinn ein Spiel über mehrere Legs, ohne eins abzugeben'], wende: ['Totgesagte leben länger', 'Dreh ein Spiel nach Rückstand'], krimi: ['Nerven wie Drahtseile', 'Gewinn drei Spiele im letzten Leg'],
    serie5: ['Lauf', 'Gewinn fünf Spiele in Folge'], serie10: ['Unaufhaltsam', 'Gewinn zehn Spiele in Folge'], best: ['Über dich hinaus', 'Wirf 20 % über deinem eigenen Schnitt'],
    tobi: ['Blitzableiter', 'Schlag Tobi fünfmal'], krone: ['Kronendieb', 'Schlag Alistair Thorne'], riese: ['Riesentöter', 'Schlag jemanden, der 40 Plätze vor dir steht'],
    sponsor: ['Mit Logo auf der Brust', 'Unterschreib deinen ersten Vertrag'], ziel: ['Vertrag erfüllt', 'Erreich das Ziel eines Sponsors'], reich: ['Sechsstellig', 'Verdien insgesamt 100.000 €'], schrank: ['Gut eingekleidet', 'Schalte zehn Dinge frei'],
  };

  root.KDaten = { TRAITS, CAST, BAR, LIGA, QUALI, TOUR, GROW, NATIONS, WOMEN, NICKS, CHAPTERS, EVENTS, SPONSORS, TEILE, SHOP, ACH };
  if (typeof module !== 'undefined') module.exports = root.KDaten;
})(typeof self !== 'undefined' ? self : globalThis);

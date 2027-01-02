{
  const $ = (id) => document.getElementById(id);
  const app = $('app'), sheet = $('sheet'), stage = $('stage');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const ic = (d, s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    back: ic('<path d="M19 12H5M11 6l-6 6 6 6"/>'), left: ic('<path d="M15 5l-7 7 7 7"/>', 40), right: ic('<path d="M9 5l7 7-7 7"/>', 40),
    plus: ic('<path d="M12 5v14M5 12h14"/>', 24), minus: ic('<path d="M5 12h14"/>', 24), x: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    snd: ic('<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9.5a3.5 3.5 0 010 5M18 7a7 7 0 010 10"/>'), mute: ic('<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 10l5 5M21 10l-5 5"/>'),
    undo: ic('<path d="M8 5L4 9l4 4M4 9h10a5.5 5.5 0 010 11h-4"/>'), cam: ic('<path d="M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13.2" r="3.2"/>'),
    next: ic('<path d="M5 12h14M13 6l6 6-6 6"/>', 32), chart: ic('<path d="M4 19h16M6.500 15l4-5 3.500 3 5-7"/>'), share: ic('<path d="M12 15V4M8 8l4-4 4 4M6 12v7h12v-7"/>', 22), gear: ic('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    dice: ic('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.800"/>', 24), edit: ic('<path d="M5 19l1-4L16 5l3 3L9 18z"/>', 18),
    check: ic('<path d="M5 12.500l4.500 4.500L19 7.500"/>', 22), lock: ic('<path d="M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z"/>', 18), up: ic('<path d="M12 19V6M6 12l6-6 6 6"/>', 18), down: ic('<path d="M12 5v13M6 12l6 6 6-6"/>', 18),
  };
  const btn = (a, label, icon, x = '', o = '') => `<button class="ib ${x}" data-a="${a}" aria-label="${label}" ${o}>${icon}</button>`;
  const num = (v) => (v == null ? '–' : v.toLocaleString('de', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
  // Zeichnung unter „Alleine“: ein Wurf und ein paar Trainingsziele
  const BRETT = ['T20', '20', '5'].map((f, i) => ({ f, k: i, p: Disc.spot(f, i) }));
  const OUT = { single: 'Single Out', double: 'Double Out', master: 'Master Out' };
  const IN = { single: 'Single In', double: 'Double In', master: 'Master In' };
  const STARTS = [101, 170, 201, 301, 501, 701, 1001];
  const isDu = (n) => n.trim().toLowerCase() === 'du';
  const myIndex = (cfg) => { let i = cfg.players.findIndex((p) => p.ich && !('bot' in p)); if (i < 0) i = cfg.players.findIndex((p) => isDu(p.name) && p.ich !== 0 && !('bot' in p)); return i; };
  const CODE = 'https://github.com/dufktnndc-source/dart-spiel';
  const spaced = (c) => c.replace(/(\d{3})(?=\d)/, '$1 ');
  const legs = (n) => n + (n === 1 ? ' Leg' : ' Legs'), sets = (n) => n + (n === 1 ? ' Satz' : ' Sätze');

  // ---------- Zustand ----------
  let role = null, screen = 'role', cam = null, link = null, pending = null, game = null;
  let C = { status: 'aus', text: '', pct: 0, rid: null, darts: [], cid: null }; // Stand der Kamera, egal von welchem Gerät
  let net = { off: false, code: '', cam: null, joined: false, wrong: '' };
  const rule = () => ({ start: 501, in: 'single', out: 'double' });
  let P = { list: [{ name: 'Du', ...rule(), f: 0 }, { name: 'Spieler 2', ...rule(), f: 1 }], match: { legs: 1, sets: 1, first: 'list' }, solo: { ...rule(), legs: 1, sets: 1, first: 'du', wer: 4 }, train: { uhr: 'all', finish: '100' }, name: '', online: { start: 501, in: 'single', out: 'double', legs: 2, sets: 1, first: 'reihe' }, live: false };
  const people = Store.keep('spieler'), running = Store.keep('spiel'), records = Store.keep('rekorde'), stats = Store.keep('statistik'), kstate = Store.keep('karriere'), kgame = Store.keep('karrierespiel'), kliste = Store.keep('karrieren');
  let St = Statistik.neu(), K = null, KG = null, O = null, KL = [], KS = null; // Statistik, Karriere, angefangenes Karrierespiel, Online-Runde, andere Karrieren, Schrank
  stats.get().then((v) => { if (v && Statistik.ok(v.value)) St = v.value; });
  Promise.all([kstate.get(), kgame.get(), kliste.get()]).then(([v, g, l]) => {
    if (v && Karriere.ok(v.value)) { K = v.value; KG = Karrieren.spiel(g && g.value, K); }
    ({ l: KL, s: KS } = Karrieren.lesen(l && l.value, K));
    let neu = false;
    if (!K && KL.length) { ({ k: K, g: KG } = KL.pop()); neu = true; kgame.set(KG); }
    if (K && Karrieren.frisch(K)) neu = true;
    KL.forEach((e) => Karrieren.frisch(e.k));
    if (KL.length) Karrieren.teilen([K, ...KL.map((e) => e.k)], KS);
    if (neu) keepK();
    if (K) dress();
    if (['home', 'solo'].includes(screen)) render();
  });
  let brett = ''; // Scheibe, die gerade gezeichnet wird. Hinter Tor 3 hängt eine eigene
  const welche = () => (game && game.cfg && game.cfg.tor != null ? 'still' : K ? K.use.board : 'klassik');
  const dress = () => { brett = welche(); Disc.style(brett, K ? K.use.flight : 'weiss'); document.documentElement.style.setProperty('--ziel', Disc.ziel); }; // gewählte Scheibe und Flights gelten überall
  const keepK = () => kstate.set(K);
  const keepL = (l = KL) => kliste.set({ l, s: KS });
  // Karriere wechseln, neu anlegen oder löschen. Erst wird die alte weggelegt, dann die andere geholt: bricht etwas ab, geht nichts verloren
  const alleK = () => [...(K ? [{ k: K, g: KG }] : []), ...KL].sort((a, b) => (a.k.nr || 0) - (b.k.nr || 0));
  function holeK(k, g) {
    if (k === K) return true;
    const alt = K ? [...KL.filter((e) => e.k !== k), { k: K, g: KG }] : KL.filter((e) => e.k !== k);
    if (K && !keepL([...alt, ...KL.filter((e) => e.k === k)])) return false;
    K = k; KG = g; KL = alt;
    KS = Karrieren.teilen([K, ...KL.map((e) => e.k)], KS);
    keepK(); kgame.set(KG); keepL(); dress();
    return true;
  }
  function wegK(k) {
    KS = Karrieren.schrank(alleK().map((e) => e.k), KS);
    KL = KL.filter((e) => e.k !== k);
    if (k === K) { keepL(); const e = KL.pop(); K = e ? e.k : null; KG = e ? e.g : null; keepK(); kgame.set(KG); }
    if (K) { Karrieren.teilen([K, ...KL.map((e) => e.k)], KS); keepK(); }
    keepL(); dress();
  }
  let resume = null, R = {}; // R = Rekorde der Trainingsspiele
  const gotR = records.get().then((v) => {
    if (v && v.value && typeof v.value === 'object') for (const k in v.value) if (Number.isInteger(v.value[k])) R[k] = v.value[k];
    if (screen === 'train') render();
  });
  const drill = () => game && game.cfg.drill;
  const probe = () => !!game && game.mode === 'probe'; // neun Darts bei Manni, der allererste Karriere-Start
  const replay = (cfg, visits) => (cfg.drill ? Train : Rules).replay(cfg, visits);
  const keepP = () => people.set(P);

  const okRule = (r) => r && STARTS.includes(r.start) && r.in in IN && r.out in OUT;
  const okNum = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
  people.get().then((v) => {
    const d = v && v.value;
    if (!d || !Array.isArray(d.list) || !d.list.length || !d.list.every((p) => typeof p.name === 'string' && okRule(p)) || !okRule(d.solo)
      || !okNum(d.match.legs, 11) || !okNum(d.match.sets, 7) || !okNum(d.solo.legs, 11) || !okNum(d.solo.sets, 7)) return;
    if (!Bot.BOTS[d.solo.wer]) d.solo.wer = Bot.WIRD[d.solo.bot] ?? 4; // früher gab es fünf Bots ohne Namen
    d.list.forEach((p, i) => { if (!Number.isInteger(p.f) || p.f < 0 || p.f > 9) p.f = i % 10; });
    const t = d.train || {};
    P = { ...d, list: d.list.slice(0, 10), train: { uhr: Train.ok('uhr', t.uhr) ? t.uhr : 'all', finish: Train.ok('finish', t.finish) ? t.finish : '100' }, name: typeof d.name === 'string' ? d.name.slice(0, 16) : '', online: Online.rulesOf(d.online || { legs: 2 }), live: !!d.live };
    if (['home', 'solo', 'treff', 'friends'].includes(screen) && !sheet.open) render();
  });
  running.get().then((v) => {
    const g = v && v.value;
    if (!g || g.done || !Array.isArray(g.visits) || !g.visits.length || !g.cfg || Date.now() - v.t > 864e5) return;
    resume = g;
    if (screen === 'home') go('resume');
  });

  // ---------- Trainingsspiele ----------
  const amount = (k, n) => `${String(n).replace('-', '−')} ${k === 'finish' ? 'von 10' : k === 'uhr' ? (n === 1 ? 'Dart' : 'Darts') : Math.abs(n) === 1 ? 'Punkt' : 'Punkte'}`;

  const zwei = (t) => t.replace('Rund um ', 'Rund um<br>').replace('Checkout-', 'Checkout-<br>');
  function openDrill(k) {
    const t = Train.KINDS[k];
    open({
      seite: () => seite('kreis', Bilder.spiel(k), t.name),
      draw: () => { const best = R[Train.key({ kind: k, v: P.train[k] })]; return `<div class="in">${X}<div class="n-kopfs">${Bilder.spiel(k)}<h2>${zwei(t.name)}</h2></div><p>${t.text}</p>${t.opts ? seg(t.legend, 'v', P.train[k], t.opts) : ''}<p class="n-rekz">Dein Rekord<b>${best == null ? 'Noch keiner' : amount(k, best)}</b></p><button class="big" data-a="startdrill:${k}">Spiel starten</button></div>`; },
      act: ([a, , v]) => { if (a !== 'set') return; P.train[k] = v; keepP(); redraw(); render(); },
    });
  }

  // ---------- Bildschirme ----------
  // Große Fläche mit Bild. Blau und Gelb bekommen dunkle Schrift
  const flaeche = (a, f, art, bild, name, sub = '', vor = '') => `<button class="n-fl" data-a="${a}" style="--f:${f}${/^#(5b7cff|ffd23f)$/.test(f) ? ';--c:#070c2b' : ''}"><span class="n-b ${art}">${bild}</span><span class="n-tx">${vor ? `<small class="vor">${vor}</small>` : ''}<b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="n-pf">${I.next}</span></button>`;
  // Sechs Felder für einen Code. Darüber liegt ein echtes Eingabefeld, damit Tastatur und Einfügen wie gewohnt gehen
  const felder6 = (v) => Array.from({ length: 6 }, (_, i) => `<i class="${i === Math.min(5, v.length) ? 'nun' : ''}" aria-hidden="true">${v[i] || ''}</i>`).join('');
  const sechs = (id, name, v) => `<div class="n-code ${v ? '' : 'leer'}"><input id="${id}" aria-label="${name}" inputmode="numeric" pattern="[0-9 ]*" autocomplete="off" maxlength="7" enterkeyhint="go" value="${v}">${felder6(v)}</div>`;
  app.addEventListener('input', (e) => {
    const k = e.target.closest('.n-code'); if (!k) return;
    const v = e.target.value.replace(/\D/g, '').slice(0, 6);
    if (e.target.value !== v) e.target.value = v;
    k.querySelectorAll('i').forEach((x) => x.remove()); k.insertAdjacentHTML('beforeend', felder6(v)); k.classList.toggle('leer', !v);
    if (v.length === 6) e.target.blur(); // Tastatur weg, dann ist der Knopf darunter frei
  });

  // Angefangenes Spiel: der Stand, bei dem es weitergeht
  function offen() {
    const c = resume.cfg, r = replay(c, resume.visits), p = r.players[0], n = c.players.length, d = c.drill, v = d && Train.visit(p, d, []), letzte = resume.visits.length ? Rules.split(resume.visits[resume.visits.length - 1]) : [];
    const was = d ? { uhr: [`${v.at} von 21`, 'Geschafft', v.at, 'Geworfen', amount('uhr', p.darts)], bob: [`${p.n} von 21`, 'Punkte', v.total, 'Doppel', p.hits], finish: [`Zahl ${p.n + 1} von 10`, 'Geschafft', v.total, 'von', '10 Zahlen'], score: [`Aufnahme ${p.n + 1} von 10`, 'Punkte', v.total, 'Average', num(p.avg)] }[d.kind]
      : resume.mode === 'free' ? [`Aufnahme ${resume.visits.length + 1}`, 'Punkte', p.last ? p.last.sum : 0, 'Average', num(p.avg)] : null;
    const name = d ? Train.KINDS[d.kind].name : 'Einfach werfen';
    if (!wide.matches) {
      const st = was ? `<span class="n-st" style="--s:1"><span><i>${name}, ${was[0]}</i><u>${String(was[2]).replace('-', '−')}</u></span></span>`
        : `<span class="n-st" style="--s:${n < 5 ? 2 : n < 7 ? 3 : 5};--g:${[0, 76, 76, 50, 50, 42, 42][n] || 30}">${c.players.map((o, i) => `<span><i>${esc(o.name)}</i><u>${r.players[i].rest}</u></span>`).join('')}</span>`;
      return `<div class="scr n-menu n-offen"><button class="n-fl gr" data-a="resume" style="--f:#5b7cff;--c:#070c2b"><span class="n-b brett">${Disc.svg({ nums: false, darts: spots(letzte.map((f, m) => ({ f, m }))) })}</span><span class="n-tx"><b>Weiterspielen</b>${st}</span></button>${flaeche('fresh', '#070c2b', '', '', 'Neues Spiel').replace('n-fl', 'n-fl kl')}</div>`;
    }
    const karte = (i, s) => { const o = c.players[i], q = r.players[i]; return tafel(s, i === r.turn, `${o.start}, Leg ${r.leg}`, esc(o.name), zahl(q.rest, '', false), 'Average', num(q.avg)); };
    const li = was ? tafel('li', 1, was[0], was[1], zahl(was[2], '', false), was[3], was[4]) : karte(n === 2 ? 0 : r.turn, 'li');
    const re = was ? tafel('re', 0, d ? 'Dein Rekord' : 'Bisher', d ? 'Rekord' : 'Höchste', zahl(d ? R[Train.key(d)] ?? '–' : p.high, '', false), d ? 'Gespielt' : 'Aufnahmen', d ? `${p.n} ${p.n === 1 ? 'Aufnahme' : 'Aufnahmen'}` : p.n)
      : n === 2 ? karte(1, 're') : `<section class="n-ta re"><h2>${n - 1} weitere</h2><div class="n-reihen">${Array.from({ length: n - 1 }, (_, k) => (r.turn + 1 + k) % n).map((i) => `<div><span>${esc(c.players[i].name)}</span><b>${r.players[i].rest}</b></div>`).join('')}</div></section>`;
    return `<div class="scr n-sp n-quer n-offen">${Bilder.licht()}<div class="n-bar"><span>${was ? name : ''}</span></div><div class="n-disc">${Disc.svg({ darts: spots(letzte.map((f, m) => ({ f, m }))) })}</div>${li}${re}
      <div class="n-unten"><button class="n-zu gr" data-a="resume">Weiterspielen${I.next}</button><button class="n-zu" data-a="fresh">Neues Spiel${I.next}</button></div></div>`;
  }

  const V = {
    role: () => `<div class="scr n-menu role">${Bilder.licht()}<h1 class="n-gross" aria-hidden="true">Dieses Gerät ist</h1>
      ${flaeche('role:cam', '#0a1036', 'g-film', Bilder.geraet('film'), 'nur zum Filmen', 'Handy an der Scheibe', 'Dieses Gerät ist')}${flaeche('role:board', '#1c2a80', 'g-tab', Bilder.geraet('tab'), 'das Scoreboard', 'Tablet, ein Handy filmt')}${flaeche('role:both', '#5b7cff', 'g-both', Bilder.geraet('both'), 'beides', 'Alles auf einem Handy')}
      <button class="n-ob" data-a="go:about">Über</button></div>`,

    resume: () => offen(),

    oback: () => `<div class="scr n-menu n-zwei">${Bilder.licht()}
      ${flaeche('oback', '#5b7cff', 'leute', Bilder.leute(), 'Zurück in<br>die Lobby', 'Du warst eben noch dabei')}${flaeche('oforget', '#0a1036', 'brett', Disc.svg({ nums: false, darts: BRETT }), 'Neues Spiel')}</div>`,

    train: () => `<div class="scr n-menu n-tr" style="--n:4">${Bilder.licht()}<header class="n-zeile">${btn('go:solo', 'Zurück', I.back)}<h1>Trainieren</h1></header>
      ${Object.entries(Train.KINDS).map(([k, t], i) => { const best = R[Train.key({ kind: k, v: P.train[k] })]; return flaeche(`drill:${k}`, ['#0a1036', '#18226c', '#24349a', '#5b7cff'][i], 'kreis', Bilder.spiel(k), zwei(t.name), best == null ? t.short : `Rekord <b>${amount(k, best)}</b>`).replace('<small>Rekord', '<small class="rk">Rekord'); }).join('')}</div>`,

    code: () => `<div class="scr n-verb ein">${btn('go:role', 'Zurück', I.back, 'back')}${Bilder.licht()}<div class="n-b">${Bilder.geraet('tab')}</div>
      <section class="n-tx"><h1>Scoreboard verbinden</h1><p>Wähle auf dem anderen Gerät „das Scoreboard“ und tippe hier den Code ein, der dort steht.</p></section>
      <form id="codeform"><div class="n-feld">${sechs('code', 'Code', Link.lastCode())}</div><p class="n-hin" role="status" id="codebad"></p><button class="n-wahl">Verbinden${I.next}</button></form></div>`,

    about: () => `<div class="scr about"><header>${btn('go:role', 'Zurück', I.back)}<h1 class="t3">Über diese App</h1></header><div class="text">
      <p>Dein Handy zählt mit. Eine kostenlose Dart-App für zu Hause. Keine Werbung, kein Konto, keine kommerzielle Nutzung.</p>
      <h2>Erkennung</h2>
      <p>Die Darts erkennt <a href="https://github.com/bnww/dart-sense">Dart Sense</a> von Ben Willshaw, vielen Dank! Das Modell steht unter <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.de">CC BY-NC 4.0</a> und wurde für diese App umgewandelt und mit eigenen Fotos nachtrainiert. Es baut auf <a href="https://github.com/ultralytics/ultralytics">YOLOv8 von Ultralytics</a> auf (AGPL-3.0).</p>
      <h2>Caller</h2>
      <p>Der Caller ist eine KI-Stimme, erstellt mit <a href="https://clippie.ai">Clippie</a>. Die Aufnahmen gehören nur zu dieser App und dürfen nicht anderswo verwendet werden.</p>
      <h2>Offener Code</h2>
      <p>Der Code steht auf <a href="${CODE}">GitHub</a>, unter der <a href="LICENSE">AGPL-3.0</a>. Mit dabei sind <a href="https://onnxruntime.ai">ONNX Runtime Web</a> und <a href="https://peerjs.com">PeerJS</a> (MIT) und die Schrift Outfit (OFL).</p>
      <h2>Datenschutz</h2>
      <p>Das Kamerabild wird nur auf deinem Gerät ausgewertet. Es wird nicht gespeichert und nicht verschickt, außer du schaltest online das Live-Bild${Sammeln.da ? ' oder das Sammeln' : ''} ein. Namen, Spiele und Rekorde bleiben im Speicher deines Browsers. Löschst du die Daten der Seite, sind sie weg. Unter „Statistik“ kannst du alles in eine Datei sichern.</p>
      <p>Beim Öffnen der Seite sieht der Anbieter GitHub deine IP-Adresse. Spielst du mit zwei Geräten, hilft der Dienst PeerJS beim Verbinden und sieht dabei die IP-Adressen und den Code. Zwischen den Geräten laufen dann nur die getroffenen Felder, verschlüsselt.</p>
      <p>In einer <b>Online-Lobby</b> gehen dein Name, eine Zufallsnummer für dein Gerät und deine Darts direkt an die Mitspieler, verschlüsselt. Dafür erfahren deren Geräte deine IP-Adresse. Klappt der direkte Weg nicht, reicht ein Server von PeerJS die verschlüsselten Daten weiter. Mit „Meine Scheibe live zeigen“ schickst du zusätzlich kleine Bilder, nur vom Kreis der Scheibe und nur, solange du dran bist. Von selbst ist das aus. Gespeichert wird auf keinem Server etwas.</p>
      ${Sammeln.da ? '<p><b>Bilder sammeln</b> ist freiwillig und geht nur mit einem Sammelwort. Dann lädt das filmende Handy nach jeder Aufnahme ein Bild der Scheibe mit den gezählten Feldern und einer Zufallsnummer für das Gerät hoch. Gespeichert wird es bei Supabase in der EU, benutzt nur zum Trainieren der Erkennung. Ausschalten geht jederzeit auf dem Kamerabildschirm. Sollen Bilder gelöscht werden, melde dich bei der Person, die dir das Wort gegeben hat.</p>' : ''}
      <p>Es gibt keine Cookies und keine Auswertung deines Verhaltens.</p></div></div>`,

    kanfang: () => KStart.start({ quer: wide.matches, gross: gross.matches }),
    cam: camView,
    game: gameView,
    end: endView,
  };
  // Bereiche aus eigenen Dateien. ctx = was sie von hier brauchen
  const ctx = {
    app, esc, btn, num, I, IN, OUT, go: (s) => go(s), render: () => render(), start: (g) => start(g), open: (o) => open(o), close: () => close(), redraw: () => redraw(), keepP, keepK, keepL: () => keepL(), alleK, holeK, wegK, get KS() { return KS; }, dress, klein: () => klein(),
    get St() { return St; }, get P() { return P; }, get screen() { return screen; }, get X() { return X; },
    get K() { return K; }, set K(v) { K = v; }, get KG() { return KG; }, set KG(v) { KG = v; if (!v) kgame.set(null); }, get O() { return O; }, set O(v) { O = v; },
    change: (o, then) => change(o, then), ruleFields: (r) => ruleFields(r), matchFields: (m) => matchFields(m), seg: (...a) => seg(...a),
    onRoom: (w) => onRoom(w), einstieg: () => einstieg(), leaveOnline: () => leaveOnline(),
    flaeche, sechs, karriere: () => (K ? KU.jetzt() : null), get wide() { return wide; }, seite: (...a) => seite(...a),
    // beendetes, aber noch nicht verbuchtes Karrierespiel, etwa nach dem Neuladen auf dem Ergebnisbildschirm
    replayDone() { game = { ...KG, manual: false }; S = replay(game.cfg, game.visits); if (S.winner === null) { game = null; KG.done = false; return go('karriere'); } final = null; rids = new Map(); cur = fresh(); last = null; go('end'); },
  };
  const SU = StatistikUI(ctx), KU = KarriereUI(ctx), PU = PlakatUI(ctx);
  ctx.plakat = PU;
  const OU = OnlineUI(ctx);
  Object.assign(V, SU.views, KU.views, PU.views, OU.views);

  let shown = '';
  function render() {
    if (brett && brett !== welche()) dress();
    const html = V[screen]();
    if (html === shown && app.dataset.s === screen) return; // sonst ginge ein Tippen verloren, das gerade läuft
    shown = html;
    const f = document.activeElement && app.contains(document.activeElement) ? document.activeElement.dataset.a : '';
    const l = app.querySelector('.list,.rows,.cards,.n-auf,.s-platz'), top = l ? l.scrollTop : 0, was = app.dataset.s;
    stage.hidden = true;
    document.body.append(stage);
    app.innerHTML = html;
    app.dataset.s = screen;
    const pic = app.querySelector('.pic');
    if (pic) { stage.hidden = false; pic.append(stage); }
    const m = app.querySelector('.list,.rows,.cards,.n-auf,.s-platz');
    if (m && was === screen) m.scrollTop = top;
    const again = f && was === screen && app.querySelector(`[data-a="${f}"]`);
    if (again) again.focus({ preventScroll: true });
    buehne();
    if (screen === 'game') liven();
  }
  const go = (s) => { screen = s; render(); };
  // Im Karrierespiel liegt der Spielort als Zeichnung hinter der App
  const gross = matchMedia('(orientation:landscape) and (min-height:600px)'), klein = () => !gross.matches;
  const spielort = () => (game && game.mode === 'karriere' && K && game.cfg.karriere === K.mid ? KU.ort() : null);
  const leiste = document.querySelector('meta[name=theme-color]'), blau = leiste.content;
  function buehne() {
    const o = screen === 'game' ? spielort() : null, f = o ? o.k : !K || screen === 'game' ? null : KU.imTor() ? 'still' : screen === 'kbericht' || (screen === 'end' && game && game.mode === 'karriere') ? KU.ortEnde() : ['karriere', 'kintro', 'kstory', 'kvs', 'kverlauf', 'kstand', 'kchar', 'kpokal'].includes(screen) ? Orte.ort(K.ev) : null;
    Orte.zeig(o && o.k, klein());
    leiste.content = f ? Orte.FARBE[f].p2 : blau;
    if (o) Orte.passt(app.querySelector('.k-disc .board'));
  }
  addEventListener('resize', () => buehne());
  for (const m of [gross, matchMedia('(orientation:landscape)')]) m.addEventListener('change', () => { render(); redraw(); });

  // ---------- Kamera ----------
  const ready = () => C.status === 'ok';
  let badSince = 0, badShown = false;
  function trouble() { // erst nach ein paar Sekunden melden, beim Ziehen ist die Scheibe kurz verdeckt
    if (game && game.manual && !ready()) return '';
    if (ready()) { badSince = 0; return ''; }
    if (!badSince) badSince = Date.now();
    if (Date.now() - badSince < 4000) return '';
    if (role === 'board' && !net.cam) return 'Handy getrennt';
    return { fehler: 'Kamera gestört', laden: 'Kamera lädt' }[C.status] || (C.status === 'aus' ? 'Kamera ist aus' : 'Scheibe nicht erkannt');
  }
  setInterval(() => { if (screen !== 'game') return; const t = !!trouble(); if (t !== badShown) { badShown = t; render(); } }, 1000);

  function status() {
    if (C.status === 'ok') return ['Scheibe erkannt', ''];
    if (C.status === 'suchen') return ['Scheibe wird gesucht', 'Die ganze Scheibe soll im Bild sein und es möglichst ausfüllen.'];
    if (C.status === 'fehler') return ['Kamera geht nicht', C.text];
    if (C.status === 'laden') return ['Einen Moment', C.pct && C.pct < 100 ? `Erkennung wird geladen: ${C.pct} %` : 'Erlaube die Kamera, falls der Browser fragt.'];
    return ['Kamera ist aus', ''];
  }

  const CREDIT = () => (Sammeln.an ? 'Von jeder Aufnahme wird ein Bild hochgeladen, das Video bleibt auf diesem Gerät. ' : 'Das Video bleibt auf diesem Gerät. ') + 'Erkennung: <a href="https://github.com/bnww/dart-sense">Dart Sense</a> von Ben Willshaw, <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.de">CC BY-NC 4.0</a>, umgewandelt und nachtrainiert.';

  // Zeile auf dem Kamerabildschirm: Sammeln an oder aus
  function gather() {
    if (!Sammeln.da) return '';
    if (!Sammeln.an) return '<button class="link" data-a="sammeln">Bilder sammeln</button>';
    const { sent, waiting, problem } = Sammeln.stand;
    const t = problem === 'wort' ? 'Das Sammelwort gilt nicht mehr' : `${sent === 1 ? '1 Bild' : sent + ' Bilder'} hochgeladen${waiting ? `, ${waiting} ${waiting === 1 ? 'wartet' : 'warten'}` : ''}`;
    return `<button class="link" data-a="sammeln">${t}</button>`;
  }
  Sammeln.melden = () => { if (screen === 'cam') render(); };
  function openGather() {
    let note = '';
    const text = '<p>Nach jeder Aufnahme lädt dieses Handy ein Bild der Scheibe hoch, dazu die gezählten Felder, Korrekturen und eine Zufallsnummer für das Gerät. Namen sind nicht dabei. Achte darauf, dass keine Personen im Bild sind.</p><p>Damit wird die Erkennung trainiert, auch für ein neues eigenes Modell. Sehen kann die Bilder nur, wer dir das Sammelwort gegeben hat.</p>';
    open({
      draw: () => (Sammeln.an ? `<div class="in">${X}<h2>Bilder sammeln</h2>${text}<div class="pair"><button class="big line" data-a="aus">Ausschalten</button><button class="big" data-a="close">Fertig</button></div></div>`
        : `<form>${X}<h2>Bilder sammeln</h2>${text}<input id="word" aria-label="Sammelwort" placeholder="Sammelwort" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80" enterkeyhint="go"><p role="status" id="wordnote">${note}</p><button class="big">Einverstanden, sammeln</button></form>`),
      act: ([k]) => { if (k === 'aus') { Sammeln.stop(); close(); } },
      submit: async () => {
        const w = $('word').value, mine = S2;
        $('wordnote').textContent = 'Einen Moment';
        const bad = await Sammeln.start(w);
        if (S2 !== mine) return;
        if (!bad) return close();
        $('wordnote').textContent = bad === 'wort' ? 'Das Sammelwort stimmt nicht.' : 'Der Speicher ist gerade nicht erreichbar.';
      },
    });
  }

  // Aufbauhilfe auf dem Kamera-Bildschirm: nur solange die Scheibe nicht erkannt wird
  const Tipp = new Hilfe.Anzeige();
  let rat = null, tippUhr = 0;
  function tipp() {
    const neu = Tipp.stand(role === 'board' ? 'aus' : C.status, rat, Date.now());
    if (neu && Tipp.letztes === 'gut' && cam) cam.gruen();
    if (neu && screen === 'cam') render();
    clearTimeout(tippUhr);
    if (C.status === 'suchen' || Tipp.letztes) tippUhr = setTimeout(tipp, 500);
  }
  function tippView(t, manual, leitung, knoepfe) {
    const k = t.replace('+', ''), lang = t.endsWith('+');
    return `<div class="scr cam n-cam h-cam ${k === 'gut' ? 'h-gut' : ''} ${lang ? 'h-lang' : ''}"><div class="pic">${knoepfe}</div>
      <section class="n-inf">${lang ? Hilfe.aufbau() : Hilfe.zeichen(k)}<h1 role="status">${Hilfe.text(k, gross.matches)}</h1>
      ${lang ? `<p class="sub">Stell ${gross.matches ? 'das Gerät' : 'das Handy'} seitlich neben die Scheibe, etwa einen Meter weg.</p>` : k === 'gut' ? '<p class="sub">Jetzt nicht mehr bewegen.</p>' : ''}${leitung}
      ${k === 'gut' ? '' : lang ? manual.replace('class="link"', 'class="big"') : manual}</section>${k === 'gut' && pending ? `<button class="n-wahl" data-a="play">Los geht’s${I.next}</button>` : ''}</div>`;
  }

  function camView() {
    const alone = role === 'cam', [t, s] = role === 'board' ? ['', ''] : status();
    const manual = pending ? '<button class="link" data-a="nocam">Ohne Kamera spielen</button>' : '';
    if (role === 'board') {
      let head = 'Handy verbinden', text = 'Öffne diese Seite auf dem Handy, tippe auf „nur zum Filmen“ und gib diesen Code ein:', band = `<b aria-label="Code ${[...net.code].join(' ')}">${net.code ? spaced(net.code) : '··· ···'}</b>`;
      if (net.off) { head = 'Keine Verbindung'; text = 'Der Vermittlungsdienst ist gerade nicht erreichbar. Prüf das Internet, ich versuche es weiter.'; band = '<div class="wait"></div>'; }
      else if (net.cam) {
        head = 'Handy verbunden';
        text = { ok: 'Die Scheibe ist erkannt.', suchen: 'Richte das Handy auf die Scheibe.', laden: 'Die Kamera startet gerade.', fehler: 'Auf dem Handy geht die Kamera nicht. Schau dort nach.' }[C.status] || '';
        band = ready() ? I.check.replace('<svg ', '<svg class="ja" ') : '<div class="wait"></div>';
      }
      return `<div class="scr n-verb">${btn('camback', 'Zurück', I.back, 'back')}${Bilder.licht()}<div class="n-b">${Bilder.geraet('film')}</div>
        <section class="n-tx"><h1 role="status">${head}</h1><p>${text}</p></section><div class="n-band">${band}</div>${manual}</div>`;
    }
    const knoepfe = `${btn(alone ? 'go:role' : 'camback', 'Zurück', I.back, 'back')}${cam && cam.many ? `<button class="ib back swap" data-a="swap" aria-label="Andere Kamera">${I.cam}</button>` : ''}`;
    const leitung = alone ? `<p class="sub" role="status">${net.joined ? 'Scoreboard verbunden' : { code: 'Diesen Code gibt es gerade nicht.', voll: 'Dort filmt schon ein anderes Handy.' }[net.wrong] || (net.off ? 'Keine Verbindung zum Scoreboard. Ich versuche es weiter.' : 'Verbinde mit dem Scoreboard')}</p>${net.joined ? '' : '<button class="link" data-a="go:code">Code ändern</button>'}` : '';
    const hinweis = Tipp.bild(Date.now());
    if (hinweis) return tippView(hinweis, manual, leitung, knoepfe);
    return `<div class="scr cam n-cam"><div class="pic">${knoepfe}</div>
      <section class="n-inf"><h1 role="status">${t}</h1>${s ? `<p class="sub">${esc(s)}</p>` : ''}
      ${leitung}
      ${C.status === 'fehler' ? '<button class="big" data-a="again">Noch einmal versuchen</button>' : ''}
      ${ready() ? '' : manual}${gather()}<small>${CREDIT()}</small></section>${pending && C.status !== 'fehler' ? `<button class="n-wahl" data-a="play" ${ready() ? '' : 'disabled'}>Los geht’s${I.next}</button>` : ''}</div>`;
  }

  function onCam(s) {
    const was = C.status, since = was === 'ok' && s.status === 'ok' ? C.since : Date.now();
    C = { ...s, since };
    if (s.status !== 'suchen') rat = null;
    if (role === 'cam' && link) link.send(s);
    if (was !== C.status) tipp();
    if (screen === 'cam') {
      // kurz warten: Was jetzt schon in der Scheibe steckt, soll nicht mitzählen
      if ((role === 'board' || (pending && pending.mode === 'probe')) && pending && ready() && !soon) soon = setTimeout(() => { soon = 0; if (screen === 'cam' && pending && ready()) begin(); }, 1800);
      if (was !== C.status || C.status === 'laden') render();
    }
    if (game && !game.done) feed();
  }
  let soon = 0;
  const makeCam = () => { cam = Camera.create(stage, onCam, (r) => { rat = r; }); return cam; };

  function setRole(r) {
    leave();
    role = r;
    Voice.unlock();
    if (r !== 'cam') Voice.load();
    if (r === 'cam') return go('code');
    if (r === 'both') { makeCam(); cam.load().catch(() => {}); }
    if (r === 'board') link = Link.board((n) => {
      const was = JSON.stringify([net.off, net.code, !!net.cam]);
      Object.assign(net, n);
      if (screen === 'cam' && was !== JSON.stringify([net.off, net.code, !!net.cam])) render();
      onCam(net.cam || { ...C, status: 'aus' });
    }, (b) => { if (sharing()) O.picture(b); });
    if (OU.invited) return OU.openInvite();
    go(OU.old ? 'oback' : resume ? 'resume' : 'home');
  }
  // Das filmende Handy: Code eingeben, dann verbinden und filmen
  function join(code) {
    if (!Link.okCode(code)) { $('codebad').textContent = 'Der Code hat sechs Ziffern.'; return; }
    if (link) link.close();
    Object.assign(net, { off: false, joined: false, wrong: '' });
    link = Link.camera(code, (n) => { Object.assign(net, n); if (screen === 'cam') render(); }, (f) => { if (Sammeln.an) Sammeln.shot(f, cam.picture(f.rid)); }, (on) => { clearInterval(film); film = on ? setInterval(() => { const b = cam && cam.thumb(); if (b && link && link.picture) link.picture(b); }, 600) : 0; });
    if (!cam) makeCam();
    go('cam');
    if (cam.on) link.send({ ...C }); else cam.start();
  }
  app.addEventListener('input', (e) => { if (e.target.id === 'code') $('codebad').textContent = ''; });
  app.addEventListener('submit', (e) => { if (e.target.id !== 'codeform') return; e.preventDefault(); join($('code').value.replace(/\D/g, '')); });
  let film = 0; // kleines Live-Bild ans Scoreboard, nur auf Anforderung
  function leave() {
    clearInterval(film); film = 0;
    if (O) { O.leave(); O = null; game = null; calm(); }
    if (cam) cam.stop();
    if (link) link.close();
    cam = link = pending = null;
    rat = null; Tipp.neu(); clearTimeout(tippUhr);
    C = { status: 'aus', text: '', pct: 0, rid: null, darts: [], cid: null };
    net = { off: false, code: '', cam: null, joined: false, wrong: '' };
  }

  // ---------- Spiel starten ----------
  const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- Der allererste Karriere-Start ----------
  const anfang = Store.keep('karrierestart'), PROBE = { legs: 1, sets: 1, players: [{ name: 'Du', free: true, start: 0, in: 'single', out: 'single' }] };
  let PG = null, vonHand = false, wartet = 0, vsUhr = 0; // PG = schon geworfene Aufnahmen bei Manni
  anfang.get().then((v) => { const g = v && v.value; if (g && Array.isArray(g.visits) && g.visits.length < 3 && g.visits.every((x) => typeof x === 'string')) PG = { visits: g.visits, spots: g.spots || {} }; });
  const zuManni = () => start({ mode: 'probe', cfg: PROBE, ...(PG || {}) });
  const einstieg = () => (role === 'both' && !(cam && cam.on) ? go('kanfang') : zuManni());
  function nachManni() {
    const avg = S.players[0].avg, gleich = vsDa, hand = game.manual;
    calm(); game = null; PG = null; anfang.set(null);
    vonHand = hand;
    if (!KU.ausProbe(avg)) return go('home');
    if (gleich) return KU.actions.kspiel(); // Kalle stand schon da, die Darts sind raus
    go('karriere');
  }
  // Nach den letzten drei Darts tritt Kalle an, solange sie noch stecken
  let vsDa = false;
  function kalleKommt() {
    clearTimeout(vsUhr);
    if (!probe() || game.manual || game.visits.length !== 2) return;
    const mine = cur;
    vsUhr = setTimeout(() => {
      if (!probe() || cur !== mine || vsDa || !cur.settled || darts().length < 3) return;
      if (sheet.open) return kalleKommt();
      vsDa = true; draw();
    }, 4500);
  }
  function probeView() {
    const list = darts(), l = list.map((d) => d.f), n = Math.min(2, game.visits.length), bad = trouble(), stuck = skip && C.rid === skip, o = { quer: wide.matches, gross: gross.matches };
    if (vsDa && l.length) { const s = replay(game.cfg, [...game.visits, l.join(' ')]).players[0].avg; return KStart.gegen({ ...o, fehlt: bad && esc(bad), ich: { ...KFigur.sauber({}), kleid: 'tshirt', m: 'start', kette: false }, er: KDaten.CAST.kalle.look, out: KStart.out(s), zur: 'kaweg' }); }
    return KStart.werfen({ ...o, n, l, darts: spots(list), fertig: l.length === 3 && !!cur.settled, hand: game.manual, kamera: !!bad, fehlt: bad ? esc(bad) : stuck ? 'Zieh zuerst die Darts raus.' : '', lange: Date.now() - wartet > 20000 });
  }

  function start(g) {
    if (g.mode === 'karriere' && K && K.einstieg && vonHand) { pending = g; return begin(true); }
    pending = g;
    if (ready() && C.since && Date.now() - C.since > 1800) return begin();
    if (role === 'both' && !cam.on) cam.start(); // noch im Tippen, sonst fragt der Browser nicht
    go('cam');
    if (role === 'board' && net.cam) onCam(net.cam);
    if (g.mode === 'probe' && role === 'both' && ready()) onCam(C); // Scheibe ist schon erkannt: gleich geht es von selbst weiter
  }
  function begin(manual) {
    const g = pending;
    pending = null;
    if (g.mode === 'online') { const r = O && O.room && O.room.game; if (!r || r.id !== g.id) return go('lobby'); g.visits = [...r.visits]; }
    game = { ...g, visits: g.visits || [], spots: g.spots || {}, done: false, manual: !!manual };
    rids = new Map(); last = null; skip = C.rid; empty = false; cur = fresh(); // was jetzt schon steckt, zählt nicht
    S = replay(game.cfg, game.visits);
    badSince = 0; final = null; view = {}; werte = false; seit = 0;
    if (!g.visits && !['karriere', 'online', 'probe'].includes(game.mode)) resume = null;
    vsDa = false;
    save();
    go('game');
    turn();
  }
  const save = () => {
    if (!game || online()) return; // den Stand einer Online-Runde hält der Gastgeber
    const g = { mode: game.mode, cfg: game.cfg, visits: game.visits, spots: game.spots, done: game.done, stat: game.stat };
    if (probe()) { PG = { visits: g.visits, spots: g.spots }; anfang.set(PG); } else if (game.mode === 'karriere') { KG = g; kgame.set(g); } else running.set(g);
  };

  // ---------- Spielablauf ----------
  // cur = laufende Aufnahme: cam = Darts der Kamera, ov = Korrekturen dazu (null = gelöscht), man = von Hand oder vom Bot
  const fresh = () => ({ rid: null, cid: null, cam: [], ov: {}, man: [], at: [], t0: 0, fixed: false, said: '', settled: '', orig: null });
  let cur = fresh(), last = null, skip = null, empty = false, S = null, rids = new Map(), timers = [];
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
  const calm = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(settle); };
  let settle = 0;

  const darts = () => {
    let a = cur.cam.filter((d) => cur.ov[d.i] !== null).map((d) => ({ i: d.i, f: cur.ov[d.i] || d.f, p: d.p, firm: d.s || cur.ov[d.i] }));
    a.push(...cur.man.map((f, m) => ({ m, f, p: cur.at[m], firm: 1 })));
    while (a.length > 3) { const k = a.findLastIndex ? a.findLastIndex((d) => d.i && !cur.ov[d.i]) : 2; a.splice(k < 0 ? 3 : k, 1); }
    return a;
  };
  const me = () => game.cfg.players[S.turn];
  const isBot = () => 'bot' in me();
  const online = () => !!game && game.mode === 'online';
  const sharing = () => online() && O && P.live && !game.done && S && S.winner === null && !away();
  const mineAt = (p) => !('bot' in p) && (!online() || !!p.ich);
  const away = () => !mineAt(me()); // Bot oder jemand an einer anderen Scheibe: Meine Kamera zählt gerade nicht
  const count = (list) => { const f = list.map((d) => d.f), p = S.players[S.turn]; return drill() ? Train.visit(p, drill(), f) : Rules.visit(p, me(), f); };
  const full = (list, v) => v.win || v.bust || list.length === 3;

  function feed() {
    if (C.status !== 'ok') return;
    const { rid, cid } = C;
    if (rid && empty && last && last.rid === rid && !darts().length && !online()) { // war nur verdeckt, nicht gezogen: Aufnahme wieder öffnen
      calm();
      game.visits.length = last.at;
      cur = last.cur; last = null; empty = false;
      S = replay(game.cfg, game.visits);
      save();
    }
    if (online() && rid && empty && last && last.rid === rid) { // dasselbe online: nur solange noch niemand weitergeworfen hat
      if (game.visits.length === last.at + 1) { want = { at: last.at, cur: last.cur }; last = null; O.undo(game.visits.length); return; }
      skip = rid; empty = false; last = null;
    }
    if (away()) { if (!rid) { empty = true; skip = null; } return; }
    if (!rid) { empty = true; skip = null; if (cur.rid) pulled(); else draw(); return; }
    if (rid === skip) return;
    skip = null;
    if (cur.rid && cur.rid !== rid) {
      if (cur.cid === cid) { pulled(); if (game.done || away()) return; } else { cur.cam = []; cur.ov = {}; }
    }
    cur.rid = rid; cur.cid = cid; cur.cam = seen(C.darts);
    empty = false;
    if (!cur.t0) cur.t0 = Date.now();
    changed();
  }

  // Streicht die Kamera einen Dart wieder, bleibt eine Korrektur dazu trotzdem gültig.
  // Taucht an derselben Stelle ein neuer auf, ist es derselbe Dart.
  function seen(now) {
    const off = cur.cam.filter((d) => d.i in cur.ov && !now.some((n) => n.i === d.i));
    const left = off.filter((o) => {
      const n = o.p && now.find((d) => !(d.i in cur.ov) && d.p && Math.hypot(d.p[0] - o.p[0], d.p[1] - o.p[1]) < 9);
      if (n) cur.ov[n.i] = cur.ov[o.i];
      return !n;
    });
    return left.length ? [...now, ...left] : now;
  }

  function pulled() {
    const all = darts(), firm = all.filter((d) => d.firm);
    // Ein kurzes Aufblitzen ist kein Wurf, außer die Aufnahme war schon zu Ende und angesagt
    if (!all.length || !firm.length || (!cur.fixed && !cur.settled && all.length < 3 && Date.now() - cur.t0 < 4000)) { cur = fresh(); return changed(); }
    commit(firm);
  }

  function changed() {
    clearTimeout(settle);
    const list = darts(), v = count(list), sig = list.map((d) => d.f).join(' ');
    if (full(list, v)) { if (cur.settled !== sig) settle = setTimeout(() => { cur.settled = sig; draw(); announce(v); kalleKommt(); }, 900); } else { cur.settled = ''; hush(); }
    if (online() && !away()) O.show({ g: game.id, at: game.visits.length, d: list.map((d) => ({ i: d.i || 0, f: d.f, p: d.p || null })) });
    draw();
  }

  function announce(v) {
    const n = me().name, du = isDu(n);
    let t = String(v.sum), call = v.sum && !v.bust ? 'n ' + v.sum : 'no score'; // t steht im Bild, call ruft der Caller
    if (drill()) { t = 'Geschafft'; call = Train.said(drill(), v); }
    else if (v.win) {
      const p = S.players[S.turn], c = game.cfg, set = p.legs + 1 >= c.legs, all = set && p.sets + 1 >= c.sets;
      t = `${n} ${du ? 'gewinnst' : 'gewinnt'} das ${all ? 'Spiel' : set ? '' : 'Leg'}`;
      if (set && !all) t = `${n} ${du ? 'gewinnst' : 'gewinnt'} den Satz`;
      call = 'game shot and the ' + (all ? 'match' : set ? 'set' : 'leg');
    }
    if (cur.said === call + v.bust) return;
    cur.said = call + v.bust;
    Voice.say(call);
    celebrate(v, t);
  }

  function commit(list) {
    calm();
    const text = list.map((d) => d.f).join(' '), at = game.visits.length;
    const rid = cur.orig || cur.rid;
    announce(count(list)); // sagt nur, was noch nicht gesagt ist
    if (rid) {
      rids.set(at, rid);
      if (cur.fixed || list.length) sendShot(rid, list.map((d) => d.f), cur.fixed);
    }
    last = cur.rid ? { rid: cur.rid, at, cur } : null;
    final = spots(list).pop() || null;
    if (!('bot' in me())) (game.spots || (game.spots = {}))[at] = list.some((d) => d.p) ? list.map((d) => d.p || null) : null;
    game.visits.push(text);
    const mine = online() && !away();
    cur = fresh();
    save();
    if (mine) { O.throw(at, text); if (!game || game.visits.length !== at + 1 || game.done) return; }
    turn();
  }

  // Die gezählten Felder zu einer Aufnahme; nur ein Handy mit Sammelwort macht daraus ein gesichertes Bild
  function sendShot(rid, soll, korr) {
    const f = { rid, soll, korr: korr ? 1 : 0 };
    if (role === 'both') { if (Sammeln.an) Sammeln.shot(f, cam.picture(rid)); }
    else if (link && link.shot) link.shot({ k: Math.random().toString(36).slice(2, 10), ...f });
  }

  function turn() {
    S = replay(game.cfg, game.visits);
    if (S.winner !== null) return finish();
    if (probe()) {
      if (game.visits.length > 2) return nachManni();
      wartet = Date.now(); vsDa = false; later(draw, 20100);
    }
    draw();
    const real = game.mode !== 'free' && !probe() && !drill();
    if (real && !S.inLeg) Voice.say('game on');
    if (isBot()) return botTurn();
    if (away()) return onLive();
    if (drill()) Voice.say(Train.call(drill(), S.players[0]));
    else if (real) {
      const p = S.players[S.turn];
      if (p.rest <= 170 && p.open && Rules.checkout(p.rest, 3, me().out)) Voice.say('q ' + p.rest);
    }
    feed();
  }

  function botTurn() {
    const b = me().bot, at = [], own = typeof b === 'object', gap = own ? { schnell: 750, langsam: 1700 }[b.v] || 1100 : 1100;
    const p = S.players[S.turn], throws = Bot.ok(b) ? Bot.wurf(p, me(), b, at) : Bot.turn(p, me(), own ? Karriere.arm(b, S, game.cfg, S.turn) : Bot.ALT[b] || Bot.ALT[2], at);
    cur = fresh();
    throws.forEach((f, i) => later(() => { cur.at.push(at[i]); cur.man.push(f); changed(); }, 1300 + i * gap));
    later(() => commit(darts()), 1300 + throws.length * gap + 1900);
  }

  // ---------- Online: Stand vom Gastgeber übernehmen ----------
  let want = null; // zurückgeholte eigene Aufnahme, sobald der Gastgeber zustimmt
  function onRoom(what) {
    if (!O) return;
    if (what === 'bild') return showPic();
    if (what === 'live') return onLive();
    if (O.ended && O.net.wrong) {
      const t = OU.W[O.net.wrong] || OU.W.zu;
      Online.mem.set(null); O = null; pending = pending && pending.mode === 'online' ? null : pending;
      if (online()) { calm(); hush(); game = null; }
      close(); go('online');
      return open({ draw: () => `<div class="in">${X}<h2>Online-Lobby</h2><p>${t}</p>${DONE}</div>` });
    }
    const r = O.room;
    if (what === 'raum' && r) {
      const g = r.phase !== 'lobby' && r.game;
      if (!g) { // zurück in die Lobby
        if (online() || (pending && pending.mode === 'online')) { calm(); hush(); close(); pending = null; game = null; if (role === 'both' && cam && screen === 'cam') cam.stop(); go('lobby'); }
      } else if (pending && pending.mode === 'online' && pending.id === g.id) { /* Kamera wird noch eingerichtet, der Stand kommt beim Start */ }
      else if (!online() || game.id !== g.id) {
        if (r.phase === 'spiel') { calm(); hush(); close(); const cfg = { ...g.cfg, players: g.cfg.players.map((p, i) => { const f = r.players.findIndex((q) => q.pid === p.pid); return { ...p, ich: p.pid === O.me.pid ? 1 : 0, f: f < 0 ? i : f }; }) }; game = null; want = null; if (cfg.players.some((p) => p.ich)) start({ mode: 'online', id: g.id, cfg }); }
      } else take(g.visits, r.phase === 'ende');
    }
    if (['lobby', 'game', 'end'].includes(screen)) render();
  }
  function take(now, over) {
    const old = game.visits, same = now.length === old.length && now.every((x, i) => x === old[i]);
    if (over && !game.done) { calm(); hush(); game.visits = [...now]; S = replay(game.cfg, game.visits); game.done = true; stat(); return go('end'); }
    if (same) return;
    if (now.length === old.length + 1 && old.every((x, i) => x === now[i]) && S.winner === null && away() && now[old.length]) { // jemand anders hat geworfen: ansagen wie am eigenen Brett
      const l = Rules.split(now[old.length]);
      if (darts().map((d) => d.f).join(' ') !== l.join(' ')) { cur.man = l; cur.at = []; }
      announce(count(darts()));
      final = spots(darts()).pop() || null;
    }
    calm();
    const keep = now.length === old.length && S.winner === null ? cur : null; // nur eine ältere Aufnahme geändert
    game.visits = [...now];
    S = replay(game.cfg, game.visits);
    if (S.winner === null && game.done) { unstat(); game.done = false; go('game'); }
    if (want && want.at === now.length && S.winner === null && !away()) { cur = want.cur; want = null; cur.settled = ''; skip = cur.rid ? null : C.rid; last = null; empty = false; hush(); return changed(); }
    want = null;
    cur = keep && !away() ? keep : fresh();
    if (keep && !away() && S.winner === null) return changed();
    turn();
  }
  // Die Darts der anderen erscheinen, sobald sie stecken
  function onLive() {
    draw();
    const l = O && O.live;
    if (!l || !online() || game.done || !away() || l.g !== game.id || l.at !== game.visits.length || l.pid !== me().pid) return;
    const f = l.d.map((d) => d.f);
    if (f.join(' ') === cur.man.join(' ')) { cur.at = l.d.map((d) => d.p); return draw(); }
    cur.man = f; cur.at = l.d.map((d) => d.p);
    changed();
  }
  // Live-Bild der anderen Scheibe, nur wenn die Person es eingeschaltet hat
  let picAt = 0;
  const livePic = () => online() && O && O.pic && !game.done && away() && O.pic.pid === me().pid && Date.now() - picAt < 5000;
  function showPic() {
    picAt = Date.now();
    const i = app.querySelector('.disc img,.n-disc img');
    if (i && livePic()) i.src = O.pic.b; else draw();
  }
  setInterval(() => {
    if (!online()) { if (link && link.picture && role === 'board') link.picture(false); return; }
    const s = sharing();
    if (role === 'board' && link) link.picture(s); else if (role === 'both' && s && cam) { const b = cam.thumb(); if (b) O.picture(b); }
    if (screen === 'game' && app.querySelector('.disc img,.n-disc img') && !livePic()) render();
  }, 600);
  function leaveOnline() {
    if (O) O.leave();
    O = null; want = null; calm(); hush();
    if (pending && pending.mode === 'online') { pending = null; if (role === 'both' && cam) cam.stop(); }
    if (online()) game = null;
    go('online');
  }

  // Weiter ohne Kamera, zum Beispiel wenn alle drei Darts die Scheibe verfehlt haben
  function next() {
    if (away()) return;
    skip = cur.rid || C.rid;
    commit(darts());
  }

  const human = (i) => { let g = { ...game.cfg }, s = replay(g, game.visits.slice(0, i)); return mineAt(g.players[s.turn]); };
  const canUndo = () => {
    if (online()) return !darts().length && game.visits.length > 0 && human(game.visits.length - 1);
    if (isBot() || darts().length) return false; for (let i = game.visits.length - 1; i >= 0; i--) if (human(i)) return true; return false; };
  function undo() {
    if (online()) { const i = game.visits.length - 1, c = fresh(); c.man = Rules.split(game.visits[i]); c.at = [...((game.spots && game.spots[i]) || [])]; c.orig = rids.get(i) || null; want = { at: i, cur: c }; O.undo(i + 1); return; }
    calm(); hush();
    let i = game.visits.length - 1;
    while (i >= 0 && !human(i)) i--;
    if (i < 0) return;
    werte = false;
    const was = game.visits[i];
    if (game.beat) { R = { ...R }; if (game.beat.was == null) delete R[game.beat.key]; else R[game.beat.key] = game.beat.was; records.set(R); game.beat = null; } // Rekord gilt erst wieder, wenn das Spiel zu Ende ist
    unstat();
    game.visits.length = i;
    game.done = false;
    skip = C.rid; last = null; empty = false;
    S = replay(game.cfg, game.visits);
    cur = fresh();
    cur.man = Rules.split(was);
    cur.at = [...((game.spots && game.spots[i]) || [])]; // wo sie steckten, für die Trefferkarte
    cur.orig = rids.get(i) || null; // zu welchem Bild die Aufnahme gehört, falls jetzt korrigiert wird
    save();
    go('game');
    changed();
  }

  function finish() {
    calm(); hush();
    game.done = true;
    stat();
    save();
    go('end');
    if (drill()) record(game);
  }

  // Statistik: zählt beim Spielende, beim Zurückholen wieder weg
  function stat() {
    if (game.stat) return;
    const d = drill(), free = game.mode === 'free' || (d && d.kind === 'score');
    if (d && !free) return;
    const i = free ? 0 : myIndex(game.cfg);
    if (i < 0) return;
    const g = d ? { mode: 'free', cfg: { legs: 1, sets: 1, players: [{ name: 'Du', free: true, start: 0, in: 'single', out: 'single' }] }, visits: game.visits, spots: game.spots } : game;
    const x = Statistik.read(g, i, Date.now());
    if (!x.o.d) return;
    game.stat = x; Statistik.add(St, x); stats.set(St);
  }
  function unstat() { if (!game.stat) return; Statistik.drop(St, game.stat); stats.set(St); game.stat = null; }

  function record(g) {
    const s = S;
    gotR.then(() => {
      const d = g.cfg.drill, n = Train.result(s, g.cfg), key = Train.key(d);
      if (game !== g || !g.done || g.beat || n == null || !Train.better(d.kind, n, R[key])) return;
      g.beat = { key, was: R[key] };
      R[key] = n;
      records.set(R);
      if (screen === 'end') render();
    });
  }

  // ---------- Spielbildschirm ----------
  const draw = () => { if (screen === 'game') render(); };
  const chip = (d, i, x = '', goal = '', why = 'Finish', k = 'd', was = '') => `<button class="${k} ${d ? 'on' : goal ? 'goal' : ''}" ${x} aria-label="Dart ${i + 1}: ${d || (goal ? `offen, ${why} ${goal}` : 'offen')}"><b>${d === 'Aus' ? '0' : d || goal}</b><small>${d ? was || (d === 'Aus' ? 'Daneben' : Rules.pts(d)) : goal ? why : ''}</small></button>`;
  const knoepfe = (bad) => `${btn('camopen', 'Kamera ansehen', I.cam, bad ? 'bad' : '')}${btn('sound', Voice.on ? 'Ton ausschalten' : 'Ton einschalten', Voice.on ? I.snd : I.mute)}${btn('quit', 'Spiel beenden', I.x)}`;
  const bar = (t, kl = 'bar') => {
    const bad = trouble(), stuck = skip && C.rid === skip && !away();
    const gone = online() && !O.net.up ? (O.host ? 'Lobby gerade nicht erreichbar' : 'Verbindung weg, ich versuche es weiter') : '';
    const icons = `${canUndo() ? btn('undo', 'Letzte Aufnahme zurückholen', I.undo) : ''}${knoepfe(bad)}`;
    return `<div class="${kl}"><span role="status" class="${bad || gone ? 'warn' : stuck ? 'hey' : ''}">${gone || bad || (stuck ? 'Zieh zuerst die Darts' : t)}</span>${icons}</div>`;
  };
  const score = (p) => [game.cfg.sets > 1 ? sets(p.sets) : '', game.cfg.legs > 1 ? legs(p.legs) : ''].filter(Boolean).join(', ');
  // Gewonnene Legs als Punkte, davor die Sätze als Zahl
  const pips = (p) => {
    const c = game.cfg;
    if (c.legs * c.sets < 2) return '';
    const l = c.legs > 6 ? `<b>${p.legs}</b>` : Array.from({ length: c.legs }, (_, i) => `<i class="${i < p.legs ? 'on' : ''}"></i>`).join('');
    return `<span class="pips" role="img" aria-label="${score(p)}">${c.sets > 1 ? `<b>${p.sets}</b>` : ''}${c.legs > 1 ? l : ''}</span>`;
  };
  const chips = (list, way, why) => {
    const v = count(list), done = list.length && full(list, v) && !away();
    return `<div class="darts ${away() ? 'away' : ''}">${[0, 1, 2].map((i) => chip(list[i] && list[i].f, i, `data-a="dart:${i}" ${away() ? 'disabled' : ''}`, way[i - list.length], why)).join('')}<button class="next ${done ? 'ready' : ''}" data-a="next" aria-label="Weiter" ${away() ? 'style="visibility:hidden"' : ''}>${I.next}</button></div>`;
  };
  const wide = matchMedia('(orientation:landscape)');
  wide.addEventListener('change', () => draw());
  // Wo die Darts stecken: genau wie gesehen, sonst mitten im Feld
  const spots = (list) => list.map((d, i) => ({ k: d.i ? 'c' + d.i : 'm' + d.m, f: d.f, p: d.p && Board.score(d.p).name === d.f ? d.p : Disc.spot(d.f, i) }));

  // ---------- Bausteine: Scheibe im Scheinwerferlicht, weiß ist immer die Zahl, um die es gerade geht ----------
  const zahl = (n, word, rollt = true) => (word ? `<b class="word">${word}</b>` : `<b ${rollt && /^\d+$/.test(n) ? `data-v="${n}"` : ''} data-l="${Math.max(2, String(n).length)}">${String(n).replace('-', '−')}</b>`);
  const wurf = (list, way, why, was = () => '') => [0, 1, 2].map((i) => chip(list[i] && list[i].f, i, `data-a="dart:${i}" ${away() ? 'disabled' : ''}`, way[i - list.length], why, 'n-d', was(i))).join('');
  const weiter = (list) => `<button class="n-next ${list.length && full(list, count(list)) && !away() ? 'ready' : ''}" data-a="next" aria-label="Weiter" ${away() ? 'style="visibility:hidden"' : ''}><span>Weiter</span>${I.next}</button>`;
  const scheibe = (o) => `<div class="n-disc ${livePic() ? 'live' : ''}">${livePic() ? `<img alt="Live-Bild der Scheibe von ${esc(me().name)}" src="${O.pic.b}">` : Disc.svg({ fit: 'xMidYMid meet', ...o })}<div class="flash" hidden></div></div>`;
  // Hochkant: Tafel unter der Scheibe. x = {name, stand, links, unter, zahl, mitte, fuss}
  const hoch = (x) => `<div class="scr n-sp n-hoch">${Bilder.licht()}${bar(x.top, 'n-bar')}${x.disc}
      <div class="n-tafel"><div class="n-kopf"><span>${x.name}</span><span>${x.stand}</span></div><div class="n-weiss"><div class="n-t"><b>${x.links}</b><small>${x.unter}</small></div><div class="n-num">${x.zahl}</div></div>${x.mitte}</div>
      <div class="n-darts">${x.wurf}${x.weiter}</div>${x.fuss ? `<p class="n-rek">${x.fuss}</p>` : ''}</div>`;
  // Quer: links und rechts eine Tafel, unten Darts, Feld und Weiter
  const quer = (x, kl = '') => `<div class="scr n-sp n-quer ${kl}">${Bilder.licht()}${bar(x.top, 'n-bar')}${x.disc}${x.li}${x.re}<div class="n-unten">${x.statt || `<div class="n-darts ${away() ? 'away' : ''}">${x.wurf}</div>`}${x.info}${x.weiter}</div></div>`;
  const tafel = (seite, w, h, name, wert, u, v) => `<section class="n-ta ${seite} ${w ? 'w' : ''}"><h2>${h}</h2><div class="n-in"><div class="n-name" style="--n:${Math.max(5, name.length)}">${name}</div><div class="${w ? 'n-num' : 'n-num ruhig'}">${wert}</div><div class="n-fuss"><small>${u}</small><b>${v}</b></div></div></section>`;

  // Trainingsspiel: groß steht immer das, was jetzt zu treffen ist
  function drillView() {
    const list = darts(), f = list.map((x) => x.f), v = count(list), p = S.players[0], d = drill(), k = d.kind, t = Train.KINDS[k], sure = cur.settled && full(list, v);
    const word = !sure ? '' : v.bust ? 'Überworfen' : v.win ? 'Geschafft' : '';
    const left = 3 - list.length, open = left > 0 && !v.win && !v.bust, at = Math.min(20, v.at), n = k === 'uhr' || k === 'bob' ? 21 : 10;
    const aim = k === 'score' || !open ? [] : k === 'finish' ? Rules.checkout(v.rest, left, 'double') || [] : Array(left).fill(Train.target(d, at));
    const goal = k === 'uhr' || k === 'bob' ? (open ? Train.lit(d, at) : []) : aim;
    const total = k === 'bob' && !left ? v.end : v.total, minus = (x) => String(x).replace('-', '−');
    const big = String(k === 'score' ? total : k === 'finish' ? (v.bust ? d.tasks[p.n] : v.rest) : Train.target(d, at));
    const geworfen = p.darts + (v.win ? v.used : list.length), best = R[Train.key(d)], quote = p.darts + list.length ? Math.round((100 * (p.hits + v.hit)) / geworfen) + ' %' : '–';
    // Felder für den Fortschritt, antippen zum Ändern
    const zuletzt = p.log.length ? `visit:${p.log[p.log.length - 1].i}` : '', knopf = (c, a, l, h) => (a ? `<button class="${c}" data-a="${a}" aria-label="${l}"${h == null ? '' : ` style="--h:${h}"`}><i></i></button>` : `<span class="${c}"${h == null ? '' : ` style="--h:${h}"`}><i></i></span>`);
    const traf = k === 'uhr' ? p.log.flatMap((x) => Array(Number(x.b)).fill(x.i)) : [], jetzt = k === 'uhr' ? v.at : p.n, hoehe = (x) => (x / 180).toFixed(2);
    const felder = Array.from({ length: n }, (_, i) => {
      if (k === 'uhr') return i < traf.length ? knopf('ok', `visit:${traf[i]}`, `Feld ${Train.target(d, i)} geschafft, Aufnahme ändern`) : i < jetzt ? knopf('ok', 'dart:0', `Feld ${Train.target(d, i)} geschafft`) : i === jetzt ? knopf('jetzt', zuletzt, 'Letzte Aufnahme ändern') : knopf('');
      const x = p.log[i];
      if (x) return knopf(k === 'score' || x.on ? 'ok' : 'no', `visit:${x.i}`, `Aufnahme ${i + 1}: ${x.b}, ändern`, k === 'score' ? hoehe(x.b) : null);
      return i === jetzt ? knopf('jetzt', zuletzt, 'Letzte Aufnahme ändern', k === 'score' ? hoehe(v.sum) : null) : knopf('', '', '', k === 'score' ? 0 : null);
    }).join('');
    const prog = `<div class="n-prog ${k === 'score' ? 'saeulen' : ''}">${felder}</div>`;
    const pull = sure && C.status === 'ok' && !game.manual && !(k === 'uhr' && v.win);
    const was = (i) => (k !== 'uhr' && k !== 'bob' ? '' : i < f.length && Train.visit(p, d, f.slice(0, i + 1)).hit > Train.visit(p, d, f.slice(0, i)).hit ? 'Treffer' : '');
    const g = { top: pull ? 'Darts ziehen' : '', disc: scheibe({ darts: spots(list), goal }), wurf: wurf(list, aim, k === 'finish' ? 'Finish' : 'Ziel', was), weiter: weiter(list) };
    const wert = zahl(big, word, k === 'finish' || k === 'score'), rek = best == null ? '–' : amount(k, best);
    if (!wide.matches) return hoch({ ...g, name: t.name, mitte: prog, zahl: wert, fuss: best == null ? 'Noch kein Rekord' : `Rekord <b>${rek}</b>`,
      stand: { uhr: `${v.at} von 21`, bob: `${p.n + 1} von 21`, finish: `Zahl ${p.n + 1} von 10`, score: `Aufnahme ${p.n + 1} von 10` }[k], links: { uhr: 'Ziel', bob: 'Ziel', finish: 'Rest', score: 'Punkte' }[k],
      unter: { uhr: amount('uhr', geworfen), bob: amount('bob', total), finish: `${v.total} geschafft`, score: `Average ${num(p.avg)}` }[k] });
    const rest = n - jetzt - (k === 'uhr' ? 0 : 1), ruhig = (x) => `<b data-l="${Math.max(2, String(x).length)}">${minus(x)}</b>`;
    const li = { uhr: ['Ziel', at === 20 ? 'Triff' : 'Triff die', wert, 'Geworfen', amount('uhr', geworfen)], bob: [`Ziel ${p.n + 1} von 21`, 'Triff', wert, 'Getroffen', p.hits + v.hit + ' Doppel'], finish: [`Zahl ${p.n + 1} von 10`, 'Rest', wert, 'Geschafft', v.total], score: [`Aufnahme ${p.n + 1} von 10`, 'Punkte', wert, 'Average', num(p.avg)] }[k];
    const re = { uhr: ['Felder', 'Geschafft', ruhig(v.at), 'Rekord', rek], bob: ['Punkte', 'Dein Stand', ruhig(total), 'Rekord', rek], finish: ['Dein Rekord', 'Geschafft', ruhig(best == null ? '–' : best), 'von', '10 Zahlen'],
      score: ['Dein Rekord', 'Punkte', ruhig(best == null ? '–' : best), best == null || total > best ? 'Höchste Aufnahme' : 'Es fehlen', best == null || total > best ? Math.max(p.high, v.sum) : best - total] }[k];
    const noch = { uhr: `Noch ${rest} ${rest === 1 ? 'Feld' : 'Felder'}, Trefferquote ${quote}`, bob: rest ? `Noch ${rest} Doppel, Quote ${quote}` : 'Das letzte Doppel', finish: rest ? `Noch ${rest} ${rest === 1 ? 'Zahl' : 'Zahlen'}` : 'Die letzte Zahl', score: rest ? `Noch ${rest} ${rest === 1 ? 'Aufnahme' : 'Aufnahmen'}` : 'Die letzte Aufnahme' }[k];
    return quer({ ...g, top: g.top || t.name, li: tafel('li', 1, ...li), re: tafel('re', 0, ...re), info: `<div class="n-info n-pr"><p>${noch}</p>${prog}</div>` }, 'tr');
  }

  // Einfach werfen: die Aufnahme groß, die letzten drei zum Ändern
  function freiView() {
    const list = darts(), v = count(list), p = S.players[0], n = game.visits.length, sure = cur.settled && full(list, v), pull = sure && C.status === 'ok' && !game.manual ? 'Darts ziehen' : '';
    const summe = list.length ? v.sum : p.last ? p.last.sum : 0, g = { disc: scheibe({ darts: spots(list), goal: [] }), wurf: wurf(list, []), weiter: weiter(list) }, wert = zahl(String(summe));
    const letzte = (kl) => `<div class="${kl}">${[1, 2, 3].map((z) => { const i = n - z, l = i < 0 ? null : Rules.split(game.visits[i]); return l ? `<button data-a="visit:${i}" aria-label="Aufnahme ${i + 1} ändern"><b>${l.reduce((s, f) => s + Rules.pts(f), 0)}</b><small>${l.map((f) => (f === 'Aus' ? '0' : f)).join(' ') || 'daneben'}</small></button>` : '<span></span>'; }).join('')}</div>`;
    if (!wide.matches) return hoch({ ...g, top: pull, name: 'Einfach werfen', stand: `Aufnahme ${n + 1}`, links: 'Punkte', unter: `Average ${num(p.avg)}`, zahl: wert, mitte: letzte('n-letzte'), fuss: '' });
    return quer({ ...g, top: pull || 'Einfach werfen', li: tafel('li', 1, list.length || !n ? 'Diese Aufnahme' : 'Letzte Aufnahme', 'Punkte', wert, 'Average', num(p.avg)), re: `<section class="n-ta re"><h2>Aufnahme ${n + 1}</h2>${letzte('n-reihen mitte')}</section>`,
      info: `<div class="n-info"><div class="n-wert"><small>Höchste</small><b>${Math.max(p.high, v.sum)}</b></div></div>` });
  }

  // Normales Spiel quer: wer wirft, steht auf Weiß. Zu zweit behält jeder seine Seite, sonst stehen rechts alle anderen der Reihe nach
  function breitView({ top, disc, rest, list, way, off, past, wait }) {
    const c = game.cfg, n = c.players.length, v = count(list), viele = c.legs * c.sets > 1;
    const stand = (q) => (c.sets > 1 ? sets(q.sets) + (c.legs > 1 ? ', ' + legs(q.legs) : '') : `${q.legs} von ${legs(c.legs)}`), tipp = (i) => { const q = S.players[i]; return `data-a="visit:${q.last && mineAt(c.players[i]) ? q.last.i : -1}"`; };
    const eine = (i, seite) => {
      const q = S.players[i], o = c.players[i], on = i === S.turn, bot = Bot.ok(o.bot);
      return `<button class="n-ta ${seite} ${on ? 'w' : ''} ${bot ? 'mitbild' : ''} ${off(o) ? 'off' : ''}" ${tipp(i)} ${on ? 'aria-current="true"' : ''}><span class="n-h">${off(o) ? 'getrennt' : viele ? stand(q) : on ? 'Am Wurf' : 'Danach'}</span><span class="n-in"><span class="n-name" style="--n:${Math.max(5, o.name.length + (bot ? 2 : 0))}">${bot ? Bilder.rund(Bilder.look(o, i)) : ''}<span>${esc(o.name)}</span></span><span class="n-num ${on ? '' : 'ruhig'}">${on ? rest : zahl(q.rest)}</span><span class="n-fuss"><small>Average</small><b>${num(q.avg)}</b></span></span></button>`;
    };
    const andere = Array.from({ length: n - 1 }, (_, k) => (S.turn + 1 + k) % n), gr = n < 5;
    const reihe = (i) => { const q = S.players[i], o = c.players[i]; return `<button ${tipp(i)} class="${off(o) ? 'off' : ''}"><span>${esc(o.name)}${gr ? `<small>${off(o) ? 'getrennt' : `${viele ? stand(q).replace(/ von \d+/, '').replace(/^1 Legs/, '1 Leg') + ', ' : ''}Ø ${num(q.avg)}`}</small>` : ''}</span><b>${q.rest}</b></button>`; };
    const re = n === 2 ? eine(1, 're') : n > 2 ? `<section class="n-ta re"><h2>${n - 1} weitere</h2><div class="n-reihen ${gr ? 'gross' : ''}">${andere.map(reihe).join('')}</div></section>`
      : tafel('re', 0, 'Deine Zahlen', 'Höchste', zahl(S.players[0].high), 'Checkout', S.players[0].tries ? `${S.players[0].hits}/${S.players[0].tries}` : '–');
    const summe = v.bust ? 0 : v.sum;
    return quer({ top, disc, li: eine(n === 2 ? 0 : S.turn, 'li'), re, statt: wait, wurf: wurf(list, way), weiter: weiter(list),
      info: `<div class="n-info"><div class="n-wert"><small>Aufnahme</small><b class="${summe >= 100 ? 'ton' : ''}">${summe}</b></div>${past ? `<div class="n-zul"><small>Zuletzt</small><div>${past}</div></div>` : ''}</div>` });
  }

  // Karriere: hinter allem liegt der Spielort. Oben links Turnier und Runde, auf der Tafel groß, wer wirft, darunter der Gegner
  function ortView({ o, list, way, pull, word, big, v, p, next, past }) {
    const c = game.cfg, i = S.turn, j = 1 - i, q = S.players[j], wer = (x) => (c.players[x].ich ? o.ich : o.er), bad = trouble(), stuck = skip && C.rid === skip && !away();
    const melde = bad || (stuck ? 'Zieh zuerst die Darts' : pull ? 'Darts ziehen' : ''), summe = list.length && !v.bust && !v.win ? v.sum : null;
    return `<div class="scr k-spiel" style="${Orte.stil(o.k)}"><div class="k-pille ${melde ? 'hey' : ''}" role="status"><b>${melde || o.n}</b><small>${!melde ? o.u : pull && !bad && !stuck ? `Dann wirft ${esc(next.name)}` : o.n}</small></div><div class="k-icons">${knoepfe(bad)}</div>
      <div class="k-disc">${Disc.svg({ darts: spots(list), goal: way, fit: 'xMidYMid meet' })}<div class="flash" hidden></div></div><i class="k-grund"></i>
      <div class="k-dran"><button class="k-wer" data-a="visit:${p.last ? p.last.i : -1}" ${p.last && !away() ? '' : 'disabled'}><span class="k-kf">${wer(i).bild}</span><span><b><span class="k-nm">${esc(me().name)}</span>${pips(p)}</b><small>Average ${num(p.avg)}</small></span></button><div class="k-re">${canUndo() ? btn('undo', 'Letzte Aufnahme zurückholen', I.undo) : ''}${summe == null ? '' : `<em class="k-summe ${summe >= 100 ? 'ton' : ''}">−${summe}</em>`}</div>
        <div class="n-num">${zahl(big, word)}</div><div class="k-zul">${past(p, me())}</div></div>
      <div class="n-darts ${away() ? 'away' : ''}">${wurf(list, way, 'Finish')}</div>${weiter(list)}
      <button class="k-gegner" data-a="visit:${q.last && mineAt(c.players[j]) ? q.last.i : -1}"><span class="k-kf">${wer(j).bild}</span><span><b><span class="k-nm">${esc(c.players[j].name)}</span>${pips(q)}</b><small>Average ${num(q.avg)}${q.last ? `<i>, zuletzt ${q.last.bust ? 0 : q.last.sum}</i>` : ''}</small></span><strong>${q.rest}</strong></button></div>`;
  }

  function gameView() {
    if (probe()) return probeView();
    if (drill()) return drillView();
    if (game.mode === 'free') return freiView();
    const list = darts(), v = count(list), p = S.players[S.turn], c = game.cfg, n = c.players.length, free = game.mode === 'free', far = away();
    const sure = cur.settled && full(list, v), word = sure && v.bust ? 'Überworfen' : sure && v.win ? 'Gewonnen' : '';
    const way = (!free && !far && v.open && !v.bust && !v.win && list.length < 3 && Rules.checkout(v.rest, 3 - list.length, me().out)) || [];
    const big = String(free ? (list.length ? v.sum : p.last ? p.last.sum : 0) : v.bust ? p.rest : v.rest);
    const next = c.players[(S.turn + 1) % n], pull = sure && !v.win && !far && C.status === 'ok' && !game.manual;
    const o = spielort(), runde = 'Runde ' + S.round + (c.legs * c.sets > 1 ? ', Leg ' + S.leg : '');
    const top = pull ? (n > 1 && !free ? `Darts ziehen, dann ${isDu(next.name) || (online() && mineAt(next)) ? 'du' : esc(next.name)}` : 'Darts ziehen') : free ? 'Aufnahme ' + (p.n + 1) : runde;
    // Die letzten Aufnahmen, antippen zum Ändern
    const past = (q, o) => (q.log || []).slice(-3).map((x) => `<button data-a="visit:${x.i}" ${mineAt(o) ? '' : 'disabled'} class="${x.bust ? 'bust' : x.sum >= 100 ? 'ton' : ''}" aria-label="Aufnahme ${x.sum}, ändern">${x.bust ? '0' : x.sum}</button>`).join('');
    const sum = !free && list.length && !v.bust && !v.win ? `<em class="sum ${v.sum >= 100 ? 'ton' : ''}">${v.sum}</em>` : '';
    if (o) return ortView({ o, list, way, pull, word, big, v, p, next, past });
    const off = (o) => online() && O.room && (O.room.players.find((x) => x.pid === o.pid) || {}).on === false;
    const wait = online() && O.host && far && off(me()) ? `<button class="big skip" data-a="oskip:${esc(me().pid)}">Ohne ${esc(me().name)} weiter</button>` : '';
    const disc = `<div class="disc ${livePic() ? 'live' : ''}">${livePic() ? `<img alt="Live-Bild der Scheibe von ${esc(me().name)}" src="${O.pic.b}">` : Disc.svg({ darts: spots(list), goal: way, bot: far, fit: !free || wide.matches ? 'xMidYMid meet' : 'xMaxYMin meet' })}<div class="flash" hidden></div></div>`;
    const rest = word ? `<b class="word">${word}</b>` : `<b data-v="${big}" data-l="${Math.max(2, big.length)}">${big}</b>`;
    if (wide.matches) return breitView({ top, disc: scheibe({ darts: spots(list), goal: way, bot: far }), rest, list, way, off, past: past(p, me()), wait });
    return tvView({ top, disc, rest, sum, off, p, darts: wait || chips(list, way), past: past(p, me()) });
  }

  // Normales Spiel: Scheibe im Scheinwerferlicht, darunter die Anzeigetafel. Jeder behält seinen Platz, weiß ist, wer wirft
  const LICHT = `<svg class="bild licht" viewBox="-300 -240 600 480" aria-hidden="true"><defs><linearGradient id="kegel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c8d4ff" stop-opacity=".4"/><stop offset="1" stop-color="#c8d4ff" stop-opacity="0"/></linearGradient></defs>${[-265, -130, 130, 265].map((x) => `<path d="M${x - 9} -400h18L${x * 0.5 + 105} 230H${x * 0.5 - 105}Z" fill="url(#kegel)"/>`).join('')}</svg>`;
  function tvView({ top, disc, rest, sum, off, p, darts, past }) {
    const c = game.cfg, n = c.players.length, S2 = c.sets > 1, L2 = c.legs > 1, zwei = n === 2, ziel = S2 ? 'Bis ' + sets(c.sets) : L2 ? 'Bis ' + legs(c.legs) : 'Ein Leg';
    const feld = (t, k) => { const [z, w] = t.split(' '); return `<span class="lg">${z}<i> ${w}</i><u aria-hidden="true"> ${k}</u></span>`; }; // u = Kürzel, wenn es ganz eng ist
    const row = (i) => {
      const q = S.players[i], o = c.players[i], on = i === S.turn;
      return `<button class="sp ${on ? 'on' : ''} ${off(o) ? 'off' : ''}" style="--n:${o.name.length}" data-a="visit:${q.last && mineAt(o) ? q.last.i : -1}" ${on ? 'aria-current="true"' : ''}><span class="nm ${Bot.ok(o.bot) ? 'mit' : ''}">${Bot.ok(o.bot) ? Bilder.rund(Bilder.look(o, i)) : ''}<b>${esc(o.name)}</b><small>${off(o) ? 'getrennt' : `${on ? '<i>Average</i><u>Ø</u>' : 'Ø'} ${num(q.avg)}`}</small></span>${S2 || L2 ? `<span class="st">${S2 ? feld(sets(q.sets), 'S') : ''}${L2 ? feld(legs(q.legs), 'L') : ''}</span>` : ''}<span class="${on ? 'num' : 'rest'}">${on ? rest : `<b>${q.rest}</b>`}</span></button>`;
    };
    const [a, b] = S.players, stand = zwei ? `<div class="stand" aria-hidden="true">${S2 || L2 ? `<b>${L2 ? `${a.legs} : ${b.legs}` : `${a.sets} : ${b.sets}`}</b><small>${S2 && L2 ? `Sätze ${a.sets} : ${b.sets}` : `${S2 ? 'Sätze' : 'Legs'}, bis ${S2 ? c.sets : c.legs}`}</small>` : '<small>Ein Leg</small>'}</div>` : '';
    return `<div class="scr game tv ${zwei ? 'zwei' : n > 6 ? 'voll' : n > 4 ? 'mehr' : ''} l${S2 + L2}">${bar(top)}${LICHT}${disc}
      <div class="tafel"><div class="tk" aria-hidden="true"><span>${ziel}</span>${S2 ? '<span>Sätze</span>' : ''}${L2 ? '<span>Legs</span>' : ''}<span>Rest</span></div>${row(0)}${stand}${c.players.slice(1).map((_, i) => row(i + 1)).join('')}</div>${darts}
      <div class="info"><div class="past"><small>Zuletzt</small>${past || '<b>–</b>'}</div><div class="jetzt"><small>Aufnahme</small>${sum || '<em class="sum leer">0</em>'}</div><div class="hoch"><span><small>Höchste</small><b>${p.high}</b></span><span><small>Checkout</small><b>${p.tries ? `${p.hits}/${p.tries}` : '–'}</b></span></div></div></div>`;
  }

  // ---------- Bewegung: neue Darts fliegen ein, die Restzahl zählt weich ----------
  let view = {}, roll = 0, final = null;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  function liven() {
    if (probe()) return;
    const el = app.querySelector('.num b,.n-num:not(.ruhig) b'), v = Number(el.dataset.v), turnKey = game.visits.length, had = view.keys || [], same = view.turn === turnKey;
    const now = [...app.querySelectorAll('.dart')];
    cancelAnimationFrame(roll);
    if (!still.matches) {
      for (const d of now) if (!same || !had.includes(d.dataset.k)) d.animate([{ transform: 'translate(10px,70px) scale(1.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
      if (!same && view.turn !== undefined) { const q = app.querySelector('.now,.sp.on,.n-weiss,.n-ta.w,.k-dran'), in1 = getComputedStyle(q).display === 'contents' ? q.querySelectorAll('.who,.num') : [q]; for (const el of in1) el.animate([{ transform: 'translateX(-28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' }); const o = app.querySelector('.k-gegner'); if (o) o.animate([{ transform: 'translateX(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
      const e = app.querySelector('.sum,.n-wert b,.k-summe'); if (e && same && now.length > had.length) e.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
      if (same && el.dataset.v && view.v !== undefined && view.v !== v) {
        const from = view.v, t0 = performance.now();
        const tick = (t) => {
          const k = Math.min(1, Math.max(0, (t - t0) / 450)), x = Math.round(from + (v - from) * (1 - (1 - k) ** 3));
          el.textContent = x; view.v = x;
          if (k < 1) roll = requestAnimationFrame(tick);
        };
        el.textContent = from;
        roll = requestAnimationFrame(tick);
        view = { turn: turnKey, keys: now.map((d) => d.dataset.k), v: from };
        return;
      }
    }
    view = { turn: turnKey, keys: now.map((d) => d.dataset.k), v: el.dataset.v ? v : undefined };
  }

  // ---------- Besondere Momente füllen kurz den ganzen Bildschirm ----------
  const moment = $('moment');
  let gone = 0;
  function hush() { clearTimeout(gone); moment.hidden = true; moment.innerHTML = ''; moment.setAttribute('aria-hidden', 'true'); }
  function celebrate(v, text) {
    const free = game.mode === 'free' || probe() || drill(), n = me().name;
    hush();
    if (!v.bust && !v.win && v.sum !== 180) { if (v.sum >= 100) flash(v.sum); return; }
    const near = spots(darts()).pop(), [x, y] = (near && near.p) || [0, 0];
    const m = S.players[S.turn];
    if (v.win && !free && game.mode !== 'karriere' && m.legs + 1 >= game.cfg.legs && m.sets + 1 >= game.cfg.sets) return siegen(v);
    const o = spielort(), fest = o && !v.bust && (v.sum === 180 || !!me().ich); // am Spielort jubelt das Publikum
    moment.style.cssText = o ? Orte.stil(o.k) : '';
    moment.className = (o ? 'fest ' : '') + (v.bust ? 'bust' : v.win ? 'win' : 'max');
    moment.innerHTML = v.bust ? `<strong>Überworfen</strong><p>${drill() ? '' : `${esc(n)} ${isDu(n) ? 'bleibst' : 'bleibt'} bei ${v.rest}`}</p>`
      : v.win ? `${Disc.svg({ darts: near ? [near] : [], nums: false, view: `${x - 75} ${y - 70} 150 110`, fit: 'xMidYMid slice' })}<strong>${esc(text)}</strong>`
        : `${Disc.max()}<strong>180</strong><p><span>${free ? '' : esc(n)}</span><span>${free ? '' : 'Noch ' + v.rest}</span></p>`;
    if (fest) moment.insertAdjacentHTML('beforeend', Orte.jubel(o.k, klein()));
    moment.hidden = false;
    clearTimeout(gone);
    gone = setTimeout(hush, v.win ? 3000 : 2300);
  }
  // ---------- Sieg und Ergebnis: Podest mit Pokal ----------
  const SCHNIPSEL = `<div class="schnipsel">${Array.from({ length: 48 }, (_, i) => { const z = (k) => ((Math.sin((i + 1) * k) * 9999) % 1 + 1) % 1; return `<i style="left:${(z(12.9) * 100).toFixed(1)}%;--d:${(z(78.2) * 1.4).toFixed(2)}s;--w:${(z(37.7) * 160 - 80).toFixed(0)}px;--q:${(z(4.1) * 900 - 450).toFixed(0)}deg;background:${['#ffd23f', '#5b7cff', '#8ea4ff', '#ff7a5c'][i % 4]}"></i>`; }).join('')}</div>`;
  const KEGEL = LICHT.replace('<svg ', '<svg preserveAspectRatio="xMidYMin slice" ');
  const stand = (win) => S.players.map((p, i) => i).sort((a, b) => (b === win) - (a === win) || S.players[b].sets - S.players[a].sets || S.players[b].won - S.players[a].won || S.players[a].rest - S.players[b].rest);
  // order: Reihenfolge der Plätze, unter: Zeile unter der Platzzahl
  // Auf dem Tablet stehen ab drei Leuten die Figuren selbst oben, sonst der Pokal
  function podest(order, unter) {
    const wer = order.length > 2 && gross.matches;
    const step = (i, k) => { const p = game.cfg.players[i], l = Bilder.look(p, i), name = `<b class="pn" style="--n:${Math.max(4, p.name.length)}">${wer ? '' : Bilder.rund(l)}${esc(p.name)}</b>`;
      return `<div class="pd pd${k + 1}">${wer ? `<span class="n-steht" aria-hidden="true">${Bilder.figur(l)}</span>` : k ? name : Bilder.pokal()}<div class="stufe"><strong>${k + 1}</strong>${k && !wer ? '' : name}${unter(i) ? `<small>${unter(i)}</small>` : ''}</div></div>`; };
    return `<div class="podest m${Math.min(3, order.length)} ${wer ? 'wer' : ''}">${order.slice(0, 3).map(step).join('')}</div>`;
  }
  // Sieg im normalen Spiel: erst über dem Spiel, solange die Darts noch stecken, danach als eigener Bildschirm
  let seit = 0, werte = false; // seit = Beginn der Animation, werte = statt des Siegs die Tabelle zeigen
  const sekunden = () => Math.min(Sieg.FERTIG, (Date.now() - seit) / 1000);
  const letzter = (list) => { const d = list[list.length - 1]; return d && d.f !== 'Aus' ? { feld: d.f, p: d.p || Disc.spot(d.f, 0) } : { feld: 'Bull', p: [0, 0] }; };
  // w = Gewinner, sum = Checkout, unten = Knöpfe, extra = Zeile statt des Checkouts
  function siegbild(w, wurf, sum, unten, extra = '') {
    const c = game.cfg, bot = 'bot' in c.players[w], n = c.players[w].name, viele = c.legs * c.sets > 1, sz = c.sets > 1, rest = S.players.map((q) => q.rest);
    const plus = (i) => (i === w && S.winner === null ? 1 : 0), hat = (i) => (sz ? S.players[i].sets : S.players[i].won) + plus(i);
    const andere = stand(w).slice(1), ich = bot ? andere.find((i) => !('bot' in c.players[i])) ?? andere[0] : w, q = S.players[ich] || S.players[w], mein = bot ? 'Dein Average' : 'Average';
    const lauf = S.winner === null && !bot, darts = q.darts + (lauf ? wurf.length : 0), avg = lauf ? (3 * (q.pts + sum)) / darts : q.avg;
    const reihe = andere.length > 1
      ? `<ol class="s-platz">${andere.map((i, k) => `<li>${Bilder.rund(Bilder.look(c.players[i], i))}<span><b>${k + 2}. ${esc(c.players[i].name)}</b><small>${viele ? (sz ? sets : legs)(hat(i)) : `Rest ${rest[i]}`}</small></span></li>`).join('')}</ol>`
      : `<dl class="s-werte">${[[mein, num(avg)], ['Höchste', Math.max(q.high, lauf ? sum : 0)], viele && andere.length ? [sz ? 'Sätze' : 'Legs', `${hat(ich)}:${hat(ich === w ? andere[0] : w)}`] : bot ? ['Dein Rest', q.rest] : ['Darts', darts]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
    const d = letzter(wurf), titel = `${n} ${isDu(n) ? 'gewinnst' : 'gewinnt'}`;
    return Sieg.bild({ ...d, ruhig: bot, seit: sekunden(), klasse: andere.length > 1 ? 'viele' : '', text: `<section class="s-text"><strong class="s-zahl" data-l="${String(sum).length}">${sum}</strong><div class="s-wer" style="--n:${titel.length}"><h1>${esc(titel)}</h1><p>${extra || `Checkout mit ${d.feld}`}</p></div>${reihe}<div class="s-knopf">${unten}</div></section>` });
  }
  function siegen(v) {
    seit = Date.now();
    const l = spots(darts()), nur = away();
    moment.style.cssText = '';
    moment.className = 'win sieg';
    moment.innerHTML = siegbild(S.turn, l, v.sum, nur ? '' : '<button class="q-los" data-a="next">Weiter</button><button class="q-neben" data-a="siegkorr">Korrigieren</button>');
    moment.hidden = false; moment.removeAttribute('aria-hidden');
  }
  function siegView({ on, note, frei }) {
    const i = game.visits.length - 1, l = Rules.split(game.visits[i]).map((f, k) => { const p = game.spots && game.spots[i] && game.spots[i][k]; return { f, p }; });
    const wurf = spots(l), sum = l.reduce((a, d) => a + Rules.pts(d.f), 0);
    if (final && wurf.length && final.f === wurf[wurf.length - 1].f && final.p) wurf[wurf.length - 1].p = final.p;
    const haupt = !on ? '<button class="q-los" data-a="rematch">Nochmal spielen</button>' : O.host ? `<button class="q-los" data-a="oagain" ${frei ? '' : 'disabled'}>Revanche</button>` : `<p class="s-wart" role="status">${esc((O.room.players.find((q) => q.pid === O.room.host) || {}).name || '')} startet die nächste Runde.</p>`;
    const knopf = `${haupt}${on && O.host ? '<button class="q-neben" data-a="olobby">Lobby</button>' : ''}<button class="q-neben" data-a="werte:1">Alle Werte</button><button class="q-neben" data-a="teilen">Teilen</button>`;
    return `<div class="scr s-scr">${siegbild(S.winner, wurf, sum, knopf, note)}<header class="s-oben">${on ? btn('oask', 'Lobby verlassen', I.x) : btn('home', 'Fertig', I.x)}${game.done && (!on || canUndo()) ? btn('undo', 'Letzte Aufnahme zurückholen', I.undo) : ''}</header></div>`;
  }
  // Siegerfoto: erst ansehen, dann selbst verschicken oder sichern
  async function teilen() {
    const w = S.winner, p = game.cfg.players[w], q = S.players[w], g = game;
    let bild = '', datei = null, note = 'Einen Moment';
    const kann = () => datei && navigator.canShare && navigator.canShare({ files: [datei] });
    open({ draw: () => `<div class="in s-foto">${X}<h2>Siegerfoto</h2>${bild ? `<img alt="Siegerfoto von ${esc(p.name)}" src="${bild}"><button class="big" data-a="fotolos">${kann() ? 'Bild teilen' : 'Bild sichern'}</button>` : `<p role="status">${note}</p>`}</div>`,
      act: async ([k]) => {
        if (k !== 'fotolos') return;
        if (kann()) { try { await navigator.share({ files: [datei] }); } catch { /* abgebrochen */ } return; }
        const a = document.createElement('a'); a.href = bild; a.download = datei.name; a.click();
      } });
    const mein = S2;
    try {
      const c = await Sieg.foto({ titel: [p.name, isDu(p.name) ? 'gewinnst' : 'gewinnt'], look: Bilder.look(p, w), werte: [[num(q.avg), 'Average'], [q.high, 'Höchste'], [q.best, 'Checkout']], ruhig: 'bot' in p });
      bild = c.toDataURL('image/jpeg', 0.92);
      const roh = atob(bild.split(',')[1]);
      datei = new File([Uint8Array.from(roh, (x) => x.charCodeAt(0))], 'dartiverse-sieg.jpg', { type: 'image/jpeg' });
    } catch { note = 'Das Foto lässt sich auf diesem Gerät nicht zeichnen.'; }
    if (S2 === mein && game === g) redraw();
  }
  // Ab 100 leuchtet die Zahl kurz über der Scheibe auf
  function flash(n) {
    const f = app.querySelector('.flash');
    if (!f || still.matches) return;
    f.textContent = n; f.hidden = false; f.className = 'flash' + (n >= 140 ? ' hot' : '');
    const a = f.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.18 }, { opacity: 1, transform: 'scale(1.03)', offset: 0.75 }, { opacity: 0, transform: 'scale(1.12)' }], { duration: 1500, easing: 'ease-out' });
    a.onfinish = () => { f.hidden = true; };
  }
  moment.addEventListener('click', hush);
  // Tippen überspringt die Animation
  app.addEventListener('click', (e) => { if (screen === 'end' && e.target.closest('.s-sieg') && !e.target.closest('button') && sekunden() < Sieg.FERTIG) { seit = 0; render(); } });
  let gemessen = 0;
  addEventListener('resize', () => { clearTimeout(gemessen); gemessen = setTimeout(() => { if (screen === 'end' && app.querySelector('.s-sieg')) render(); }, 120); });

  // Ergebnis ohne Gegner: Pokal oder Scheibe auf der weißen Säule, daneben die Werte
  const einzel = ({ titel, name, wert, einheit, werte, pokal, fest, nah }) => `<div class="scr n-erg">${game.done && S.winner !== null ? btn('undo', 'Letzte Aufnahme zurückholen', I.undo, 'back') : ''}${Bilder.licht(wide.matches ? 27 : 50)}${fest ? SCHNIPSEL : ''}
      <h1>${titel}<small>${name}</small>${nah ? `<span class="n-nah">${nah}</span>` : ''}</h1><div class="n-saeule">${pokal ? Bilder.pokal() : Disc.svg({ darts: final && final.p ? [{ ...final, k: 'e' }] : [], nums: false })}<div><strong data-l="${String(wert).length}">${String(wert).replace('-', '−')}</strong><span>${einheit}</span></div></div>
      <section class="n-werte"><dl>${werte.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><footer class="n-knopf"><button data-a="rematch">Nochmal spielen</button><button data-a="home">Fertig</button></footer></section></div>`;
  function drillEnd() {
    const p = S.players[0], d = drill(), k = d.kind, t = Train.KINDS[k], all = S.winner !== null, best = R[Train.key(d)], unter0 = k === 'bob' && p.total < 0;
    const share = (a, b) => (b ? Math.round((100 * a) / b) + ' %' : '–'), was = game.beat && game.beat.was;
    const rekord = game.beat ? ['Bisheriger Rekord', was == null ? 'Noch keiner' : amount(k, was)] : ['Rekord', best == null ? '–' : amount(k, best)];
    const werte = { uhr: [['Trefferquote', share(p.hits, p.darts)], rekord, ['Treffer', `${Math.min(21, p.at)} von 21`]], bob: [['Doppelquote', share(p.hits, p.darts)], rekord, ['Gekommen bis', Train.target(d, Math.max(0, p.at - 1))]],
      finish: [['Checkout-Quote', p.tries ? share(p.hits, p.tries) : '–'], rekord, ['Geworfen', amount('uhr', p.darts)]], score: [['Average', num(p.avg)], rekord, ['Höchste Aufnahme', p.high]] }[k];
    const n = k === 'uhr' ? p.darts : p.total;
    const fehlt = all && !unter0 && !game.beat ? Train.knapp(k, n, best) : 0, wort = { uhr: ['Dart', 'Darts'], finish: ['Checkout', 'Checkouts'] }[k] || ['Punkt', 'Punkte'];
    return einzel({ nah: fehlt ? `Nur ${fehlt} ${wort[fehlt > 1 ? 1 : 0]} am Rekord vorbei` : '', titel: game.beat ? 'Neuer Rekord' : !all ? 'Beendet' : unter0 ? 'Unter null' : 'Geschafft', name: t.name + (t.opts ? ', ' + t.opts.find(([v]) => v === d.v)[1] : ''), wert: n, einheit: k === 'finish' ? 'von 10' : amount(k, n).split(' ')[1], werte, pokal: all && !unter0, fest: !!game.beat });
  }

  function ergebnis({ order, foot, w, on, note }) {
    const c = game.cfg, P = S.players, viele = c.legs * c.sets > 1, sz = c.sets > 1, zahl = (q) => (sz ? q.sets : q.won);
    const quote = (q) => (q.quote == null ? '–' : Math.round(q.quote * 100) + ' %'), name = (i) => esc(c.players[i].name), lang = (i) => `style="--n:${c.players[i].name.length}"`, kopf = (i) => Bilder.rund(Bilder.look(c.players[i], i));
    const paar = order.length < 3, score = viele && order.length === 2 ? order.map((i) => zahl(P[i])).join(':') : '';
    const werte = [['Average', (q) => num(q.avg)], ['Höchste Aufnahme', (q) => q.high], ['Aufnahmen ab 100', (q) => q.ton], ['Checkout-Quote', quote], ['Bester Checkout', (q) => q.best || '–']];
    const tafel = paar
      ? `<table class="werte ${order.length < 2 ? 'einer' : ''}"><thead><tr>${order.length < 2 ? `<td></td><th scope="col">${name(order[0])}</th>` : `<th scope="col" ${lang(order[0])}>${kopf(order[0])}${name(order[0])}</th><td>${score}</td><th scope="col" ${lang(order[1])}>${name(order[1])}${kopf(order[1])}</th>`}</tr></thead><tbody>${werte.map(([t, f]) => `<tr>${order.length < 2 ? '' : `<td>${f(P[order[0]])}</td>`}<th scope="row">${t}</th><td>${f(P[order[order.length - 1]])}</td></tr>`).join('')}</tbody></table>`
      : `<table class="werte liste"><thead><tr><th scope="col">Endstand</th>${viele ? `<th scope="col">${sz ? 'Sätze' : 'Legs'}</th>` : ''}<th scope="col">Average</th><th scope="col">Checkout</th></tr></thead><tbody>${order.map((i, k) => `<tr><th scope="row"><i>${k + 1}</i>${kopf(i)}${name(i)}</th>${viele ? `<td>${zahl(P[i])}</td>` : ''}<td>${num(P[i].avg)}</td><td>${quote(P[i])}</td></tr>`).join('')}</tbody></table>`;
    const undo = game.done && w && (!on || canUndo());
    return `<div class="scr pod ${w ? '' : 'ohne'} ${order.length > 6 ? 'eng' : ''}">${w ? btn('werte:0', 'Zurück zum Sieg', I.back, 'back') : on ? btn('oask', 'Lobby verlassen', I.x, 'back') : ''}${undo ? btn('undo', 'Letzte Aufnahme zurückholen', I.undo, 'back zwei') : ''}
      <div class="oben">${KEGEL}<h1 class="${w ? 'vh' : 't1'}">${w ? `${esc(w)} ${isDu(w) ? 'gewinnst' : 'gewinnt'}` : 'Beendet'}</h1>${w ? podest(order, () => '') : ''}${score && w ? `<div class="erg" style="--n:${score.length}">${score}</div>` : ''}</div>
      <section><div class="tw">${tafel}</div>${note ? `<p class="sub">${note}</p>` : ''}<footer>${foot}</footer></section></div>`;
  }

  function endView() {
    if (drill()) return drillEnd();
    if (game.mode === 'karriere') return KU.ende(Karriere.result(S, game.cfg, game.visits, Rules));
    if (game.mode === 'free') { const p = S.players[0]; return einzel({ titel: 'Fertig', name: 'Einfach werfen', wert: num(p.avg), einheit: 'Average', werte: [['Höchste Aufnahme', p.high], ['Aufnahmen', p.n], ['Aufnahmen ab 100', p.ton]], pokal: false }); }
    const c = game.cfg, order = stand(S.winner), w = S.winner !== null && c.players[S.winner].name;
    const on = online(), R1 = on && O.room, wins = R1 && R1.players.some((q) => q.wins) ? R1.players.filter((q) => c.players.some((x) => x.pid === q.pid)).map((q) => `${esc(q.name)}: ${q.wins}`).join(', ') : '';
    const foot = on ? (O.host ? `<button class="big" data-a="oagain" ${R1.players.filter((q) => q.on).length < 2 ? 'disabled' : ''}>Revanche</button><button class="big line" data-a="olobby">Lobby</button>` : `<p class="sub" role="status">${esc((R1.players.find((q) => q.pid === R1.host) || {}).name || '')} startet die nächste Runde.</p>`)
      : '<button class="big" data-a="rematch">Nochmal spielen</button><button class="big line" data-a="home">Fertig</button>';
    if (w && !werte) return siegView({ on, note: wins ? `Siege: ${wins}` : on && R1.phase === 'ende' ? 'Die anderen haben die Runde verlassen' : '', frei: on && R1.players.filter((q) => q.on).length > 1 });
    return ergebnis({ order, foot, w, on, note: wins ? `Siege in dieser Lobby: ${wins}` : on && R1.phase === 'ende' ? 'Die anderen haben die Runde verlassen.' : '' });
  }

  // ---------- Fenster: Einstellen und Korrigieren ----------
  let S2 = null; // Inhalt des Fensters, {draw, act}
  // seite = Bild links neben dem Blatt, nur auf großen Geräten im Querformat zu sehen
  // stil = Farben des Spielorts, im Karrierespiel von selbst
  const male = () => { const o = screen === 'game' && spielort(), f = S2.stil || (o ? Orte.stil(o.k) : ''); sheet.style.cssText = f; sheet.classList.toggle('k-bl', !!f); sheet.classList.toggle('voll', !!S2.seite); sheet.innerHTML = (S2.seite ? S2.seite() : '') + S2.draw(); };
  function open(o) { S2 = o; male(); if (!sheet.open) sheet.showModal(); }
  const redraw = () => { if (S2) { const f = document.activeElement && sheet.contains(document.activeElement) ? document.activeElement.dataset.a : '', y = (sheet.querySelector('.in,form') || sheet).scrollTop; male(); (sheet.querySelector('.in,form') || sheet).scrollTop = y; const b = f && sheet.querySelector(`[data-a="${f}"]`); if (b) b.focus({ preventScroll: true }); } };
  const seite = (art, bild, name, rechts = '', farbe = '#5b7cff') => `<aside class="n-seite" aria-hidden="true">${Bilder.licht()}<div class="n-b ${art}">${bild}</div><div class="n-schild" style="--f:${farbe}">${name}${rechts ? `<small>${rechts}</small>` : ''}</div></aside>`;
  const close = () => { if (sheet.open) sheet.close(); };
  sheet.addEventListener('close', () => { const o = S2; S2 = null; if (o && o.end) o.end(); });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
  const X = `<button class="ib x" data-a="close" aria-label="Schließen">${I.x}</button>`;
  const seg = (name, key, value, opts, wrap) => `<fieldset><legend>${name}</legend><div class="seg ${wrap ? 'wrap' : ''}">${opts.map(([v, t]) => `<button type="button" data-a="set:${key}:${v}" aria-pressed="${v === value}">${t}</button>`).join('')}</div></fieldset>`;
  const step = (name, key, v, max) => `<div class="step"><span>${name.replace(/ (.+)/, '<span class="n-lg"> $1</span>')}</span><div><button type="button" class="ib" data-a="step:${key}:-1" aria-label="${name}: weniger" ${v > 1 ? '' : 'disabled'}>${I.minus}</button><b>${v}</b><button type="button" class="ib" data-a="step:${key}:1" aria-label="${name}: mehr" ${v < max ? '' : 'disabled'}>${I.plus}</button></div></div>`;
  const ruleFields = (r) => seg('Startpunkte', 'start', r.start, STARTS.map((s) => [s, s]), true)
    + seg('Beginnen mit', 'in', r.in, [['single', 'Single In'], ['double', 'Double In'], ['master', 'Master In']])
    + seg('Beenden mit', 'out', r.out, [['single', 'Single Out'], ['double', 'Double Out'], ['master', 'Master Out']]);
  const matchFields = (m) => `<div class="n-schritte">${step(m.sets > 1 ? 'Legs pro Satz' : 'Legs zum Sieg', 'legs', m.legs, 11)}${step('Sätze zum Sieg', 'sets', m.sets, 7)}</div>`;
  const change = (o, then) => (a) => {
    const [k, key, v] = a;
    if (k === 'set') o[key] = key === 'start' ? Number(v) : v;
    else if (k === 'step') o[key] = Math.min(key === 'legs' ? 11 : 7, Math.max(1, o[key] + Number(v)));
    else return;
    if (then) then(); else keepP();
    const y = sheet.scrollTop; redraw(); sheet.scrollTop = y; render();
  };
  const DONE = '<button type="button" class="big" data-a="close">Fertig</button>';

  function openRules(kind) {
    const o = P[kind], w = Bot.BOTS[P.solo.wer];
    open({ act: change(o), seite: () => (kind === 'solo' ? seite('', Bilder.figur(Bilder.BOTS[P.solo.wer]), w.name, `${w.lo} bis ${w.hi}`) : seite('leute', Bilder.leute(), 'Mit Freunden', `${P.list.length} Spieler`)), draw: () => `<div class="in">${X}<h2>${kind === 'solo' ? 'Spielregeln' : 'Spiel'}</h2>${kind === 'solo' ? ruleFields(o) : ''}${matchFields(o)}
      ${seg('Wer beginnt', 'first', o.first, kind === 'solo' ? [['du', 'Du'], ['bot', 'Bot'], ['zufall', 'Zufall']] : [['list', 'Der Erste'], ['zufall', 'Zufall']])}${DONE}</div>` });
  }

  const isMe = (p) => !!p.ich || (isDu(p.name) && p.ich !== 0 && !P.list.some((q) => q.ich));
  function openPlayer(i, isNew) {
    const p = P.list[i], rule1 = change(p), act = (a) => {
      if (a[0] === 'figur') { p.look = Bilder.naechster(p, i); keepP(); redraw(); return render(); }
      if (a[0] !== 'ich') return rule1(a);
      const on = isMe(p);
      for (const q of P.list) q.ich = 0;
      if (!on) p.ich = 1;
      keepP(); redraw(); render();
    };
    const f = Bilder.farbe(p, i), nam = (id) => `<input id="${id}" class="n-nam" aria-label="Name" form="pform" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${esc(p.name)}">`;
    open({
      act, input: (t) => { p.name = t; },
      seite: () => `<aside class="n-seite">${Bilder.licht()}<button type="button" class="n-b" data-a="figur" aria-label="Figur ändern">${Bilder.figur(Bilder.look(p, i))}</button><div class="n-schild" style="--f:${f};--c:${Bilder.schrift(f)}">${nam('pname2')}<small>Figur antippen zum Ändern</small></div></aside>`,
      draw: () => `<form id="pform">${X}<h2 class="n-nurq">Spieler bearbeiten</h2><div class="n-kopfp"><button type="button" data-a="figur" aria-label="Figur ändern" style="--s:${f}">${Bilder.rund(Bilder.look(p, i))}</button>${nam('pname')}</div>${ruleFields(p)}<button type="button" class="schalter" data-a="ich" role="switch" aria-checked="${isMe(p)}"><span>Das bin ich<small>Diese Spiele zählen für deine Statistik.</small></span><i></i></button>
        <div class="pair">${P.list.length > 1 ? `<button type="button" class="big line" data-a="del:${i}">Löschen</button>` : ''}<button class="big">Fertig</button></div></form>`,
      end: () => { if (P.list.includes(p) && !p.name.trim()) p.name = 'Spieler ' + (i + 1); keepP(); render(); },
    });
    if (isNew) $(gross.matches ? 'pname2' : 'pname').select();
  }
  sheet.addEventListener('input', (e) => { if (S2 && S2.input) S2.input(e.target.value); });
  sheet.addEventListener('submit', (e) => { e.preventDefault(); if (S2 && S2.submit) S2.submit(); else close(); });

  // Dart ändern: o = {title, list(): Felder, put(i, f|null)}, auto = nach der Wahl schließen
  // Felder rund um die Stelle, an der die Kamera den Dart gesehen hat: meist ist das richtige dabei
  function near(d) {
    const out = [], put = (f) => { if (f !== d.f && !out.includes(f)) out.push(f); };
    const p = d.p || (d.f !== 'Aus' && Disc.spot(d.f, 0));
    if (!p) return [];
    for (const r of [4, 8, 12, 17, 24]) for (let a = 0; a < 16; a++) put(Board.score([p[0] + r * Math.cos((a * Math.PI) / 8), p[1] + r * Math.sin((a * Math.PI) / 8)]).name);
    return out.slice(0, 5);
  }
  function openFix(o, i, auto) {
    const ringOf = (f) => (f && Rules.isTriple(f) ? 'T' : f && f !== 'Bull' && Rules.isDouble(f) ? 'D' : '');
    let sel = i, ring = ringOf(o.list()[i]);
    open({
      draw: () => {
        const l = o.list();
        return `<div class="in">${X}<h2>${esc(o.title)}</h2><div class="trio">${[0, 1, 2].map((k) => chip(l[k], k, `type="button" data-a="sel:${k}" aria-pressed="${k === sel}" ${k > l.length ? 'disabled' : ''}`)).join('')}</div>
        ${o.near && o.near(sel).length ? `<div class="near"><small>Knapp daneben?</small>${o.near(sel).map((f) => `<button data-a="fix:${f}">${f === 'Aus' ? '0' : f}</button>`).join('')}</div>` : ''}
        <div class="seg">${[['', 'Single'], ['D', 'Double'], ['T', 'Triple']].map(([v, t]) => `<button data-a="ring:${v}" aria-pressed="${v === ring}">${t}</button>`).join('')}</div>
        <div class="pad">${Array.from({ length: 20 }, (_, k) => k + 1).map((n) => `<button data-a="put:${n}">${n}</button>`).join('')}<button data-a="put:25" class="wide">25</button><button data-a="put:Bull" class="wide">Bull</button><button data-a="put:Aus" class="wide" style="grid-column:span 3">Daneben (0)</button></div>
        <div class="pair"><button class="big line" data-a="put:null" ${l[sel] ? '' : 'disabled'}>Kein Dart</button><button class="big" data-a="close">Fertig</button></div></div>`;
      },
      act: ([k, v]) => {
        if (k === 'sel') { sel = Number(v); ring = ringOf(o.list()[sel]); }
        else if (k === 'ring') ring = v;
        else if (k === 'fix') { o.put(sel, v); if (auto) return close(); }
        else if (k === 'put') {
          o.put(sel, v === 'null' ? null : /^\d+$/.test(v) && v !== '25' ? ring + v : v);
          if (auto) return close();
          sel = Math.min(sel, o.list().length); if (sel > 2) sel = 2; ring = ringOf(o.list()[sel]);
        } else return;
        redraw();
      },
      end: o.end,
    });
  }

  function fixCurrent(i) {
    const mine = cur;
    let more = false;
    i = Math.min(i, darts().length);
    openFix({
      title: 'Welches Feld?', list: () => darts().map((d) => d.f), near: (k) => (darts()[k] ? near(darts()[k]) : []),
      put(k, f) {
        if (cur !== mine) return; // inzwischen ist der Nächste dran
        const d = darts()[k];
        if (!d) { if (f) { cur.man.push(f); cur.at.length = cur.man.length - 1; } } else if (d.i) cur.ov[d.i] = f; else if (f) { cur.man[d.m] = f; delete cur.at[d.m]; } else { cur.man.splice(d.m, 1); cur.at.splice(d.m, 1); }
        cur.fixed = true;
        if (!cur.t0) cur.t0 = Date.now();
        changed();
        if (game.manual && !full(darts(), count(darts()))) more = true;
      },
      // Ohne Kamera: gleich den nächsten Dart eintippen, bis alle drei da sind
      end() { if (more && cur === mine) { more = false; setTimeout(() => { if (cur === mine && !sheet.open && screen === 'game') fixCurrent(darts().length); }, 0); } },
    }, i, true);
  }

  function fixVisit(i) {
    if (i < 0) return;
    const who = replay(game.cfg, game.visits.slice(0, i)).turn, l = Rules.split(game.visits[i]);
    let touched = false;
    openFix({
      title: game.mode === 'free' || probe() || drill() ? `Aufnahme ${i + 1}` : `${game.cfg.players[who].name}, ${i === S.players[who].last?.i ? 'letzte' : 'frühere'} Aufnahme`, list: () => l,
      put(k, f) { if (f) l[k] = f; else l.splice(k, 1); touched = true; },
      end() {
        if (!touched || !game || game.done || i >= game.visits.length) return;
        const next = (drill() ? Train : Rules).change(game.cfg, game.visits, i, l.join(' ')), cut = next.length < game.visits.length;
        const before = S.legEnds.length;
        if (online()) { O.change(i, l.join(' ')); return; }
        game.visits = next;
        last = null;
        if (rids.has(i)) sendShot(rids.get(i), l, true);
        save();
        S = replay(game.cfg, game.visits);
        if (cut || S.legEnds.length !== before) { calm(); skip = cur.rid || C.rid; cur = fresh(); turn(); } else { draw(); if (drill() && !darts().length) Voice.say(Train.call(drill(), S.players[0])); }
      },
    }, 0, false);
  }

  function openQuit() {
    if (online()) return OU.ask();
    if (game.mode === 'karriere') return open({ draw: () => `<div class="in">${X}<h2>Spiel unterbrechen?</h2><p>Du kannst später genau hier weiterspielen. Gibst du auf, ${game.cfg.tor != null ? 'ist dein Einsatz weg' : 'zählt es als Niederlage'}.</p><button class="big" data-a="home">Später weiterspielen</button><div class="pair"><button class="big line" data-a="kauf_gabe">Aufgeben</button><button class="big line" data-a="close">Weiterspielen</button></div></div>` });
    open({ draw: () => `<div class="in">${X}<h2>Spiel beenden?</h2><div class="pair"><button class="big line" data-a="close">Weiterspielen</button><button class="big" data-a="end">Beenden</button></div></div>` });
  }

  // ---------- Alle Knöpfe ----------
  const A = {
    role: (r) => setRole(r),
    go: (s) => { if (s === 'role') leave(); go(s); },
    resume: () => { const g = resume; resume = null; start(g); },
    fresh: () => { resume = null; running.set(null); go('home'); },
    free: () => start({ mode: 'free', cfg: { legs: 1, sets: 1, players: [{ name: 'Du', free: true, start: 0, in: 'single', out: 'single' }] } }),
    drill: openDrill,
    startdrill: (k) => { close(); start({ mode: 'train', cfg: Train.make(k, P.train[k]) }); },
    startbot: () => {
      const { start: s, in: i, out, legs: l, sets: t, first, wer } = P.solo, r = { start: s, in: i, out };
      const ich = P.list.find(isMe) || P.list[0], two = [{ name: 'Du', ...r, f: ich.f, look: ich.look }, { name: Bot.BOTS[wer].name, ...r, bot: Bot.neu(wer) }];
      if (first === 'bot' || (first === 'zufall' && Math.random() < 0.5)) two.reverse();
      start({ mode: 'x01', cfg: { legs: l, sets: t, players: two } });
    },
    startfriends: () => {
      const l = P.list.map((p) => ({ ...p }));
      start({ mode: 'x01', cfg: { legs: P.match.legs, sets: P.match.sets, players: P.match.first === 'zufall' ? mix(l) : l } });
    },
    rules: openRules,
    player: (i) => openPlayer(Number(i)),
    add: () => {
      let n = P.list.length + 1;
      while (P.list.some((p) => p.name === 'Spieler ' + n)) n++;
      const l = P.list[P.list.length - 1];
      const f = Bilder.FARBEN.findIndex((_, k) => !P.list.some((p) => p.f === k)); // die nächste freie Farbe
      P.list.push({ start: l.start, in: l.in, out: l.out, name: 'Spieler ' + n, f }); keepP(); render(); openPlayer(P.list.length - 1, true);
    },
    del: (i) => { P.list.splice(Number(i), 1); close(); },
    close,
    camback: () => { if (pending && pending.mode === 'online') return OU.ask(); if (pending) { const t = pending.cfg.drill, k = pending.mode === 'karriere', m = pending.mode === 'probe'; pending = null; if (role === 'both') cam.stop(); go(m && role === 'both' ? 'kanfang' : k ? 'karriere' : t ? 'train' : 'home'); } else { go('game'); feed(); } },
    kakamera: () => zuManni(),
    kaweg: () => { close(); calm(); hush(); clearTimeout(vsUhr); game = null; go('home'); },
    camopen: () => { if (game.manual) game.manual = false; if (role === 'both' && !cam.on) cam.start(); go('cam'); },
    swap: () => cam.swap(),
    again: () => cam.again(),
    play: () => begin(),
    nocam: () => begin(true),
    sammeln: openGather,
    sound: () => { Voice.on = !Voice.on; draw(); },
    quit: () => { if (game.visits.length || darts().length || online()) openQuit(); else A.home(); },
    kauf_gabe: () => { close(); calm(); hush(); unstat(); game = null; KU.forfeit(); },
    ktorende: (was) => { const g = game; calm(); hush(); game = null; KU.torBuch(Karriere.result(S, g.cfg, g.visits, Rules), was); },
    kfertig: () => { const g = game; calm(); hush(); game = null; KU.book(Karriere.result(S, g.cfg, g.visits, Rules)); },
    end: () => { close(); calm(); hush(); if (!game.visits.length) return A.home(); game.done = true; S = replay(game.cfg, game.visits); stat(); save(); S = replay(game.cfg, game.visits); go('end'); },
    home: () => { const t = drill(), k = game.mode === 'karriere'; close(); calm(); hush(); game = null; if (k) { if (KG && !KG.visits.length) ctx.KG = null; return go('karriere'); } running.set(null); go(t ? 'train' : 'home'); },
    rematch: () => {
      if (drill()) return start({ mode: 'train', cfg: Train.make(drill().kind, drill().v) });
      const c = game.cfg, n = c.players.length;
      start({ mode: game.mode, cfg: { ...c, players: c.players.map((_, i) => c.players[(i + 1) % n]).map((p) => (Bot.ok(p.bot) ? { ...p, bot: Bot.neu(p.bot.wer) } : p)) } }); // der Nächste beginnt
    },
    next, undo, teilen,
    siegkorr: hush,
    werte: (n) => { werte = n === '1'; render(); },
    dart: (i) => fixCurrent(Number(i)),
    visit: (i) => fixVisit(Number(i)),
  };
  Object.assign(A, SU.actions, KU.actions, PU.actions, OU.actions);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled) return;
    const [k, ...a] = b.dataset.a.split(':');
    if (sheet.open && S2 && S2.act && !A[k]) return S2.act([k, ...a]);
    if (A[k]) A[k](...a);
  });

  render();
}

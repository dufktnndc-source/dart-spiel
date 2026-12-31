// Plakate: Start, Alleine, Auswahl „eine Scheibe oder online“ und Aufstellung. Aussehen in plakat.css
(function (root) {
  root.PlakatUI = (X) => {
    const { esc, btn, I } = X, B = Bilder;
    const fig = (l, k = '', o) => `<span class="q-fig ${k}">${B.figur(l, o)}</span>`;
    const lang = (t) => Math.max(5, String(t).replace(/<[^>]*>/g, '').replace(/&#\d+;/g, '.').length);
    const band = (name, unter, vor = '') => `<span class="q-band" style="--n:${lang(name)}">${vor ? `<small class="vor">${vor}</small>` : ''}<b>${name}</b><small>${unter}</small></span>`;
    const kopf = (zurueck, titel, x = '') => `<header class="q-kopf">${btn(zurueck, 'Zurück', I.back)}<h1>${titel}</h1>${x}</header>`;
    const WURF = ['T20', 'T20', 'T20'].map((f, i) => ({ f, k: 'q' + i, p: Disc.spot(f, i) }));
    const tafel = () => Disc.svg({ nums: true }), leg = (n) => n + (n === 1 ? ' Leg' : ' Legs'), satz = (n) => n + (n === 1 ? ' Satz' : ' Sätze');
    const spiel = (m) => (m.sets > 1 ? [satz(m.sets)] : []).concat(leg(m.legs)).join(', ');
    const regeln = (r) => [r.start, ...(r.in === 'single' ? [] : [X.IN[r.in]]), X.OUT[r.out]].join(', ');
    // Die Leute von der Liste, aufgefüllt mit Vorlagen
    const leute = (n) => Array.from({ length: n }, (_, i) => { const p = X.P.list[i] || { f: i }; return { look: B.look(p, i), farbe: B.farbe(p, i) }; });

    // ---------- Start ----------
    const gross = (a, art, farbe, bild, unten) => `<button class="q-pk ${art}" data-a="${a}" style="--f:${farbe}"><span class="q-b" aria-hidden="true">${bild}</span>${unten}</button>`;
    function home() {
      const j = X.karriere(), trio = leute(3).map((p) => p.look);
      const wo = j ? j.ort : 'bar', szene = `<span class="q-ort">${Orte.szene(wo, false, 'q-')}</span><i class="q-dunkel"></i>`;
      const karriere = j
        ? gross('karriere', 'k', '#ffd23f', `${szene}${fig(j.ich, 'li')}${fig(j.er, 're')}`, band(j.runde, `${esc(j.name)} gegen ${esc(j.gegen)}`, 'Karriere'))
        : gross('karriere', 'k ohne', '#ffd23f', `${szene}<span class="q-cup">${KPokale.cup('wm')}</span>`, band('Karriere<span class="nur-hoch"> starten</span>', 'Von der Kneipe bis zur WM'));
      return `<div class="scr q-scr q-start">${btn('go:role', 'Zurück', I.back, 'back')}${karriere}
        ${gross('go:solo', 'a', '#5b7cff', `<span class="q-brett">${Disc.svg({ nums: true, darts: WURF })}</span>`, band('Alleine', `Gegen ${Bot.BOTS[X.P.solo.wer].name}`))}
        ${gross('go:treff', 'f', '#ff8a6e', `${fig(trio[1], 'q-li')}${fig(trio[2], 'q-re')}${fig(trio[0], 'q-mi')}`, band('Freunde', 'Bis 10 Spieler'))}
        <button class="q-los" data-a="${j ? 'kweiter' : 'karriere'}">${j ? 'Weiterspielen' : 'Karriere starten'}</button></div>`;
    }

    // ---------- Alleine: acht Sammelkarten ----------
    const KARTE = [['#1f8c7e', '#0c4a4a'], ['#d9437f', '#6b1440'], ['#e0603f', '#7a2415'], ['#2fa56b', '#0f5b46'], ['#c98a1c', '#754407'], ['#d8263a', '#5c0b18'], ['#8a5bff', '#331a80'], ['#6f7fc4', '#2c3a7c']];
    const stelle = (i) => Math.max(-3, Math.min(3, i - X.P.solo.wer));
    function solo() {
      const s = X.P.solo, sieg = Bot.BOTS.map((b, i) => Statistik.besiegt(X.St, i));
      const karte = (b, i) => `<button class="q-karte" data-a="wahl:${i}" data-o="${stelle(i)}" ${i === s.wer ? 'aria-current="true"' : ''} ${Math.abs(stelle(i)) > 2 ? 'tabindex="-1"' : ''} style="--a:${KARTE[i][0]};--z:${KARTE[i][1]}"><span class="q-avg"><b aria-hidden="true">${(b.lo + b.hi) / 2}</b><small>Average ${b.lo} bis ${b.hi}</small></span>${fig(B.BOTS[i])}<span class="q-name"><b>${b.name}</b><small>${b.wort}</small>${sieg[i] ? `<i class="q-ok">${I.check}<span class="vh">besiegt</span></i>` : ''}</span></button>`;
      return `<div class="scr q-scr q-solo">${kopf('go:home', 'Gegen wen?', `<span class="q-siege">${sieg.filter(Boolean).length} von ${Bot.BOTS.length} besiegt</span>${btn('stats', 'Statistik', I.chart)}`)}
        <div class="q-faecher">${Bot.BOTS.map(karte).join('')}</div>
        <button class="q-regel" data-a="rules:solo" aria-label="Spielregeln ändern">${I.gear}<span>${regeln(s)}, ${spiel(s)}</span></button>
        <button class="q-los" data-a="startbot">Spiel starten</button>
        <button class="q-neben tr" data-a="go:train">Training</button><button class="q-neben fw" data-a="free">Einfach werfen</button></div>`;
    }
    // Blättern ohne Neuzeichnen, damit die Karten gleiten
    function waehle(i) {
      X.P.solo.wer = Math.min(Bot.BOTS.length - 1, Math.max(0, Number(i))); X.keepP();
      const k = X.app.querySelectorAll('.q-karte');
      if (!k.length) return X.render();
      k.forEach((e, n) => { const o = stelle(n); e.dataset.o = o; if (o) e.removeAttribute('aria-current'); else e.setAttribute('aria-current', 'true'); e.tabIndex = Math.abs(o) > 2 ? -1 : 0; });
    }
    let von = null, wisch = 0;
    X.app.addEventListener('pointerdown', (e) => { von = e.target.closest('.q-faecher') ? [e.clientX, e.clientY] : null; });
    X.app.addEventListener('pointerup', (e) => {
      if (!von) return;
      const dx = e.clientX - von[0], dy = e.clientY - von[1]; von = null;
      if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) { wisch = Date.now(); waehle(X.P.solo.wer + (dx < 0 ? 1 : -1)); }
    });
    X.app.addEventListener('pointercancel', () => { von = null; });
    X.app.addEventListener('click', (e) => { if (Date.now() - wisch < 350 && e.target.closest('.q-faecher')) e.stopPropagation(); }, true); // nach dem Wischen zählt das Loslassen nicht als Tippen

    // ---------- Eine Scheibe oder online ----------
    const kreis = (p, k) => `<span class="q-kr ${k}" style="--s:${p.farbe}">${B.rund(p.look)}</span>`;
    const zwei = () => { const l = leute(2); return `<span class="q-zwei"><i></i><span>${tafel()}${kreis(l[0], 'li')}</span><span>${tafel()}${kreis(l[1], 're')}</span></span>`; };
    const treff = () => `<div class="scr q-treff">${btn('go:home', 'Zurück', I.back, 'back')}<h1 class="vh">Mit Freunden spielen</h1>
      <button class="q-halb" data-a="go:friends"><span class="q-b" aria-hidden="true"><span class="q-eins">${tafel()}${leute(4).map((p, i) => kreis(p, 'e' + i)).join('')}</span></span><b>An einer Scheibe</b><small>Ihr seid alle am selben Ort</small></button>
      <button class="q-halb zwei" data-a="online"><span class="q-b" aria-hidden="true">${zwei()}</span><b>Online</b><small>Jeder spielt bei sich zu Hause</small></button></div>`;

    // ---------- Aufstellung ----------
    // Plakat eines Spielers. x = weitere Merkmale des Knopfs. Ist das Plakat breiter als hoch, steht die Figur rechts
    function spieler(p, i, x, unter, nr = true) {
      const f = B.farbe(p, i);
      return `<button class="q-sp" ${x} style="--f:${f};--c:${B.schrift(f)}"><span class="q-in ${unter.length > 18 ? 'lang' : ''}"><span class="q-b" aria-hidden="true">${fig(B.look(p, i))}</span>${band(esc(p.name), unter)}</span>${nr ? `<i class="q-nr">${i + 1}</i>` : ''}</button>`;
    }
    const neu = (a, text) => `<button class="q-neu" data-a="${a}">${I.plus}<span>${text}</span></button>`;
    function friends() {
      const l = X.P.list, n = l.length, k = n < 10 ? n + 1 : n;
      return `<div class="scr q-scr q-auf">${kopf('go:treff', 'An einer Scheibe')}
        <div class="q-wand ${n < 5 ? 'reihe' : ''} ${n % 2 ? 'krumm' : ''} ${n > 9 ? 'zehn' : ''}" style="--n:${n};--sp:${Math.ceil(k / 2)};--zh:${Math.ceil(n / 2)};--ne:${n < 5 ? 1 : 2 * Math.ceil(k / 2) - n}">${l.map((p, i) => spieler(p, i, `data-a="player:${i}"`, regeln(p))).join('')}${n < 10 ? neu('add', 'Spieler hinzufügen') : ''}</div>
        <footer class="q-fuss"><button class="q-regel ${X.P.match.sets > 1 ? 'lang' : ''}" data-a="rules:match" aria-label="${spiel(X.P.match)}, ändern">${I.gear}<span>${spiel(X.P.match).replace(', ', ',<br>')}</span></button><button class="q-los" data-a="startfriends" ${n < 2 ? 'disabled' : ''}>Spiel starten</button></footer></div>`;
    }

    return { kopf, spieler, neu, zwei, regeln, spiel, views: { home, solo, treff, friends }, actions: { wahl: waehle } };
  };
})(self);

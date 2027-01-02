// Karriere: Ablauf ohne Oberfläche. K = der ganze Spielstand (einfache Daten, wird so gespeichert).
// Der Zufall kommt aus K.r, darum bringt Neuladen kein anderes Ergebnis.
(function (root) {
  const D = root.KDaten || require('./karriere-daten.js'), T = root.KTexte || require('./karriere-texte.js'), Bot = root.Bot || require('./bot.js');
  const ICH = 'ich', TOURN = 128;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- Zufall ----------
  function step(r) { // mulberry32
    r = (r + 0x6d2b79f5) >>> 0;
    let t = Math.imul(r ^ (r >>> 15), 1 | r);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return [r, ((t ^ (t >>> 14)) >>> 0) / 4294967296];
  }
  const rnd = (K) => { const [r, v] = step(K.r); K.r = r; return v; };
  const int = (K, n) => Math.floor(rnd(K) * n);
  const pick = (K, a) => a[int(K, a.length)];
  const shuffle = (K, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(K, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return step(h >>> 0)[1]; };

  // ---------- Personen ----------
  const memo = new Map();
  const STYLE = { h: ['kurz', 'scheitel', 'glatze', 'kranz', 'kappe', 'tolle', 'zopf', 'locken'], hw: ['lang', 'bob', 'zopf', 'dutt', 'locken', 'zoepfe'], b: ['', '', '', 'stoppel', 'voll', 'schnauz', 'spitz'], m: ['glatt', 'streifen', 'karo', 'punkte', 'zack', 'blitz', 'falt'] };
  function crowd(seed) {
    if (memo.has(seed)) return memo.get(seed);
    const R = { r: (seed ^ 0x5bd1e995) >>> 0 }, out = {}, all = [], heavy = { NED: 3, ENG: 3, GER: 2 };
    for (const nat in D.NATIONS) {
      const [f, l] = D.NATIONS[nat].map((x) => x.split('|'));
      for (const a of f) for (const b of l) all.push({ nat, a, b, z: rnd(R) / (heavy[nat] || 1) });
    }
    all.sort((x, y) => x.z - y.z);
    const last = new Set(), traits = Object.keys(D.TRAITS), nicks = shuffle(R, D.NICKS), v = ['schnell', 'normal', 'normal', 'langsam'];
    let i = 0;
    for (const p of all) { // jeder Nachname höchstens zweimal
      if (i >= 150) break;
      const k = last.has(p.b) ? p.b + '2' : p.b;
      if (last.has(k)) continue;
      last.add(k);
      const w = D.WOMEN.has(p.a), tour = i < 117, id = tour ? 't' + i : 'q' + (i - 117);
      out[id] = {
        id, n: p.a + ' ' + p.b, nick: i < 40 ? nicks[i] : '', nat: p.nat, t: pick(R, traits), v: pick(R, v),
        w: tour ? 95 - 25 * Math.sqrt(i / 116) : 57 + 13 * ((i - 117) / 32),
        look: { h: pick(R, w ? STYLE.hw : STYLE.h), c: int(R, 7), k: int(R, 5), b: w ? '' : pick(R, STYLE.b), g: rnd(R) < 0.2 ? 1 : 0, s: int(R, 9), m: pick(R, STYLE.m) },
      };
      i++;
    }
    memo.set(seed, out);
    return out;
  }
  const phase = (K) => (K.ch < 3 ? K.ch : Math.min(5, 2 + K.season));
  function person(K, id) {
    if (id === ICH) return { id, n: K.name, nick: K.nick, nat: '', w: 0, look: { ...K.look, m: K.use.shirt, name: K.name, ich: true } };
    const c = D.CAST[id];
    if (!c) { const g = crowd(K.seed)[id]; return { ...g, w: g.w + (hash(K.seed + id + K.season) - 0.5) * 5 }; }
    let w = D.GROW[id] ? D.GROW[id][phase(K)] || c.w : c.w;
    if (id === 'tobi' && K.season === 2 && K.ch >= 3) w -= 4; // seine Krise
    return { id, ...c, w };
  }

  // ---------- Stärke der Gegner ----------
  const LEI = [0.61, 0.25], NOR = [0.69, 0.24]; // Anteil am eigenen Schnitt: Grundwert, Zuwachs bis zur Spitze
  // Leicht und Normal richten sich nach deinem eigenen Schnitt, Schwer und Profi stehen fest
  const LEVELS = {
    leicht: { n: 'Leicht', t: 'Richtet sich nach deinem Können. Du bist meistens leicht im Vorteil.' },
    normal: { n: 'Normal', t: 'Richtet sich nach deinem Können. Ganz oben wird es richtig eng.' },
    schwer: { n: 'Schwer', t: 'Feste Stärken: Averages von 28 in der Bar bis 70 an der Spitze.' },
    profi: { n: 'Profi', t: 'Echte Weltklasse: ganz oben Averages um 100.' },
  };
  function level(K, w) { // gewünschter Average über 501
    const t = clamp((w - 28) / 73, 0, 1);
    if (K.level === 'profi') return w;
    if (K.level === 'schwer') return 28 + 42 * t;
    // jede weitere Saison wird es ein klein wenig leichter, damit der Weg nach oben für alle ein Ende hat
    const help = 1 - 0.06 * clamp(K.season - 1, 0, 5);
    return clamp(K.form * help * (K.level === 'leicht' ? LEI[0] + LEI[1] * t : NOR[0] + NOR[1] * t), 10, 105);
  }
  // Bei der WM zählt vor allem die Runde: am Anfang leichte Gegner, dann jedes Mal ein Stück stärker. [Stärke, Anteil davon]
  const WMSTUFE = [[62, 0.79], [68, 0.84], [75, 0.89], [83, 0.94], [92, 0.99], [101, 1.03]];
  const wmLevel = (K, w, r) => level(K, 0.75 * WMSTUFE[r][0] + 0.25 * w) * WMSTUFE[r][1];
  const skill = (w) => clamp(Math.round(((w - 20) / 81) * 99), 5, 99); // Zahl von 5 bis 99 auf der Spielerkarte

  // Wie sicher der Gegner jetzt gerade wirft: Grundstärke, Eigenheit, Spielstand
  function arm(bot, S, cfg, i) {
    let k = 1;
    const me = S.players[i], you = S.players[1 - i], sets = cfg.sets > 1, long = cfg.legs * cfg.sets > 1;
    const ahead = sets && me.sets !== you.sets ? me.sets - you.sets : me.legs - you.legs, last = long && me.sets === cfg.sets - 1 && you.sets === cfg.sets - 1 && me.legs === cfg.legs - 1 && you.legs === cfg.legs - 1;
    const leg = long ? S.leg : 1 + Math.floor((3 * (cfg.players[i].start - me.rest)) / cfg.players[i].start);
    if (bot.t === 'nerven') k = last || (!long && me.rest < 100) ? 0.86 : 1.03;
    else if (bot.t === 'spaet') k = leg === 1 ? 0.9 : leg === 2 ? 1.02 : 1.1;
    else if (bot.t === 'frueh') k = leg === 1 ? 1.1 : leg === 2 ? 0.98 : 0.9;
    else if (bot.t === 'kampf') k = ahead < 0 ? 1.12 : ahead > 0 ? 0.93 : 1;
    else if (bot.t === 'wechsel') k = [0.78, 1, 1.24][Math.floor(Math.random() * 3)];
    const s = Bot.spread(clamp(bot.a * k, 8, 112)), t = D.TRAITS[bot.t] || {};
    return { s: s * (t.s || 1), d: s * (t.d || 1) };
  }

  // ---------- Neue Karriere ----------
  function neu(o, old) {
    const seed = o.seed == null ? Math.floor(Math.random() * 4294967296) : o.seed;
    const K = {
      v: 1, seed, r: seed, name: o.name, nick: o.nick || '', look: o.look, level: o.level, long: o.long || 'normal', out: o.out || 'double', form: clamp(o.form || 35, 12, 105),
      ch: 0, step: 0, season: 1, tries: 0, qp: 0, money: 0, total: 0, mid: 1, week: 1, ev: null, pts: {}, best: null, rank: null,
      num: { m: 0, w: 0, l: 0, streak: 0, top: 0, krimi: 0, c180: 0, pts: 0, darts: 0, high: 0, fin: 0, titles: 0, bestavg: 0 }, h2h: {}, flag: { tobi: 0 },
      news: [], used: [], mail: [], cups: [], ach: {}, deals: [], offers: [], goals: 0, one: null, teile: parts(old),
      own: old && old.own ? old.own : { board: ['klassik'], flight: ['weiss'], shirt: ['start'] }, use: { ...(old && old.use ? old.use : { board: 'klassik', flight: 'weiss' }), shirt: 'start' }, kl: 1, einfach: 1, au: 1, an: 1,
    };
    if (!K.own.shirt.includes('start')) K.own.shirt.unshift('start');
    mail(K, 'start');
    chat(K, 'stamm', 'an', 0, { o: 'bar' });
    K.ev = event(K);
    return K;
  }

  // ---------- Turniere ----------
  const ROUNDS = { 1: 'Finale', 2: 'Halbfinale', 4: 'Viertelfinale', 8: 'Achtelfinale', 16: 'Runde der 32', 32: 'Runde der 64' };
  const PTS = [1000, 600, 360, 200, 100, 40, 20], GELD = [1, 0.5, 0.25, 0.125, 0.065, 0.03, 0.015]; // Sieg, Finale, Halbfinale …
  const nice = (n) => (n >= 1000 ? Math.round(n / 100) * 100 : n >= 100 ? Math.round(n / 10) * 10 : Math.round(n));

  // Setzplätze: die Besten treffen erst spät aufeinander
  function seeded(ids, seeds) {
    let order = [0];
    while (order.length < ids.length) { const n = order.length * 2; order = order.flatMap((s) => [s, n - 1 - s]); }
    return order.map((i) => ids[i]);
  }
  // Auslosung der WM: erst kommt jemand vom Ende der Liste, die ganz Großen warten in den späten Runden
  function wmLos(K, ids) {
    const me = ids.indexOf(ICH), ende = shuffle(K, ids.filter((x) => x !== ICH).slice(-6))[0], rest = shuffle(K, ids.slice(16).filter((x) => x !== ICH && x !== ende)), out = ids.slice(0, 16);
    const platz = me < 16 ? me : 20 + int(K, 4);
    for (let i = 16; i < ids.length; i++) out[i] = i === platz ? ICH : i === ids.length - 1 - platz ? ende : rest.pop();
    return out;
  }
  function ko(base, draw) { return { ...base, type: 'ko', n: draw.length, r: 0, cur: draw, rounds: [] }; }

  function event(K) {
    if (K.ch === 0) {
      if (K.step === 0) return { k: 'runde', name: 'Feierabend-Runde', ort: 'Goldener Dart', type: 'einzel', opp: 'kalle', geld: 20 };
      if (K.step === 1) { const o = shuffle(K, ['jens', 'pit', 'kalle']); return ko({ k: 'pokal', name: 'Kleiner Pokalabend', ort: 'Goldener Dart', geld: 50, cup: 'becher' }, [ICH, o[0], o[1], o[2]]); }
      const o = shuffle(K, D.BAR.filter((x) => x !== 'tobi')); // Tobi wartet auf der anderen Seite
      return ko({ k: 'bar', name: 'Kneipenmeisterschaft', ort: 'Goldener Dart', geld: 150, cup: 'krug' }, [ICH, o[0], o[1], o[2], ...shuffle(K, ['tobi', o[3], o[4], o[5]])]);
    }
    if (K.ch === 1) {
      if (K.step === 0) {
        const ids = [ICH, ...shuffle(K, D.LIGA)], n = 8, days = [];
        for (let d = 0; d < n - 1; d++) { // jeder gegen jeden
          const l = [ids[0], ...Array.from({ length: n - 1 }, (_, i) => ids[1 + ((i + d) % (n - 1))])];
          days.push(Array.from({ length: n / 2 }, (_, i) => [l[i], l[n - 1 - i]]));
        }
        return { k: 'liga', name: 'Kreisliga Nord', ort: 'Vereinsheim', type: 'liga', n: 8, r: 0, days, rounds: [], ids, geld: 50 };
      }
      return { k: 'releg', name: 'Relegation', ort: 'Stadthalle', type: 'einzel', opp: K.relo || 'yvonne', geld: 200, weak: 0.96 ** K.tries };
    }
    if (K.ch === 2) {
      const q = shuffle(K, Object.keys(crowd(K.seed)).filter((x) => x[0] === 'q')).slice(0, 15 - D.QUALI.length);
      return ko({ k: 'quali', name: `Qualifikation, Tag ${K.step + 1}`, ort: 'Messehalle', geld: 400, cup: 'karte' }, [ICH, ...shuffle(K, [...D.QUALI, ...q])]);
    }
    const E = D.EVENTS[K.step], tab = table(K), others = tab.map((x) => x.id).filter((x) => x !== ICH), my = rankOf(K);
    if (E.k === 'wm' && my > 64 && !K.wild) return { k: 'letzte', name: 'Letzte Chance', ort: 'London', type: 'einzel', opp: others[clamp(my - 2 + int(K, 6), 64, others.length - 1)], geld: 2500 };
    const n = E.n || 32;
    let ids;
    if (n === 64) ids = others.slice(0, 63);
    else ids = [...others.slice(0, 16), ...shuffle(K, others.slice(16)).slice(0, 15)];
    ids = tab.map((x) => x.id).filter((x) => x === ICH || ids.includes(x));
    // hinter den 16 Gesetzten wird gelost
    return ko({ k: E.k, name: E.name, ort: E.ort, geld: E.geld, x: E.x, cup: E.cup, major: !!E.major || n === 64 }, seeded(E.k === 'wm' ? wmLos(K, ids) : [...ids.slice(0, 16), ...shuffle(K, ids.slice(16))]));
  }

  // ---------- Weltrangliste ----------
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  function table(K) {
    const t = Object.keys(K.pts).map((id) => ({ id, p: sum(K.pts[id]) }));
    return t.sort((a, b) => b.p - a.p || (a.id === ICH) - (b.id === ICH) || person(K, b.id).w - person(K, a.id).w);
  }
  const rankOf = (K, id = ICH) => table(K).findIndex((x) => x.id === id) + 1;
  function startTour(K) {
    const ids = [...D.TOUR, ...Object.keys(crowd(K.seed)).filter((x) => x[0] === 't')];
    for (const id of ids) K.pts[id] = [0, 0, 0, 0, 0, 0, 0];
    // Die Saison davor ohne dich, damit die Liste echte Ergebnisse zeigt
    const old = ids.filter((x) => !D.GROW[x]);
    D.EVENTS.forEach((E, i) => {
      const n = E.n || 32, l = old.slice().sort((a, b) => person(K, b).w - person(K, a).w);
      const f = n === 64 ? l.slice(0, 64) : [...l.slice(0, 16), ...shuffle(K, l.slice(16)).slice(0, 16)];
      const res = simulate(K, seeded(f));
      for (const id in res) K.pts[id][i] = Math.round(PTS[res[id]] * E.x);
    });
    K.pts[ICH] = [0, 0, 0, 0, 0, 0, 0];
    K.rank = K.best = rankOf(K);
  }

  // ---------- Spiele der anderen ----------
  const chance = (K, a, b) => 1 / (1 + 10 ** ((person(K, b).w - person(K, a).w) / 45));
  function duel(K, a, b, to) {
    const p = chance(K, a, b), win = rnd(K) < p;
    const lose = Math.min(to - 1, Math.floor(rnd(K) * to * (0.6 + 0.8 * (win ? 1 - p : p))));
    return { a, b, sa: win ? to : lose, sb: win ? lose : to };
  }
  const winner = (m) => (m.sa > m.sb ? m.a : m.b);
  function round(K, cur, to, mine) {
    const ms = [];
    for (let i = 0; i < cur.length; i += 2) ms.push(cur[i] === ICH || cur[i + 1] === ICH ? mine : duel(K, cur[i], cur[i + 1], to));
    return ms;
  }
  // Ganzes Turnier ohne dich: {id: Platzstufe} (0 = Sieg, 1 = Finale verloren …)
  function simulate(K, cur) {
    const out = {};
    while (cur.length > 1) {
      const ms = round(K, cur, 6), stage = Math.log2(cur.length);
      cur = ms.map(winner);
      for (const m of ms) out[winner(m) === m.a ? m.b : m.a] = stage;
    }
    out[cur[0]] = 0;
    return out;
  }

  // ---------- Das nächste Spiel ----------
  function format(K, ev) {
    const g = K.long === 'kurz' ? -1 : K.long === 'lang' ? 1 : 0, left = ev.type === 'ko' ? ev.cur.length : 0;
    let start = 501, legs = 2, sets = 1;
    if (K.einstieg && ev.k === 'runde') return { start: 301, legs: 1, sets: 1 }; // allererster Start: kurz und schmerzlos
    if (K.ch === 0) { start = 301; legs = ev.type === 'einzel' || left === 2 ? 2 : 1; }
    else if (K.ch === 1) { start = 301; legs = ev.k === 'releg' ? 3 : 2; }
    else if (ev.k === 'wm') { legs = 3; if (left === 2) { legs = 2; sets = g < 0 ? 1 : 2 + g; if (g < 0) legs = 4; } }
    else if (ev.major) legs = left <= 4 ? 3 : 2;
    else if (left === 2) legs = 3;
    if (sets === 1) legs = Math.max(1, legs + g);
    return { start, legs, sets };
  }
  function match(K) {
    const ev = K.ev, f = format(K, ev);
    let id, label;
    if (ev.type === 'einzel') { id = ev.opp; label = { runde: 'Ein Spiel zum Warmwerden', releg: 'Alles oder nichts', letzte: 'Der Sieger fährt zur WM' }[ev.k]; }
    else if (ev.type === 'liga') { const m = ev.days[ev.r].find((x) => x.includes(ICH)); id = m[0] === ICH ? m[1] : m[0]; label = `Spieltag ${ev.r + 1} von 7`; }
    else { const i = ev.cur.indexOf(ICH); id = ev.cur[i ^ 1]; label = ROUNDS[ev.cur.length / 2]; }
    const p = person(K, id), tag = hash(`${K.seed}/${K.mid}`), wm = ev.k === 'wm';
    const a = clamp(wm ? wmLevel(K, p.w, 6 - Math.log2(ev.cur.length)) * (0.985 + 0.03 * tag) : level(K, p.w) * (0.96 + 0.08 * tag) * (ev.weak || 1), 9, 108), h = K.h2h[id] || [0, 0];
    // grob geschätzte Dauer: Aufnahmen beider Seiten, dazu Werfen und Ziehen
    const visits = (x) => ((f.start === 301 ? 1.12 : 1) * f.start) / x, sure = f.legs * f.sets * 1.45, min = Math.round((sure * Math.min(visits(a), visits(K.form)) * 1.1 * (24 + 8)) / 60);
    const lines = p.vor || ['Mal sehen, was du kannst.', 'Schönes Spiel. Für mich, meine ich.', 'Ich hab von dir gehört. Glaube ich.', 'Möge das ruhigere Händchen gewinnen.', 'Ich bin bereit. Du auch?'];
    return { id, p, ev, label, f, a, h, min: Math.max(3, min), line: lines[Math.floor(hash(`${K.seed}|${K.mid}`) * lines.length)], first: K.einstieg || hash(`${K.seed}-${K.mid}`) < 0.5 ? 0 : 1 };
  }
  function game(K) {
    const m = match(K), r = { start: m.f.start, in: 'single', out: K.out };
    const you = { name: K.name, ...r, ich: 1 }, opp = { name: m.p.n, ...r, bot: { a: +m.a.toFixed(1), t: m.p.t, v: m.p.v } };
    return { mode: 'karriere', cfg: { legs: m.f.legs, sets: m.f.sets, players: m.first ? [opp, you] : [you, opp], karriere: K.mid } };
  }

  // Aus dem Spielstand das machen, was die Karriere braucht
  function result(S, cfg, visits, Rules) {
    const i = cfg.players.findIndex((p) => p.ich), me = S.players[i], you = S.players[1 - i];
    const r = { won: S.winner === i, la: me.won, lb: you.won, sa: me.sets, sb: you.sets, avg: me.avg || 0, opp: you.avg || 0, start: cfg.players[i].start, darts: me.darts, high: me.high, ohigh: you.high, co: me.hits + '/' + me.tries, oco: you.hits + '/' + you.tries, n100: 0, n140: 0, n180: 0, fin: 0, bull: false, back: false };
    let s = { a: 0, b: 0 };
    visits.forEach((t, k) => {
      const b = Rules.replay(cfg, visits.slice(0, k)), who = b.turn; // Stand vor dieser Aufnahme
      const v = Rules.visit(b.players[who], cfg.players[who], Rules.split(t));
      if (who === i) {
        if (v.sum >= 180) r.n180++; else if (v.sum >= 140) r.n140++; else if (v.sum >= 100) r.n100++;
        if (v.win) { r.fin = Math.max(r.fin, v.sum); if (Rules.split(t)[v.used - 1] === 'Bull') r.bull = true; }
      }
      if (v.win) { if (who === i) s.a++; else s.b++; if (s.b > s.a && b.players[i].won < s.b) r.behind = true; }
    });
    r.back = r.won && !!r.behind;
    r.last = r.won ? r.la + r.lb > 1 && r.lb === cfg.legs * cfg.sets - 1 : r.la === cfg.legs * cfg.sets - 1 && r.lb + r.la > 1; // Entscheidungsleg
    return r;
  }

  // ---------- Texte ----------
  const euro = (n) => Math.round(n).toLocaleString('de-DE') + ' €';
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] == null ? '' : v[k]));
  function news(K, kind, v) {
    const l = T.NEWS[kind], fresh = l.map((_, i) => i).filter((i) => !K.used.includes(kind + i)), i = fresh.length ? pick(K, fresh) : int(K, l.length);
    K.used = [...K.used.filter((x) => x !== kind + i), kind + i].slice(-40);
    const all = { ich: K.name, ...v }, [t, s] = l[i];
    const n = { t: fill(t, all), s: fill(s, all), k: kind, b: T.BLATT[D.CHAPTERS[Math.min(4, K.ch)].k], d: when(K), neu: 1 };
    K.news.unshift(n); K.news.length = Math.min(K.news.length, 40);
    return n;
  }
  const when = (K) => (K.ch < 3 ? D.CHAPTERS[K.ch].name + ', Woche ' + K.week : `Saison ${K.season}, ${D.EVENTS[K.step].name}`);
  function mail(K, id) {
    if (K.mail.some((m) => m.id === id)) return;
    K.mail.push({ id, neu: 1, a: null, m: K.mid, z: K.week });
  }
  function answer(K, id, i) {
    const m = K.mail.find((x) => x.id === id), a = T.MAIL[id].a;
    if (!m || !a || m.a !== null || (i !== -1 && !a[i])) return;
    m.a = i; // -1 = nichts geschrieben
    if (i >= 0 && T.MAIL[id].von === 'tobi') K.flag.tobi += a[i][1];
  }
  const seen = (K) => { for (const m of K.mail) m.neu = 0; };

  // ---------- Dart-Haus: ein Stockwerk für jeden Ort. Gemerkt werden nur Tatsachen, die Sätze macht die Oberfläche ----------
  const ETAGEN = ['bar', 'liga', 'quali', ...D.EVENTS.map((e) => e.k)];
  const etage = (K) => (K.ch < 3 ? K.ch : 3 + Math.min(6, K.step));
  function raum(K) { // Eintrag für den Ort, an dem du gerade bist. Neue Saison, neuer Eintrag
    const k = ETAGEN[etage(K)];
    if (!K.haus || typeof K.haus !== 'object') K.haus = {};
    const h = K.haus[k];
    return h && h.s === K.season && Array.isArray(h.l) ? h : (K.haus[k] = { s: K.season, r: null, l: [] });
  }
  // Alle zehn Stockwerke. Bei älteren Spielständen kommt das Ergebnis aus Pokalen und Weltranglistenpunkten.
  // r = Platzstufe (0 = Sieg, -1 = nicht dabei), s = Saison, war = schon gespielt, da = hier bist du gerade
  function haus(K) {
    const hier = etage(K);
    return ETAGEN.map((k, i) => {
      const h = K.haus && K.haus[k], E = D.EVENTS[i - 3], cup = K.cups.some((c) => c.k === k), l = h && Array.isArray(h.l) ? h.l : [];
      const war = i < 3 ? K.ch > i : K.ch >= 3 && (i < hier || K.season > 1);
      let r = null, s = null;
      if (war && i < 3) r = h && h.r != null ? h.r : i === 2 || cup ? 0 : 1;
      else if (war) {
        s = i < hier ? K.season : K.season - 1;
        const p = (K.pts[ICH] || [])[i - 3], z = PTS.findIndex((x) => Math.round(x * E.x) === p);
        r = h && h.s === s && h.r != null ? h.r : z;
      }
      return { k, i, war, da: i === hier, r, s, l: l.slice(), neu: !!h && h.s === K.season };
    });
  }

  // ---------- Handy: Nachrichten von Gegnern (w = Person), Stammtisch ('stamm') und Sponsoren ('sp:' + Kürzel) ----------
  // k = Sorte, i = welcher Text, x = Platzhalter, q = Antworten zur Auswahl, a = deine Antwort (-1 = nichts geschrieben)
  function chat(K, w, k, i, x, q) {
    if (!Array.isArray(K.chat)) K.chat = [];
    for (const c of K.chat) if (c.w === w && c.a === null) c.a = -1; // zu spät für eine Antwort
    const id = K.chat.reduce((n, c) => Math.max(n, c.id || 0), 0) + 1;
    K.chat.push({ id, w, k, i, x: x || {}, q: q == null ? null : q, a: null, m: K.mid, z: K.week, neu: 1 });
    if (K.chat.length > 80) K.chat = K.chat.slice(-80);
  }
  const laune = (K, id) => { const n = (K.laune && K.laune[id]) || 0; return n > 0 ? 'f' : n < 0 ? 'r' : ''; };
  // Text und Antworten zu einer Nachricht, null = gibt es nicht (mehr)
  function wort(K, c) {
    let t, wer = null;
    const o = c.x && T.ORT[c.x.o], q = c.q == null ? null : (T.REDE[c.k] || T.REDE[c.x && c.x.r] || [])[c.q] || null;
    if (c.k === 'cast') t = ((D.CAST[c.w] || {})[c.x.was] || [])[c.i];
    else if (c.k === 'ton') t = ((T.TON[c.x.l] || {})[c.x.r] || [])[c.i];
    else if (c.k === 'firma') t = (T.FIRMA[c.x.was] || [])[c.i];
    else if (c.k === 'ohnewm') [wer, t] = T.OHNEWM;
    else if (o && ['an', 'sieg', 'weg'].includes(c.k) && o[c.k][c.i]) [wer, t] = o[c.k][c.i];
    else if (o && ['vor', 'gw', 'gl'].includes(c.k)) t = o[c.k][c.i];
    return t ? { t: fill(t, { ich: K.name, ...c.x }), wer, q } : null;
  }
  function antworte(K, id, i) {
    const c = (K.chat || []).find((x) => x.id === id), w = c && wort(K, c);
    if (!w || !w.q || c.a !== null || (i !== -1 && !w.q[i])) return;
    c.a = i;
    if (i >= 0 && c.w !== 'stamm') { K.laune = K.laune || {}; K.laune[c.w] = clamp((K.laune[c.w] || 0) + w.q[i][1], -3, 3); }
  }
  // Alle Gespräche, das neueste zuerst: {w, l: [{t: Texte, a: Antworten, ich, zurueck, neu, z, art, id}]}
  function gespraeche(K) {
    const m = new Map(), add = (w, e) => { if (!m.has(w)) m.set(w, { w, l: [] }); m.get(w).l.push(e); };
    K.mail.forEach((x, i) => {
      const t = T.MAIL[x.id], a = t.a && x.a !== null && x.a >= 0 ? t.a[x.a] : null;
      add(t.von, { art: 'm', id: x.id, t: t.t, q: t.a && x.a === null ? t.a : null, ich: a && a[0], back: a && a[2], neu: !!x.neu, z: x.z || 0, m: x.m || 0, i });
    });
    (Array.isArray(K.chat) ? K.chat : []).forEach((c, i) => {
      const w = wort(K, c);
      if (!w) return;
      const a = w.q && c.a !== null && c.a >= 0 ? w.q[c.a] : null;
      add(c.w, { art: 'c', id: c.id, t: [w.t], wer: w.wer, q: w.q && c.a === null ? w.q : null, ich: a && a[0], back: a && a[2], neu: !!c.neu, z: c.z || 0, m: c.m || 0, i: 1000 + i });
    });
    const spaet = (a, b) => a.m - b.m || a.i - b.i, out = [...m.values()];
    for (const g of out) g.l.sort(spaet);
    return out.sort((a, b) => spaet(b.l[b.l.length - 1], a.l[a.l.length - 1]));
  }
  function gelesen(K, w) {
    for (const x of K.mail) if (T.MAIL[x.id].von === w) x.neu = 0;
    for (const c of K.chat || []) if (c.w === w) c.neu = 0;
  }
  // Nach jedem Spiel: wer schreibt dir? Der Zufall kommt hier aus hash(), damit Ergebnisse davon unberührt bleiben
  function post(K, vorher, m, won, over) {
    const h = (s, n) => Math.floor(hash(`${K.seed}:${s}:${K.mid}`) * n), k = ETAGEN[vorher], neu = etage(K);
    const schreib = (id, art, ort) => {
      const cast = D.CAST[id], l = laune(K, id), was = art === 'gw' ? 'pleite' : 'sieg', q = h('q' + art, 5) < 3 ? h('a' + art, T.REDE[art].length) : null;
      if (l && h('l' + art, 3)) return chat(K, id, 'ton', h('i' + art, T.TON[l][art].length), { l, r: art }, q);
      if (cast && art !== 'vor' && cast[was] && cast[was].length && h('c' + art, 2)) return chat(K, id, 'cast', h('i' + art, cast[was].length), { was, r: art }, q);
      chat(K, id, art, h('i' + art, T.ORT[ort][art].length), { o: ort }, q);
    };
    if (D.CAST[m.id] ? h('n', 5) > 0 : h('n', 10) < 3) schreib(m.id, won ? 'gw' : 'gl', k);
    // Der Stammtisch meldet sich nach jedem Turnier, in der Bar auch nach dem kleinen Pokalabend
    if (over && over.k === 'letzte') { if (over.stage) chat(K, 'stamm', 'ohnewm', 0); }
    else if (over && k === 'bar') { if (over.type === 'ko' && over.stage !== 1) chat(K, 'stamm', over.stage ? 'weg' : 'sieg', over.k === 'bar' ? 1 : 0, { o: k }); }
    else if (over && (vorher !== neu || over.type === 'liga')) chat(K, 'stamm', over.stage === 0 || (vorher < 3 && vorher !== neu) ? 'sieg' : 'weg', h('s', 2), { o: k });
    if (vorher !== neu) chat(K, 'stamm', 'an', h('o', 2), { o: ETAGEN[neu] }, h('u', T.REDE.an.length));
    const n = match(K);
    if (D.CAST[n.id] ? h('v', 5) < 3 : h('v', 10) < 2) schreib(n.id, 'vor', ETAGEN[neu]);
  }


  function ach(K, id, rep) { if (K.ach[id]) return; K.ach[id] = when(K); rep.ach.push(id); }

  // ---------- Sponsoren ----------
  const PER = { sieg: 'pro Sieg', hundert: 'pro Aufnahme ab 100', turnier: 'pro Turnier', leg: 'pro gewonnenem Leg' };
  const GOAL = { siege: (n) => `${n} Siege`, runde: () => 'einmal ins Halbfinale', titel: () => 'einen Titel', zunull: () => 'ein Spiel zu null' };
  function worth(K) { return K.ch < 2 ? 25 : K.ch === 2 ? 60 : nice(12000 / (3 + (K.rank || 128)) + 80); }
  function offer(K) {
    const max = K.ch < 3 ? 1 : 2, busy = K.deals.map((d) => d.s);
    if (K.ch < 1 || K.deals.length >= max || K.offers.length) return;
    const ids = shuffle(K, Object.keys(D.SPONSORS).filter((x) => !busy.includes(x) && x !== K.lastdeal)).slice(0, 2), w = worth(K);
    const per = shuffle(K, Object.keys(PER)), goal = shuffle(K, K.ch < 3 ? ['siege', 'zunull'] : ['siege', 'runde', 'titel', 'zunull']);
    const x = { sieg: 1, hundert: 0.35, turnier: 1.8, leg: 0.4 };
    // Einmal sicher (gutes Handgeld), einmal mutig (hoher Bonus)
    K.offers = ids.map((s, i) => ({ s, per: per[i], je: nice(w * x[per[i]] * (i ? 0.8 : 1.1)), hand: nice(w * (i ? 1 : 3)), ziel: goal[i], n: 4, bonus: nice(w * (i ? 12 : 4) * (goal[i] === 'titel' ? 2 : 1)), left: K.ch < 3 ? 1 : 4, ok: 0 }));
    if (K.ch < 3) for (const o of K.offers) o.n = 3;
    firma(K, K.offers[0].s, 'angebot', K.mid % 2);
  }
  const firma = (K, s, was, i) => chat(K, 'sp:' + s, 'firma', i || 0, { was, firma: D.SPONSORS[s].n, ziel: was === 'start' ? goalText(K.deals.find((d) => d.s === s)) : '' });
  function sign(K, i) {
    const o = K.offers[i];
    if (!o) return null;
    K.offers = []; K.deals.push(o); K.money += o.hand; K.total += o.hand; K.lastdeal = o.s;
    const rep = { ach: [] };
    ach(K, 'sponsor', rep);
    firma(K, o.s, 'start');
    return { ...rep, hand: o.hand };
  }
  // Besondere Teile für die Figur: verdient bleibt verdient, auch in einer neuen Karriere
  const parts = (K) => (K ? D.TEILE.map((t) => t.k).filter((k) => (Array.isArray(K.teile) && K.teile.includes(k)) || K.ach[D.TEILE.find((t) => t.k === k).ach]) : []);
  // Oberteile, die man anziehen darf. Karrieren von früher (ohne einfach) behalten ihre freie Auswahl
  const ware = (k) => D.SHOP.shirt.find((s) => s.k === k), kleid = (k) => (k === 'start' ? 'tshirt' : (ware(k) || {}).top ? k : 'trikot'); // Kleidung der Figur zu einer Ware
  const kleidung = (K) => K.look.kleid || (K.look.x && K.look.x.kleid) || 'trikot'; // was die Figur gerade trägt, auch bei Figuren in der alten Kurzform
  const FREI = ['hoodie', 'leder', 'anzug', 'hawaii', 'held', 'astro'];
  const oberteile = (K) => [...D.SHOP.shirt.filter((s) => K.own.shirt.includes(s.k)).map((s) => [kleid(s.k), s.k]), ...(K.einfach ? [] : FREI.map((k) => [k, null])), ...(parts(K).includes('kleid:koenig') ? [['koenig', null]] : [])];
  function dressUp(K, look, m) { K.look = look; if (K.own.shirt.includes(m)) K.use.shirt = m; }
  const refuse = (K) => { K.offers = []; };
  const goalText = (o) => GOAL[o.ziel](o.n);

  // ---------- Laden ----------
  function buy(K, cat, k) {
    const it = D.SHOP[cat].find((x) => x.k === k);
    if (!it || it.nur || K.own[cat].includes(k) || K.money < it.p) return false;
    K.money -= it.p; K.own[cat].push(k); wear(K, cat, k);
    return true;
  }
  const wear = (K, cat, k) => { if (!K.own[cat].includes(k)) return; K.use[cat] = k; if (cat === 'shirt') { if (K.look.kleid) K.look.kleid = kleid(k); else if (kleid(k) !== kleidung(K)) K.look.x = { ...K.look.x, kleid: kleid(k) }; } };
  // Ältere Spielstände begannen mit der blauen Scheibe: einmal auf die klassische umstellen, die blaue bleibt im Besitz
  function klassisch(K) {
    if (K.kl) return false;
    K.kl = 1;
    if (!K.own.board.includes('klassik')) K.own.board.push('klassik');
    if (K.use.board === 'blau') K.use.board = 'klassik';
    return true;
  }
  // Karrieren von früher: Andenken der schon gespielten Orte einmal nachreichen
  function andenken(K) {
    if (K.an) return false;
    K.an = 1;
    const tour = (k) => K.season > 1 || D.EVENTS.findIndex((e) => e.k === k) < K.step, war = { bar: K.ch > 0 || K.step > 2, liga: K.ch > 1 || (K.ch === 1 && K.step > 0), quali: K.ch > 2 || (K.ch === 2 && K.step > 0), wm: !!K.ach.wmdabei };
    for (const s of D.SHOP.shirt) if (s.an && (s.an in war ? war[s.an] : K.ch > 2 && tour(s.an)) && !K.own.shirt.includes(s.k)) K.own.shirt.push(s.k);
    return true;
  }
  // Goldene Siegerversionen der schon gewonnenen Orte einmal nachreichen
  function siegerstuecke(K) {
    if (K.au) return false;
    K.au = 1;
    const war = { bar: K.ach.bar, liga: K.ach.ligaeins, quali: K.ch > 2, wm: K.ach.wm };
    for (const s of D.SHOP.shirt) if (s.sieg && (war[s.sieg] || K.cups.some((c) => c.k === s.sieg)) && !K.own.shirt.includes(s.k)) K.own.shirt.push(s.k);
    return true;
  }
  const give = (K, cat, k, rep) => { if (!K.own[cat].includes(k)) { K.own[cat].push(k); rep.gift.push([cat, k]); } };

  // ---------- Nach dem Spiel ----------
  // r aus result(). Ändert K und liefert, was der Bildschirm danach zeigt.
  function finish(K, r) {
    const m = match(K), ev = K.ev, p = m.p, N = K.num, before = K.rank, rep = { won: r.won, m, r, money: [], ach: [], gift: [], news: null, up: null, over: null, rank: null, had: parts(K) };
    const v = { gegner: p.n, gnick: p.nick ? `„${p.nick}“` : p.n, stand: K.ev.type && m.f.sets > 1 ? `${r.sa}:${r.sb}` : `${r.la}:${r.lb}`, avg: r.avg.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 }), event: ev.name, ort: ev.ort, finish: r.fin };
    const pay = (t, n) => { n = nice(n); if (n > 0) { rep.money.push([t, n]); K.money += n; K.total += n; } };

    // Für das Dart-Haus: was an diesem Ort passiert ist
    const hier = etage(K), zimmer = raum(K), wo = { k: ev.k, t: ev.type, n: ev.type === 'ko' ? ev.cur.length / 2 : ev.type === 'liga' ? ev.r + 1 : 0 };
    zimmer.l.push({ i: m.id, w: r.won ? 1 : 0, s: v.stand, f: r.fin || 0, x: r.n180 ? 'max' : r.back ? 'back' : r.won && r.lb === 0 && r.la > 1 ? 'null' : r.won && r.last ? 'last' : '', e: wo.k, t: wo.t, n: wo.n });
    if (zimmer.l.length > 14) zimmer.l.shift();

    // Zahlen
    const h = K.h2h[m.id] || (K.h2h[m.id] = [0, 0]);
    h[r.won ? 0 : 1]++;
    N.m++; N[r.won ? 'w' : 'l']++; N.streak = r.won ? N.streak + 1 : 0; N.top = Math.max(N.top, N.streak);
    N.c180 += r.n180; N.pts += (r.avg * r.darts) / 3; N.darts += r.darts; N.high = Math.max(N.high, r.high); N.fin = Math.max(N.fin, r.fin); N.bestavg = Math.max(N.bestavg, r.avg);
    // Wer ein Leg verliert, wirft die schweren letzten Darts nicht mehr. Darum zählt der Schnitt aus verlorenen Legs etwas weniger.
    const all = r.la + r.lb, mine = r.avg * (m.f.start === 301 ? 1.12 : 1) * (all ? 1 - 0.2 * (r.lb / all) : 1), was = K.form;
    if (r.darts >= 9) K.form = clamp(K.form + (clamp(mine, K.form * 0.6, K.form * 1.6) - K.form) * Math.min(0.3, 0.06 + r.darts / 400), 12, 108); // lange Spiele sagen mehr

    // Schlagzeile zum Spiel
    const oppRank = K.pts[m.id] ? rankOf(K, m.id) : 0, giant = r.won && before && oppRank && before - oppRank >= 40, title = ev.type === 'ko' && ev.cur.length === 2;
    if (r.n180) news(K, 'max', v);
    if (r.won && r.fin >= 100) news(K, 'finish', v);
    if (!(title && r.won)) {
      const kind = r.won ? (m.id === 'thorne' ? 'thorne' : giant ? 'riese' : m.id === 'tobi' ? 'tobi' : r.back ? 'wende' : r.lb === 0 && r.la > 1 ? 'klar' : r.last ? 'knapp' : 'sieg')
        : title ? 'finalweg' : m.id === 'tobi' ? 'tobiweg' : r.last ? 'wegknapp' : 'weg';
      rep.news = news(K, kind, v);
    }

    // Erfolge aus dem Spiel
    const A = (id, ok) => ok && ach(K, id, rep);
    A('sieg', r.won); A('hundert', r.high >= 100); A('hundert40', r.high >= 140); A('max', r.n180 > 0); A('fin60', r.fin >= 60); A('fin100', r.fin >= 100); A('bull', r.bull);
    A('zunull', r.won && r.lb === 0 && r.la > 1); A('wende', r.back); if (r.won && r.last) N.krimi++; A('krimi', N.krimi >= 3);
    A('serie5', N.streak >= 5); A('serie10', N.streak >= 10); A('best', N.m > 3 && r.darts >= 15 && mine >= was * 1.2);
    A('tobi', m.id === 'tobi' && h[0] >= 5); A('krone', r.won && m.id === 'thorne'); A('riese', giant);

    // Sponsoren zahlen pro Spiel
    for (const d of K.deals) {
      const n = { sieg: r.won ? 1 : 0, hundert: r.n100 + r.n140 + r.n180, leg: r.la, turnier: 0 }[d.per];
      if (n) pay(D.SPONSORS[d.s].n, n * d.je);
      if (d.ziel === 'siege' && r.won && ++d.ok === d.n - 1 && d.left > 0) firma(K, d.s, 'fast');
      if (d.ziel === 'zunull' && r.won && r.lb === 0 && r.la > 1) d.ok = 1;
    }

    // Turnier weiterführen
    K.mid++; K.week++;
    const mineRes = (a) => (a === ICH ? { a: ICH, b: m.id, sa: r.la, sb: r.lb, w: r.won } : { a: m.id, b: ICH, sa: r.lb, sb: r.la, w: !r.won });
    const wins = (x) => (x.w == null ? winner(x) : x.w ? x.a : x.b);
    if (ev.type === 'einzel') close(K, rep, v, pay, r.won ? 0 : 1);
    else if (ev.type === 'liga') {
      if (r.won) pay('Siegprämie', ev.geld);
      ev.rounds.push(ev.days[ev.r].map(([a, b]) => (a === ICH || b === ICH ? mineRes(a) : duel(K, a, b, m.f.legs))));
      ev.r++;
      if (ev.r === 3) mail(K, 'ligaMitte');
      if (ev.r === 7) close(K, rep, v, pay, standings(K, ev).findIndex((x) => x.id === ICH));
    } else {
      const i = ev.cur.indexOf(ICH), res = mineRes(ev.cur[i & ~1]), left = ev.cur.length;
      const ms = round(K, ev.cur, m.f.legs * m.f.sets, res);
      ev.rounds.push(ms); ev.cur = ms.map(wins); ev.r++;
      ev.stage = r.won ? Math.log2(ev.cur.length) : Math.log2(left);
      if (!r.won) while (ev.cur.length > 1) { const l = round(K, ev.cur, ev.cur.length === 2 ? 3 : 2); ev.rounds.push(l); ev.cur = l.map(winner); }
      if (!r.won || ev.cur.length === 1) close(K, rep, v, pay, ev.stage);
      else if (ev.k === 'wm' && ev.cur.length === 4) mail(K, 'wmHalb');
      else if (ev.k === 'wm' && ev.cur.length === 2) { mail(K, 'wmFinale'); give(K, 'flight', 'mannis', rep); }
    }
    A('reich', K.total >= 100000); A('schrank', Object.values(K.own).flat().filter((k) => k !== 'start' && !/^(an|sieg)$/.test((ware(k) || {}).nur)).length >= (K.einfach ? 12 : 13));
    if (rep.over) zimmer.r = ev.k === 'letzte' ? (rep.over.stage ? -1 : null) : ev.k === 'releg' ? 1 : rep.over.stage;
    // Letzte Einnahme für den Shop: Summe und, nach einem Turniersieg, die Stadt
    const lohn = rep.money.reduce((n, x) => n + x[1], 0);
    if (lohn) K.lohn = { n: lohn, in: rep.cup && ev.x ? ev.ort : '' };
    rep.hoch = etage(K) !== hier ? [hier, etage(K)] : null; // der Aufzug fährt
    post(K, hier, m, r.won, rep.over);
    return rep;
  }

  // Tabelle der Liga
  function standings(K, ev) {
    const t = Object.fromEntries(ev.ids.map((id) => [id, { id, sp: 0, p: 0, la: 0, lb: 0 }]));
    for (const m of ev.rounds.flat()) {
      const aw = m.w == null ? m.sa > m.sb : m.w;
      t[m.a].sp++; t[m.b].sp++; t[aw ? m.a : m.b].p += 2;
      t[m.a].la += m.sa; t[m.a].lb += m.sb; t[m.b].la += m.sb; t[m.b].lb += m.sa;
    }
    return Object.values(t).sort((a, b) => b.p - a.p || b.la - b.lb - (a.la - a.lb) || b.la - a.la || (b.id === ICH) - (a.id === ICH));
  }

  // Turnier zu Ende. stage: 0 = gewonnen, 1 = Finale … (Liga: Tabellenplatz ab 0)
  function close(K, rep, v, pay, stage) {
    const ev = K.ev, won = stage === 0, A = (id, ok) => ok && ach(K, id, rep), ch = K.ch;
    rep.over = { name: ev.name, k: ev.k, type: ev.type, stage, won, pts: 0 };
    if (ev.type === 'ko') pay('Preisgeld', ev.geld * GELD[stage]);
    else if (ev.type === 'einzel' && won) pay('Preisgeld', ev.geld);
    else if (ev.type === 'liga' && stage < 3) pay('Ligaprämie', [500, 300, 150][stage]);
    if (won && ev.type === 'ko' && ev.cup && ev.k !== 'quali') { K.cups.unshift({ k: ev.k, n: ev.name, c: ev.cup, d: when(K), g: v.gegner, x: { id: rep.m.id, s: v.stand, avg: rep.r.avg, fin: rep.r.fin } }); K.num.titles++; rep.cup = ev.cup; }
    if (ev.type === 'liga' && won) { K.cups.unshift({ k: 'liga', n: 'Meister der Kreisliga', c: 'schale', d: when(K), g: '' }); rep.cup = 'schale'; }
    const souvenir = D.SHOP.shirt.find((s) => s.an === ev.k);
    if (souvenir) give(K, 'shirt', souvenir.k, rep);
    const gold = () => { const g = D.SHOP.shirt.find((s) => s.sieg === ev.k); if (g) give(K, 'shirt', g.k, rep); };
    if (won && ch !== 2) gold(); // in der Qualifikation zählt die Tourkarte
    K.week += 2;
    const say = (kind, x) => { rep.news = news(K, kind, { ...v, ...x }); };

    if (ch === 0) {
      if (K.step === 0) { mail(K, won ? 'barSieg' : 'barWeg'); K.step = 1; }
      else if (K.step === 1) { mail(K, 'tobi1'); mail(K, 'meister'); K.step = 2; }
      else {
        if (won) { say('barmeister'); A('bar', true); give(K, 'board', 'kneipe', rep); }
        if (stage <= 1) { K.ch = 1; K.step = 0; rep.up = 1; mail(K, 'ligaStart'); mail(K, 'ligaTobi'); } else { K.step++; mail(K, 'meisterWeg'); }
      }
    } else if (ch === 1) {
      const up = () => { say('aufstieg'); A('liga', true); K.ch = 2; K.step = 0; K.tries = 0; rep.up = 2; mail(K, 'qualiStart'); };
      if (ev.type === 'liga') {
        A('ligaeins', won);
        if (stage < 2) up();
        else { K.relo = standings(K, ev).filter((x) => x.id !== ICH)[Math.min(2, stage)].id; K.step = 1; mail(K, 'relegation'); }
      } else if (won) up();
      else { K.tries++; mail(K, 'relegationWeg'); }
    } else if (ch === 2) {
      K.qp += 4 - stage;
      rep.over.pts = 4 - stage;
      A('tag', won);
      if (won || K.qp >= 5) { gold(); say('karte'); A('karte', true); K.ch = 3; K.step = 0; rep.up = 3; startTour(K); mail(K, 'karte'); mail(K, 'tourStart'); } else { K.step++; mail(K, 'qualiWeg'); }
    } else if (ev.k === 'letzte') {
      if (won) { K.wild = true; K.ev = null; } else { mail(K, 'wmZu'); skipWM(K, rep, say); }
    } else tourEnd(K, rep, v, say, stage);

    // Verträge laufen nach Turnieren ab
    for (const d of K.deals.slice()) {
      if (d.per === 'turnier') pay(D.SPONSORS[d.s].n, d.je);
      if (ev.type === 'ko' && ((d.ziel === 'runde' && stage <= 2) || (d.ziel === 'titel' && won))) d.ok = 1;
      const done = d.ziel === 'siege' ? d.ok >= d.n : d.ok > 0;
      if (--d.left > 0 && !done) continue;
      K.deals.splice(K.deals.indexOf(d), 1);
      if (done) { pay(D.SPONSORS[d.s].n + ', Ziel erreicht', d.bonus); K.goals++; A('ziel', true); }
      rep.deal = { s: d.s, done };
      firma(K, d.s, done ? 'ziel' : 'ende');
    }
    offer(K);
    K.last = { name: ev.name, k: ev.k, type: ev.type, stage, rounds: ev.type === 'einzel' ? null : ev.rounds, ids: ev.ids };
    K.ev = event(K);
  }

  function book(K, slot, x, res, stage) { // neue Punkte ersetzen die vom letzten Jahr
    for (const id in K.pts) K.pts[id][slot] = 0;
    for (const id in res) if (K.pts[id]) K.pts[id][slot] = Math.round(PTS[res[id]] * x);
    if (stage != null) K.pts[ICH][slot] = Math.round(PTS[stage] * x);
  }
  function stages(ev) { // wie weit jeder im Turnier kam
    const out = {};
    for (const ms of ev.rounds) for (const m of ms) { const s = Math.log2(ms.length * 2), aw = m.w == null ? m.sa > m.sb : m.w; out[aw ? m.b : m.a] = s; out[aw ? m.a : m.b] = s - 1; }
    return out;
  }
  function tourEnd(K, rep, v, say, stage) {
    const ev = K.ev, E = D.EVENTS[K.step], won = stage === 0, res = stages(ev), old = K.rank;
    delete res[ICH];
    book(K, K.step, E.x, res, stage);
    rep.over.pts = K.pts[ICH][K.step];
    const A = (id, ok) => ok && ach(K, id, rep);
    if (won) { say(E.k === 'wm' ? 'wm' : E.major ? 'major' : 'titel'); A('titel', true); A('major', E.major || E.k === 'wm'); }
    else { const w = Object.keys(res).find((id) => res[id] === 0), p = w && person(K, w); if (p) news(K, 'andere', { gegner: p.n, gnick: p.nick ? `„${p.nick}“` : p.n, event: ev.name, ort: ev.ort }); }
    if (E.k === 'wm') { A('wmdabei', true); if (won) { A('wm', true); give(K, 'board', 'gold', rep); mail(K, 'wmTitel'); } }
    mail(K, 'tourErste');
    nextEvent(K, rep, say, old);
  }
  function skipWM(K, rep, say) { // WM ohne dich
    const l = table(K).map((x) => x.id).filter((x) => x !== ICH).slice(0, 64), res = simulate(K, seeded(l)), old = K.rank;
    book(K, 6, 4, res);
    const p = person(K, Object.keys(res).find((id) => res[id] === 0));
    news(K, 'andere', { gegner: p.n, gnick: p.nick ? `„${p.nick}“` : p.n, event: 'Weltmeisterschaft', ort: 'London' });
    nextEvent(K, rep, say, old);
  }
  function nextEvent(K, rep, say, old) {
    const A = (id, ok) => ok && ach(K, id, rep), now = rankOf(K);
    K.rank = now; rep.rank = [old, now];
    const top = K.best;
    K.best = Math.min(K.best, now);
    A('top64', now <= 64); A('top32', now <= 32); A('top10', now < 10);
    if (now === 1 && old !== 1) {
      say('eins');
      if (!K.one) { K.one = { m: K.num.m, s: K.season, d: when(K) }; rep.crown = true; mail(K, 'eins'); mail(K, 'einsManni'); mail(K, 'endlos'); }
      A('eins', true); give(K, 'shirt', 'krone', rep); K.reign = 0;
    } else if (now === 1) { K.reign = (K.reign || 0) + 1; A('halten', K.reign >= 7); }
    else {
      const up = old - now;
      if (now < top && (up >= 8 || (now <= 10 && up > 0) || (now <= 32 && old > 32))) news(K, 'rang', { rang: now }); else if (up <= -8) news(K, 'rangweg', { rang: now });
      if (now === 2) mail(K, 'zwei');
      if (now < 10) mail(K, 'top10');
      if (now <= 40) mail(K, 'thorneKennt');
    }
    K.wild = false;
    K.step++;
    if (K.step === 1) mail(K, 'tourTobi');
    if (K.step === 3) mail(K, 'wien');
    if (K.step === 5 && K.season === 1) mail(K, 'tobiOben');
    if (K.step === 2 && K.season === 2) mail(K, 'tobiTief');
    if (K.step === 6) { if (now <= 64) mail(K, 'wmStart'); else mail(K, 'wmPech'); }
    if (K.step === 7) { K.step = 0; K.season++; rep.season = K.season; mail(K, 'neueSaison'); }
    K.ch = K.step === 6 ? 4 : 3;
    if (rnd(K) < 0.55) news(K, 'klatsch', {});
  }

  // Aufgeben zählt wie eine Niederlage zu null
  const forfeit = (K) => { const f = match(K).f; return finish(K, { won: false, la: 0, lb: f.legs * f.sets, sa: 0, sb: f.sets, avg: 0, opp: 0, start: f.start, darts: 0, high: 0, n100: 0, n140: 0, n180: 0, fin: 0, bull: false, back: false, last: false }); };

  const ok = (K) => !!K && K.v === 1 && typeof K.name === 'string' && K.level in LEVELS && Number.isFinite(K.form) && Number.isInteger(K.ch) && K.ch >= 0 && K.ch < 5 && !!K.ev && Array.isArray(K.news) && Array.isArray(K.mail) && Array.isArray(K.cups) && !!K.num && !!K.own && !!K.use && !!K.pts && !!K.look
    && K.mail.every((m) => T.MAIL[m.id]) && K.cups.every((c) => typeof c.n === 'string');

  // Preisgeld, das im laufenden Turnier schon sicher ist
  const sicher = (K) => (K.ev.type === 'ko' ? nice(K.ev.geld * GELD[Math.log2(K.ev.cur.length)]) : 0);

  root.Karriere = { nice, sicher, ETAGEN, etage, haus, gespraeche, gelesen, antworte, klassisch, ICH, LEVELS, ROUNDS, PER, STYLE, neu, person, skill, level, arm, match, game, result, finish, forfeit, standings, table, rankOf, sign, refuse, goalText, parts, dressUp, oberteile, kleid, kleidung, andenken, siegerstuecke, buy, wear, answer, seen, euro, ok, format, winner: (m) => (m.w == null ? m.sa > m.sb : m.w) };
  if (typeof module !== 'undefined') module.exports = root.Karriere;
})(typeof self !== 'undefined' ? self : globalThis);

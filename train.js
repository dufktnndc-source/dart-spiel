// Trainingsspiele: reine Rechnung wie in rules.js. Der Stand entsteht immer aus allen Aufnahmen neu.
// cfg = {legs, sets, players: [Du], drill: {kind, v, tasks}}, v = gewählte Variante
(function (root) {
  const R = root.Rules || require('./rules.js');
  const RINGS = [['all', 'Alles'], ['D', 'Doppel'], ['T', 'Triple']];
  const RANGE = { 40: [2, 40], 100: [41, 100], 170: [101, 170] };
  const KINDS = {
    uhr: { name: 'Rund um die Uhr', short: '1 bis 20, dann Bull', legend: 'Als Treffer zählt', opts: RINGS, less: true,
      text: 'Triff 1 bis 20 der Reihe nach, am Ende Bull. Es zählt, wie viele Darts du brauchst.' },
    bob: { name: 'Bob’s 27', short: 'Alle Doppel der Reihe nach',
      text: 'Du startest mit 27 Punkten und wirfst je drei Darts auf Doppel 1 bis 20, dann auf Bull. Jeder Treffer bringt so viele Punkte, wie das Feld wert ist. Drei Fehlwürfe kosten sie einmal. Unter 0 ist Schluss.' },
    finish: { name: 'Checkout-Training', short: 'Zehn Zahlen auschecken', legend: 'Zahlen', opts: [['40', 'Bis 40'], ['100', '41 bis 100'], ['170', 'Ab 101']],
      text: 'Du bekommst zehn Zahlen und hast für jede drei Darts. Der letzte Dart muss ins Doppel. Die App zeigt dir den Weg.' },
    score: { name: 'Highscore', short: 'Punkte in zehn Aufnahmen',
      text: 'Wirf zehn Aufnahmen und hol so viele Punkte wie möglich.' },
  };
  const ok = (kind, v) => !KINDS[kind].opts || KINDS[kind].opts.some(([k]) => k === v);
  const key = (d) => d.kind + (d.v ? '-' + d.v : '');
  const better = (kind, a, b) => b == null || (KINDS[kind].less ? a < b : a > b);

  // Knapp am Rekord vorbei: wie viel fehlt, wenn es höchstens rund ein Zehntel ist. Sonst 0
  function knapp(kind, n, best) {
    if (best == null || !(best > 0) || !(n > 0)) return 0;
    const fehlt = KINDS[kind].less ? n - best : best - n;
    return fehlt > 0 && fehlt <= Math.max(1, Math.round(best / 10)) ? fehlt : 0;
  }

  // Zehn verschiedene Zahlen, die sich mit drei Darts beenden lassen
  function tasks(v) {
    const [lo, hi] = RANGE[v], all = [], out = [];
    for (let n = lo; n <= hi; n++) if (R.checkout(n, 3, 'double')) all.push(n);
    while (out.length < 10) out.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]);
    return out;
  }
  const make = (kind, v) => ({ legs: 1, sets: 1, players: [{ name: 'Du', start: 0, in: 'single', out: 'double' }], drill: { kind, ...(KINDS[kind].opts ? { v } : {}), ...(kind === 'finish' ? { tasks: tasks(v) } : {}) } });

  // Ziel Nummer i (0 bis 20) als Feld: 7, D7, T7 oder Bull
  const target = (d, i) => (i > 19 ? 'Bull' : (d.kind === 'bob' ? 'D' : d.v === 'all' ? '' : d.v) + (i + 1));
  const same = (f, n) => f !== 'Aus' && f !== '25' && f !== 'Bull' && Number(f.replace(/\D/g, '')) === n;
  const hits = (d, i, f) => (d.kind === 'uhr' && d.v === 'all' ? (i > 19 ? f === '25' || f === 'Bull' : same(f, i + 1)) : f === target(d, i));
  // Alle Felder, die auf der Scheibe leuchten sollen
  const lit = (d, i) => (d.kind === 'uhr' && d.v === 'all' ? (i > 19 ? ['25', 'Bull'] : [String(i + 1), 'D' + (i + 1), 'T' + (i + 1)]) : [target(d, i)]);

  // Eine Aufnahme auswerten. p = Spieler aus replay
  // sum = Treffer oder Punkte, at = Ziel danach, total = Punktestand danach, over = Spiel zu Ende
  function visit(p, d, darts) {
    const v = { sum: 0, used: 0, bust: false, win: false, hit: 0, tries: 0, at: p.at, total: p.total, rest: 0, over: false };
    darts = darts.slice(0, 3);
    if (d.kind === 'finish') {
      const x = R.visit({ rest: d.tasks[p.n], open: true }, { in: 'single', out: 'double' }, darts);
      return { ...v, bust: x.bust, win: x.win, used: x.used, rest: x.rest, tries: x.tries, hit: x.win ? 1 : 0, total: p.total + (x.win ? 1 : 0), over: p.n === 9 };
    }
    for (const f of darts) {
      v.used++;
      if (d.kind === 'score') v.sum += R.pts(f);
      else if (hits(d, v.at, f)) { v.hit++; if (d.kind === 'uhr' && ++v.at > 20) { v.win = v.over = true; break; } }
    }
    if (d.kind === 'score') { v.total += v.sum; v.over = p.n === 9; }
    if (d.kind === 'bob') {
      const worth = p.at > 19 ? 50 : 2 * (p.at + 1);
      v.sum = v.hit * worth;
      v.miss = -worth; // wird erst abgezogen, wenn die Aufnahme zu Ende ist
      v.end = p.total + (v.hit ? v.sum : v.miss);
      v.total = v.hit ? v.end : p.total;
      v.over = p.at > 19 || v.end < 0;
    }
    return v;
  }

  function replay(cfg, visits) {
    const d = cfg.drill;
    const p = { at: 0, total: d.kind === 'bob' ? 27 : 0, n: 0, darts: 0, pts: 0, hits: 0, tries: 0, high: 0, last: null, log: [], rest: 0, open: true, legs: 0, sets: 0, won: 0 };
    const s = { players: [p], turn: 0, leg: 1, round: 1, winner: null, legEnds: [] };
    visits.some((text, i) => {
      const l = R.split(text), v = visit(p, d, l), used = v.win || v.bust ? v.used : 3;
      p.log.push({ i, l, on: v.hit > 0, b: { uhr: () => (v.hit ? '+' + v.hit : '0'), bob: () => sign(v.hit ? v.sum : v.miss), finish: () => d.tasks[i], score: () => v.sum }[d.kind]() });
      p.darts += used; p.hits += v.hit; p.tries += v.tries; p.pts += d.kind === 'score' ? v.sum : 0;
      p.high = Math.max(p.high, v.sum);
      p.total = d.kind === 'bob' ? v.end : v.total;
      p.at = d.kind === 'bob' ? p.at + 1 : v.at;
      p.n++;
      p.last = { i, sum: v.sum };
      if (v.over) { s.winner = 0; s.count = i + 1; s.legEnds.push(i); }
      return v.over;
    });
    s.round = p.n + 1;
    p.avg = p.n ? p.pts / p.n : null;
    p.quote = p.tries ? p.hits / p.tries : null;
    return s;
  }
  const sign = (n) => (n < 0 ? '−' + -n : '+' + n);

  function change(cfg, visits, i, text) {
    const next = visits.slice();
    next[i] = text;
    const s = replay(cfg, next);
    return s.winner === null ? next : next.slice(0, s.count);
  }

  // Ergebnis eines beendeten Spiels, null = zählt nicht als Rekord
  const result = (s, cfg) => { const p = s.players[0], k = cfg.drill.kind; return s.winner === null ? null : k === 'uhr' ? p.darts : p.total > 0 ? p.total : null; };

  // Rufe des Callers, Schlüssel wie in voice.js
  const NUM = ' one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const spoken = (f) => (/^[DT]/.test(f) ? (f[0] === 'D' ? 'double ' : 'treble ') + NUM[f.slice(1)] : 'n ' + f);
  // Ruf nach einer Aufnahme
  function said(d, v) {
    if (v.win) return 'game shot';
    if (d.kind === 'finish') return v.bust ? 'no score' : 'no checkout';
    if (d.kind === 'score') return v.sum ? 'n ' + v.sum : 'no score';
    if (d.kind === 'bob' && v.end < 0) return 'game over';
    return v.hit ? ['', 'one hit', 'two hits', 'three hits'][v.hit] : 'no score';
  }
  // Ruf vor der nächsten Aufnahme
  function call(d, p) {
    if (d.kind === 'finish') return 'q ' + d.tasks[p.n];
    if (d.kind === 'score') return p.n === 0 ? 'game on' : p.n === 9 ? 'last three darts' : '';
    const f = target(d, p.at);
    return f === 'Bull' ? (d.v === 'all' ? 'the bull' : 'bullseye') : spoken(f);
  }

  root.Train = { knapp, KINDS, ok, key, better, make, target, lit, visit, replay, change, result, said, call };
  if (typeof module !== 'undefined') module.exports = root.Train;
})(typeof self !== 'undefined' ? self : globalThis);

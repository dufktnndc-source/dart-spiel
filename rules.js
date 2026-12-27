// Spielregeln: reine Rechnung ohne Oberfläche. Ein Spiel = Einstellungen (cfg) + Liste der Aufnahmen.
// Der Spielstand wird immer aus allen Aufnahmen neu berechnet, darum lässt sich jede nachträglich ändern.
// Aufnahme: Text wie "T20 20 5". Fehlende Darts zählen 0.
(function (root) {
  const FIELD = /^(?:[TD]?(?:20|1\d|[1-9])|25|Bull|Aus)$/;
  const isField = (f) => typeof f === 'string' && FIELD.test(f);
  const pts = (f) => (f === 'Bull' ? 50 : f === '25' ? 25 : f === 'Aus' ? 0 : ({ T: 3, D: 2 }[f[0]] || 1) * Number(f.replace(/\D/, '')));
  const isDouble = (f) => f === 'Bull' || f[0] === 'D';
  const isTriple = (f) => f[0] === 'T';
  // Regel für ersten oder letzten Dart: single = alles, double = Doppel, master = Doppel oder Triple
  const fits = (rule, f) => rule === 'single' || isDouble(f) || (rule === 'master' && isTriple(f));

  const ALL = [];
  for (let n = 20; n; n--) ALL.push('T' + n);
  for (let n = 20; n; n--) ALL.push(String(n));
  ALL.push('25', 'Bull');
  for (let n = 20; n; n--) ALL.push('D' + n);
  const LAST = {};
  for (const rule of ['single', 'double', 'master']) LAST[rule] = new Set(ALL.filter((f) => fits(rule, f)).map(pts));
  const oneDart = (rest, out) => LAST[out].has(rest);

  // Beliebte Doppel zuerst, damit der Weg nach Lehrbuch aussieht
  const NICE = ['D20', 'D16', 'D18', 'D12', 'D10', 'D8', 'D14', 'D4', 'D6', 'D2', 'D19', 'D17', 'D15', 'D13', 'D11', 'D9', 'D7', 'D5', 'D3', 'D1', 'Bull'];
  const memo = new Map();
  // Kürzester Weg, den Rest mit höchstens n Darts zu beenden, sonst null
  function checkout(rest, n, out) {
    if (rest > 60 * n || rest < 1 || (out === 'double' && (rest > 170 || rest < 2))) return null;
    const key = out + rest + '/' + n;
    if (memo.has(key)) return memo.get(key);
    let best = null;
    if (oneDart(rest, out)) {
      const c = ALL.filter((f) => pts(f) === rest && fits(out, f));
      best = [out === 'single' ? c.find((f) => f === String(rest)) || c[0] : c.find((f) => f[0] === 'D') || c[0]];
    } else if (n > 1) {
      const rank = (p) => { const i = NICE.indexOf(p[p.length - 1]); return p.length * 100 + (i < 0 ? 30 : i) + p.slice(0, -1).reduce((s, f) => s + (isTriple(f) ? 2 : isDouble(f) ? 14 : 0) + (f === 'Bull' ? 10 : 0), 0); };
      for (const f of ALL) {
        const r = rest - pts(f);
        if (r < 1) continue;
        const tail = checkout(r, n - 1, out);
        if (tail && (!best || rank([f, ...tail]) < rank(best))) best = [f, ...tail];
      }
    }
    memo.set(key, best);
    return best;
  }

  // Eine Aufnahme auswerten. p = {rest, open}, rule = {in, out} oder {free: true}
  function visit(p, rule, darts) {
    const v = { rest: p.rest, open: p.open, sum: 0, bust: false, win: false, used: 0, tries: 0 };
    for (const f of darts.slice(0, 3)) {
      v.used++;
      if (rule.free) { v.sum += pts(f); continue; }
      if (!v.open) { if (!fits(rule.in, f)) continue; v.open = true; }
      if (oneDart(v.rest, rule.out)) v.tries++;
      const r = v.rest - pts(f);
      if (r === 0 && fits(rule.out, f)) { v.sum += pts(f); v.rest = 0; v.win = true; break; }
      if (r < 1 || (r === 1 && rule.out !== 'single')) { Object.assign(v, { bust: true, sum: 0, rest: p.rest, open: p.open }); break; }
      v.sum += pts(f); v.rest = r;
    }
    return v;
  }

  const split = (s) => (s ? s.split(' ').filter(isField).slice(0, 3) : []);

  function replay(cfg, visits) {
    const n = cfg.players.length;
    const P = cfg.players.map((c) => ({ rest: c.start, open: c.free || c.in === 'single', pts: 0, darts: 0, hits: 0, tries: 0, legs: 0, sets: 0, won: 0, high: 0, ton: 0, best: 0, n: 0, last: null, log: [] }));
    const s = { players: P, turn: 0, leg: 1, inLeg: 0, round: 1, winner: null, legEnds: [] };
    let first = 0;
    visits.some((text, i) => {
      const p = P[s.turn], v = visit(p, cfg.players[s.turn], split(text));
      p.pts += v.sum;
      p.darts += v.win || v.bust ? v.used : 3;
      p.tries += v.tries;
      p.high = Math.max(p.high, v.sum);
      if (v.sum >= 100) p.ton++;
      if (v.win) p.best = Math.max(p.best, v.sum);
      p.n++;
      p.rest = v.rest; p.open = v.open;
      p.last = { i, darts: split(text), sum: v.sum, bust: v.bust, win: v.win };
      p.log = [...p.log.slice(-3), p.last];
      s.inLeg++;
      if (!v.win) { s.turn = (s.turn + 1) % n; s.round = Math.floor(s.inLeg / n) + 1; return false; }
      p.hits++; p.legs++; p.won++;
      s.legEnds.push(i);
      if (p.legs >= cfg.legs) { p.sets++; if (p.sets >= cfg.sets) { s.winner = s.turn; s.count = i + 1; return true; } for (const q of P) q.legs = 0; }
      s.leg++; s.inLeg = 0; s.round = 1;
      first = (first + 1) % n; s.turn = first;
      P.forEach((q, k) => { q.rest = cfg.players[k].start; q.open = cfg.players[k].in === 'single'; });
      return false;
    });
    for (const p of P) { p.avg = p.darts ? (3 * p.pts) / p.darts : null; p.quote = p.tries ? p.hits / p.tries : null; }
    return s;
  }

  // Aufnahme i ändern. Entscheidet sich dadurch ein Leg anders, fallen die Aufnahmen danach weg,
  // denn sie wurden unter anderen Voraussetzungen geworfen.
  function change(cfg, visits, i, text) {
    const next = visits.slice();
    next[i] = text;
    const a = replay(cfg, visits).legEnds, b = replay(cfg, next).legEnds;
    return a.join() === b.join() ? next : next.slice(0, Math.min(...[...a, ...b].filter((k) => !(a.includes(k) && b.includes(k)))) + 1);
  }

  root.Rules = { isField, pts, fits, oneDart, checkout, visit, replay, change, split, isDouble, isTriple };
  if (typeof module !== 'undefined') module.exports = root.Rules;
})(typeof self !== 'undefined' ? self : globalThis);

// Die Bots: zielen wie ein Mensch und streuen um das Ziel. s = Streuung in mm, passend zum Average eingestellt.
(function (root) {
  const B = root.Board || require('./board.js'), R = root.Rules || require('./rules.js');
  const BOTS = [
    { avg: 30, name: 'Anfänger', s: 31.5 },
    { avg: 45, name: 'Hobby', s: 20 },
    { avg: 60, name: 'Verein', s: 14.9 },
    { avg: 75, name: 'Liga', s: 11.4 },
    { avg: 95, name: 'Profi', s: 8.3 },
  ];
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  // Worauf der Bot mit noch n Darts in der Hand zielt
  function aim(p, rule, n) {
    if (!p.open) return 'D20';
    const way = R.checkout(p.rest, n, rule.out);
    if (way) return way[0];
    const good = (r) => r > 1 && R.checkout(r, 3, rule.out);
    if (p.rest <= 60) { // ein Doppel stellen
      for (const d of [40, 32, 36, 24, 20, 16, 8, 4, 2]) if (p.rest - d >= 1 && p.rest - d <= 20) return String(p.rest - d);
    }
    for (const f of ['T20', 'T19', 'T18', 'T17', '20', '19', '18']) if (p.rest - R.pts(f) > 170 || good(p.rest - R.pts(f))) return f;
    return p.rest > 62 ? 'T20' : '1';
  }

  function dart(target, s, pos) {
    const [x, y] = target === '25' ? [0, -12] : B.field(target).mm, mm = [x + s * gauss(), y + s * gauss()];
    if (pos) pos.push(mm.map(Math.round));
    return B.score(mm).name;
  }

  // Streuung für jeden gewünschten Average (501, Double Out), aus vielen ausgezählten Spielen
  const TABLE = [[12.7, 70], [16.8, 55], [21.6, 45], [25.1, 38], [29.8, 31.5], [34, 27], [39.9, 23], [45.4, 20], [52.4, 17], [60, 14.9], [67.4, 13], [76, 11.4], [84, 10], [90.7, 9], [96, 8.3], [102.1, 7.6], [105.9, 7], [112.1, 6.4]];
  function spread(avg) {
    const T = TABLE, n = T.length;
    if (avg <= T[0][0]) return T[0][1];
    if (avg >= T[n - 1][0]) return T[n - 1][1];
    const i = T.findIndex(([a]) => a >= avg), [a0, s0] = T[i - 1], [a1, s1] = T[i];
    return s0 + ((s1 - s0) * (avg - a0)) / (a1 - a0);
  }

  // pos: hier landen die genauen Stellen. s = Streuung, oder {s, d}: d = eigene Streuung auf ein Feld, das das Leg beendet
  function turn(p, rule, s, pos) {
    const out = [], S = typeof s === 'number' ? { s, d: s } : s;
    for (let i = 0; i < 3; i++) {
      const v = R.visit(p, rule, out);
      if (v.win || v.bust) break;
      out.push(dart(aim(v, rule, 3 - i), v.open && R.oneDart(v.rest, rule.out) ? S.d : S.s, pos));
    }
    return out;
  }

  root.Bot = { BOTS, turn, aim, spread };
  if (typeof module !== 'undefined') module.exports = root.Bot;
})(typeof self !== 'undefined' ? self : globalThis);

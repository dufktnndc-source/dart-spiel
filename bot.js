// Die Bots: zielen wie ein Mensch und streuen um das Ziel. s = Streuung in mm, passend zum Average eingestellt.
(function (root) {
  const B = root.Board || require('./board.js'), R = root.Rules || require('./rules.js');
  // Acht Bots mit Namen. Jeder spielt immer in seinem Bereich, lo bis hi ist der Average
  const BOTS = [['Fiete', 'Einsteiger'], ['Frieda', 'Anfänger'], ['Bruno', 'Hobby'], ['Nele', 'Kneipe'], ['Mats', 'Verein'], ['Greta', 'Liga'], ['Anton', 'Halbprofi'], ['Stella', 'Profi']]
    .map(([name, wort], i) => ({ name, wort, lo: 20 + 10 * i, hi: 30 + 10 * i }));
  // Die fünf Bots von früher: Streuung für angefangene Spiele, und welcher neue Bot ihnen entspricht
  const ALT = [31.5, 20, 14.9, 11.4, 8.3], WIRD = [1, 2, 4, 5, 7];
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

  // Ein Bot für ein Spiel: ziel = Average, auf den er heute kommt, mit etwas Abstand zu den Rändern seines Bereichs
  const neu = (wer) => { const { lo, hi } = BOTS[wer]; return { wer, ziel: +(lo + (hi - lo) * (0.35 + 0.45 * Math.random())).toFixed(1) }; };
  const ok = (b) => !!b && typeof b === 'object' && !!BOTS[b.wer] && b.ziel > 0;
  // Aufnahme eines Bots mit Namen: Liegt er unter seinem Ziel, wirft er etwas genauer, sonst etwas lockerer.
  // Ab der zweiten Aufnahme zählt von zwei oder drei möglichen Aufnahmen die, die am besten zu seinem Bereich passt.
  function wurf(p, rule, b, pos) {
    const d = p.darts, avg = d ? (3 * p.pts) / d : b.ziel, s = spread(Math.max(13, Math.min(112, b.ziel + (b.ziel - avg) * Math.min(1.5, d / 12))));
    const eine = () => {
      const at = [], l = turn(p, rule, s, at), v = R.visit(p, rule, l), n = v.win || v.bust ? v.used : 3;
      return { at, l, weg: Math.abs((3 * (p.pts + v.sum)) / (d + n) - b.ziel) };
    };
    let a = eine();
    for (let i = d < 3 ? 0 : d < 9 ? 1 : 2; i; i--) { const c = eine(); if (c.weg < a.weg) a = c; }
    if (pos) pos.push(...a.at);
    return a.l;
  }

  root.Bot = { BOTS, ALT, WIRD, neu, ok, wurf, turn, aim, spread };
  if (typeof module !== 'undefined') module.exports = root.Bot;
})(typeof self !== 'undefined' ? self : globalThis);

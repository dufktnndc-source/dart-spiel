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

  function dart(target, s) {
    const [x, y] = target === '25' ? [0, -12] : B.field(target).mm;
    return B.score([x + s * gauss(), y + s * gauss()]).name;
  }

  function turn(p, rule, s) {
    const out = [];
    for (let i = 0; i < 3; i++) {
      const v = R.visit(p, rule, out);
      if (v.win || v.bust) break;
      out.push(dart(aim(v, rule, 3 - i), s));
    }
    return out;
  }

  root.Bot = { BOTS, turn, aim };
  if (typeof module !== 'undefined') module.exports = root.Bot;
})(typeof self !== 'undefined' ? self : globalThis);

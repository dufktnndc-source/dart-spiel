// Die gezeichnete Dartscheibe: Felder, getroffene Felder, Weg zum Finish und die steckenden Darts.
(function (root) {
  const B = root.Board || require('./board.js');
  const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const K = { s1: '#1a2566', s2: '#0f1748', r1: '#4467ff', r2: '#2a3da6', edge: '#0d1440', hit: '#ffffff', goal: '#ff7a5c', goal2: '#7d3a4d', num: '#8f9ee6' };
  const RINGS = [['I', 16.7, 97], ['T', 97, 108.5], ['O', 108.5, 159], ['D', 159, 170]];
  const P = (r, d) => { const a = (d * Math.PI) / 180; return [+(r * Math.sin(a)).toFixed(2), +(-r * Math.cos(a)).toFixed(2)]; };
  const arc = (r0, r1, a0, a1) => `M${P(r1, a0)}A${r1} ${r1} 0 0 1 ${P(r1, a1)}L${P(r0, a1)}A${r0} ${r0} 0 0 0 ${P(r0, a0)}Z`;
  const PATHS = ORDER.flatMap((n, i) => RINGS.map(([k, a, b]) => ({ n, k, even: i % 2 === 0, d: arc(a, b, i * 18 - 9, i * 18 + 9) })));
  const plain = PATHS.map((p) => `<path d="${p.d}" fill="${p.k === 'I' || p.k === 'O' ? (p.even ? K.s1 : K.s2) : p.even ? K.r1 : K.r2}"/>`).join('');

  // Stelle für einen Dart, von dem nur das Feld bekannt ist. Mehrere im selben Feld stecken nebeneinander.
  function spot(f, i) {
    if (f === 'Aus') return null;
    if (f === 'Bull') return [[0, 0], [3, 3], [-3, 3]][i];
    const [x, y] = B.field(f).mm, a = ([0, 5, -5][i] * (f === '25' ? 16 : 1) * Math.PI) / 180;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  }

  const num = (f) => Number(f.replace(/\D/g, ''));
  // Welche Flächen gehören zu einem Feld? p = genaue Stelle, falls bekannt
  function areas(f, p) {
    if (f === 'Aus' || f === 'Bull' || f === '25') return [];
    const k = f[0] === 'T' || f[0] === 'D' ? [f[0]] : p ? [Math.hypot(...p) < 102 ? 'I' : 'O'] : ['I', 'O'];
    return PATHS.filter((q) => q.n === num(f) && k.includes(q.k));
  }

  const dart = ([x, y], rot, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})"><g class="dart" data-k="${k}"><path d="M2 5L10 62 22 60Z" fill="#000" opacity=".38" transform="rotate(-16)"/><path d="M0 0V20" stroke="#dfe6ff" stroke-width="1.8"/><path d="M-2.6 16h5.2l.8 24h-6.8z" fill="#aebcff"/><path d="M0 40V52" stroke="#dfe6ff" stroke-width="2.4"/><path d="M0 46L-11 55V72L0 66Z" fill="#fff"/><path d="M0 46L11 55V72L0 66Z" fill="#b9c7ff"/></g></g>`;

  // darts: [{k, f, p}], goal: Felder für das Finish, view: Ausschnitt "x y w h"
  function svg({ darts = [], goal = [], nums = true, view, fit = 'xMidYMid meet' } = {}) {
    const on = new Set(darts.map((d) => d.f).filter((f) => /\d/.test(f) && f !== '25').map(num)), to = new Set(goal.filter((f) => /\d/.test(f) && f !== '25').map(num));
    const has = (l, f) => l.some((d) => (d.f || d) === f);
    const r = nums ? 210 : 176;
    let s = `<circle r="${r}" fill="${K.edge}"/>${plain}`;
    for (const f of goal) for (const q of areas(f)) s += `<path d="${q.d}" fill="${K.goal}"/>`;
    for (const d of darts) for (const q of areas(d.f, d.p)) s += `<path d="${q.d}" fill="${K.hit}"/>`;
    s += `<circle r="16.7" fill="${has(darts, '25') ? K.hit : has(goal, '25') ? K.goal : has(goal, 'Bull') ? K.goal2 : K.r2}"/><circle r="7.4" fill="${has(darts, 'Bull') ? K.hit : has(goal, 'Bull') ? K.goal : K.r1}"/>`;
    if (nums) ORDER.forEach((n, i) => { const [x, y] = P(192, i * 18); s += `<text x="${x}" y="${y}" fill="${to.has(n) ? K.goal : on.has(n) ? '#fff' : K.num}">${n}</text>`; });
    darts.forEach((d, i) => { if (d.p && Math.hypot(...d.p) < 215) s += dart(d.p, 26 - i * 26, d.k); });
    return `<svg class="board" viewBox="${view || `${-r} ${-r} ${2 * r} ${2 * r}`}" preserveAspectRatio="${fit}" aria-hidden="true">${s}</svg>`;
  }

  // Drei Darts in der Triple 20, ganz nah
  const max = () => `<svg class="board" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(590 1490) scale(10.4)">${plain}<path d="${PATHS.find((q) => q.n === 20 && q.k === 'T').d}" fill="#fff"/></g>${[[455, 412, 8], [590, 432, -3], [728, 408, -14]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) scale(5) rotate(${r})"><g class="dart"><path d="M2 5L10 62 22 60Z" fill="#000" opacity=".3" transform="rotate(-16)"/><path d="M0 0V20" stroke="#0b1550" stroke-width="1.8"/><path d="M-2.6 16h5.2l.8 24h-6.8z" fill="#8c9cf0"/><path d="M0 40V52" stroke="#8c9cf0" stroke-width="2.4"/><path d="M0 46L-11 55V72L0 66Z" fill="#ff7a5c"/><path d="M0 46L11 55V72L0 66Z" fill="#ffb3a1"/></g></g>`).join('')}</svg>`;

  root.Disc = { svg, spot, max };
  if (typeof module !== 'undefined') module.exports = root.Disc;
})(typeof self !== 'undefined' ? self : globalThis);

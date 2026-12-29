// Statistik: was du geworfen hast. Reine Rechnung und Zeichnung, gespeichert wird in store.js.
// Pro Spiel eine kurze Zeile, dazu pro Monat gezählte Felder und Stellen für die Trefferkarte.
(function (root) {
  const R = root.Rules || require('./rules.js'), B = root.Board || require('./board.js');
  const CELL = 6, SIDE = 60, MAX = 4000; // Trefferkarte: Kästchen von 6 mm, 60 mal 60
  const month = (t) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const cell = ([x, y]) => { const i = Math.floor(x / CELL) + SIDE / 2, j = Math.floor(y / CELL) + SIDE / 2; return i < 0 || j < 0 || i >= SIDE || j >= SIDE ? null : j * SIDE + i; };
  const neu = () => ({ v: 1, games: [], map: {} });

  // Ein Spiel auswerten. i = welcher Spieler du bist, spots[k] = Stellen der Darts von Aufnahme k (oder null)
  function read(game, i, t) {
    const { cfg, visits } = game, spots = game.spots || {}, free = game.mode === 'free', d = { f: {}, g: {}, a: [0, 0, 0], d: {} };
    const o = { t, k: game.mode === 'x01' ? (cfg.players.some((p) => 'bot' in p) ? 'bot' : 'freunde') : game.mode, s: cfg.players[i].start, p: 0, d: 0, f: [0, 0], h: 0, r: 0, n: [0, 0, 0], hi: 0, fi: 0, w: 0, lg: 0, bl: 0 };
    let leg = 0, in9 = 0, S = R.replay(cfg, []);
    visits.forEach((text, k) => {
      const who = S.turn, before = S.players[who], l = R.split(text), v = R.visit(before, cfg.players[who], l);
      if (who === i) {
        const used = v.win || v.bust ? v.used : 3;
        o.p += v.sum; o.d += used; o.r += v.tries; o.hi = Math.max(o.hi, v.sum); leg += used;
        if (in9 < 3) { o.f[0] += v.sum; o.f[1] += used; in9++; }
        if (v.sum >= 180) o.n[2]++; else if (v.sum >= 140) o.n[1]++; else if (v.sum >= 100) o.n[0]++;
        if (v.win) { o.h++; o.lg++; o.fi = Math.max(o.fi, v.sum); o.bl = o.bl ? Math.min(o.bl, leg) : leg; }
        // Felder, Stellen und Doppel
        let rest = before.rest, open = before.open;
        l.slice(0, used).forEach((f, n) => {
          d.f[f] = (d.f[f] || 0) + 1;
          const p = spots[k] && spots[k][n];
          if (p && B.score(p).name === f) {
            const c = cell(p);
            if (c != null) d.g[c] = (d.g[c] || 0) + 1;
            // Solange noch viel übrig ist, gilt der Wurf der Triple 20
            if ((free || rest > 180) && open && Math.hypot(p[0], p[1] + 103) < 75) { d.a[0]++; d.a[1] += p[0]; d.a[2] += p[1] + 103; }
          }
          if (free) return;
          if (!open) { if (!R.fits(cfg.players[i].in, f)) return; open = true; }
          if (cfg.players[i].out === 'double' && (rest === 50 || (rest <= 40 && rest % 2 === 0))) {
            const z = rest === 50 ? 'Bull' : 'D' + rest / 2, q = d.d[z] || (d.d[z] = [0, 0]);
            q[0]++; if (f === z) q[1]++;
          }
          rest -= R.pts(f);
        });
      }
      S = R.replay(cfg, visits.slice(0, k + 1));
      if (v.win) { leg = 0; in9 = 0; }
    });
    o.w = S.winner === i ? 1 : 0;
    const bot = o.w && o.k === 'bot' && cfg.players.map((p) => p.bot && p.bot.wer).find(Number.isInteger);
    if (Number.isInteger(bot)) o.b = bot; // diesen Bot hast du geschlagen
    if (S.winner === null && !free) o.x = 1; // abgebrochen
    return { o, d, m: month(t) };
  }

  const mix = (to, from, sign) => { for (const k in from) { const n = (to[k] || 0) + sign * from[k]; if (n > 0) to[k] = n; else delete to[k]; } };
  function put(st, x, sign) {
    const m = st.map[x.m] || (st.map[x.m] = { f: {}, g: {}, a: [0, 0, 0], d: {} });
    mix(m.f, x.d.f, sign); mix(m.g, x.d.g, sign);
    m.a = m.a.map((v, i) => Math.round((v + sign * x.d.a[i]) * 10) / 10);
    for (const k in x.d.d) { const q = m.d[k] || (m.d[k] = [0, 0]); q[0] += sign * x.d.d[k][0]; q[1] += sign * x.d.d[k][1]; if (q[0] <= 0) delete m.d[k]; }
  }
  // Siege pro Bot, damit die Haken auch bleiben, wenn ganz alte Spiele aus der Liste fallen
  function siege(st, x, sign) { if (Number.isInteger(x.o.b)) st.bots = Object.assign({}, st.bots), mix(st.bots, { [x.o.b]: 1 }, sign); }
  const besiegt = (st, wer) => !!(st.bots && st.bots[wer] > 0);
  function add(st, x) { if (!x.o.d) return; st.games.push(x.o); while (st.games.length > MAX) st.games.shift(); put(st, x, 1); siege(st, x, 1); }
  function drop(st, x) { const i = st.games.findLastIndex ? st.games.findLastIndex((g) => g.t === x.o.t) : st.games.map((g) => g.t).lastIndexOf(x.o.t); if (i < 0) return; st.games.splice(i, 1); put(st, x, -1); siege(st, x, -1); }

  // ---------- Auswerten ----------
  const DAY = 864e5;
  const sum = (l, f) => l.reduce((s, g) => s + f(g), 0);
  function total(games) {
    const x = games.filter((g) => g.k !== 'free'), d = sum(x, (g) => g.d), r = sum(x, (g) => g.r), f = sum(x, (g) => g.f[1]), legs = x.filter((g) => g.bl);
    return { n: x.filter((g) => !g.x).length, w: sum(x, (g) => g.w), avg: d ? (3 * sum(x, (g) => g.p)) / d : null, f9: f ? (3 * sum(x, (g) => g.f[0])) / f : null, co: r ? (100 * sum(x, (g) => g.h)) / r : null, h: sum(x, (g) => g.h), r,
      hi: Math.max(0, ...games.map((g) => g.hi)), fi: Math.max(0, ...x.map((g) => g.fi)), bl: legs.length ? { d: Math.min(...legs.map((g) => g.bl)), s: legs.reduce((a, b) => (b.bl < a.bl ? b : a)).s } : null,
      n100: sum(games, (g) => g.n[0]), n140: sum(games, (g) => g.n[1]), n180: sum(games, (g) => g.n[2]), darts: sum(games, (g) => g.d) };
  }
  const since = (st, days, now) => (days ? st.games.filter((g) => now - g.t < days * DAY) : st.games);

  // Punkte für die Kurve: je nach Zeitraum pro Tag, Woche oder Monat
  function series(games, what) {
    const x = games.filter((g) => g.k !== 'free');
    if (!x.length) return [];
    const span = (x[x.length - 1].t - x[0].t) / DAY, short = (t) => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' });
    const by = span < 35 ? ['day', (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; }, short] : span < 200
      ? ['week', (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return +d; }, (t) => 'Woche ab ' + short(t)]
      : ['month', (t) => { const d = new Date(t); return +new Date(d.getFullYear(), d.getMonth(), 1); }, (t) => new Date(t).toLocaleDateString('de-DE', { month: 'short', year: '2-digit' })];
    const m = new Map();
    for (const g of x) { const k = by[1](g.t); if (!m.has(k)) m.set(k, []); m.get(k).push(g); }
    return [...m].sort((a, b) => a[0] - b[0]).map(([t, l]) => { const s = total(l); return { t, art: by[0], v: what === 'co' ? s.co : s.avg, n: l.length, name: by[2](t), tick: by[0] === 'month' ? by[2](t) : short(t), sub: what === 'co' ? `${s.h} von ${s.r}` : l.length + (l.length === 1 ? ' Spiel' : ' Spiele') }; }).filter((p) => p.v != null);
  }

  // Kurve mit einer Linie. Sie füllt ihren Kasten, deshalb liegen Beschriftung und Punkt als HTML darüber. sel = angetippter Punkt
  function kurve(pts, { unit = '', sel, key }) {
    const vals = pts.map((p) => p.v), pad = Math.max(unit ? 4 : 3, (Math.max(...vals) - Math.min(...vals)) * 0.25);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const raw = (hi - lo + 2 * pad) / 3, step = [1, 2, 5, 10, 20, 25, 50].find((s) => s >= raw) || 50;
    lo = Math.max(0, Math.floor((lo - pad) / step) * step); hi = Math.ceil((hi + pad) / step) * step;
    if (unit === ' %') hi = Math.min(100, hi);
    const n = pts.length, t0 = pts[0].t, t1 = pts[n - 1].t, x = pts.map((p) => (n === 1 ? 50 : ((p.t - t0) / (t1 - t0)) * 100)), y = (v) => 100 - ((v - lo) / (hi - lo)) * 100, i = pts[sel] ? sel : n - 1;
    const f = (v) => v.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: unit ? 0 : 1 }) + unit;
    let grid = '', ticks = '', last = -99;
    for (let v = lo; v <= hi + 0.01; v += step) grid += `<i class="g" style="top:${y(v).toFixed(2)}%"><b>${v}</b></i>`;
    // Unten stehen Tage oder Monatsnamen: immer der erste und der letzte, dazwischen nur, was sich nicht berührt
    const marken = pts.map((p, k) => k).filter((k) => pts[k].art === 'day' || !k || new Date(pts[k].t).getMonth() !== new Date(pts[k - 1].t).getMonth()), ende = marken[marken.length - 1];
    marken.forEach((k) => {
      if (k && (x[k] - last < 24 || (k !== ende && x[ende] - x[k] < 24))) return;
      last = x[k];
      const d = new Date(pts[k].t);
      ticks += `<em style="left:${x[k].toFixed(2)}%;transform:translateX(-${n === 1 ? 50 : x[k] < 8 ? 0 : x[k] > 80 ? 100 : 50}%)">${pts[k].art === 'day' ? pts[k].tick : d.toLocaleDateString('de-DE', { month: 'long' })}</em>`;
    });
    const hits = pts.map((p, k) => { const a = k ? (x[k - 1] + x[k]) / 2 : -4, b = k < n - 1 ? (x[k] + x[k + 1]) / 2 : 104; return `<s data-tip="${key}:${k}" style="left:${a.toFixed(2)}%;width:${(b - a).toFixed(2)}%"></s>`; }).join('');
    return `<div class="n-kurve" role="img" aria-label="${pts.map((p) => p.name + ': ' + f(p.v)).join(', ')}"><div>${grid}<svg class="bild" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${pts.map((p, k) => x[k].toFixed(2) + ' ' + y(p.v).toFixed(2)).join('L')}"/></svg><u style="left:${x[i].toFixed(2)}%;top:${y(pts[i].v).toFixed(2)}%"></u>${ticks}${hits}</div></div>`;
  }

  // ---------- Trefferkarte ----------
  function maps(st, days, now) {
    const from = days ? month(now - days * DAY) : '', out = { f: {}, g: {}, a: [0, 0, 0], d: {} };
    for (const m in st.map) if (m >= from) { mix(out.f, st.map[m].f, 1); mix(out.g, st.map[m].g, 1); out.a = out.a.map((v, i) => v + st.map[m].a[i]); for (const k in st.map[m].d) { const q = out.d[k] || (out.d[k] = [0, 0]); q[0] += st.map[m].d[k][0]; q[1] += st.map[m].d[k][1]; } }
    return out;
  }
  // Punkte auf der Scheibe: je mehr Darts an einer Stelle, desto größer und heller
  function heat(g) {
    const v = new Float32Array(SIDE * SIDE), K = [[0, 1], [1, 0.55], [2, 0.12]];
    for (const c in g) { const i = c % SIDE, j = Math.floor(c / SIDE); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const a = i + x, b = j + y; if (a >= 0 && b >= 0 && a < SIDE && b < SIDE) v[b * SIDE + a] += g[c] * K[Math.abs(x)][1] * K[Math.abs(y)][1]; } }
    const top = Math.max(...v), col = ['#3f57c9', '#5b7cff', '#86a0ff', '#b8c7ff', '#ffffff'], bins = col.map(() => '');
    if (!top) return '';
    v.forEach((x, c) => {
      const k = Math.sqrt(x / top);
      if (k < 0.13) return;
      const px = ((c % SIDE) - SIDE / 2 + 0.5) * CELL, py = (Math.floor(c / SIDE) - SIDE / 2 + 0.5) * CELL, r = 0.7 + 2.2 * k;
      const R1 = r.toFixed(1), D1 = (2 * r).toFixed(1);
      bins[Math.min(4, Math.floor(k * 5))] += `M${(px - r).toFixed(1)} ${py}a${R1} ${R1} 0 1 0 ${D1} 0a${R1} ${R1} 0 1 0 -${D1} 0z`;
    });
    return bins.map((d, i) => `<path d="${d}" fill="${col[i]}"/>`).join('');
  }
  const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

  root.Statistik = { neu, besiegt, read, add, drop, total, since, series, kurve, maps, heat, ORDER, CELL, SIDE, ok: (s) => !!s && s.v === 1 && Array.isArray(s.games) && s.games.every((g) => g && Number.isFinite(g.t) && Number.isFinite(g.p) && Number.isFinite(g.d) && Array.isArray(g.f) && Array.isArray(g.n)) && !!s.map && typeof s.map === 'object' && Object.values(s.map).every((m) => m && m.f && m.g && m.d && Array.isArray(m.a)) };
  if (typeof module !== 'undefined') module.exports = root.Statistik;
})(typeof self !== 'undefined' ? self : globalThis);

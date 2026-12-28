// Geometrie der Dartscheibe: Modell-Ausgabe -> Punkte in Millimetern -> Feld.
// Koordinaten auf der Scheibe: Mitte = (0,0), x nach rechts, y nach unten.
(function (root) {
  const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const R = { bull: 7.15, outer: 16.7, t1: 97.4, t2: 107.4, d1: 160, d2: 170, edge: 225.5 };
  const DART = 4;
  // Modellklasse -> Winkel (im Uhrzeigersinn ab 12 Uhr) des Drahts am Außenrand des Doppelrings
  const CAL = { 0: -9, 1: 171, 2: 261, 3: 81, 5: 297, 6: 117 };

  const polar = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [r * Math.sin(a), -r * Math.cos(a)];
  };

  // Rohausgabe [1, 11, N] -> Treffer {c, p, x, y} in Modellpixeln, Doppelte entfernt
  function decode(out, n, minP) {
    const hits = [];
    for (let i = 0; i < n; i++) {
      let c = 0, p = 0;
      for (let k = 0; k < 7; k++) {
        const v = out[(4 + k) * n + i];
        if (v > p) { p = v; c = k; }
      }
      if (p >= minP) hits.push({ c, p, x: out[i], y: out[n + i], w: out[2 * n + i], h: out[3 * n + i] });
    }
    hits.sort((a, b) => b.p - a.p);
    const keep = [];
    for (const h of hits) {
      if (!keep.some((k) => k.c === h.c && iou(k, h) > 0.5)) keep.push(h);
    }
    return keep;
  }

  function iou(a, b) {
    const w = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2);
    const h = Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2);
    if (w <= 0 || h <= 0) return 0;
    return (w * h) / (a.w * a.h + b.w * b.h - w * h);
  }

  function solve(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-12) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const f = M[r][c] / M[c][c];
        for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
      }
    }
    return M.map((r, i) => r[n] / r[i]);
  }

  // Homographie (kleinste Quadrate) aus Punktpaaren
  function homography(from, to) {
    const mx = from.reduce((s, p) => s + p[0], 0) / from.length;
    const my = from.reduce((s, p) => s + p[1], 0) / from.length;
    const s = from.reduce((m, p) => Math.max(m, Math.hypot(p[0] - mx, p[1] - my)), 1e-9);
    const A = Array.from({ length: 8 }, () => Array(8).fill(0)), b = Array(8).fill(0);
    from.forEach((p, i) => {
      const x = (p[0] - mx) / s, y = (p[1] - my) / s, u = to[i][0] / 170, v = to[i][1] / 170;
      for (const [row, t] of [[[x, y, 1, 0, 0, 0, -u * x, -u * y], u], [[0, 0, 0, x, y, 1, -v * x, -v * y], v]])
        for (let r = 0; r < 8; r++) {
          b[r] += row[r] * t;
          for (let c = 0; c < 8; c++) A[r][c] += row[r] * row[c];
        }
    });
    const h = solve(A, b);
    if (!h) return null;
    const [a, d, c, e, f, g, i, j] = h;
    const k = 170, X = -mx / s, Y = -my / s;
    return [
      (k * a) / s, (k * d) / s, k * (a * X + d * Y + c),
      (k * e) / s, (k * f) / s, k * (e * X + f * Y + g),
      i / s, j / s, i * X + j * Y + 1,
    ];
  }

  const apply = (H, [x, y]) => {
    const w = H[6] * x + H[7] * y + H[8];
    return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w];
  };

  function invert(m) {
    const [a, b, c, d, e, f, g, h, i] = m;
    const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C;
    return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((v) => v / det);
  }

  // Lage der Scheibe aus den Kalibrierpunkten. Liefert {H, inv} (Bild -> mm und zurück) oder null.
  function calibrate(hits) {
    const best = {};
    for (const h of hits) if (h.c in CAL && h.p >= 0.5 && !best[h.c]) best[h.c] = h;
    let pts = Object.values(best);
    while (pts.length >= 4) {
      const to = pts.map((h) => polar(R.d2, CAL[h.c]));
      const H = homography(pts.map((h) => [h.x, h.y]), to);
      if (!H) return null;
      const err = pts.map((h, i) => {
        const q = apply(H, [h.x, h.y]);
        return Math.hypot(q[0] - to[i][0], q[1] - to[i][1]);
      });
      const worst = Math.max(...err);
      if (worst > 5 && pts.length > 4) { pts = pts.filter((_, i) => err[i] !== worst); continue; }
      const inv = invert(H);
      return plausible(inv) ? { H, inv } : null;
    }
    return null;
  }

  // Der Doppelring muss im Bild eine nicht zu flache, aufrechte Ellipse sein.
  function plausible(inv) {
    const at = (d) => apply(inv, polar(R.d2, d));
    const p = [0, 90, 180, 270].map(at);
    const v = Math.hypot(p[0][0] - p[2][0], p[0][1] - p[2][1]);
    const h = Math.hypot(p[1][0] - p[3][0], p[1][1] - p[3][1]);
    const turn = (p[1][0] - p[0][0]) * (p[2][1] - p[1][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[1][0]);
    return [v, h].every(Number.isFinite) && turn > 0 && v / h > 0.35 && v / h < 2.9;
  }

  function score([x, y]) {
    const r = Math.hypot(x, y);
    if (r <= R.bull) return { name: 'Bull', pts: 50 };
    if (r <= R.outer) return { name: '25', pts: 25 };
    if (r > R.d2) return { name: 'Aus', pts: 0 };
    const deg = ((Math.atan2(x, -y) * 180) / Math.PI + 369) % 360;
    const n = ORDER[Math.floor(deg / 18)];
    if (r > R.t1 && r <= R.t2) return { name: 'T' + n, pts: 3 * n };
    if (r > R.d1) return { name: 'D' + n, pts: 2 * n };
    return { name: String(n), pts: n };
  }

  // Punkte und ungefähre Mitte eines Feldes aus seinem Namen ("20", "T20", "D20", "25", "Bull", "Aus")
  function field(name) {
    if (name === 'Bull') return { name, pts: 50, mm: [0, 0] };
    if (name === '25') return { name, pts: 25, mm: [0, -12] };
    if (name === 'Aus') return { name, pts: 0, mm: [0, -190] };
    const k = { T: 3, D: 2 }[name[0]] || 1, n = Number(name.replace(/\D/, ''));
    return { name, pts: k * n, mm: polar({ 3: 102.4, 2: 165, 1: 133 }[k], ORDER.indexOf(n) * 18) };
  }

  // Zwei Treffer unter 5 mm Abstand im selben Bild sind praktisch immer derselbe Dart: nach Sicherheit gemittelt.
  function merge(darts) {
    const out = [];
    for (const d of darts) {
      const k = out.find((o) => Math.hypot(o.mm[0] - d.mm[0], o.mm[1] - d.mm[1]) < 5);
      if (!k) { out.push({ ...d }); continue; }
      const w = d.p / (k.p + d.p);
      k.mm = [k.mm[0] * (1 - w) + d.mm[0] * w, k.mm[1] * (1 - w) + d.mm[1] * w];
    }
    return out;
  }

  // Ort der Kamera vor der Scheibe in mm: [x, y, Abstand]. inv = mm -> Bild, W/H = Bildgröße.
  function camera(inv, W, H) {
    if (!inv || !W || !H) return null;
    const m = [0, 1, 2].map((c) => [inv[c] - (W / 2) * inv[6 + c], inv[3 + c] - (H / 2) * inv[6 + c], inv[6 + c]]);
    const [a, b, t] = m, big = Math.max(W, H);
    // Brennweite: üblich für die Hauptkamera, bei schrägem Blick aus der Scheibe selbst berechnet
    let f = 0.74 * big;
    const d = a[2] ** 2 - b[2] ** 2, q = -((a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2) / d);
    if (Number.isFinite(q) && q > (0.3 * big) ** 2 && q < (1.6 * big) ** 2) f = Math.sqrt(q);
    const k = (v) => [v[0] / f, v[1] / f, v[2]], len = (v) => Math.hypot(...v), dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    let r1 = k(a), r2 = k(b), r3 = k(t);
    const s = ((len(r1) + len(r2)) / 2) * (r3[2] < 0 ? -1 : 1);
    [r1, r2, r3] = [r1, r2, r3].map((v) => v.map((x) => x / s));
    const n = [r1[1] * r2[2] - r1[2] * r2[1], r1[2] * r2[0] - r1[0] * r2[2], r1[0] * r2[1] - r1[1] * r2[0]];
    const c = [-dot(r1, r3), -dot(r2, r3), Math.abs(dot(n, r3))];
    return c.every(Number.isFinite) && c[2] > 150 && c[2] < 6000 ? c : null;
  }

  // Liegt q im Bild auf Schaft oder Flight des Darts mit der Spitze p? Der Dart steht aus der Scheibe heraus,
  // im Bild zeigt er deshalb immer von der Kamera weg.
  function onShaft(cam, p, q, from = 9, wide = 0.42) {
    if (!cam) return false;
    const ux = p[0] - cam[0], uy = p[1] - cam[1], l = Math.hypot(ux, uy), vx = q[0] - p[0], vy = q[1] - p[1], e = Math.hypot(vx, vy);
    const end = (l * 165) / Math.max(60, cam[2] - 165) + 12;
    if (e < from || e > end || l < 60) return false;
    const along = (vx * ux + vy * uy) / l, side = Math.abs(vx * uy - vy * ux) / l;
    return along > 0 && side < wide * along + 6;
  }

  // Ein Bild: schwächere Treffer auf Schaft oder Flight eines deutlich sichereren Darts sind kein eigener Dart
  function single(darts, cam, weak = 0.4, from = 45) {
    const out = [];
    for (const d of [...darts].sort((a, b) => b.p - a.p))
      if (!out.some((k) => d.p < weak * k.p && onShaft(cam, k.mm, d.mm, from))) out.push(d);
    return out;
  }

  // Merkt sich die letzten fünf Bilder und liefert die höchstens drei Darts, die am sichersten belegt sind.
  // Gewicht einer Stelle = Summe der Sicherheiten über alle Bilder.
  class Tracker {
    constructor() { this.frames = []; }
    clear() { this.frames = []; }
    push(darts, slow) {
      this.frames = [...this.frames, darts].slice(-5);
      const groups = [], now = this.frames.length - 1;
      this.frames.forEach((frame, f) => {
        for (const d of frame) {
          let near = null, dist = 7;
          for (const g of groups) {
            const e = Math.hypot(g.mm[0] - d.mm[0], g.mm[1] - d.mm[1]);
            if (g.last !== f && e < dist) { near = g; dist = e; }
          }
          if (near) { near.all.push(d); near.last = f; near.mm = middle(near.all); } else groups.push({ all: [d], last: f, mm: d.mm });
        }
      });
      for (const g of groups) g.sum = g.all.reduce((n, d) => n + d.p, 0);
      groups.sort((a, b) => b.sum - a.sum);
      const keep = [];
      for (const g of groups) {
        if (g.all.length < (slow ? 2 : 3) || now - g.last > 2) continue;
        // Derselbe Dart, zweimal erkannt: liegt dicht an einem deutlich besser belegten
        if (keep.some((k) => Math.hypot(k.mm[0] - g.mm[0], k.mm[1] - g.mm[1]) < 10 && g.sum < 0.6 * k.sum)) continue;
        keep.push(g);
      }
      return keep.slice(0, 3).map((g) => ({ mm: g.mm, p: g.sum / g.all.length }));
    }
  }

  // Die Aufnahme: ein bestätigter Dart bleibt gezählt, auch wenn ihn ein späterer verdeckt,
  // bis die Scheibe mehrere Bilder lang leer ist.
  class Round {
    constructor() { this.track = new Tracker(); this.darts = []; this.empty = 0; this.since = 0; this.cam = null; }
    // darts = Treffer in diesem Bild (mm), any = irgendein Dart zu sehen, auch unsicher; now in ms
    push(darts, any, slow, now, cam) {
      if (cam !== undefined) this.cam = cam;
      darts = single(darts, this.cam);
      if (any) this.empty = 0;
      else if (!this.empty++) this.since = now;
      if (this.empty >= 4 && now - this.since > 1500) { this.darts = []; this.track.clear(); return this.darts; }

      const seen = this.track.push(darts, slow);
      for (const k of this.darts) k.seen = false;
      // Nächste Paare zuerst zuordnen, jeder Dart nur einmal
      const pairs = [];
      for (const k of this.darts) for (const d of seen) {
        const e = Math.hypot(k.mm[0] - d.mm[0], k.mm[1] - d.mm[1]);
        if (e < 6) pairs.push({ k, d, e });
      }
      pairs.sort((a, b) => a.e - b.e);
      const used = new Set();
      for (const { k, d } of pairs) {
        if (k.seen || used.has(d)) continue;
        used.add(d);
        k.seen = true;
        const w = d.p / (k.sure + d.p); // gleitendes Mittel, je sicherer desto träger
        k.mm = [k.mm[0] * (1 - w) + d.mm[0] * w, k.mm[1] * (1 - w) + d.mm[1] * w];
        k.sure = Math.min(5, k.sure + d.p); k.hits++;
      }
      for (const d of seen) if (!used.has(d)) this.darts.push({ mm: d.mm, sure: d.p, seen: true, hits: 1, bare: 0 });
      this.weed(now, slow);
      // Nie mehr als drei: der am schlechtesten belegte fällt weg, zuerst einer, der gerade nicht zu sehen ist
      while (this.darts.length > 3) {
        const rank = (k) => k.sure + (k.seen ? 1 : 0) - k.bare;
        const worst = this.darts.reduce((a, b) => (rank(b) < rank(a) ? b : a));
        this.darts = this.darts.filter((k) => k !== worst);
      }
      return this.darts;
    }
    // Ein falscher Dart verschwindet wieder: kaum belegt und länger frei, also ohne dass einer davor steckt, nicht zu sehen.
    // Was einmal gut zu sehen war, bleibt immer gezählt.
    weed(now, slow) {
      if (!this.darts.some((k) => k.seen)) return; // wohl gerade eine Hand davor
      for (const k of this.darts) {
        if (k.seen) k.bare = 0;
        else if (k.hits <= 8 && k.sure <= 3 && !this.covered(k) && !k.bare++) k.gone = now;
      }
      this.darts = this.darts.filter((k) => k.bare < (slow ? 3 : 6) || now - k.gone < 2500);
    }
    covered(k) {
      return this.darts.some((o) => o !== k && (onShaft(this.cam, o.mm, k.mm, 0, 0.7) || Math.hypot(o.mm[0] - k.mm[0], o.mm[1] - k.mm[1]) < 22));
    }
  }

  const median = (a) => { a.sort((x, y) => x - y); const n = a.length; return (a[(n - 1) >> 1] + a[n >> 1]) / 2; };
  const middle = (all) => [median(all.map((d) => d.mm[0])), median(all.map((d) => d.mm[1]))];

  root.Board = { ORDER, R, DART, polar, decode, homography, apply, invert, calibrate, score, field, merge, camera, onShaft, single, Tracker, Round };
  if (typeof module !== 'undefined') module.exports = root.Board;
})(typeof self !== 'undefined' ? self : globalThis);

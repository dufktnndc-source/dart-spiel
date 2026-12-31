// Sieg: der letzte Dart ganz nah, das Feld leuchtet, Strahlen gehen auf und die Zahl schlägt ein. Dazu das Siegerfoto zum Teilen.
// Alles läuft über eine Uhr (Start), damit das Bild nahtlos weiterläuft, wenn es neu gezeichnet wird. Aussehen in plakat.css
(function (root) {
  const GOLD = '#ffd23f', FERTIG = 9;
  const z = (i, k) => ((Math.sin((i + 1) * k) * 9999) % 1 + 1) % 1; // immer dieselben „zufälligen“ Zahlen
  const nummer = (f) => (f === 'Bull' || f === '25' ? '' : f.replace(/\D/, ''));

  // Ausschnitt: hochkant steht der Dart oben in der Mitte, quer links neben dem Text
  function blick([x, y], w, h) {
    const quer = w > h, nx = x / 170, ny = y / 170, b = quer ? (208.5 * w) / h : 144, H = quer ? 208.5 : (144 * h) / w;
    const fx = quer ? 0.46 + 0.16 * Math.min(0, nx) - 0.08 * Math.max(0, nx) : 0.5, fy = quer ? 0.43 + 0.19 * ny : 0.225 + 0.065 * ny;
    return { box: [x - b * fx, y - H * fy, b, H].map((n) => n.toFixed(1)).join(' '), fx, fy, e: (w / b).toFixed(3) };
  }
  // o = {feld, p, ruhig (Bot gewinnt), seit (Sekunden seit dem Sieg), klasse, text}
  function bild(o) {
    const { box, fx, fy, e } = blick(o.p, root.innerWidth, root.innerHeight), farbe = o.ruhig ? '#8fb0ff' : GOLD;
    const lage = (inn, k = '') => `<svg class="board ${k}" viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inn}</svg>`;
    const boden = Disc.as('sieg', () => Disc.svg({ nums: true, view: box, fit: 'xMidYMid slice' }));
    const pfeil = Disc.svg({ nums: false, darts: [{ f: o.feld, p: o.p, k: 'sieg' }] }).match(/<g transform="translate\([^)]*\) rotate\([^)]*\)"><g class="dart".*<\/g><\/g>/)[0];
    const strahl = (i) => `<g transform="rotate(${(i * 360) / 14 + 6})"><path class="s-st" style="--i:${i < 7 ? i : 13 - i}" d="M0 0L-12.700 -149.400L12.700 -149.400Z" fill="url(#s-gl)"/></g>`;
    const strahlen = [0, 1].map((k) => `<div class="s-str s${k}"><svg class="board" viewBox="-150 -150 300 300" aria-hidden="true">${k ? '' : `<defs><radialGradient id="s-gl" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="135"><stop offset=".1" stop-color="${GOLD}" stop-opacity=".8"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient></defs>`}${Array.from({ length: 7 }, (_, i) => strahl(2 * i + k)).join('')}</svg></div>`).join('');
    const funken = Array.from({ length: 22 }, (_, i) => { const a = i * 2.399, v = 55 + z(i, 37.7) * 50; return `<i class="s-fu" style="--x:${(Math.sin(a) * v).toFixed(0)};--y:${(-Math.cos(a) * v).toFixed(0)}"></i>`; }).join('');
    const n = nummer(o.feld), feld = `${Disc.shade((f) => (f === o.feld ? farbe : ''))}${n ? (() => { const [a, b] = Board.field('D' + n).mm, r = Math.hypot(a, b); return `<text x="${((a / r) * 192).toFixed(1)}" y="${((b / r) * 192).toFixed(1)}" fill="${farbe}">${n}</text>`; })() : ''}`;
    return `<div class="s-sieg ${o.ruhig ? 'ruhig' : ''} ${o.klasse || ''}" style="--vor:-${Math.min(FERTIG, o.seit).toFixed(1)}s;--e:${e}px">
      <div class="s-welt" aria-hidden="true">${boden.replace('class="board"', 'class="board s-boden"')}${o.ruhig ? '' : `<div class="s-ort" style="left:${(fx * 100).toFixed(1)}%;top:${(fy * 100).toFixed(1)}%">${strahlen}<i class="s-glanz"></i><i class="s-ring"></i><i class="s-ring zwei"></i>${funken}</div>`}${lage(feld, 's-feld')}${lage(pfeil, 's-pfeil').replace('<svg ', `<svg style="transform-origin:${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%" `)}</div><i class="s-saum" aria-hidden="true"></i>${o.text}</div>`;
  }

  // ---------- Siegerfoto ----------
  const laden = (svg) => new Promise((gut, schlecht) => { const i = new Image(); i.onload = () => gut(i); i.onerror = schlecht; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  // o = {titel: [oben, unten], look, werte: [[Zahl, Wort] ×3], ruhig}
  async function foto(o) {
    const W = 1080, H = 1440, c = document.createElement('canvas'), g = c.getContext('2d'), tief = 300;
    c.width = W; c.height = H;
    await Promise.all(['600 100px Outfit', '500 40px Outfit'].map((f) => document.fonts.load(f)));
    const [grund, streif, schrift] = o.ruhig ? ['#5b7cff', '#6d8bff', '#070c2b'] : [GOLD, '#ffc21f', '#070c2b'];
    g.fillStyle = grund; g.fillRect(0, 0, W, H);
    g.fillStyle = streif;
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; g.beginPath(); g.moveTo(W / 2, 760); g.lineTo(W / 2 + Math.sin(a - 0.157) * 2000, 760 - Math.cos(a - 0.157) * 2000); g.lineTo(W / 2 + Math.sin(a + 0.157) * 2000, 760 - Math.cos(a + 0.157) * 2000); g.fill(); }
    const wort = (t, x, y, s, breit, farbe, dick = 600) => { g.fillStyle = farbe; g.textBaseline = 'alphabetic'; do { g.font = `${dick} ${s}px Outfit, sans-serif`; s -= 3; } while (g.measureText(t).width > breit && s > 20); g.fillText(t, x, y); };
    wort(o.titel[0], 64, 200, 190, W - 128, schrift); wort(o.titel[1], 64, 372, 190, W - 128, schrift);
    const bildchen = Bilder.figur(o.look, { jubel: 1 }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="848" height="1048" ');
    g.save(); g.beginPath(); g.rect(0, 0, W, H - tief); g.clip(); g.drawImage(await laden(bildchen), (W - 800) / 2, H - tief - 800, 800, 989); g.restore();
    g.fillStyle = '#070c2b'; g.fillRect(0, H - tief, W, tief);
    o.werte.forEach(([a, b], i) => { const x = [64, 440, 760][i]; wort(String(a), x, H - 148, i ? 104 : 128, [340, 290, 270][i], '#fff'); wort(b, x + 4, H - 92, 38, 280, '#c4cefb', 500); });
    wort('AutoScore 180', 64, H - 34, 30, 400, o.ruhig ? '#8fb0ff' : GOLD);
    return c;
  }
  root.Sieg = { bild, foto, FERTIG };
})(self);

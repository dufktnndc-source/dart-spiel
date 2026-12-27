// Zeichnungen für die großen Flächen: Geräte, Trainingsspiele, Pokal, Scheinwerfer und die Figuren von Spielern und Bots.
(function (root) {
  const Disc = root.Disc || require('./disc.js'), KFigur = root.KFigur || require('./karriere-figur.js');
  const mini = (x, y, r, o = { nums: false }) => Disc.svg(o).replace('class="board"', `class="bild zahlen" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}"`);
  const zahl = (w, c) => `font-family="Outfit,sans-serif" font-weight="600" text-anchor="middle" font-size="${w}" fill="${c}"`;
  const steckt = (l) => l.map((f, i) => ({ k: 'b' + i, f, p: Disc.spot(f, i) }));
  const svg = (k, w, h, inn) => `<svg class="bild z-${k}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inn}</svg>`;

  // Die drei Geräte: film = Handy an der Scheibe, tab = Tablet als Scoreboard, both = ein Handy für alles
  const RAND = 'fill="#05081c" stroke="#8ea4ff" stroke-width="3"';
  const GERAET = {
    film: () => `<path d="M172 75L72 20V130Z" fill="#8ea4ff" opacity=".28"/>${mini(66, 75, 58)}<rect x="164" y="30" width="46" height="90" rx="10" ${RAND}/><circle cx="187" cy="48" r="8" fill="#070c2b" stroke="#8ea4ff" stroke-width="3"/><circle cx="187" cy="48" r="3" fill="#fff"/>`,
    tab: () => `<rect x="14" y="8" width="192" height="134" rx="16" ${RAND}/><rect x="26" y="20" width="168" height="110" rx="7" fill="#24349a"/>${mini(68, 75, 36)}<rect x="112" y="36" width="72" height="37" rx="6" fill="#fff"/><text x="148" y="64" ${zahl(28, '#070c2b')}>241</text><rect x="112" y="78" width="72" height="37" rx="6" fill="#0f1748"/><text x="148" y="106" ${zahl(28, '#fff')}>180</text>`,
    both: () => `<rect x="68" y="3" width="84" height="144" rx="16" ${RAND}/><rect x="76" y="12" width="68" height="126" rx="8" fill="#24349a"/>${mini(110, 52, 29)}<rect x="82" y="90" width="56" height="40" rx="6" fill="#fff"/><text x="110" y="119" ${zahl(27, '#070c2b')}>241</text>`,
  };
  const geraet = (k) => svg('geraet', 220, 150, GERAET[k]());

  // Ein Bild je Spiel, Feld 200 mal 200
  const DOPPEL = Array.from({ length: 20 }, (_, i) => 'D' + (i + 1));
  const SPIEL = {
    uhr: () => `${mini(100, 100, 100, {})}<circle cx="100" cy="100" r="62" fill="#070c2b" opacity=".35"/><path d="M100 100L133 53" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M100 100L64 80" stroke="#fff" stroke-width="13" stroke-linecap="round"/><circle cx="100" cy="100" r="11" fill="#ff7a5c"/>`,
    bob: () => `${mini(100, 100, 100, { nums: false, goal: DOPPEL })}<circle cx="100" cy="100" r="86" fill="#070c2b" opacity=".45"/><rect x="50" y="68" width="100" height="64" rx="14" fill="#fff"/><text x="100" y="117" ${zahl(50, '#070c2b')}>27</text>`,
    finish: () => `${mini(100, 100, 100, { nums: false, goal: ['D20'], darts: steckt(['D20']) })}<circle cx="154" cy="154" r="33" fill="#39d98a" stroke="#070c2b" stroke-width="6"/><path d="M139 155l11 11 20-23" stroke="#070c2b" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    score: () => [[0, 60, '#8ea4ff'], [42, 92, '#c3ceff'], [84, 76, '#8ea4ff'], [126, 130, '#c3ceff'], [168, 172, '#ffd23f']].map(([x, h, c]) => `<rect x="${x}" y="${190 - h}" width="33" height="${h}" rx="7" fill="${c}"/>`).join(''),
    wurf: () => mini(100, 100, 100, { nums: false, darts: steckt(['T20', '20', '5']) }),
  };
  const spiel = (k) => svg('spiel', 200, 200, SPIEL[k]());

  // Drei Leute für „mit Freunden“
  const kopf = (x, y, s, c, h, t) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 92Q-46 40 0 40T46 92Z" fill="${c}"/><path d="M-13 40L0 56L13 40Z" fill="#fff"/><rect x="-10" y="22" width="20" height="24" rx="9" fill="${t}"/><circle r="28" fill="${t}"/><path d="M-29 -2Q-30 -32 0 -32T29 -2Q18 -16 0 -15T-29 -2Z" fill="${h}"/></g>`;
  const leute = () => svg('leute', 240, 130, kopf(56, 52, 0.84, '#ffd23f', '#3a2418', '#c98d62') + kopf(184, 52, 0.84, '#35d6bd', '#e0702e', '#f3c7a5') + kopf(120, 38, 1, '#ff7a5c', '#14183a', '#e8b38f'));

  const pokal = () => `<svg class="bild pokal" viewBox="0 0 240 250" aria-hidden="true"><defs><linearGradient id="gold" x1="0" x2="1"><stop stop-color="#ffe98f"/><stop offset=".45" stop-color="#ffc93a"/><stop offset="1" stop-color="#c98f22"/></linearGradient></defs><g transform="translate(120 96) scale(.95)">${[-1, 1].map((s) => `<g transform="scale(${s} 1) translate(52 6) rotate(34)"><path d="M-2-62h4V60h-4z" fill="#dfe6ff"/><path d="M-6-6h12l2-40h-16z" fill="#8ea4ff"/><path d="M0-52l-20-18v-28L0-86z" fill="#ff7a5c"/><path d="M0-52l20-18v-28L0-86z" fill="#ffb3a1"/></g>`).join('')}</g><path d="M50 42H190C190 118 166 152 120 156 74 152 50 118 50 42Z" fill="url(#gold)"/><rect x="42" y="32" width="156" height="17" rx="8.5" fill="#ffe98f"/><path d="M110 154h20l5 38h-30z" fill="#c98f22"/><rect x="82" y="190" width="76" height="15" rx="6" fill="url(#gold)"/><rect x="66" y="204" width="108" height="36" rx="8" fill="#1a2468"/>${mini(120, 97, 37)}</svg>`;

  // Vier Scheinwerfer. x = Mitte in Prozent der Breite
  const licht = (x = 50) => `<div class="n-licht" aria-hidden="true" style="--x:${x}%"><svg class="bild" viewBox="-300 0 600 480" preserveAspectRatio="none"><defs><linearGradient id="kegel2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#dfe6ff" stop-opacity=".42"/><stop offset="1" stop-color="#c8d4ff" stop-opacity="0"/></linearGradient></defs>${[-1.5, -0.5, 0.5, 1.5].map((i) => { const u = i * 125; return `<path d="M${u - 5} 0h10L${u * 0.25 + 94} 470H${u * 0.25 - 94}Z" fill="url(#kegel2)"/>`; }).join('')}</svg></div>`;

  // Die acht Bots und die zehn Vorlagen für Spieler. Jede Figur hat ihre Farbe
  const mensch = (o) => ({ v: 2, art: 'mensch', braue: 'normal', ...o });
  const BOTS = [
    { kopf: 'rund', haut: '#f9dcc4', haar: 'scheitel', hf: '#eec36a', auge: 'rund', af: '#3a6ee0', braue: 'hoch', nase: 'klein', mund: 'lachen', extra: ['sprossen'], kleid: 'hoodie', kf: '#2fb8a6' },
    { kopf: 'rund', haut: '#f3c39c', haar: 'dutt', hf: '#e4e8f5', auge: 'froh', nase: 'klein', mund: 'laecheln', extra: ['rouge'], brille: 'rund', kleid: 'trikot', kf: '#ff5fa8' },
    { kopf: 'kantig', haut: '#e5b08a', haar: 'kranz', hf: '#7a4f36', bart: 'voll', auge: 'cool', af: '#7a4f36', braue: 'dick', nase: 'knolle', mund: 'schief', kleid: 'trikot', kf: '#ff7a5c' },
    { kopf: 'herz', haut: '#f3c39c', haar: 'locken', hf: '#d9683f', auge: 'wimpern', af: '#3f9b4a', nase: 'klein', mund: 'schief', extra: ['sprossen'], kleid: 'leder', kf: '#46d18b' },
    { kopf: 'oval', haut: '#c98d62', haar: 'tolle', hf: '#1f1a2e', bart: 'stoppel', auge: 'rund', af: '#7a4f36', braue: 'schlitz', nase: 'breit', mund: 'lachen', kleid: 'trikot', kf: '#ffc857' },
    { kopf: 'lang', haut: '#f9dcc4', haar: 'pony', hf: '#1f1a2e', auge: 'mandel', af: '#2fb8a6', nase: 'spitz', mund: 'ernst', kleid: 'trikot', kf: '#d8263a' },
    { kopf: 'kantig', haut: '#6d4530', haar: 'kurz', hf: '#1f1a2e', bart: 'spitz', auge: 'cool', af: '#7a4f36', braue: 'boese', nase: 'breit', mund: 'ernst', kleid: 'trikot', kf: '#8a5bff' },
    { kopf: 'herz', haut: '#9c6742', haar: 'zopf', hf: '#e4e8f5', auge: 'mandel', af: '#8a5bff', braue: 'boese', nase: 'klein', mund: 'laecheln', kleid: 'trikot', kf: '#f2f4ff', extra: ['blitz'] },
  ].map(mensch);
  const FARBEN = ['#5b7cff', '#ff7a5c', '#35c9b2', '#ffc857', '#ff5fa8', '#8a5bff', '#46d18b', '#3aa7ff', '#d8263a', '#f2f4ff'];
  const SPIELER = [
    { kopf: 'oval', haut: '#f3c39c', haar: 'kurz', hf: '#7a4f36', auge: 'rund', af: '#3a6ee0', nase: 'klein', mund: 'lachen', kleid: 'trikot' },
    { kopf: 'herz', haut: '#c98d62', haar: 'lang', hf: '#1f1a2e', auge: 'wimpern', af: '#7a4f36', nase: 'klein', mund: 'laecheln', kleid: 'trikot' },
    { kopf: 'kantig', haut: '#f9dcc4', haar: 'igel', hf: '#d9683f', auge: 'rund', af: '#3f9b4a', nase: 'lang', mund: 'schief', extra: ['sprossen'], kleid: 'hoodie' },
    { kopf: 'rund', haut: '#6d4530', haar: 'afro', hf: '#1f1a2e', auge: 'froh', nase: 'breit', mund: 'lachen', kleid: 'trikot' },
    { kopf: 'rund', haut: '#e5b08a', haar: 'scheitel', hf: '#1f1a2e', auge: 'rund', af: '#7a4f36', brille: 'rund', nase: 'klein', mund: 'laecheln', kleid: 'trikot' },
    { kopf: 'lang', haut: '#f3c39c', haar: 'vokuhila', hf: '#eec36a', auge: 'cool', af: '#2fb8a6', nase: 'lang', mund: 'schief', kleid: 'trikot' },
    { kopf: 'herz', haut: '#f9dcc4', haar: 'buns', hf: '#ff5fa8', auge: 'mandel', af: '#8a5bff', nase: 'klein', mund: 'laecheln', kleid: 'hoodie' },
    { kopf: 'kantig', haut: '#f3c39c', haar: 'glatze', hf: '#8f97b3', bart: 'schnauz', auge: 'rund', af: '#3a6ee0', nase: 'knolle', mund: 'ernst', kleid: 'trikot' },
    { kopf: 'oval', haut: '#9c6742', haar: 'zoepfe', hf: '#46302f', auge: 'rund', af: '#7a4f36', nase: 'klein', mund: 'lachen', kleid: 'trikot' },
    { kopf: 'oval', haut: '#4a2e22', haar: 'dreads', hf: '#1f1a2e', auge: 'rund', af: '#7a4f36', nase: 'breit', mund: 'laecheln', kleid: 'trikot' },
    // ab hier nur zum Durchtippen
    { kopf: 'oval', haut: '#e5b08a', haar: 'tolle', hf: '#46302f', auge: 'cool', af: '#2fb8a6', nase: 'spitz', mund: 'schief', bart: 'stoppel', kleid: 'leder' },
    { kopf: 'rund', haut: '#f3c39c', haar: 'locken', hf: '#eec36a', auge: 'wimpern', af: '#3a6ee0', nase: 'klein', mund: 'lachen', extra: ['rouge'], kleid: 'hoodie' },
    { kopf: 'kantig', haut: '#9c6742', haar: 'iro', hf: '#3aa7ff', auge: 'rund', af: '#7a4f36', braue: 'schlitz', nase: 'breit', mund: 'lachen', kleid: 'leder' },
    { kopf: 'herz', haut: '#f9dcc4', haar: 'zopf', hf: '#7a4f36', auge: 'mandel', af: '#3f9b4a', nase: 'klein', mund: 'laecheln', extra: ['sprossen'], kleid: 'trikot' },
    { kopf: 'lang', haut: '#e5b08a', haar: 'kranz', hf: '#e4e8f5', bart: 'voll', auge: 'froh', nase: 'knolle', mund: 'laecheln', kleid: 'hawaii' },
    { kopf: 'oval', haut: '#c98d62', haar: 'pony', hf: '#46302f', auge: 'rund', af: '#7a4f36', brille: 'rund', nase: 'klein', mund: 'ernst', kleid: 'trikot' },
    { kopf: 'rund', haut: '#4a2e22', haar: 'kurz', hf: '#1f1a2e', bart: 'spitz', auge: 'rund', af: '#7a4f36', nase: 'breit', mund: 'lachen', kleid: 'hoodie' },
    { kopf: 'kantig', haut: '#f3c39c', haar: 'kurz', hf: '#d9683f', bart: 'voll', auge: 'rund', af: '#3f9b4a', nase: 'knolle', mund: 'schief', kleid: 'trikot' },
    { kopf: 'herz', haut: '#6d4530', haar: 'dutt', hf: '#1f1a2e', auge: 'wimpern', af: '#7a4f36', nase: 'breit', mund: 'lippen', kleid: 'trikot' },
    { kopf: 'oval', haut: '#f9dcc4', haar: 'lang', hf: '#e4e8f5', auge: 'mandel', af: '#8a5bff', nase: 'spitz', mund: 'ernst', extra: ['blitz'], kleid: 'leder' },
    { kopf: 'lang', haut: '#c98d62', haar: 'glatze', hf: '#1f1a2e', bart: 'schnauz', auge: 'cool', af: '#7a4f36', braue: 'dick', nase: 'lang', mund: 'schief', kleid: 'trikot' },
    { kopf: 'rund', haut: '#f3c39c', haar: 'buns', hf: '#8a5bff', auge: 'zwinker', af: '#2fb8a6', nase: 'klein', mund: 'zunge', kleid: 'hoodie' },
    { kopf: 'kantig', haut: '#e5b08a', haar: 'scheitel', hf: '#8f97b3', auge: 'rund', af: '#3a6ee0', brille: 'rund', nase: 'lang', mund: 'laecheln', kleid: 'anzug' },
    { kopf: 'oval', haut: '#9c6742', haar: 'locken', hf: '#1f1a2e', auge: 'froh', nase: 'breit', mund: 'lachen', kleid: 'hawaii' },
  ].map((o, i) => mensch({ ...o, kf: FARBEN[i % 10] }));

  // Zu einem Spieler: f = Nummer von 0 bis 9 für die Farbe, look = Nummer der Figur, falls jemand sie geändert hat
  const nr = (p, i = 0) => (Number.isInteger(p.f) && p.f >= 0 && p.f < 10 ? p.f : i % 10);
  const farbe = (p, i) => FARBEN[nr(p, i)], schrift = (f) => (f === '#d8263a' ? '#fff' : '#070c2b');
  const kopfNr = (p, i) => (SPIELER[p.look] ? p.look : nr(p, i));
  const look = (p, i) => (p.bot && typeof p.bot === 'object' && BOTS[p.bot.wer] ? BOTS[p.bot.wer] : { ...SPIELER[kopfNr(p, i)], kf: farbe(p, i) });
  const naechster = (p, i) => (kopfNr(p, i) + 1) % SPIELER.length;
  const figur = (l, o) => KFigur.figur(l, o), rund = (l) => `<span class="n-rund">${KFigur.figur(l, { rund: 1 })}</span>`;

  root.Bilder = { geraet, spiel, leute, pokal, licht, mini, BOTS, FARBEN, SPIELER, farbe, schrift, look, naechster, figur, rund };
  if (typeof module !== 'undefined') module.exports = root.Bilder;
})(typeof self !== 'undefined' ? self : globalThis);

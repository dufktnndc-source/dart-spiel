// Karriere: gezeichnete Köpfe, Bühnen, Pokale und Logos. Alles SVG, keine Bilddateien.
(function (root) {
  const SKIN = ['#f3c9a5', '#e5b08a', '#c98d62', '#9c6742', '#6d4530'], SHADE = ['#dfae86', '#cc946c', '#ad734b', '#7f5133', '#553422'];
  const HAIR = ['#1c1d33', '#46302f', '#7a4f36', '#8f97b3', '#e4e8f5', '#eec36a', '#d9683f'];
  const SHIRT = ['#5b7cff', '#2fb8a6', '#ff8a6e', '#ffc857', '#e2557f', '#7d8acb', '#38a3e8', '#8a6bff', '#f2f4ff'];
  const DARK = ['#3c59d6', '#1f8c7e', '#dd6547', '#dca233', '#b93b62', '#5c68a6', '#2280bd', '#6a4bdc', '#b9c4ee'];
  let uid = 0;

  // ---------- Trikots ----------
  const BODY = 'M8 104C9 82 22 73 38 70L62 70C78 73 91 82 92 104Z';
  function shirt(m, a, b) {
    const f = {
      streifen: `<path d="M22 70h7v34h-7zM36 70h7v34h-7zM57 70h7v34h-7zM71 70h7v34h-7z" fill="${b}"/>`,
      karo: `<path d="M20 70h8v34h-8zM46 70h8v34h-8zM72 70h8v34h-8zM6 80h88v6H6zM6 95h88v6H6z" fill="${b}" opacity=".75"/>`,
      punkte: [[20, 84], [32, 78], [32, 92], [44, 86], [56, 86], [68, 78], [68, 92], [80, 84], [20, 98], [44, 99], [56, 99], [80, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${b}"/>`).join(''),
      zack: `<path d="M4 88l12-9 12 9 11-9 11 9 11-9 11 9 12-9 12 9v8l-12-9-12 9-11-9-11 9-11-9-11 9-12-9-12 9z" fill="${b}"/>`,
      blitz: `<path d="M62 74L46 90h9l-7 14 20-19H58l10-11z" fill="${b}"/>`,
      falt: `<path d="M50 72L24 104H8l10-24zM50 72l26 32h16L82 80z" fill="${b}"/><path d="M50 72L38 104h24z" fill="${b}" opacity=".55"/>`,
      latz: `<path d="M32 82h36v22H32zM34 70h6v14h-6zM60 70h6v14h-6z" fill="${b}"/>`,
      krone: `<path d="M34 96V82l8 6 8-10 8 10 8-6v14z" fill="#ffc857"/><path d="M8 100h84v4H8z" fill="#ffc857"/>`,
    }[m] || '';
    return f;
  }

  // ---------- Köpfe ----------
  function face(l, bg) {
    const id = 'k' + ++uid, sk = SKIN[l.k] || SKIN[0], sh = SHADE[l.k] || SHADE[0], hc = HAIR[l.c] || HAIR[1], a = SHIRT[l.s] || SHIRT[0], b = DARK[l.s] || DARK[0], h = l.h;
    const back = {
      lang: `<path d="M27 40C25 14 75 14 73 40C75 58 78 72 74 82H26C22 72 25 58 27 40Z" fill="${hc}"/>`,
      locken: [[28, 34, 12], [72, 34, 12], [26, 48, 10], [74, 48, 10], [30, 60, 8], [70, 60, 8], [40, 22, 13], [60, 22, 13], [50, 18, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hc}"/>`).join(''),
      afro: `<circle cx="50" cy="32" r="27" fill="${hc}"/>`,
      zopf: `<path d="M68 34C84 40 84 62 76 76C72 64 74 52 66 46Z" fill="${hc}"/>`,
      zoepfe: `<path d="M27 46C16 56 18 74 24 86C30 78 30 64 33 54ZM73 46C84 56 82 74 76 86C70 78 70 64 67 54Z" fill="${hc}"/>`,
      dutt: `<circle cx="50" cy="12" r="9" fill="${hc}"/>`,
      bob: `<path d="M26 40C24 13 76 13 74 40V60C70 64 66 62 65 58H35C34 62 30 64 26 60Z" fill="${hc}"/>`,
    }[h] || '';
    const cap = `<path d="M29 42C27 14 73 14 71 42C68 34 64 30 50 30C36 30 32 34 29 42Z" fill="${hc}"/>`;
    const front = {
      kurz: cap, dutt: cap, zoepfe: `${cap}<path d="M50 20V31" stroke="${sh}" stroke-width="1.4"/>`,
      scheitel: `<path d="M29 43C25 14 72 12 71 42C70 34 66 30 60 27C52 33 38 32 33 33C31 36 30 39 29 43Z" fill="${hc}"/>`,
      lang: `<path d="M29 46C27 16 73 16 71 46C69 34 62 30 52 24C46 31 34 32 29 46Z" fill="${hc}"/>`,
      bob: `<path d="M29 44C27 16 73 16 71 44C69 36 68 33 66 32H34C32 33 31 36 29 44Z" fill="${hc}"/>`,
      kranz: `<path d="M28 46C26 38 28 32 31 30C32 36 32 42 32 48ZM72 46C74 38 72 32 69 30C68 36 68 42 68 48Z" fill="${hc}"/>`,
      kappe: `<path d="M28 34C28 12 72 12 72 34Z" fill="${b}"/><path d="M26 33H82C84 37 80 39 74 38H28Z" fill="${a}"/><circle cx="50" cy="17" r="2.4" fill="${a}"/><path d="M29 38h4v9c-3-1-4-5-4-9zM71 38h-4v9c3-1 4-5 4-9z" fill="${hc}"/>`,
      tolle: `<path d="M29 42C25 24 32 12 50 12C66 8 78 18 70 28C71 32 71 37 71 42C68 34 66 31 62 30C50 33 38 26 34 32C31 35 30 38 29 42Z" fill="${hc}"/>`,
      iro: `<path d="M42 31C38 16 44 5 50 3C56 5 62 16 58 31C54 28 46 28 42 31Z" fill="${hc}"/>`,
      zopf: cap, locken: `<path d="M30 40C30 22 70 22 70 40C62 30 38 30 30 40Z" fill="${hc}"/>`, afro: `<path d="M29 44C28 26 72 26 71 44C66 33 34 33 29 44Z" fill="${hc}"/>`, glatze: '',
    }[h] || '';
    const beard = {
      stoppel: `<path d="M30 50C31 66 40 73 50 73C60 73 69 66 70 50C68 58 62 58 50 58C38 58 32 58 30 50Z" fill="${hc}" opacity=".28"/>`,
      voll: `<path d="M29 46C29 68 39 78 50 78C61 78 71 68 71 46C68 56 62 55 56 56C52 54 48 54 44 56C38 55 32 56 29 46Z" fill="${hc}"/>`,
      schnauz: `<path d="M38 60C41 55 47 55 50 57C53 55 59 55 62 60C58 62 53 61 50 60C47 61 42 62 38 60Z" fill="${hc}"/>`,
      spitz: `<path d="M44 66C46 64 54 64 56 66L50 79Z" fill="${hc}"/><path d="M41 59C45 56 55 56 59 59C55 60 45 60 41 59Z" fill="${hc}"/>`,
    }[l.b] || '';
    const glasses = l.g ? `<g fill="#ffffff2e" stroke="#0d1440" stroke-width="2"><circle cx="41" cy="46" r="6.6"/><circle cx="59" cy="46" r="6.6"/><path d="M47.6 45.5q2.4-1.6 4.8 0" fill="none"/></g>` : '';
    return `<svg class="bild kopf" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><path d="${BODY}"/></clipPath></defs>${bg ? `<rect width="100" height="100" fill="${bg}"/>` : ''}
      ${back}<path d="${BODY}" fill="${a}"/><g clip-path="url(#${id})">${shirt(l.m, a, b)}</g>
      <path d="M41 60h18v11c0 7-18 7-18 0z" fill="${sh}"/><path d="M38 70l12 9 12-9 4 3-9 12-7-6-7 6-9-12z" fill="${b}"/>
      <ellipse cx="29" cy="48" rx="4" ry="6" fill="${sh}"/><ellipse cx="71" cy="48" rx="4" ry="6" fill="${sh}"/>
      <path d="M30 40C30 22 70 22 70 40V50C70 64 60 72 50 72C40 72 30 64 30 50Z" fill="${sk}"/>
      ${beard}${front}
      <path d="M36.5 39.5q4.5-2.6 9 0M54.500 39.500q4.500-2.600 9 0" stroke="${l.c === 4 || l.c === 3 ? '#7f86a5' : hc}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="41" cy="46" r="2.3" fill="#131a3d"/><circle cx="59" cy="46" r="2.3" fill="#131a3d"/>${glasses}
      <path d="M50 47v6.500q0 1.500-2.500 1.200" stroke="${sh}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M44 63.500q6 4 12 0" stroke="${l.b === 'voll' ? '#ffffffb0' : '#131a3d'}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  }

  // ---------- Bühnen ----------
  const board = (x, y, r, glow) => `<g transform="translate(${x} ${y})">${glow ? `<circle r="${r * 1.7}" fill="${glow}" opacity=".16"/>` : ''}<circle r="${r}" fill="#0b1138"/><circle r="${r * 0.8}" fill="none" stroke="#5b7cff" stroke-width="${r * 0.08}"/><circle r="${r * 0.5}" fill="none" stroke="#5b7cff" stroke-width="${r * 0.08}"/>${Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 9) * Math.PI / 180, b = a + 0.314, p = (q, t) => `${(q * Math.cos(t)).toFixed(1)} ${(q * Math.sin(t)).toFixed(1)}`; return `<path d="M0 0L${p(r * 0.8, a)}A${r * 0.8} ${r * 0.8} 0 0 1 ${p(r * 0.8, b)}Z" fill="#2a3da6" opacity=".55"/>`; }).join('')}<circle r="${r * 0.13}" fill="#ff8a6e"/></g>`;
  const crowd = (y, n, c, seed) => Array.from({ length: n }, (_, i) => { const x = (i + 0.5) * (400 / n) + ((i * 37 + seed * 13) % 7) - 3, h = 9 + ((i * 53 + seed * 29) % 8), arm = (i * 31 + seed) % 5 === 0; return `<circle cx="${x.toFixed(1)}" cy="${y - h}" r="7.500" fill="${c}"/><path d="M${(x - 11).toFixed(1)} ${y + 40}v-${h + 26}q11-13 22 0v${h + 26}z" fill="${c}"/>${arm ? `<path d="M${x + 7} ${y - h + 12}l6-24" stroke="${c}" stroke-width="5" stroke-linecap="round"/>` : ''}`; }).join('');
  const beam = (x, w, c, o) => `<path d="M${x} -10L${x - w} 260H${x + w}Z" fill="${c}" opacity="${o}"/>`;
  const SCENE = {
    bar: () => `<rect width="400" height="260" fill="#0c1238"/><path d="M0 0h400v176H0z" fill="#121a4d"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 40} 0v176" stroke="#0c1238" stroke-width="2"/>`).join('')}
      <path d="M18 64h108v5H18zM18 108h108v5H18z" fill="#2a3988"/>${[[24, 20, 5], [38, 26, 0], [50, 18, 2], [62, 28, 6], [77, 22, 3], [90, 26, 7], [104, 19, 1], [116, 24, 5]].map(([x, h, c], i) => `<rect x="${x}" y="${(i % 2 ? 64 : 64) - h}" width="8" height="${h}" rx="2.500" fill="${SHIRT[c]}" opacity=".8"/><rect x="${x + 2.5}" y="${64 - h - 6}" width="3" height="7" fill="${SHIRT[c]}" opacity=".8"/>`).join('')}
      ${[[28, 4], [46, 0], [66, 3], [84, 6], [106, 2]].map(([x, c]) => `<path d="M${x} 90h12l-1.500 18h-9z" fill="${SHIRT[c]}" opacity=".5"/>`).join('')}
      ${board(214, 82, 40, '#ffc857')}<path d="M170 0v18M258 0v18" stroke="#33408f" stroke-width="2"/><path d="M158 30q12-16 24 0zM246 30q12-16 24 0z" fill="#ffc857"/><path d="M158 30L130 150h80L182 30zM246 30l-28 120h80L270 30z" fill="#ffc857" opacity=".09"/>
      <g fill="none" stroke="#ff8a6e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M306 54h74v42h-74z" opacity=".9"/><path d="M318 84l26-20M344 64l-3-7 8 2 3 7zM318 84l-5 5"/><path d="M356 82h13"/></g><path d="M300 48h86v54h-86z" fill="#ff8a6e" opacity=".1"/>
      <rect y="176" width="400" height="84" fill="#1d2866"/><path d="M0 170h400v11H0z" fill="#33408f"/>${[40, 104, 330, 372].map((x) => `<path d="M${x - 16} 214h32v6h-32zM${x - 11} 220l-5 40M${x + 11} 220l5 40" stroke="#0c1238" stroke-width="5" fill="#0c1238"/>`).join('')}<path d="M56 170v-24h16v24M58 152h12M344 170v-20h13v20" stroke="#dfe6ff" stroke-width="2.500" fill="#ffffff20"/>`,
    liga: () => `<rect width="400" height="260" fill="#0e1643"/><path d="M0 0h400L330 60H70z" fill="#18225f"/><path d="M70 60h260v112H70z" fill="#141d55"/><path d="M0 0l70 60v112L0 230zM400 0l-70 60v112l70 58z" fill="#111949"/><path d="M0 230l70-58h260l70 58v30H0z" fill="#24307a"/><path d="M120 172L60 260M200 172v88M280 172l60 88" stroke="#33408f" stroke-width="3"/>
      ${[130, 200, 270].map((x) => `<path d="M${x - 22} 12h44l6 10h-56z" fill="#eaf0ff"/><path d="M${x - 28} 22h56l26 130h-108z" fill="#eaf0ff" opacity=".05"/>`).join('')}${board(150, 112, 24)}${board(250, 112, 24, '#5b7cff')}
      ${[[90, 2], [310, 4]].map(([x, c]) => `<path d="M${x - 10} 72h20v36l-10-9-10 9z" fill="${SHIRT[c]}"/>`).join('')}<path d="M186 78h28v14h-28z" fill="#2fb8a6"/><path d="M193 85h14" stroke="#fff" stroke-width="3"/><path d="M20 200h90v8H20zM290 200h90v8h-90z" fill="#5b7cff" opacity=".6"/><path d="M30 208v26M100 208v26M300 208v26M370 208v26" stroke="#5b7cff" opacity=".6" stroke-width="4"/>`,
    quali: () => `<rect width="400" height="260" fill="#0b1138"/><path d="M0 0h400v70H0z" fill="#0f1748"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 50} 0l25 34 25-34" stroke="#24307a" stroke-width="3" fill="none"/>`).join('')}<path d="M0 34h400" stroke="#24307a" stroke-width="4"/>
      ${[40, 104, 168, 232, 296, 360].map((x, i) => `<path d="M${x - 27} 62h54v104h-54z" fill="#18225f"/><path d="M${x - 27} 62h54v13h-54z" fill="${i === 2 ? '#ff8a6e' : '#33408f'}"/><text x="${x}" y="72" text-anchor="middle" font-size="10" font-weight="600" fill="#fff">${i + 1}</text>${board(x, 110, 18, i === 2 ? '#ff8a6e' : '')}`).join('')}
      <path d="M0 166h400v94H0z" fill="#1a2566"/>${[40, 104, 168, 232, 296, 360].map((x) => `<path d="M${x - 16} 166l-7 60h46l-7-60z" fill="#0b1138" opacity=".5"/>`).join('')}${crowd(238, 13, '#080d2b', 3)}`,
    tour: () => `<rect width="400" height="260" fill="#080d2e"/>${beam(60, 60, '#5b7cff', 0.14)}${beam(130, 50, '#ff8a6e', 0.12)}${beam(200, 70, '#fff', 0.1)}${beam(270, 50, '#ff8a6e', 0.12)}${beam(340, 60, '#5b7cff', 0.14)}
      <path d="M110 40h180v126H110z" fill="#141d55"/><path d="M110 40h180v5H110zM110 45h5v121h-5zM285 45h5v121h-5z" fill="#5b7cff"/>${board(200, 104, 38, '#fff')}<path d="M36 62h56v84H36zM308 62h56v84h-56z" fill="#1a2566"/><path d="M42 68h44v44H42zM314 68h44v44h-44z" fill="#5b7cff" opacity=".35"/><path d="M42 118h30v5H42zM42 128h40v5H42zM314 118h34v5h-34zM314 128h26v5h-26z" fill="#a9b5ee" opacity=".6"/>
      <path d="M60 166h280l24 26H36z" fill="#33408f"/><path d="M36 192h328v10H36z" fill="#5b7cff"/>${crowd(226, 15, '#0d1440', 1)}${crowd(248, 13, '#050924', 5)}`,
    wm: () => `<rect width="400" height="260" fill="#0a0f36"/><path d="M0 190C20 40 120-10 200-10S380 40 400 190" fill="#121a52"/>${Array.from({ length: 9 }, (_, i) => `<path d="M200 -10C${200 + (i - 4) * 30} 30 ${200 + (i - 4) * 48} 100 ${200 + (i - 4) * 52} 190" stroke="#24307a" stroke-width="2" fill="none"/>`).join('')}
      ${[[40, 60], [84, 28], [128, 50], [160, 16], [238, 18], [276, 52], [318, 30], [362, 64], [60, 100], [342, 98], [200, 8], [104, 82], [300, 84]].map(([x, y], i) => `<path d="M${x} ${y - 5}l1.500 3.500 3.500 1.500-3.500 1.500-1.500 3.500-1.500-3.500-3.500-1.500 3.500-1.500z" fill="${i % 3 ? '#fff' : '#ffc857'}"/>`).join('')}
      ${beam(110, 60, '#ffc857', 0.12)}${beam(290, 60, '#ffc857', 0.12)}${beam(200, 80, '#fff', 0.1)}<path d="M128 170V74q72-56 144 0v96z" fill="#1a2566" stroke="#ffc857" stroke-width="4"/>${board(200, 112, 40, '#ffc857')}
      <path d="M70 170h260l26 22H44z" fill="#33408f"/><path d="M44 192h312v9H44z" fill="#ffc857"/><g fill="#ffc857"><path d="M88 170v-22h-9c0-12 0-18-1-22h26c-1 4-1 10-1 22h-9v22z" opacity=".95"/></g>${crowd(224, 17, '#0d1440', 2)}${crowd(247, 14, '#050924', 7)}`,
  };
  const scene = (k, fit = 'xMidYMid slice') => `<svg class="bild buehne" viewBox="0 0 400 260" preserveAspectRatio="${fit}" aria-hidden="true">${(SCENE[k] || SCENE.bar)()}</svg>`;

  // ---------- Pokale ----------
  const G = ['#ffd97a', '#ffc857', '#d99a2b'], SI = ['#eef2ff', '#c3cdf3', '#8c9ad4'];
  function cup(c, off) {
    const [a, b, d] = off ? ['#26327c', '#1d286a', '#17205a'] : ['schale', 'teller', 'schild'].includes(c) ? SI : G, foot = `<path d="M34 86h32l4 9H30z" fill="${off ? d : '#33408f'}"/><path d="M42 74h16l4 12H38z" fill="${d}"/>`;
    const f = {
      becher: `<path d="M32 24h36l-5 50H37z" fill="${b}"/><path d="M32 24h16l-3 50h-8z" fill="${a}"/>${foot}`,
      krug: `<path d="M28 26h38v48H28z" fill="${b}"/><path d="M28 26h14v48H28z" fill="${a}"/><path d="M66 36h8q6 0 6 8v10q0 8-6 8h-8" fill="none" stroke="${d}" stroke-width="6"/><path d="M24 26q2-12 12-9 6-9 15-3 9-5 13 3 8 0 6 9z" fill="${off ? a : '#fff'}"/>${foot}`,
      kelch: `<path d="M26 18h48c0 26-8 42-24 46C34 60 26 44 26 18Z" fill="${b}"/><path d="M26 18h18c0 24 0 38 6 46C34 60 26 44 26 18Z" fill="${a}"/><path d="M26 26H14c0 16 6 22 17 23M74 26h12c0 16-6 22-17 23" fill="none" stroke="${d}" stroke-width="5"/><path d="M46 62h8v14h-8z" fill="${d}"/>${foot}`,
      horn: `<path d="M39 34h22l7 46H32z" fill="${b}"/><path d="M39 34h9l-3 46H32z" fill="${a}"/><path d="M37 48h26l1.500 9h-29zM34 66h32l1 8H33z" fill="${d}"/><path d="M35 30h30v5H35zM40 16h20v14H40z" fill="${d}"/><path d="M44 18h12v12H44z" fill="${off ? a : '#fff'}"/><path d="M36 16L50 5l14 11z" fill="${b}"/>${off ? '' : `<path d="M62 20l26-9v24l-26-9zM38 20l-26-9v24l26-9z" fill="${a}" opacity=".35"/>`}<path d="M28 80h44l5 15H23z" fill="${off ? d : '#33408f'}"/>`,
      schild: `<path d="M50 10l30 10v24c0 18-12 28-30 36-18-8-30-18-30-36V20z" fill="${b}"/><path d="M50 10v70C32 72 20 62 20 44V20z" fill="${a}"/><circle cx="50" cy="42" r="13" fill="${d}"/><circle cx="50" cy="42" r="5" fill="${a}"/><path d="M36 86h28l3 9H33z" fill="${off ? d : '#33408f'}"/>`,
      teller: `<circle cx="50" cy="44" r="34" fill="${b}"/><circle cx="50" cy="44" r="24" fill="${a}"/><path d="M36 52V38l7 5 7-9 7 9 7-5v14z" fill="${d}"/><path d="M34 82h32l5 13H29z" fill="${off ? d : '#33408f'}"/>`,
      stern: `<path d="M50 6l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="${b}"/><path d="M50 6v58l-23 13 5-26-19-18 26-3z" fill="${a}"/><path d="M46 70h8v16h-8z" fill="${d}"/><path d="M34 86h32l4 9H30z" fill="${off ? d : '#33408f'}"/>`,
      schale: `<path d="M12 34h76c-4 24-18 36-38 36S16 58 12 34Z" fill="${b}"/><path d="M12 34h30c0 18 2 30 8 36C30 70 16 58 12 34Z" fill="${a}"/>${foot}`,
      karte: `<rect x="16" y="26" width="68" height="46" rx="7" fill="${b}"/><path d="M16 38h68v8H16z" fill="${d}"/><circle cx="33" cy="59" r="7" fill="${a}"/><path d="M46 56h28v4H46zM46 63h18v4H46z" fill="${a}"/>`,
      wm: `<path d="M24 14h52c0 28-8 44-26 48C32 58 24 42 24 14Z" fill="${b}"/><path d="M24 14h20c0 26 0 40 6 48C32 58 24 42 24 14Z" fill="${a}"/><path d="M24 20H8c0 20 8 28 22 29M76 20h16c0 20-8 28-22 29" fill="none" stroke="${d}" stroke-width="6"/><circle cx="50" cy="35" r="13" fill="${off ? d : '#0d1440'}"/><circle cx="50" cy="35" r="8" fill="none" stroke="${a}" stroke-width="2.500"/><circle cx="50" cy="35" r="3" fill="${off ? b : '#ff8a6e'}"/><path d="M45 60h10v14H45z" fill="${d}"/><path d="M34 74h32l4 10H30z" fill="${b}"/><path d="M26 84h48l4 12H22z" fill="${off ? d : '#33408f'}"/>`,
    }[c] || '';
    return `<svg class="bild pokal" viewBox="0 0 100 100" aria-hidden="true">${f}</svg>`;
  }

  // ---------- Logos ----------
  function logo(z, c) {
    const a = SHIRT[c] || SHIRT[0], f = {
      blase: '<circle cx="20" cy="29" r="9"/><circle cx="32" cy="18" r="6"/><circle cx="20" cy="12" r="3.500"/>', mutter: '<path fill-rule="evenodd" d="M24 6l15 9v18l-15 9-15-9V15zM24 17a7 7 0 100 14 7 7 0 000-14z"/>',
      burger: '<path d="M8 21c1-9 8-13 16-13s15 4 16 13zM8 24h32v5H8zM9 32h30c0 6-4 8-8 8H17c-4 0-8-2-8-8z"/>', brille: '<g fill="none" stroke="currentColor" stroke-width="4"><circle cx="14" cy="26" r="7.500"/><circle cx="34" cy="26" r="7.500"/><path d="M21.500 24q2.500-2 5 0"/></g>',
      wolke: '<path d="M14 36a8 8 0 01-1-16 11 11 0 0121-2 9 9 0 011 18z"/>', rad: '<g fill="none" stroke="currentColor" stroke-width="3.500"><circle cx="13" cy="30" r="7.500"/><circle cx="35" cy="30" r="7.500"/><path d="M13 30l7-13h11l4 13M20 17l6 13h-13M28 12h5"/></g>',
      pfeil: '<path d="M8 40l19-19 4 4-19 19zM29 11l8-4-1 6 6-1-4 8-7 2-4-4z"/>', stern: '<path d="M24 5l5 14 14 5-14 5-5 14-5-14-14-5 14-5z"/>', bohne: '<path d="M33 8c9 6 8 20 0 28S11 43 7 35C15 36 18 30 21 24S25 10 33 8zM29 8c-7 1-13 5-15 12S9 30 6 31C4 20 14 6 29 8z"/>',
    }[z];
    return `<svg class="bild logo" viewBox="0 0 48 48" aria-hidden="true" style="color:${a}"><g fill="currentColor">${f}</g></svg>`;
  }

  root.KBild = { face, scene, cup, logo, SKIN, HAIR, SHIRT };
  if (typeof module !== 'undefined') module.exports = root.KBild;
})(typeof self !== 'undefined' ? self : globalThis);

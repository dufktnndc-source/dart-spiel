// Karriere: Bühnen, Konfetti und Logos. Figuren und Pokale stehen in eigenen Dateien. Alles SVG, keine Bilddateien.
(function (root) {
  const { figur, SHIRT } = root.KFigur || require('./karriere-figur.js'), { cup } = root.KPokale || require('./karriere-pokale.js');
  const face = (l, bg) => figur(l, { rund: 1, bg });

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

  // Konfetti: feste Plätze, damit sich das Bild beim Neuzeichnen nicht ändert
  const z = (i, n) => ((Math.sin(i * n) * 43758.5) % 1 + 1) % 1;
  const konfetti = () => `<svg class="bild konfetti" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Array.from({ length: 64 }, (_, i) => `<g style="--d:${(-z(i, 5.3) * 7).toFixed(1)}s"><rect x="${(z(i, 1.3) * 400).toFixed(0)}" y="${(z(i, 2.7) * 380).toFixed(0)}" width="7" height="12" rx="2" fill="${['#ff7a5c', '#ffd046', '#8fa5ff', '#7df0cf', '#ff5fa8', '#5b7cff'][i % 6]}" transform="rotate(${(z(i, 3.1) * 180).toFixed(0)} ${(z(i, 1.3) * 400).toFixed(0)} ${(z(i, 2.7) * 380).toFixed(0)})"/></g>`).join('')}</svg>`;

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

  root.KBild = { face, figur, scene, cup, konfetti, logo };
  if (typeof module !== 'undefined') module.exports = root.KBild;
})(typeof self !== 'undefined' ? self : globalThis);

// Der allererste Karriere-Start: Handy aufstellen, neun Darts bei Manni, ein Leg gegen Kalle, dann erst Name und Figur.
// Hier stehen nur die Bilder und Texte, den Ablauf steuern app.js und karriere-ui.js
(function (root) {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const zurueck = (a) => `<button class="ka-zur" data-a="${a}" aria-label="Zurück"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M11 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  const figur = (look, wo = '') => `<div class="ka-fig ${wo}">${KBild.figur(look)}</div>`;
  const ort = (wer, blase, gross, a) => `${zurueck(a)}<div class="ka-ort">${Orte.szene('bar', !gross)}${wer}<p class="ka-bl" role="status">${blase}</p></div>`;
  const neun = (n) => `<div class="ka-neun" role="img" aria-label="${n} von 9 Darts geworfen">${[0, 1, 2].map((a) => `<span>${[0, 1, 2].map((i) => `<i class="${a * 3 + i < n ? 'an' : ''}"></i>`).join('')}</span>`).join('')}</div>`;

  // Scheibe, Wurfbahn und daneben das Handy auf dem Stativ
  function aufbau(quer) {
    const [w, h, cx, cy, r, px, py, fy] = quer ? [1180, 500, 520, 205, 168, 800, 232, 404] : [390, 480, 150, 178, 126, 322, 206, 352], s = r / 126;
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax meet" style="stroke:none" role="img" aria-label="Das Handy steht seitlich neben der Scheibe und nicht in der Wurfbahn"><rect x="-900" y="-400" width="3000" height="${fy + 400}" fill="#5b7cff"/><rect x="-900" y="${fy}" width="3000" height="500" fill="#3d5be0"/>
<path d="M${cx - r * 0.62} ${fy}H${cx + r * 0.62}L${cx + r} ${h + 40}H${cx - r}Z" fill="#c4cefb"/><text x="${cx}" y="${fy + (h - fy) * 0.66}" font-family="Outfit,sans-serif" font-weight="600" font-size="${21 * s}" text-anchor="middle" fill="#1c2a80" letter-spacing="-.4">Wurfbahn</text>
<path d="M${px - 10 * s} ${py - 26 * s}L${cx + r * 0.2} ${cy - r * 0.98}A${r} ${r} 0 0 0 ${cx + r * 0.2} ${cy + r * 0.98}Z" fill="#fff" opacity=".26"/><circle cx="${cx + 5}" cy="${cy + 9}" r="${r}" fill="#070c2b" opacity=".25"/>${Bilder.mini(cx, cy, r)}
<path d="M${px} ${py + 40 * s}V${py + 92 * s}L${px - 34 * s} ${fy + 46 * s}M${px} ${py + 92 * s}L${px + 34 * s} ${fy + 46 * s}M${px} ${py + 92 * s}V${fy + 58 * s}" stroke="#070c2b" stroke-width="${7 * s}" stroke-linecap="round" fill="none"/>
<g transform="translate(${px} ${py - 8 * s}) scale(${s}) skewY(9)"><rect x="-24" y="-52" width="48" height="104" rx="11" fill="#070c2b"/><rect x="-18" y="-45" width="36" height="90" rx="6" fill="#ffd23f"/>${Bilder.mini(0, -4, 15)}<circle cx="0" cy="30" r="5" fill="#070c2b"/></g></svg>`;
  }

  const start = (o) => `<div class="scr ka ka-start">${zurueck('go:home')}<div class="ka-bild">${aufbau(o.quer)}</div><div class="ka-tx"><div><h1>Stell ${o.gross ? 'das Gerät' : 'dein Handy'} neben die Scheibe</h1><p>Seitlich, fest und nicht in der Wurfbahn.</p></div><button class="ka-kn" data-a="kakamera">Kamera an</button><button class="ka-kl" data-a="kaohne">Gerade keine Scheibe da</button></div></div>`;

  // o: n = geworfene Aufnahmen, l = Felder dieser Aufnahme, darts = Punkte auf der Scheibe, fertig = Aufnahme steht, hand = ohne Kamera, fehlt = Meldung zur Kamera, lange = wartet schon eine Weile
  function werfen(o) {
    const felder = o.l.filter((f) => f !== 'Aus'), aus = o.l.length - felder.length, teile = [...felder, ...(aus ? [aus === 3 ? 'alle drei daneben' : aus === 2 ? 'zwei daneben' : 'einen daneben'] : [])];
    const gesehen = `Ich sehe ${teile.length > 1 ? `${teile.slice(0, -1).join(', ')} und ${teile[teile.length - 1]}` : teile[0]}. Stimmt’s?`;
    const blase = o.fehlt || (o.fertig && !o.hand ? gesehen : ['Zeig mal, was du kannst. Ziel auf die 20.', 'Und gleich noch mal drei.', 'Noch mal drei, dann weiß ich Bescheid.'][o.n]);
    const scheibe = (c) => `<div class="${c}">${Disc.svg({ goal: ['20', 'T20', 'D20'], darts: o.darts, fit: 'xMidYMid meet' })}</div>`, zahlen = o.hand || o.l.length;
    const tipp = o.hand ? (o.fertig ? 'Falsch? Tipp auf die Zahl.' : 'Tipp nach dem Wurf auf ein Feld und gib ein, was du getroffen hast.') : o.fertig ? 'Falsch? Tipp auf die Zahl.<br>Sonst zieh einfach die Darts raus.' : 'Ziel weiter auf die 20.';
    return `<div class="scr ka ka-man">${ort(figur(KTexte.WHO.manni.look), blase, o.gross, 'kaweg')}<div class="ka-un">${zahlen
      ? `${o.quer ? scheibe('ka-br') : ''}<div class="ka-dr">${[0, 1, 2].map((i) => `<button class="${o.l[i] ? 'da' : ''}" data-a="dart:${i}" aria-label="Dart ${i + 1}: ${o.l[i] === 'Aus' ? 'Daneben' : o.l[i] || 'offen'}">${o.l[i] === 'Aus' ? '0' : o.l[i] || ''}</button>`).join('')}</div><p class="ka-hin">${tipp}</p>`
      : `<div class="ka-zi">${scheibe('ka-di')}<div><h1>Wirf drei Darts</h1><p>Ich zähle mit, du musst nichts drücken.</p></div></div>`}${neun(o.n * 3 + o.l.length)}${o.hand ? `<button class="ka-kn" data-a="next">Weiter</button>` : o.fehlt && o.kamera ? '<button class="ka-kl" data-a="camopen">Kamera ansehen</button>' : o.lange && !o.l.length ? '<button class="ka-kl" data-a="next">Alle drei daneben? Weiter</button>' : ''}</div></div>`;
  }

  // o: ich = Figur, er = Kalle, out, knopf = Aufschrift oder leer, solange noch Darts stecken
  const gegen = (o) => `<div class="scr ka ka-man ka-vs">${ort(figur(o.ich, 'du') + figur(o.er, 'er'), o.fehlt || '„Verlierer holt die Erdnüsse.“', o.gross, o.zur)}<div class="ka-un"><h1>Du gegen Kalle</h1><div class="ka-fa"><div>301<small>Punkte</small></div><div>1 Leg<small>kurz</small></div><div>${o.out === 'single' ? 'Single' : 'Double'}<small>Out</small></div></div>${o.knopf ? `<button class="ka-kn" data-a="kspiel">${o.knopf}</button>` : '<p class="ka-hin los">Zieh die Darts raus,<br>dann geht’s los.</p>'}</div></div>`;

  const name = (o) => `<div class="scr ka ka-man ka-vs ka-name">${ort(figur(o.ich, 'du') + figur(KTexte.WHO.manni.look, 'er'), `${o.sieg ? 'Stark geworfen!' : 'Kopf hoch, das wird.'} Wie heißt du eigentlich?`, o.gross, o.zur)}<form class="ka-un" id="kaform"><label>Dein Name<input id="kaname" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="go" value="${esc(o.name)}" placeholder="Name"></label><button type="button" class="ka-nb" data-a="kchar">Figur gestalten</button><button class="ka-kn">Weiter zum Pokalabend</button></form></div>`;

  // Neun Darts auf die 20 sind nur ein grober Eindruck. Darum zählt auch, was sonst üblich ist oder die Statistik schon weiß
  const staerke = (avg, bekannt) => Math.round(0.6 * avg + 0.4 * (bekannt || 35));
  const out = (avg) => (avg < 40 ? 'single' : 'double');

  root.KStart = { start, werfen, gegen, name, staerke, out };
  if (typeof module !== 'undefined') module.exports = root.KStart;
})(typeof self !== 'undefined' ? self : globalThis);

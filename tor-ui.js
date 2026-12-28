// „Tor 3“: Einladung, Entscheidung nach jedem Sieg und Ende. Regeln in tor.js
(function (root) {
  root.TorUI = (X, ich) => {
    const { esc, btn, I } = X, euro = Karriere.euro;
    // Tür mit Lichtspalt, zu = dunkel
    const tuer = (zu) => `<svg class="tor-tuer ${zu ? 'zu' : ''}" viewBox="0 0 400 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><linearGradient id="tt1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff8ea"/><stop offset="1" stop-color="#ffe6b8"/></linearGradient><linearGradient id="tt2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeac4" stop-opacity=".5"/><stop offset="1" stop-color="#ffeac4" stop-opacity="0"/></linearGradient><radialGradient id="tt3"><stop offset="0" stop-color="#ffe6b8" stop-opacity=".3"/><stop offset="1" stop-color="#ffe6b8" stop-opacity="0"/></radialGradient><linearGradient id="tt4" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050506"/><stop offset="1" stop-color="#1c1a18"/></linearGradient></defs>
      ${zu ? '' : '<g class="tor-licht"><ellipse cx="236" cy="190" rx="120" ry="210" fill="url(#tt3)"/><path d="M228 52L238 40V322H228Z" fill="url(#tt1)"/><path d="M228 322H238L330 420H130Z" fill="url(#tt2)"/></g>'}<path d="${zu ? 'M96 40H238V322H96Z' : 'M96 40L228 52V322H96Z'}" fill="url(#tt4)"/><path d="M96 322V40H238${zu ? 'V322' : ''}" fill="none" stroke="#ffe6b8" stroke-opacity=".17"/><circle cx="214" cy="196" r="3.600" fill="#8a7f6c"/><text x="160" y="150" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="500" font-size="54" fill="#6f685c">3</text></svg>`;
    // Der Unbekannte: nur ein Umriss mit Hut und Kragen
    const gestalt = (rund) => { const v = rund ? 'tr' : 'tg', f = `fill="url(#${v}b)" stroke="url(#${v})" stroke-linejoin="round"`;
      return `<svg class="bild figur" viewBox="${rund ? '4 -28 192 192' : '0 -34 200 254'}" aria-hidden="true"><defs><linearGradient id="${v}" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#fff6e4"/><stop offset=".34" stop-color="#fff6e4" stop-opacity=".9"/><stop offset=".56" stop-color="#fff6e4" stop-opacity=".18"/><stop offset=".85" stop-color="#fff6e4" stop-opacity=".06"/></linearGradient><linearGradient id="${v}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a463f"/><stop offset=".28" stop-color="#35322d"/><stop offset=".6" stop-color="#121213"/></linearGradient></defs>${rund ? '<rect x="-20" y="-60" width="240" height="300" fill="#1a1a1b"/>' : ''}
      <path d="M-8 226C-6 190 18 172 60 158L100 176 140 158C182 172 206 190 208 226Z" ${f} stroke-width="2.2"/><path d="M64 52C62 92 70 122 100 142 130 122 138 92 136 52Z" fill="#050505" stroke="url(#${v})" stroke-width="1.6"/><path d="M58 112L50 164 92 206 100 178 72 138Z" ${f} stroke-width="2"/><path d="M142 112L150 164 108 206 100 178 128 138Z" ${f} stroke-width="1.6"/><path d="M58 40C56 8 66-14 82-16 92-17 94-10 100-10S110-18 120-16C136-13 144 8 142 40Z" ${f} stroke-width="2.2"/><path d="M57 27Q100 40 143 27L142 42Q100 54 58 42Z" fill="#060606"/><path d="M22 50C34 40 50 38 60 38 86 46 114 46 140 38 152 38 168 40 178 50 160 64 130 68 100 68S40 64 22 50Z" ${f} stroke-width="2.2"/></svg>`; };
    // Aufbau aller Bildschirme: Bild, Text, ein großer Knopf und darunter ein leiser
    const seite = (x, bild, text, gross, leise, ecke = '') => `<div class="scr tor ${x}" style="${Orte.stil('still')}">${ecke}<div class="tor-bild">${bild}</div><div class="tor-txt">${text}</div><div class="tor-tun"><button class="k-los" data-a="${gross[0]}"><span>${gross[1]}</span>${I.next}</button>${leise ? `<button class="tor-leise" data-a="${leise[0]}">${leise[1]}</button>` : ''}</div></div>`;
    const zurueck = () => btn('go:karrieren', 'Zurück zu deinen Karrieren', I.back, 'k-zur');
    const wege = (e, da) => `<ol class="tor-weg">${Tor.RUNDE.map((n, i) => `<li class="${i <= da ? 'ok' : ''}"><span>${n}</span><b>${euro(Tor.preis(e, i))}</b></li>`).join('')}</ol>`;

    function einladung() {
      const k = X.K, e = Tor.einsatz(k), z = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
      return seite('ein', tuer(), `<h1>Heute Nacht.</h1><p>Tor 3. Klopf zweimal.</p><dl>${z('Einsatz', euro(e))}${z('Höchster Gewinn', euro(Tor.preis(e, 2)))}${z('Ein Spiel', '1 Leg, etwa 5 Min.')}${z('Niveau der Gegner', 'Unbekannt')}</dl>`, ['ktorja', 'Annehmen'], ['ktornein', 'Ablehnen'], zurueck());
    }
    // Angenommen, aber das Spiel wurde unterbrochen oder noch nicht begonnen
    function wartet() {
      const t = X.K.tor, laeuft = X.KG && X.KG.visits.length > 0;
      return seite('', `<div class="tor-wer">${gestalt()}</div>`, `<p class="tor-ob">Tor 3, ${Tor.RUNDE[t.r]}</p><h1>Nummer ${t.g[t.r].n} wartet.</h1><p>${laeuft ? 'Das Spiel läuft schon.' : '1 Leg, etwa 5 Minuten.'} Niveau unbekannt.</p>${wege(t.e, t.r - 1)}`, ['ktorspiel', laeuft ? 'Weiterspielen' : 'An die Scheibe'], ['ktorauf', 'Aufgeben'], zurueck());
    }
    // Nach dem Spiel. Noch nicht verbucht, die letzte Aufnahme lässt sich zurückholen
    function ende(r) {
      const t = X.K.tor, i = t.r, hier = euro(Tor.preis(t.e, i)), ecke = btn('undo', 'Letzte Aufnahme zurückholen', I.undo, 'k-zur');
      if (!r.won) return verloren(t.e, ecke, 'ktorende:weg');
      if (i === 2) return seite('', `<div class="tor-wer">${KBild.figur(ich(X.K), { jubel: 1 })}</div>`, `<p class="tor-ob" role="status">Finale gewonnen. Dir gehören</p><h1 class="tor-zahl">${hier}</h1><p>Drei Unbekannte, drei Siege. Und du warst nie hier.</p>${wege(t.e, 2)}`, ['ktorende:geld', 'Geld nehmen'], null, ecke);
      return seite('', `<div class="tor-wer">${gestalt()}</div>`, `<p class="tor-ob" role="status">${Tor.RUNDE[i]} gewonnen. Dir gehören</p><h1 class="tor-zahl">${hier}</h1><p>Im ${Tor.RUNDE[i + 1]} wartet Nummer ${t.g[i + 1].n}. Niveau unbekannt. Verlierst du, ist alles weg.</p>${wege(t.e, i)}`, ['ktorende:weiter', `Bleiben, um ${euro(Tor.preis(t.e, i + 1))}`], ['ktorende:geld', `Mit ${hier} gehen`], ecke);
    }
    const verloren = (e, ecke = '', a = 'ktorraus') => seite('aus', tuer(true), `<h1 role="status">Verloren.</h1><p>Dein Einsatz von ${euro(e)} ist weg. Dein Turnier geht ganz normal weiter.</p>`, [a, 'Zurück zum Turnier'], null, ecke);
    return { einladung, wartet, ende, verloren, gestalt };
  };
})(self);

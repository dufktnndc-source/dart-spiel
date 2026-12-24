// Online-Lobby: Bildschirme. Die Verbindung macht online.js, den Spielablauf app.js
(function (root) {
  root.OnlineUI = (X) => {
    const { esc, btn, I } = X;
    let code = '', note = '', old = null; // old = Lobby, in der dieses Gerät eben noch war
    Online.mem.get().then((v) => { if (v && v.value && v.value.me && Date.now() - v.t < 2 * 36e5 && (v.value.host ? Online.readRoom(v.value.room).code : Link.okCode(v.value.code))) old = v.value; });
    const fromLink = () => { const m = /^#lobby=(\d{6})$/.exec(location.hash); return m ? m[1] : ''; };
    const spaced = (c) => c.replace(/(\d{3})(?=\d)/, '$1 ');
    const W = { raus: 'Du wurdest aus der Lobby entfernt.', zu: 'Die Lobby wurde geschlossen.', laeuft: 'Dort läuft schon ein Spiel. Lass dich zur nächsten Runde einladen.', alt: 'Ihr habt verschiedene Versionen der App. Ladet beide die Seite neu.', voll: 'Die Lobby ist voll. Ich versuche es weiter.', code: 'Diesen Code gibt es gerade nicht. Stimmt er? Ich versuche es weiter.' };
    const rules = (r) => [r.start, ...(r.in === 'single' ? [] : [X.IN[r.in]]), X.OUT[r.out], ...(r.sets > 1 ? [r.sets + ' Sätze'] : []), r.legs + (r.legs === 1 ? ' Leg' : ' Legs')];

    const tabs = (on) => `<div class="seg tabs"><button data-a="go:friends" aria-pressed="${on === 'hier'}">Hier an der Scheibe</button><button data-a="online" aria-pressed="${on === 'online'}">Online</button></div>`;

    // ---------- Einstieg ----------
    function entry() {
      return `<div class="scr friends online"><header>${btn('go:home', 'Zurück', I.back)}<h1 class="t3">Mit Freunden</h1></header>${tabs('online')}
        <div class="list"><section class="box"><h2>Jeder an seiner eigenen Scheibe</h2><p class="sub">Einer erstellt die Lobby und schickt den anderen den Code. Bis zu vier können mitspielen, ganz ohne Konto.</p>
          <label>Dein Name<input id="oname" maxlength="14" autocomplete="off" autocapitalize="words" value="${esc(X.P.name)}" placeholder="So sehen dich die anderen"></label><p class="warnung" role="status" id="onote">${note}</p>
          <button class="big" data-a="ohost">Lobby erstellen</button></section>
        <section class="box"><h2>Du hast einen Code?</h2><form id="oform"><input id="ocode" aria-label="Code der Lobby" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" enterkeyhint="go" value="${spaced(code)}"><button class="big line">Beitreten</button></form></section>
        ${old ? '<button class="card tipp" data-a="oback"><span><b>Zurück in die letzte Lobby</b><small>Du warst eben noch dabei</small></span></button>' : ''}</div></div>`;
    }

    // ---------- Lobby ----------
    function lobby() {
      const O = X.O;
      if (!O) return entry();
      const r = O.room;
      if (!r || !r.players.length || (!O.host && !O.net.up && !r.game && r.phase === 'lobby' && O.net.wrong)) {
        return `<div class="scr connect">${btn('oleave', 'Zurück', I.back, 'back')}<div class="wait"></div><h1 class="t2" role="status">Verbinde mit der Lobby</h1><p class="sub">${W[O.net.wrong] || (O.net.tries > 2 ? 'Das dauert länger als sonst. Manche WLANs sperren direkte Verbindungen, zum Beispiel in Schulen oder Hotels. Mit mobilen Daten klappt es dann oft.' : `Code ${spaced(O.code || '')}`)}</p></div>`;
      }
      const n = r.players.filter((p) => p.on).length, played = r.players.some((p) => p.wins), hostName = (r.players.find((p) => p.pid === r.host) || {}).name || 'der Gastgeber';
      const rows = r.players.map((p) => { const own = p.pid === O.me.pid; return `<div class="platz ${p.on ? '' : 'off'}"><button data-a="${own ? 'oname' : ''}" ${own ? '' : 'disabled'}><i class="punkt"></i><span>${esc(p.name)}<small>${own ? 'Das bist du, antippen zum Ändern' : p.on ? (p.pid === r.host ? 'hat die Lobby erstellt' : 'ist bereit') : 'gerade nicht verbunden'}${p.cam ? ', mit Live-Bild' : ''}</small></span>${played ? `<b aria-label="${p.wins} gewonnen">${p.wins}</b>` : ''}</button>${O.host && !own ? btn('okick:' + p.pid, esc(p.name) + ' entfernen', I.x) : ''}</div>`; });
      for (let i = r.players.length; i < Math.max(2, Math.min(4, r.players.length + 1)); i++) rows.push('<div class="platz leer"><span>Freier Platz</span></div>');
      return `<div class="scr friends lobby"><header>${btn('oask', 'Lobby verlassen', I.back)}<h1 class="t3">Lobby</h1></header><div class="list">
        <section class="box codebox"><p class="sub">Schick deinen Freunden diesen Code:</p><b class="codeview" aria-label="Code ${[...r.code].join(' ')}">${O.host && !O.net.up ? '··· ···' : spaced(r.code)}</b>${O.host && !O.net.up && O.net.tries ? '<p class="warnung">Der Vermittlungsdienst ist gerade nicht erreichbar. Ich versuche es weiter.</p>' : !O.host && !O.net.up ? '<p class="warnung">Verbindung weg, ich versuche es weiter.</p>' : ''}<button class="big line" data-a="oshare">${I.share} Einladen</button></section>
        <section class="box"><h2>${played ? 'Spieler und Siege' : 'Spieler'}</h2><div class="plaetze">${rows.join('')}</div></section>
        <section class="box"><h2>Spiel</h2><div class="pills">${rules(r.rules).map((t) => (O.host ? `<button data-a="orules">${t}</button>` : `<span>${t}</span>`)).join('')}</div>
          <button class="schalter" data-a="olive" role="switch" aria-checked="${X.P.live}"><span>Meine Scheibe live zeigen<small>Die anderen sehen, wie deine Darts stecken. Nur die Scheibe, nicht den Raum, ohne Ton.</small></span><i></i></button></section></div>
        <footer>${O.host ? `<button class="big" data-a="ostart" ${n < 2 ? 'disabled' : ''}>${n < 2 ? 'Warte auf Mitspieler' : 'Spiel starten'}</button>` : `<p class="sub" role="status">${esc(hostName)} startet das Spiel.</p>`}</footer></div>`;
    }

    // ---------- Verbinden ----------
    const pid = () => { try { let v = localStorage.getItem('dart-pid'); if (!/^[\w-]{6,40}$/.test(v || '')) { v = Online.newId(); localStorage.setItem('dart-pid', v); } return v; } catch { return Online.newId(); } };
    function me() {
      const el = document.getElementById('oname'), n = (el ? el.value : X.P.name).trim();
      if (!n || n.toLowerCase() === 'du') { note = n ? 'Nimm einen Namen, den die anderen erkennen.' : 'Trag zuerst deinen Namen ein.'; X.render(); const e = document.getElementById('oname'); if (e) e.focus(); return null; }
      note = ''; X.P.name = n; X.keepP();
      return { pid: pid(), name: n, cam: X.P.live };
    }
    function enter(o) { X.O = o; old = null; X.go('lobby'); if (o.host) X.onRoom('raum'); }
    const tell = (what) => X.onRoom(what);
    function join(c) {
      if (!Link.okCode(c)) { note = 'Der Code hat sechs Ziffern.'; code = c.slice(0, 6); return X.render(); }
      code = c;
      const m = me();
      if (m) enter(Online.guest(c, m, tell));
    }
    async function share() {
      const url = location.origin + location.pathname + '#lobby=' + X.O.room.code, text = `Spiel mit mir Darts! Öffne den Link oder gib den Code ${spaced(X.O.room.code)} ein:`;
      if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      let ok = false;
      try { await navigator.clipboard.writeText(url); ok = true; } catch { /* ohne Erlaubnis bleibt der Link zum Abschreiben */ }
      X.open({ draw: () => `<div class="in">${X.X}<h2>${ok ? 'Link kopiert' : 'Link zur Lobby'}</h2><p>${ok ? 'Füg ihn in einer Nachricht an deine Freunde ein.' : 'Schick diesen Link deinen Freunden:'}</p><p class="link2">${esc(url)}</p><button class="big" data-a="close">Fertig</button></div>` });
    }
    function openRules() {
      const o = { ...X.O.room.rules }, act = X.change(o, () => { X.O.rules(o); });
      X.open({ act, draw: () => `<div class="in">${X.X}<h2>Spiel</h2>${X.ruleFields(o)}${X.matchFields(o)}${X.seg('Wer beginnt', 'first', o.first, [['reihe', 'Der Erste'], ['zufall', 'Zufall']])}<button class="big" data-a="close">Fertig</button></div>`, end: () => { X.P.online = { ...o }; X.keepP(); } });
    }
    function openName() {
      let n = X.P.name;
      X.open({ draw: () => `<form>${X.X}<h2>Dein Name</h2><input aria-label="Name" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${esc(n)}"><button class="big">Fertig</button></form>`, input: (t) => { n = t; }, end: () => { n = n.trim(); if (!n || n.toLowerCase() === 'du' || !X.O) return; X.P.name = n; X.keepP(); X.O.name(n, X.P.live); } });
    }
    const ask = () => {
      if (!X.O) return X.go('online');
      const h = X.O.host, run = X.O.room && X.O.room.phase === 'spiel';
      X.open({ draw: () => `<div class="in">${X.X}<h2>${run ? 'Runde verlassen?' : 'Lobby verlassen?'}</h2><p>${h ? 'Du hast die Lobby erstellt. Gehst du, ist sie für alle zu.' : run ? 'Die anderen spielen ohne dich weiter.' : 'Mit dem Code kommst du wieder hinein, solange sie offen ist.'}</p><div class="pair"><button class="big line" data-a="close">Bleiben</button><button class="big" data-a="oleave">Verlassen</button></div></div>` });
    };

    X.app.addEventListener('submit', (e) => { if (e.target.id === 'oform') { e.preventDefault(); join(document.getElementById('ocode').value.replace(/\D/g, '')); } });
    X.app.addEventListener('input', (e) => { if (e.target.id === 'oname') X.P.name = e.target.value.trim(); if (e.target.id === 'ocode') code = e.target.value.replace(/\D/g, '').slice(0, 6); });

    return {
      tabs, W,
      views: { online: entry, lobby },
      get invited() { return fromLink(); },
      get old() { return old; },
      openInvite() { code = fromLink(); history.replaceState(null, '', location.pathname + location.search); X.go('online'); },
      ask,
      actions: {
        online: () => X.go(X.O ? 'lobby' : 'online'),
        ohost: () => { const m = me(); if (m) enter(Online.host(m, X.P.online, null, tell)); },
        oback: () => { const v = old; if (!v) return; const m = { ...v.me, cam: X.P.live }; if (v.host) { const raw = v.room, room = { ...Online.readRoom(raw), raus: raw.raus }; if (room.game && raw.game.won) room.game.won = raw.game.won; const p = room.players.find((q) => q.pid === m.pid); if (p) p.cam = m.cam; enter(Online.host(m, room.rules, room, tell)); } else enter(Online.guest(v.code, m, tell)); },
        oforget: () => { old = null; Online.mem.set(null); X.go('home'); },
        oshare: share, orules: openRules, oname: openName, oask: ask,
        olive: () => { X.P.live = !X.P.live; X.keepP(); X.O.name(X.P.name, X.P.live); X.render(); },
        okick: (id) => X.O.kick(id),
        oskip: (id) => X.O.skip(id),
        ostart: () => X.O.start(),
        oagain: () => { X.O.start(); },
        olobby: () => { X.O.lobby(); },
        oleave: () => { X.close(); X.leaveOnline(); },
      },
    };
  };
})(self);

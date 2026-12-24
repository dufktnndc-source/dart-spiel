// Verbindung zwischen filmendem Handy und Scoreboard: direkt von Gerät zu Gerät (WebRTC, Bibliothek PeerJS).
// Der Vermittlungsdienst bringt die beiden über einen sechsstelligen Code zusammen. Übertragen werden die Felder,
// kleine Bilder der Scheibe nur, wenn das Scoreboard sie für das Live-Bild einer Online-Runde anfordert.
// Das Handy schickt immer seinen ganzen aktuellen Stand; geht eine Nachricht verloren, gilt einfach die nächste.
(function (root) {
  const obj = (v) => (v && typeof v === 'object' ? v : {});
  const word = (v) => (typeof v === 'string' && /^[\w-]{1,40}$/.test(v) ? v : null);
  const spot = (p) => (Array.isArray(p) && p.length === 2 && p.every((v) => Number.isInteger(v) && Math.abs(v) < 300) ? p : null);
  const BEAT = 2000, LOST = 7000; // Lebenszeichen alle 2 s, nach 7 s Stille gilt das andere Gerät als getrennt
  // Nur Server von PeerJS, keine von Google. Mit root.DART_PEER lässt sich ein eigener Vermittler eintragen.
  const OPTIONS = { debug: 0, config: { iceServers: [{ urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }] }, ...(root.DART_PEER || {}) };
  const idOf = (code) => 'dartspiel-' + code;
  const memo = {
    get(k) { try { return sessionStorage.getItem('dart-' + k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem('dart-' + k, v); } catch { /* privater Modus */ } },
  };
  const okCode = (c) => /^\d{6}$/.test(c || '');
  const newCode = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));

  // Nur Erwartetes durchlassen
  function readCam(q) {
    q = obj(q);
    return {
      status: ['laden', 'suchen', 'ok', 'fehler'].includes(q.status) ? q.status : 'laden', cid: word(q.cid), rid: word(q.rid),
      darts: (Array.isArray(q.darts) ? q.darts : []).slice(0, 3).map(obj)
        .filter((d) => Number.isInteger(d.i) && Rules.isField(d.f)).map((d) => ({ i: d.i, f: d.f, s: d.s ? 1 : 0, p: spot(d.p) })),
    };
  }

  // Seite des Scoreboards. tell({off, code, cam}): cam = Stand des Handys oder null
  // onPic(bild) bekommt die kleinen Bilder, solange picture(true) gilt
  function board(tell, onPic) {
    let want = false, piece = null, peer = null, conn = null, who = null, cam = null, seen = 0, ended = false, up = false, shots = [], code = memo.get('code'), kept = okCode(code), tries = 0, t = 0;
    const show = () => { if (!ended) tell({ off: !up && tries > 2 && !cam, code: up ? code : '', cam }); };
    const drop = () => { const c = conn; conn = null; if (c) c.close(); if (cam) { cam = null; show(); } };
    function take(c) {
      c.on('data', (m) => {
        m = obj(m);
        const id = word(m.id);
        if (ended || !id) return;
        // Nur ein Handy zur selben Zeit. Dasselbe darf jederzeit neu verbinden, etwa nach einer Pause.
        if (c !== conn) { if (conn && who !== id) { c.send({ full: 1 }); setTimeout(() => c.close(), 500); return; } const old = conn; conn = c; who = id; if (old) old.close(); }
        seen = Date.now();
        if (m.b) { // Bild in Stücken: [Nummer, Stück, Anzahl, Text]
          const [k, i, n, s] = Array.isArray(m.b) ? m.b : [];
          if (!want || typeof s !== 'string' || !(n > 0 && n < 9)) return;
          if (i === 0) piece = { k, l: [] };
          if (piece && piece.k === k && piece.l.length === i) { piece.l.push(s); if (piece.l.length === n) { const b = piece.l.join(''); piece = null; if (onPic) onPic(b); } }
          return;
        }
        const was = JSON.stringify(cam);
        cam = readCam(m);
        c.send({ hi: 1, fix: shots, pic: want ? 1 : 0 });
        if (JSON.stringify(cam) !== was) show();
      });
      c.on('close', () => { if (c === conn) drop(); });
      c.on('error', () => { if (c === conn) drop(); });
    }
    function open() {
      if (ended) return;
      if (!okCode(code)) code = newCode();
      const p = peer = new root.Peer(idOf(code), OPTIONS);
      p.on('open', () => { if (p !== peer) return; up = true; tries = 0; memo.set('code', code); show(); });
      p.on('connection', take);
      p.on('disconnected', () => { if (p === peer) again(); }); // eine stehende Verbindung zum Handy läuft trotzdem weiter
      p.on('error', (e) => {
        if (p !== peer || e.type !== 'unavailable-id') return;
        // Nach dem Neuladen ist der eigene Code kurz noch belegt. Sonst hat ihn jemand anders.
        if (!kept || tries > 4) { code = ''; kept = false; }
        again(true);
      });
    }
    function again(anew) {
      if (ended) return;
      up = false; tries++; show();
      clearTimeout(t);
      t = setTimeout(() => {
        if (ended) return;
        if (anew || peer.destroyed) { peer.destroy(); open(); } else if (peer.disconnected) peer.reconnect();
      }, Math.min(10000, 1000 * tries));
    }
    const beat = setInterval(() => { if (cam && Date.now() - seen > LOST) drop(); }, 1000);
    open();
    return {
      // Welche Felder am Ende gezählt wurden, für ein Handy, das Bilder sammelt. Die letzten sechs gehen immer mit.
      shot(f) { shots.push(f); while (shots.length > 6) shots.shift(); if (conn && conn.open) conn.send({ hi: 1, fix: shots, pic: want ? 1 : 0 }); },
      picture(on) { if (want === !!on) return; want = !!on; if (conn && conn.open) conn.send({ hi: 1, fix: shots, pic: want ? 1 : 0 }); },
      close() { ended = true; clearInterval(beat); clearTimeout(t); if (conn) conn.close(); if (peer) peer.destroy(); },
    };
  }

  // Seite des Handys. tell({off, joined, wrong}): wrong = 'code' (gibt es nicht) oder 'voll' (ein anderes Handy filmt schon)
  // onShot({rid, soll, korr}) je Aufnahme oder Korrektur genau einmal
  function camera(code, tell, onShot, onWant) {
    let nr = 0;
    const done = new Set();
    const id = memo.get('id') || Math.random().toString(36).slice(2, 12);
    memo.set('id', id); memo.set('zu', code);
    let peer = null, conn = null, last = null, seen = 0, ended = false, joined = false, wrong = '', fails = 0, t = 0;
    const show = () => { if (!ended) tell({ off: fails > 2 && !joined && !wrong, joined, wrong }); };
    const send = () => { if (conn && conn.open) conn.send({ id, ...last }); };
    const state = (j, w) => { if (j !== joined || w !== wrong) { joined = j; wrong = w; show(); } };
    function call() {
      if (ended || !peer || !peer.open) return;
      const c = conn = peer.connect(idOf(code), { reliable: true, serialization: 'json' });
      seen = Date.now();
      c.on('open', () => { if (c === conn) send(); });
      c.on('data', (m) => {
        if (c !== conn) return;
        m = obj(m); seen = Date.now();
        if (m.full) { state(false, 'voll'); conn = null; c.close(); later(6000); } else if (m.hi) {
          fails = 0; state(true, '');
          if (onWant) onWant(!!m.pic);
          for (const f of (Array.isArray(m.fix) ? m.fix.slice(-6) : []).map(obj)) {
            if (!word(f.k) || !word(f.rid) || done.has(f.k)) continue;
            done.add(f.k);
            onShot({ rid: f.rid, soll: (Array.isArray(f.soll) ? f.soll : []).filter(Rules.isField).slice(0, 3), korr: f.korr ? 1 : 0 });
          }
        }
      });
      const over = () => { if (c === conn) { conn = null; state(false, wrong); later(); } };
      c.on('close', over); c.on('error', over);
    }
    function open() {
      const p = peer = new root.Peer(OPTIONS);
      p.on('open', () => { if (p === peer && !conn) call(); });
      p.on('disconnected', () => { if (p === peer && !joined) later(); });
      p.on('error', (e) => {
        if (p !== peer) return;
        if (e.type === 'peer-unavailable') { const c = conn; conn = null; if (c) c.close(); state(false, 'code'); later(4000); }
      });
    }
    function later(ms) {
      if (ended) return;
      fails++; show();
      clearTimeout(t);
      t = setTimeout(() => {
        if (ended || (conn && joined)) return;
        if (!peer || peer.destroyed) open();
        else if (peer.disconnected) { peer.destroy(); open(); } else call();
      }, ms || Math.min(8000, 1000 * fails));
    }
    const beat = setInterval(() => {
      send();
      if (conn && Date.now() - seen > (joined ? LOST : 15000)) { const c = conn; conn = null; c.close(); state(false, wrong); later(); }
    }, BEAT);
    open();
    return {
      picture(b) {
        if (!conn || !conn.open || !joined || (conn.dataChannel && conn.dataChannel.bufferedAmount > 60000)) return;
        const n = Math.ceil(b.length / 12000);
        nr++;
        for (let i = 0; i < n && n < 9; i++) conn.send({ id, b: [nr, i, n, b.slice(i * 12000, (i + 1) * 12000)] });
      },
      send(s) { last = { status: s.status, cid: s.cid, rid: s.rid, darts: s.darts }; send(); },
      close() { ended = true; clearInterval(beat); clearTimeout(t); if (conn) conn.close(); if (peer) peer.destroy(); },
    };
  }

  root.Link = { OPTIONS, board, camera, readCam, okCode, lastCode: () => memo.get('zu') || '' };
})(self);

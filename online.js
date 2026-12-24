// Online-Lobby: bis zu vier Leute, jeder an der eigenen Scheibe. Verbunden direkt von Gerät zu Gerät (WebRTC, PeerJS).
// Wer die Lobby erstellt, hält den Spielstand. Alle anderen schicken ihre Aufnahmen dorthin und bekommen immer den ganzen Stand zurück,
// geht etwas verloren, gilt einfach die nächste Nachricht. Kein Konto, keine öffentliche Liste: Rein kommt nur, wer den Code hat.
(function (root) {
  const VERSION = 1, BEAT = 2000, LOST = 8000, MAX = 4, PIECE = 12000;
  const Rules = root.Rules;
  const obj = (v) => (v && typeof v === 'object' ? v : {});
  const word = (v) => (typeof v === 'string' && /^[\w-]{1,40}$/.test(v) ? v : null);
  const nameOf = (v) => { const n = typeof v === 'string' ? v.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, 16) : ''; return n && n.toLowerCase() !== 'du' ? n : 'Gast'; }; // „Du“ gilt in der App für einen selbst
  const whole = (n, a, b, d) => (Number.isInteger(n) && n >= a && n <= b ? n : d);
  const idOf = (code) => 'dartspiel-lobby-' + code;
  const visitOk = (x) => typeof x === 'string' && x.length < 16 && (x === '' || (x.split(' ').length <= 3 && x.split(' ').every(Rules.isField)));
  const picOk = (b) => typeof b === 'string' && b.length < 90000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(b);
  const STARTS = [101, 170, 201, 301, 501, 701, 1001], HOW = ['single', 'double', 'master'];
  const rulesOf = (r) => { r = obj(r); return { start: STARTS.includes(r.start) ? r.start : 501, in: HOW.includes(r.in) ? r.in : 'single', out: HOW.includes(r.out) ? r.out : 'double', legs: whole(r.legs, 1, 11, 2), sets: whole(r.sets, 1, 7, 1), first: r.first === 'zufall' ? 'zufall' : 'reihe' }; };
  const liveOf = (l) => { l = obj(l); return { g: word(l.g), at: whole(l.at, 0, 1e5, -1), d: (Array.isArray(l.d) ? l.d : []).slice(0, 3).map(obj).filter((d) => Rules.isField(d.f)).map((d) => ({ i: whole(d.i, 0, 1e6, 0), f: d.f, p: Array.isArray(d.p) && d.p.length === 2 && d.p.every((v) => Number.isFinite(v) && Math.abs(v) < 300) ? d.p : null })) }; };

  // Lange Nachrichten in Stücken schicken, der Datenkanal nimmt nur kleine
  function pipe(conn, got) {
    let k = 0, inn = null;
    conn.on('data', (m) => {
      m = obj(m);
      if (typeof m.s !== 'string' || !Number.isInteger(m.k)) return;
      if (m.i === 0) inn = { k: m.k, n: whole(m.n, 1, 400, 1), l: [] };
      if (!inn || inn.k !== m.k || inn.l.length !== m.i) return;
      inn.l.push(m.s);
      if (inn.l.length < inn.n) return;
      const s = inn.l.join('');
      inn = null;
      try { got(obj(JSON.parse(s))); } catch (e) { if (!(e instanceof SyntaxError)) throw e; }
    });
    return (o) => {
      if (!conn.open) return false;
      const s = JSON.stringify(o), n = Math.ceil(s.length / PIECE);
      k++;
      for (let i = 0; i < n; i++) conn.send({ k, i, n, s: s.slice(i * PIECE, (i + 1) * PIECE) });
      return true;
    };
  }
  const slow = (conn) => { const c = conn && conn.dataChannel; return !c || c.bufferedAmount > 60000; }; // dann lieber ein Bild auslassen

  const mem = root.Store.keep('lobby'); // damit ein Neuladen nicht aus dem Spiel wirft
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => (b % 36).toString(36)).join('');
  const newCode = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));

  // Raum prüfen, der vom Gastgeber kommt
  function readRoom(q) {
    q = obj(q);
    const players = (Array.isArray(q.players) ? q.players : []).slice(0, MAX).map(obj).filter((p) => word(p.pid)).map((p) => ({ pid: p.pid, name: nameOf(p.name), on: !!p.on, weg: !!p.weg, cam: !!p.cam, wins: whole(p.wins, 0, 1e4, 0) }));
    const g = obj(q.game), cfg = obj(g.cfg), ids = (Array.isArray(cfg.players) ? cfg.players : []).slice(0, MAX).map(obj);
    const game = word(g.id) && ids.length > 1 && Array.isArray(g.visits) && g.visits.length < 20000 && g.visits.every(visitOk) ? { id: g.id, visits: g.visits, cfg: { legs: whole(cfg.legs, 1, 11, 1), sets: whole(cfg.sets, 1, 7, 1), players: ids.map((p) => ({ name: nameOf(p.name), pid: word(p.pid) || '', ...(({ start, in: i, out }) => ({ start, in: i, out }))(rulesOf(p)) })) } } : null;
    return { code: word(q.code) || '', host: word(q.host) || '', rules: rulesOf(q.rules), phase: ['lobby', 'spiel', 'ende'].includes(q.phase) ? q.phase : 'lobby', why: typeof q.why === 'string' ? nameOf(q.why) : '', players, game };
  }

  // ---------- Gemeinsame Hülle ----------
  // tell(was): 'raum' | 'live' | 'bild' | 'netz'. O.room, O.live, O.net lesen
  function base(me, tell) {
    return { me, room: null, live: null, net: { up: false, tries: 0, wrong: '' }, tell, ended: false };
  }

  // ---------- Gastgeber ----------
  function host(me, rules, old, tell) {
    const O = base(me, tell), conns = new Map(), seen = new Map();
    const room = O.room = old || { code: newCode(), host: me.pid, rules: rulesOf(rules), phase: 'lobby', why: '', players: [{ pid: me.pid, name: nameOf(me.name), on: true, weg: false, cam: !!me.cam, wins: 0 }], game: null };
    O.host = true;
    let peer = null, t = 0, ran = !!old;
    const all = (o, not) => { for (const [pid, c] of conns) if (pid !== not) c.send(o); };
    const keep = () => mem.set({ host: true, room, me });
    const push = () => { keep(); all({ t: 'raum', room }); tell('raum'); };
    const P = (pid) => room.players.find((p) => p.pid === pid);
    const turnOf = () => { const g = room.game, s = g && Rules.replay(g.cfg, g.visits); return s && s.winner === null ? g.cfg.players[s.turn].pid : null; };
    const active = () => room.players.filter((p) => !p.weg && room.game.cfg.players.some((q) => q.pid === p.pid));

    // Wer weg ist, setzt aus. Bleibt nur einer übrig, ist das Spiel vorbei.
    function flow() {
      if (room.phase !== 'spiel') return;
      if (active().length < 2 && turnOf()) { room.phase = 'ende'; room.why = 'verlassen'; return; }
      for (let n = 0; n < 8; n++) { const pid = turnOf(), p = pid && P(pid); if (!pid || (p && !p.weg)) break; room.game.visits = [...room.game.visits, '']; O.live = null; }
      const g = room.game, s = Rules.replay(g.cfg, g.visits);
      if (s.winner !== null && g.won === undefined) { const w = P(g.cfg.players[s.winner].pid); g.won = g.cfg.players[s.winner].pid; if (w) w.wins++; }
      if (s.winner === null && g.won !== undefined) { const w = P(g.won); if (w) w.wins--; delete g.won; }
    }
    function act(pid, m) {
      const g = room.game;
      if (room.phase !== 'spiel' || !g || m.g !== g.id) return;
      const s = Rules.replay(g.cfg, g.visits);
      if (m.t === 'wurf') {
        if (!visitOk(m.x) || m.at !== g.visits.length || s.winner !== null || g.cfg.players[s.turn].pid !== pid) return;
        g.visits = [...g.visits, m.x]; O.live = null;
      } else if (m.t === 'neu') { // eigene Aufnahme ändern
        if (!visitOk(m.x) || !Number.isInteger(m.i) || m.i < 0 || m.i >= g.visits.length || g.cfg.players[Rules.replay(g.cfg, g.visits.slice(0, m.i)).turn].pid !== pid) return;
        g.visits = Rules.change(g.cfg, g.visits, m.i, m.x); O.live = null;
      } else if (m.t === 'zurueck') { // eigene letzte Aufnahme zurückholen
        const i = g.visits.length - 1;
        if (m.n !== g.visits.length || i < 0 || g.cfg.players[Rules.replay(g.cfg, g.visits.slice(0, i)).turn].pid !== pid) return;
        g.visits = g.visits.slice(0, i); O.live = null;
      } else return;
      flow(); push();
    }
    function live(pid, l) { if (!room.game || turnOf() !== pid || l.g !== room.game.id || l.at !== room.game.visits.length) return; O.live = { ...l, pid }; all({ t: 'live', live: O.live }, pid); tell('live'); }
    function pic(pid, b) { const p = P(pid); if (!picOk(b) || !p || !p.cam || turnOf() !== pid) return; for (const [id, c] of conns) if (id !== pid && !slow(c.conn)) c.send({ t: 'bild', pid, b }); if (pid !== me.pid) { O.pic = { pid, b }; tell('bild'); } }

    function take(conn) {
      let pid = null;
      const send = pipe(conn, (m) => {
        if (O.ended) return;
        if (m.t === 'hallo') {
          const id = word(m.pid);
          if (!id || id === me.pid) return;
          const no = (why) => { send({ t: 'nein', why }); setTimeout(() => conn.close(), 600); };
          if (m.v !== VERSION) return no('alt');
          let p = P(id);
          if (!p) {
            if (room.raus && room.raus.includes(id)) return no('raus');
            if (room.phase !== 'lobby') return no('laeuft');
            if (room.players.length >= MAX) return no('voll');
            room.players.push(p = { pid: id, name: '', on: true, weg: false, cam: false, wins: 0 });
          }
          const before = conns.get(id);
          pid = id; conns.set(id, { conn, send }); seen.set(id, Date.now());
          if (before && before.conn !== conn) before.conn.close();
          p.on = true; p.weg = false; p.name = unique(nameOf(m.name), id); p.cam = !!m.cam;
          push();
          if (O.live) send({ t: 'live', live: O.live });
          return;
        }
        if (!pid || conns.get(pid).conn !== conn) return;
        seen.set(pid, Date.now());
        if (m.t === 'da') send({ t: 'da', n: room.game ? room.game.visits.length : -1 });
        else if (m.t === 'ich') { const p = P(pid); if (p) { p.name = unique(nameOf(m.name), pid); p.cam = !!m.cam; push(); } }
        else if (m.t === 'live') live(pid, liveOf(m.live));
        else if (m.t === 'bild') pic(pid, m.b);
        else if (m.t === 'tschuess') away(pid, true);
        else act(pid, m);
      });
      const over = () => { if (pid && conns.get(pid) && conns.get(pid).conn === conn) { conns.delete(pid); off(pid); } };
      conn.on('close', over); conn.on('error', over);
    }
    const unique = (n, pid) => { let k = n, i = 2; while (room.players.some((p) => p.pid !== pid && p.name.toLowerCase() === k.toLowerCase())) k = n.slice(0, 14) + ' ' + i++; return k; };
    function off(pid) { const p = P(pid); if (!p || !p.on || O.ended) return; p.on = false; if (room.phase === 'lobby') setTimeout(() => { if (P(pid) && !P(pid).on && room.phase === 'lobby') { room.players = room.players.filter((q) => q.pid !== pid); push(); } }, 20000); push(); }
    function away(pid, bye) {
      const p = P(pid);
      if (!p || pid === me.pid) return;
      if (bye) { const c = conns.get(pid); conns.delete(pid); if (c) c.conn.close(); p.on = false; }
      if (room.phase === 'lobby') room.players = room.players.filter((q) => q.pid !== pid); else p.weg = true;
      flow(); push();
    }
    const net = () => tell('netz');
    function open() {
      if (O.ended) return;
      const p = peer = new root.Peer(idOf(room.code), root.Link.OPTIONS);
      p.on('open', () => { if (p !== peer) return; ran = true; O.net = { up: true, tries: 0, wrong: '' }; net(); push(); });
      p.on('connection', (c) => take(c));
      p.on('disconnected', () => { if (p === peer) again(); });
      p.on('error', (e) => { if (p !== peer || e.type !== 'unavailable-id') return; if (!ran) room.code = newCode(); again(true); });
    }
    function again(anew) {
      if (O.ended) return;
      O.net = { ...O.net, up: false, tries: O.net.tries + 1 }; net();
      clearTimeout(t);
      t = setTimeout(() => { if (O.ended) return; if (anew || peer.destroyed) { peer.destroy(); open(); } else if (peer.disconnected) peer.reconnect(); }, Math.min(8000, 1000 * O.net.tries));
    }
    const beat = setInterval(() => { for (const [pid, at] of seen) if (conns.has(pid) && Date.now() - at > LOST) { const c = conns.get(pid); conns.delete(pid); c.conn.close(); off(pid); } }, 1000);
    if (old) { for (const p of room.players) if (p.pid !== me.pid) p.on = false; }
    open(); keep();

    return Object.assign(O, {
      rules(r) { room.rules = rulesOf(r); push(); },
      name(n, cam) { const p = P(me.pid); me.name = n; me.cam = cam; p.name = unique(nameOf(n), me.pid); p.cam = !!cam; push(); },
      kick(pid) { const c = conns.get(pid); room.raus = [...(room.raus || []), pid]; if (c) c.send({ t: 'nein', why: 'raus' }); setTimeout(() => away(pid, true), 150); },
      skip(pid) { away(pid, false); },
      start() {
        const l = room.players.filter((p) => p.on);
        if (l.length < 2) return;
        room.players = l;
        const r = room.rules, prev = room.game ? room.game.cfg.players.map((p) => p.pid) : null;
        let order = l.map((p) => p.pid);
        if (prev && prev.length === order.length && prev.every((x) => order.includes(x))) order = [...prev.slice(1), prev[0]]; // Revanche: der Nächste beginnt
        else if (r.first === 'zufall') for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        for (const p of l) p.weg = false;
        room.game = { id: newId(), visits: [], cfg: { legs: r.legs, sets: r.sets, players: order.map((pid) => ({ name: P(pid).name, pid, start: r.start, in: r.in, out: r.out })) } };
        room.phase = 'spiel'; room.why = ''; O.live = null;
        push();
      },
      lobby() { room.phase = 'lobby'; room.players = room.players.filter((p) => p.on); room.why = ''; O.live = null; push(); },
      throw(at, x) { act(me.pid, { t: 'wurf', g: room.game.id, at, x }); },
      change(i, x) { act(me.pid, { t: 'neu', g: room.game.id, i, x }); },
      undo(n) { act(me.pid, { t: 'zurueck', g: room.game.id, n }); },
      show(l) { live(me.pid, liveOf(l)); },
      picture(b) { pic(me.pid, b); },
      leave() { all({ t: 'nein', why: 'zu' }); O.ended = true; clearInterval(beat); clearTimeout(t); mem.set(null); const p = peer; setTimeout(() => { for (const c of conns.values()) c.conn.close(); if (p) p.destroy(); }, 400); },
      stop() { O.ended = true; clearInterval(beat); clearTimeout(t); if (peer) peer.destroy(); },
    });
  }

  // ---------- Gast ----------
  function guest(code, me, tell) {
    const O = base(me, tell);
    O.host = false; O.code = code;
    let peer = null, conn = null, send = () => false, seen = 0, t = 0, fails = 0, open1 = null; // open1 = eigene Aufnahme, die der Gastgeber noch nicht bestätigt hat
    const net = (o) => { O.net = { ...O.net, ...o }; tell('netz'); };
    const mine = () => { const g = O.room && O.room.game; if (!open1 || !g || open1.g !== g.id) return; if (g.visits.length === open1.at) g.visits = [...g.visits, open1.x]; };
    mem.set({ host: false, code, me });
    function got(m) {
      seen = Date.now();
      if (m.t === 'raum') {
        const r = readRoom(m.room);
        if (!r.players.some((p) => p.pid === me.pid)) return;
        if (open1 && r.game && r.game.id === open1.g && r.game.visits.length > open1.at) open1 = null; else if (open1 && (!r.game || r.game.id !== open1.g || r.game.visits.length < open1.at)) open1 = null;
        O.room = r; mine(); fails = 0;
        O.net = { up: true, tries: 0, wrong: '' };
        tell('raum');
      } else if (m.t === 'live') { const l = liveOf(m.live), pid = word(obj(m.live).pid); if (pid && pid !== me.pid) { O.live = { ...l, pid }; tell('live'); } }
      else if (m.t === 'bild') { if (word(m.pid) && picOk(m.b)) { O.pic = { pid: m.pid, b: m.b }; tell('bild'); } }
      else if (m.t === 'da') { if (open1) send({ t: 'wurf', ...open1 }); }
      else if (m.t === 'nein') { const c = conn; conn = null; if (c) c.close(); O.ended = ['raus', 'zu', 'laeuft', 'alt'].includes(m.why); if (O.ended) stop(); net({ up: false, wrong: ['raus', 'zu', 'laeuft', 'alt', 'voll'].includes(m.why) ? m.why : 'zu' }); if (!O.ended) later(6000); }
    }
    function call() {
      if (O.ended || !peer || !peer.open) return;
      const c = conn = peer.connect(idOf(code), { reliable: true, serialization: 'json' });
      seen = Date.now();
      const s = pipe(c, (m) => { if (c === conn) got(m); });
      c.on('open', () => { if (c !== conn) return; send = s; s({ t: 'hallo', v: VERSION, pid: me.pid, name: me.name, cam: me.cam }); if (open1) s({ t: 'wurf', ...open1 }); });
      const over = () => { if (c === conn) { conn = null; net({ up: false }); later(); } };
      c.on('close', over); c.on('error', over);
    }
    function open() {
      const p = peer = new root.Peer(root.Link.OPTIONS);
      p.on('open', () => { if (p === peer && !conn) call(); });
      p.on('disconnected', () => { if (p === peer && !O.net.up) later(); });
      p.on('error', (e) => {
        if (p !== peer) return;
        if (e.type === 'peer-unavailable') { const c = conn; conn = null; if (c) c.close(); net({ up: false, wrong: O.room ? '' : 'code' }); later(4000); }
      });
    }
    function later(ms) {
      if (O.ended) return;
      fails++; net({ tries: fails });
      clearTimeout(t);
      t = setTimeout(() => { if (O.ended || (conn && O.net.up)) return; if (!peer || peer.destroyed) open(); else if (peer.disconnected) { peer.destroy(); open(); } else call(); }, ms || Math.min(6000, 1000 * fails));
    }
    const beat = setInterval(() => {
      send({ t: 'da' });
      if (conn && Date.now() - seen > (O.net.up ? LOST : 15000)) { const c = conn; conn = null; c.close(); net({ up: false }); later(); }
    }, BEAT);
    function stop() { O.ended = true; clearInterval(beat); clearTimeout(t); }
    open();
    const g = () => O.room && O.room.game;
    return Object.assign(O, {
      name(n, cam) { me.name = n; me.cam = cam; mem.set({ host: false, code, me }); send({ t: 'ich', name: n, cam }); },
      throw(at, x) { if (!g()) return; open1 = { g: g().id, at, x }; mine(); send({ t: 'wurf', ...open1 }); },
      change(i, x) { return send({ t: 'neu', g: g().id, i, x }); },
      undo(n) { open1 = null; return send({ t: 'zurueck', g: g().id, n }); },
      show(live) { send({ t: 'live', live }); },
      picture(b) { if (!slow(conn)) send({ t: 'bild', b }); },
      leave() { send({ t: 'tschuess' }); stop(); mem.set(null); const p = peer; setTimeout(() => { if (p) p.destroy(); }, 400); },
      stop() { stop(); if (peer) peer.destroy(); },
    });
  }

  root.Online = { host, guest, newId, nameOf, readRoom, rulesOf, visitOk, liveOf, picOk, mem, MAX };
})(self);

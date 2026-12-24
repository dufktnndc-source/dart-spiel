// Der Caller: aufgenommene Rufe. caller/rufe.mp3 enthält alle hintereinander, caller/rufe.json sagt, wo jeder liegt.
// Schlüssel: 'n 45' = Punktzahl, 'q 84' = You require eighty-four, sonst der Text selbst ('game on').
// Ohne Aufnahmen (RECORDED = false) oder wenn sich ein Ruf nicht abspielen lässt, spricht die englische Stimme des Geräts.
(function (root) {
  const S = root.speechSynthesis, Ctx = root.AudioContext || root.webkitAudioContext;
  const RECORDED = true; // false: ohne die Aufnahmen in caller/, nur mit der Gerätestimme
  let on = true, ctx = null, pack = null, tried = 0, index = null, bytes = null;
  let queue = [], busy = false, stop = null, big = -1;

  function load() {
    if (!RECORDED) return Promise.resolve();
    if (pack && (bytes || Date.now() - tried < 15000)) return pack;
    tried = Date.now();
    const get = (f, as) => fetch('caller/' + f).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r[as](); });
    pack = Promise.all([get('rufe.json', 'json'), get('rufe.mp3', 'arrayBuffer')]).then(([i, b]) => { index = i; bytes = b; }).catch((e) => console.warn('Caller:', e.message));
    return pack;
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Muss einmal beim Tippen laufen: Danach darf die Seite von selbst rufen
  function unlock() {
    if (RECORDED && Ctx && !ctx) {
      // Auf dem iPhone soll der Caller auch bei stummgeschaltetem Gerät zu hören sein
      try { if (/iPhone/.test(navigator.userAgent) && navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ältere Geräte */ }
      try { ctx = new Ctx(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    if (S && !unlock.done) { unlock.done = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; S.speak(u); }
  }
  // Nach einem Anruf oder App-Wechsel hält das Gerät den Ton an. Das nächste Tippen weckt ihn wieder.
  root.addEventListener('pointerup', () => { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); });

  const pick = (key) => { if (key !== 'n 180') return key; big = (big + 1) % 3; return key + 'abc'[big]; };

  async function clip(key) {
    if (!ctx) return null;
    if (!bytes) await Promise.race([load(), wait(2500)]);
    if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), wait(500)]);
    const at = index && index[pick(key)];
    if (!bytes || !at || ctx.state !== 'running') return null;
    const cut = bytes.slice(at[0], at[0] + at[1]);
    return new Promise((ok) => { const p = ctx.decodeAudioData(cut, ok, () => ok(null)); if (p && p.catch) p.catch(() => ok(null)); });
  }

  const play = (buf) => new Promise((done) => {
    const s = ctx.createBufferSource();
    const end = () => { clearTimeout(t); stop = null; done(); };
    const t = setTimeout(end, buf.duration * 1000 + 700); // falls das Gerät den Ton mittendrin anhält
    s.buffer = buf; s.connect(ctx.destination); s.onended = end;
    stop = () => { try { s.stop(); } catch (e) { /* lief nicht */ } end(); };
    s.start();
  });

  const words = (key) => (key[1] === ' ' ? (key[0] === 'q' ? 'You require ' : '') + key.slice(2) : key);
  const speak = (key) => new Promise((done) => {
    if (!S) return done();
    const u = new SpeechSynthesisUtterance(words(key)), v = S.getVoices().filter((x) => /^en/i.test(x.lang));
    const end = () => { clearTimeout(t); stop = null; done(); };
    const t = setTimeout(end, 6000);
    u.lang = 'en-GB'; u.voice = v.find((x) => /GB/i.test(x.lang)) || v[0] || null;
    u.onend = u.onerror = end;
    stop = () => { S.cancel(); end(); };
    root.Voice.held = u; // iOS vergisst sonst laufende Ansagen
    S.speak(u);
  });

  async function run() {
    if (busy) return;
    busy = true;
    while (queue.length) {
      const key = queue.shift(), buf = await clip(key).catch(() => null);
      if (!on) break;
      await (buf ? play(buf) : speak(key));
      await wait(180);
    }
    busy = false;
    if (on && queue.length) run();
  }

  root.Voice = {
    unlock, load,
    say(key) {
      if (!on || !key) return;
      queue.push(key);
      if (queue.length > 2) queue.shift(); // lieber einen alten Ruf auslassen als hinterherhinken
      run();
    },
    get on() { return on; },
    set on(v) { on = v; if (!v) { queue = []; if (stop) stop(); } },
  };
})(self);

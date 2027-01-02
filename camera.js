// Kamera und Erkennung. Meldet laufend den Stand der Scheibe:
// {status: 'aus'|'laden'|'suchen'|'ok'|'fehler', text, pct, rid, darts: [{i, f, s}]}
// p = Stelle auf der Scheibe in mm, rid = Nummer der Aufnahme (null = Scheibe leer), i = Nummer des Darts, s = 1: lange genug gesehen.
(function (root) {
  const { R, DART, polar, apply, calibrate, score, merge, camera, Round } = Board;
  const SURE = 0.2, SIZE = Engine.SIZE, BYTES = 17476461; // Laufzeit + Modell, für die Prozentanzeige
  const far = (a, b) => Math.hypot(a.mm[0] - b.mm[0], a.mm[1] - b.mm[1]);

  // Fasst Rounds zu nummerierten Aufnahmen zusammen
  class Watch {
    constructor(cid) { this.cid = cid; this.round = new Round(); this.n = 0; this.k = 0; this.rid = null; this.old = null; this.last = []; }
    push(darts, any, slow, now, cam) {
      let list = this.round.push(darts, any, slow, now, cam);
      if (list.length && !this.rid) {
        const o = this.old;
        // Kurz verdeckt statt gezogen: dieselben Darts stecken noch genau dort
        if (o && now - o.t < 6000 && list.every((d) => o.darts.some((q) => far(d, q) < 5))) {
          this.rid = o.rid;
          for (const q of o.darts) q.seen = list.some((d) => far(d, q) < 5);
          list = this.round.darts = o.darts;
        } else this.rid = this.cid + '-' + ++this.n;
      }
      if (!list.length && this.rid) { this.old = { rid: this.rid, t: now, darts: this.last }; this.rid = null; }
      for (const d of list) {
        if (!d.id) { d.id = ++this.k; d.from = now; }
        if (d.seen) d.to = now;
        // Stelle für die gezeichnete Scheibe: bleibt stehen, solange der Dart nur leicht zittert
        if (!d.at || Math.hypot(d.at[0] - d.mm[0], d.at[1] - d.mm[1]) > 5) d.at = d.mm.map(Math.round);
      }
      this.last = list.slice();
      return list;
    }
  }

  // rat = Aufbauhilfe: bekommt beim Suchen laufend den passenden Hinweis
  function create(stage, tell, rat = () => {}) {
    const g = stage.getContext('2d'), video = document.getElementById('video');
    const crop = document.createElement('canvas');
    crop.width = crop.height = SIZE;
    const cg = crop.getContext('2d', { willReadFrequently: true });
    const base = new URL('.', document.baseURI).href;
    const cid = Math.random().toString(36).slice(2, 7);
    const S = { status: 'aus', text: '', pct: 0, rid: null, darts: [] };
    let sent = '';
    const set = (o) => { Object.assign(S, o); const k = JSON.stringify(S); if (k !== sent) { sent = k; tell({ ...S, cid }); } };

    // ---------- Modell: im Worker, sonst direkt auf der Seite ----------
    let detect, loading;
    function viaWorker(onProgress) {
      return new Promise((ok, fail) => {
        const w = new Worker('worker.js'), open = new Map();
        let id = 0;
        const call = (m, t) => new Promise((res, rej) => { open.set(++id, { res, rej }); w.postMessage({ ...m, id }, t || []); });
        w.onerror = (e) => { e.preventDefault(); fail(new Error('Worker')); };
        w.onmessage = ({ data }) => {
          if (data.progress) return onProgress(data.progress);
          const o = open.get(data.id);
          open.delete(data.id);
          data.error ? o.rej(new Error(data.error)) : o.res(data.result);
        };
        call({ base }).then(() => ok((rgba) => call({ rgba: rgba.buffer }, [rgba.buffer])), (e) => { w.terminate(); fail(e); });
      });
    }
    function load() {
      return loading || (loading = (async () => {
        const prog = (n) => set({ pct: Math.min(99, Math.floor((100 * n) / BYTES)) });
        try { detect = await viaWorker(prog); }
        catch (e) { console.warn('Worker nicht nutzbar:', e.message); await Engine.load(base, prog); detect = Engine.run; }
        set({ pct: 100 });
      })().catch((e) => { loading = null; throw e; }));
    }

    // ---------- Ein Bild auswerten: box = quadratischer Ausschnitt {x, y, s} im Originalbild ----------
    async function look(src, box) {
      cg.fillStyle = '#000';
      cg.fillRect(0, 0, SIZE, SIZE);
      cg.imageSmoothingQuality = 'high';
      cg.drawImage(src, (-box.x * SIZE) / box.s, (-box.y * SIZE) / box.s, (src.W * SIZE) / box.s, (src.H * SIZE) / box.s);
      const hits = (await detect(cg.getImageData(0, 0, SIZE, SIZE).data)).map((h) => ({ ...h, x: box.x + (h.x * box.s) / SIZE, y: box.y + (h.y * box.s) / SIZE }));
      return { cal: calibrate(hits), hits, darts: hits.filter((h) => h.c === DART) };
    }
    const boxes = (w, h) => {
      const min = Math.min(w, h), max = Math.max(w, h), mid = (s) => ({ x: (w - s) / 2, y: (h - s) / 2, s });
      return [mid(min), mid(min * 0.65), mid(max), mid(min * 0.42)];
    };
    function boxFor(cal) {
      const p = [];
      for (let a = 0; a < 360; a += 15) p.push(apply(cal.inv, polar(R.edge, a)));
      const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const s = Math.max(x1 - x0, y1 - y0) * 1.04;
      return { x: (x0 + x1 - s) / 2, y: (y0 + y1 - s) / 2, s };
    }
    const SHIFT = [[0, 0, 1], [0.012, -0.008, 1.03], [-0.01, 0.011, 0.98], [0.007, 0.013, 1.05], [-0.013, -0.006, 1.01]];
    const shifted = (b, n) => {
      const [dx, dy, k] = SHIFT[n % SHIFT.length], s = b.s * k;
      return { x: b.x + (b.s - s) / 2 + dx * b.s, y: b.y + (b.s - s) / 2 + dy * b.s, s };
    };
    const engst = (w, h) => { const s = Math.min(w, h) * 0.24; return { x: (w - s) / 2, y: (h - s) / 2, s }; }; // nur für den Hinweis „Näher ran“
    const differs = (a, b) => Math.max(Math.abs(a.s - b.s), Math.abs(a.x + a.s / 2 - b.x - b.s / 2), Math.abs(a.y + a.s / 2 - b.y - b.s / 2)) > 0.05 * b.s;
    const toBoard = (cal, darts) => merge(darts
      .filter((d) => d.p >= SURE)
      .map((d) => ({ mm: apply(cal.H, [d.x, d.y]), p: d.p }))
      .filter((d) => Math.hypot(...d.mm) < 260))
      .slice(0, 6);

    // ---------- Livebild mit Gitter ----------
    const visible = () => stage.isConnected && stage.offsetParent !== null;
    function paint(src, view, cal, darts) {
      if (!visible()) return;
      const k = 900 / view.s;
      g.fillStyle = '#000';
      g.fillRect(0, 0, 900, 900);
      g.drawImage(src, -view.x * k, -view.y * k, src.W * k, src.H * k);
      if (!cal) return;
      const to = (mm) => { const [x, y] = apply(cal.inv, mm); return [(x - view.x) * k, (y - view.y) * k]; };
      g.strokeStyle = '#6ea0ffdd'; g.lineWidth = 2;
      g.beginPath();
      for (const r of [R.bull, R.outer, R.t1, R.t2, R.d1, R.d2])
        for (let a = 0; a <= 360; a += 4) { const [x, y] = to(polar(r, a)); a ? g.lineTo(x, y) : g.moveTo(x, y); }
      for (let a = 9; a < 360; a += 18) { g.moveTo(...to(polar(R.outer, a))); g.lineTo(...to(polar(R.d2, a))); }
      g.stroke();
      // Ring um die ganze Scheibe: Sie ist erkannt
      g.strokeStyle = gruen > performance.now() ? '#39d98a' : '#5b7cff'; g.lineWidth = gruen > performance.now() ? 14 : 9; g.beginPath();
      for (let a = 0; a <= 360; a += 4) { const [x, y] = to(polar(R.edge + 4, a)); a ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '600 44px Outfit,sans-serif';
      for (const d of darts) {
        const [x, y] = to(d.mm), t = score(d.mm).name, w = g.measureText(t).width + 32;
        g.strokeStyle = '#fff'; g.lineWidth = 5;
        g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke();
        const X = Math.min(Math.max(x, w / 2 + 8), 892 - w / 2), Y = y > 120 ? y - 58 : y + 58;
        g.fillStyle = '#1838d6'; g.beginPath(); g.roundRect ? g.roundRect(X - w / 2, Y - 30, w, 60, 30) : g.rect(X - w / 2, Y - 30, w, 60); g.fill();
        g.fillStyle = '#fff'; g.fillText(t, X, Y + 3);
      }
    }

    // ---------- Bilder zum Sammeln ----------
    // Nur wenn das Sammeln an ist: Von jeder Aufnahme bleiben die letzten guten Bilder vor dem Ziehen kurz im Arbeitsspeicher.
    const pics = new Map(), slots = [];
    const fresh = () => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d') }; };
    function hold(rid, darts, inv, now) {
      if (!root.Sammeln.an) { slots.length = 0; pics.clear(); return; }
      const seen = darts.filter((d) => d.seen).length, a = slots[0];
      if (a && a.rid === rid) {
        if (now - a.t < 1200 && seen <= a.seen) return;
        if (darts.length <= a.n && seen < a.seen) return; // Hand oder gezogener Dart: altes Bild ist besser
      }
      const s = slots.length < 4 ? fresh() : slots.pop();
      if (s.c.width !== shot.W || s.c.height !== shot.H) { s.c.width = shot.W; s.c.height = shot.H; }
      s.x.drawImage(shot, 0, 0);
      Object.assign(s, { rid, t: now, n: darts.length, seen, inv, app: rows(darts, inv) });
      slots.unshift(s);
    }
    const rows = (darts, inv) => darts.map((d) => { const [x, y] = apply(inv, d.mm); return { i: d.id, f: score(d.mm).name, x: x / shot.W, y: y / shot.H, verdeckt: !d.seen }; });
    // Nach dem Ziehen ein etwas älteres Bild nehmen: auf dem letzten ist oft schon die Hand
    function best(rid, pulled) {
      const mine = slots.filter((s) => s.rid === rid), a = mine[0];
      return (pulled && mine.filter((s) => s.n === a.n && s.seen >= a.seen).find((s) => a.t - s.t > 1800)) || a;
    }
    function encode(rid, pulled) {
      if (!rid || pics.has(rid)) return;
      const s = best(rid, pulled);
      if (!s) return;
      const info = { w: s.c.width, h: s.c.height, inv: s.inv, app: s.app };
      pics.set(rid, new Promise((r) => s.c.toBlob((blob) => r({ blob, info }), 'image/jpeg', 0.92)));
      while (pics.size > 14) pics.delete(pics.keys().next().value);
    }
    // Bild und Angaben zu einer Aufnahme, auch wenn sie noch steckt
    function picture(rid) { encode(rid); return pics.get(rid) || Promise.resolve(null); }

    // ---------- Kleines Live-Bild: nur der Ausschnitt mit der Scheibe, nie der ganze Raum ----------
    let tiny = null;
    function thumb() {
      if (!st.box || !st.cal || !shot.W) return null;
      if (!tiny) { tiny = document.createElement('canvas'); tiny.width = tiny.height = 340; }
      const x = tiny.getContext('2d'), k = 340 / st.box.s;
      x.fillStyle = '#000'; x.fillRect(0, 0, 340, 340); x.imageSmoothingQuality = 'high';
      x.drawImage(shot, -st.box.x * k, -st.box.y * k, shot.W * k, shot.H * k);
      // alles außerhalb der Scheibe schwärzen
      x.globalCompositeOperation = 'destination-in';
      x.beginPath();
      for (let a = 0; a < 360; a += 6) { const [px, py] = apply(st.cal.inv, polar(R.edge + 4, a)); x.lineTo((px - st.box.x) * k, (py - st.box.y) * k); }
      x.fill();
      x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#070c2b'; x.fillRect(0, 0, 340, 340);
      x.globalCompositeOperation = 'source-over';
      return tiny.toDataURL('image/jpeg', 0.6);
    }

    // ---------- Kamera ----------
    let stream, live = 0, lock, camId, cams = [], wanted = false;
    const st = { box: null, cal: null, miss: 0, tries: 0 };
    const such = new Hilfe.Sucher(), grau = document.createElement('canvas');
    grau.width = grau.height = Hilfe.N;
    const gg = grau.getContext('2d', { willReadFrequently: true });
    let gruen = 0;
    let watch = new Watch(cid);
    const shot = document.createElement('canvas'), sg = shot.getContext('2d');
    const frame = () => { video.W = video.videoWidth; video.H = video.videoHeight; return video; };
    const awake = async () => { try { lock = await navigator.wakeLock.request('screen'); } catch { /* Bildschirm bleibt dann nicht von selbst an */ } };

    async function start(id) {
      halt();
      wanted = true;
      const run = ++live;
      set({ status: 'laden', text: '', rid: watch.rid });
      try {
        const got = await navigator.mediaDevices.getUserMedia({
          video: { ...(id ? { deviceId: { exact: id } } : { facingMode: { ideal: 'environment' } }), width: { ideal: 1920 }, height: { ideal: 1080 } },
        });
        if (run !== live) return got.getTracks().forEach((t) => t.stop());
        stream = got;
        const track = stream.getVideoTracks()[0];
        track.onended = () => { if (run === live) { halt(); wanted = true; set({ status: 'fehler', text: 'Die Kamera wurde unterbrochen.' }); } };
        video.srcObject = stream;
        await video.play();
        camId = track.getSettings().deviceId;
        cams = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
        Object.assign(st, { box: null, cal: null, miss: 0, tries: 0 });
        such.neu();
        awake();
        draw(run);
        await load();
        if (run !== live) return;
        set({ status: 'suchen' });
        scan(run);
      } catch (e) {
        if (run !== live) return;
        const had = !!stream;
        halt();
        set({ status: 'fehler', text: {
          NotFoundError: 'Keine Kamera gefunden.',
          NotReadableError: 'Die Kamera wird gerade von einer anderen App benutzt.',
          NotAllowedError: 'Die Kamera ist nicht erlaubt. Erlaube sie im Browser für diese Seite und versuch es noch einmal.',
        }[e && e.name] || (had ? 'Die Erkennung konnte nicht geladen werden. Prüf das Internet und versuch es noch einmal.' : 'Die Kamera geht hier nicht. Öffne die Seite direkt im Browser, zum Beispiel in Safari oder Chrome.') });
      }
    }

    function halt() {
      live++;
      wanted = false;
      if (stream) stream.getTracks().forEach((t) => { t.onended = null; t.stop(); });
      stream = null;
      video.srcObject = null;
      if (lock) lock.release().catch(() => {});
      lock = null;
    }
    function stop() { halt(); watch = new Watch(cid + Math.random().toString(36).slice(2, 4)); set({ status: 'aus', text: '', rid: null, darts: [] }); }

    // Zurück auf der Seite: Bildschirmsperre und Kamera wieder holen
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || !wanted) return;
      if (stream && stream.getVideoTracks()[0].readyState === 'live') { awake(); video.play().catch(() => {}); } else start(camId);
    });

    function draw(run) {
      if (run !== live) return;
      const v = frame();
      if (v.W && !st.cal) paint(v, st.box || boxes(v.W, v.H)[0]);
      requestAnimationFrame(() => draw(run));
    }

    async function scan(run) {
      let n = 0;
      while (run === live) {
        const v = frame();
        if (!v.W || document.hidden) { await new Promise((r) => setTimeout(r, 200)); continue; }
        const t0 = performance.now(), all = boxes(v.W, v.H);
        if (shot.width !== v.W || shot.height !== v.H) { shot.width = v.W; shot.height = v.H; }
        shot.W = v.W; shot.H = v.H;
        sg.drawImage(v, 0, 0, v.W, v.H);
        const i = st.box ? -1 : st.tries % all.length;
        let res;
        try {
          res = await look(shot, st.box ? shifted(st.box, n++) : all[i]);
          if (i >= 0 && !res.cal) {
            gg.drawImage(shot, 0, 0, Hilfe.N, Hilfe.N);
            such.bild(gg.getImageData(0, 0, Hilfe.N, Hilfe.N).data);
            such.punkte(i, res.hits);
            if (i === 3 && such.nichts && run === live) such.punkte(4, (await look(shot, engst(v.W, v.H))).hits);
          }
        }
        catch (e) { if (run === live) { halt(); set({ status: 'fehler', text: 'Die Erkennung ist stehen geblieben.' }); } return; }
        if (run !== live) return;
        const now = performance.now(), slow = now - t0 > 450;
        if (res.cal) {
          const next = boxFor(res.cal);
          st.miss = 0;
          if (!st.box || differs(next, st.box)) { such.gefunden(!!st.box); rat(such.rat()); st.box = next; continue; }
          st.cal = res.cal;
          such.neu();
          const before = watch.rid, darts = watch.push(toBoard(res.cal, res.darts), res.darts.length > 0, slow, now, camera(res.cal.inv, v.W, v.H));
          if (before && before !== watch.rid) encode(before, true);
          if (watch.rid) hold(watch.rid, darts, res.cal.inv, now);
          paint(shot, st.box, st.cal, darts);
          set({ status: 'ok', rid: watch.rid, darts: darts.map((d) => ({ i: d.id, f: score(d.mm).name, s: d.to - d.from > 900 ? 1 : 0, p: d.at })) });
        } else if (++st.miss > 5 || !st.box) { // verdeckt oder verschoben: Gemerktes bleibt stehen
          st.box = st.cal = null;
          st.tries++;
          if (st.miss > 5) set({ status: 'suchen' });
          rat(such.rat());
        }
        await new Promise((r) => setTimeout(r, 30));
      }
    }

    return {
      load, start, stop, picture, thumb, cid,
      gruen() { gruen = performance.now() + 1800; if (st.cal) paint(shot, st.box, st.cal, watch.last); }, // Ring kurz grün: passt
      get on() { return !!stream; },
      get many() { return cams.length > 1; },
      swap() { if (cams.length > 1) start(cams[(cams.findIndex((c) => c.deviceId === camId) + 1) % cams.length].deviceId); },
      again() { start(camId); },
    };
  }

  root.Camera = { create, Watch };
})(self);

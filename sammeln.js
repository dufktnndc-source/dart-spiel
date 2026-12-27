// Freiwilliges Sammeln von Bildern für die Erkennung. Nur wer das Sammelwort eingibt, lädt nach jeder Aufnahme ein Bild hoch.
// Ohne Adresse unten gibt es das Sammeln nicht. Adresse und Schlüssel dürfen öffentlich sein, das Sammelwort nicht.
// Einrichten des Speichers: sammeln/einrichten.sql
(function (root) {
  const SPEICHER = root.DART_SPEICHER || { url: 'https://qmqztdsgsjiwmllsrmou.supabase.co', key: 'sb_publishable_MUMxOJjrWZOkOo0Z29cZTw_3twyikax' };
  const MAX = 200; // so viele Bilder warten höchstens auf dem Gerät
  const local = {
    get(k) { try { return localStorage.getItem('dart-' + k); } catch { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem('dart-' + k) : localStorage.setItem('dart-' + k, v); } catch { /* privater Modus */ } },
  };
  let word = SPEICHER.url ? local.get('sammelwort') : null, sent = 0, waiting = 0, problem = '', busy = false, again = false, timer = 0, tell = () => {};
  const show = () => tell();

  // ---------- Warteschlange im Gerät ----------
  let base = null;
  const db = () => base || (base = new Promise((ok, no) => {
    const q = indexedDB.open('dart-bilder', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('warten', { keyPath: 'rid' });
    q.onsuccess = () => ok(q.result); q.onerror = () => { base = null; no(q.error); };
  }));
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((ok, no) => { const t = d.transaction('warten', mode), r = fn(t.objectStore('warten')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); });
  }
  const count = async () => { waiting = await tx('readonly', (s) => s.count()); show(); };
  const first = () => tx('readonly', (s) => s.getAll(null, 1)).then((l) => l[0]);

  // ---------- Hochladen ----------
  const head = { apikey: SPEICHER.key, authorization: 'Bearer ' + SPEICHER.key };
  async function rpc(name, body) {
    const r = await fetch(`${SPEICHER.url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { ...head, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(name + ' ' + r.status);
    return r.json();
  }
  function device() {
    let g = local.get('geraet');
    if (!g) { g = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join(''); local.set('geraet', g); }
    return g;
  }
  async function upload(x) {
    const a = await rpc('aufnahme_melden', { wort: word, geraet: device(), rid: x.rid, daten: x.daten });
    if (a.fehler) return a.fehler;
    if (!a.bild) {
      const r = await fetch(`${SPEICHER.url}/storage/v1/object/bilder/${a.id}.jpg`, { method: 'POST', headers: { ...head, 'content-type': 'image/jpeg' }, body: new Blob([x.bild], { type: 'image/jpeg' }) });
      if (!r.ok && r.status !== 409 && !/duplicate/i.test(await r.text())) throw new Error('Bild ' + r.status);
    }
    return '';
  }
  async function flush() {
    if (!word) return;
    if (busy) { again = true; return; }
    busy = true; again = false;
    clearTimeout(timer);
    try {
      for (let x; word && (x = await first());) {
        const bad = await upload(x);
        if (bad === 'wort') { problem = 'wort'; break; }
        problem = '';
        // Nur entfernen, wenn inzwischen keine Korrektur dazukam
        await tx('readwrite', (s) => { const g = s.get(x.rid); g.onsuccess = () => { if (g.result && g.result.nr === x.nr) s.delete(x.rid); }; });
        if (!bad) sent++;
        await count();
      }
    } catch (e) { problem = 'netz'; timer = setTimeout(flush, 30000); }
    busy = false;
    show();
    if (again) flush();
  }
  root.addEventListener('online', flush);

  const Sammeln = {
    get da() { return !!SPEICHER.url; },
    get an() { return !!word; },
    get stand() { return { sent, waiting, problem }; },
    set melden(fn) { tell = fn; },
    // '' = passt, 'wort' = falsch, 'netz' = nicht erreichbar
    async start(w) {
      w = w.trim();
      try { if (!w || !(await rpc('sammelwort_pruefen', { wort: w }))) return 'wort'; } catch { return 'netz'; }
      word = w; problem = ''; local.set('sammelwort', w); show(); flush();
      return '';
    },
    // Ausschalten vergisst das Wort und löscht, was noch nicht hochgeladen ist
    async stop() { word = null; problem = ''; local.set('sammelwort', null); try { await tx('readwrite', (s) => s.clear()); await count(); } catch { waiting = 0; } show(); },
    async shot({ rid, soll, korr }, pic) {
      if (!word) return;
      const p = await pic;
      if (!word || !p || !p.blob) return;
      const ok = p.info.app.map((d) => d.f).sort().join() === soll.slice().sort().join();
      try {
        const bild = await p.blob.arrayBuffer();
        await count();
        if (waiting >= MAX) return;
        await tx('readwrite', (s) => s.put({ rid, nr: Math.random(), bild, daten: { v: 4, t: Date.now(), ok, korr, modell: root.Engine.MODEL, ...p.info, soll: soll.map((f) => ({ f })) } }));
        await count();
      } catch (e) { console.warn('Sammeln:', e && e.message); return; }
      flush();
    },
  };
  if (word) count().then(flush).catch(() => {});
  root.Sammeln = Sammeln;
})(self);

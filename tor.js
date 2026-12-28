// „Tor 3“: geheime Geldspiele neben der Karriere. Rechnet nur, gezeichnet wird in tor-ui.js.
// Einmal pro Turnier kommt an einem zufälligen Tag eine Einladung. Drei Runden, jede nur ein Leg, der Gegner ist unbekannt.
// Alles steht in K.tor. Turnier, Rangliste, Bilanzen und Pokale bleiben davon unberührt.
(function (root) {
  const C = typeof module !== 'undefined' ? require('./karriere.js') : root.Karriere, D = typeof module !== 'undefined' ? require('./karriere-daten.js') : root.KDaten;
  const RUNDE = ['Viertelfinale', 'Halbfinale', 'Finale'], MAL = [1.5, 3, 8], ANTEIL = 0.25, MIN = 10, START = 301;
  // Fester Zufall aus dem Spielstand: Neu laden ändert weder den Tag noch die Gegner
  function wuerfel(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const key = (K) => [K.season, K.ch, K.step, K.ev.k].join('.');
  const tag = (K) => { const z = wuerfel(`${K.seed}/tor/${key(K)}`)(); return K.ev.type === 'liga' ? 1 + Math.floor(z * 5) : z < 0.6 ? 0 : z < 0.85 ? 1 : 2; };
  const einsatz = (K) => C.nice(K.money * ANTEIL);
  const preis = (e, r) => C.nice(e * MAL[r]);
  const an = (K) => !!(K && K.tor && K.tor.st === 'an' && Array.isArray(K.tor.g) && K.tor.g.length === 3 && K.tor.r >= 0 && K.tor.r < 3);
  // Kommt jetzt die Einladung? Erst ab der Kreisliga und nur bei richtigen Turnieren
  const ruft = (K) => !!K && K.ch >= 1 && ['liga', 'ko'].includes(K.ev.type) && !(K.tor && K.tor.key === key(K)) && K.ev.r >= tag(K) && einsatz(K) >= MIN;

  // Drei Unbekannte. Ihre Stärke richtet sich nach dem Feld des laufenden Turniers, ist aber sehr verschieden
  function gegner(K) {
    const z = wuerfel(`${K.seed}/tor/gegner/${key(K)}`), w = (K.ev.ids || K.ev.cur).filter((id) => id !== C.ICH).map((id) => C.person(K, id).w).sort((a, b) => a - b), nummern = [];
    while (nummern.length < 3) { const n = 2 + Math.floor(z() * 48); if (!nummern.includes(n)) nummern.push(n); }
    const arten = Object.keys(D.TRAITS), von = [0, 0.2, 0.5], bis = [0.7, 0.9, 1], kraft = ['leicht', 'normal'].includes(K.level) ? [1.05, 1.19, 1.3] : [0.94, 1, 1.05]; // von Runde zu Runde ein echtes Risiko
    return nummern.map((n, r) => {
      const wert = w[Math.min(w.length - 1, Math.floor((von[r] + z() * (bis[r] - von[r])) * w.length))];
      return { n, a: +Math.min(108, Math.max(9, C.level(K, wert) * kraft[r] * (0.92 + 0.16 * z()))).toFixed(1), t: arten[Math.floor(z() * arten.length)], v: ['schnell', 'normal', 'langsam'][Math.floor(z() * 3)], du: z() < 0.5 ? 1 : 0 };
    });
  }
  function nein(K) { K.tor = { key: key(K), st: 'nein' }; }
  function ja(K) { const e = einsatz(K); K.tor = { key: key(K), st: 'an', e, r: 0, g: gegner(K) }; K.money -= e; }
  function spiel(K) {
    const g = K.tor.g[K.tor.r], regel = { start: START, in: 'single', out: K.out }, ich = { name: K.name, ...regel, ich: 1 }, er = { name: `Nummer ${g.n}`, ...regel, bot: { a: g.a, t: g.t, v: g.v } };
    return { mode: 'karriere', cfg: { legs: 1, sets: 1, players: g.du ? [ich, er] : [er, ich], karriere: K.mid, tor: K.tor.r } };
  }
  // Gehört ein gespeichertes Spiel zu dem, was gerade ansteht?
  const passt = (cfg, K) => (cfg.tor == null ? !an(K) : an(K) && cfg.tor === K.tor.r);
  const weiter = (K) => { K.tor.r++; };
  function geld(K) { const n = preis(K.tor.e, K.tor.r); K.money += n; K.lohn = { n, in: '' }; K.tor = { key: K.tor.key, st: 'geld' }; return n; }
  function weg(K) { K.tor = { key: K.tor.key, st: 'weg' }; }

  root.Tor = { RUNDE, einsatz, preis, an, ruft, ja, nein, spiel, passt, weiter, geld, weg, tag };
  if (typeof module !== 'undefined') module.exports = root.Tor;
})(typeof self !== 'undefined' ? self : globalThis);

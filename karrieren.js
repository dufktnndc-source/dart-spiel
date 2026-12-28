// Mehrere Karrieren: eine ist aktiv, die anderen liegen daneben. Oberteile, Scheiben, Flights und Teile gehören allen gemeinsam
(function (root) {
  const C = typeof module !== 'undefined' ? require('./karriere.js') : root.Karriere, T = typeof module !== 'undefined' ? require('./tor.js') : root.Tor, ART = ['board', 'flight', 'shirt'], MAX = 4;
  const plus = (a, b) => [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])];

  // Was in irgendeiner Karriere freigeschaltet wurde, s = Schrank aus gelöschten Karrieren
  function schrank(list, s) {
    const o = { own: { board: ['klassik'], flight: ['weiss'], shirt: ['start'] }, teile: [] };
    if (s && s.own) { for (const a of ART) o.own[a] = plus(o.own[a], s.own[a]); o.teile = plus(s.teile); }
    for (const k of list) { for (const a of ART) o.own[a] = plus(o.own[a], k.own[a]); o.teile = plus(o.teile, C.parts(k)); }
    return o;
  }
  // Allen Karrieren dasselbe geben, jede bekommt eigene Listen
  function teilen(list, s) {
    const o = schrank(list, s);
    for (const k of list) { for (const a of ART) k.own[a] = plus(k.own[a], o.own[a]); k.teile = plus(k.teile, o.teile); }
    return o;
  }
  const spiel = (g, k) => (g && Array.isArray(g.visits) && g.cfg && g.cfg.karriere === k.mid && T.passt(g.cfg, k) ? g : null);
  // Gespeichertes prüfen. aktiv steht nach einem Abbruch mitten im Wechsel eventuell doppelt da
  function lesen(v, aktiv) {
    const seeds = new Set(aktiv ? [aktiv.seed] : []), l = [];
    for (const e of v && Array.isArray(v.l) ? v.l : []) if (e && C.ok(e.k) && !seeds.has(e.k.seed)) { seeds.add(e.k.seed); l.push({ k: e.k, g: spiel(e.g, e.k) }); }
    return { l, s: v && v.s && v.s.own ? v.s : null };
  }
  const frisch = (k) => [C.klassisch(k), C.andenken(k), C.siegerstuecke(k)].some(Boolean); // Karrieren von früher auf den neuen Stand bringen
  const nr = (list) => Math.max(0, ...list.map((k) => k.nr || 0)) + 1;
  const titel = (k) => k.titel || (k.name === 'Du' ? 'Meine Karriere' : k.name);

  root.Karrieren = { MAX, schrank, teilen, lesen, frisch, spiel, nr, titel };
  if (typeof module !== 'undefined') module.exports = root.Karrieren;
})(typeof self !== 'undefined' ? self : globalThis);

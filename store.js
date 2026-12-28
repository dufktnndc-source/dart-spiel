// Speichern: Spieler, laufendes Spiel und Rekorde. Alles bleibt auf diesem Gerät.
(function (root) {
  root.Store = {
    keep(name) {
      const key = 'dart-' + name;
      let touched = false;
      return {
        set(value) { touched = true; try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), value })); return true; } catch { return false; /* privater Modus oder voll */ } },
        async get() {
          if (touched) return undefined; // inzwischen schon geändert
          try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
        },
      };
    },
  };
})(self);

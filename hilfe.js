// Aufbauhilfe: Wird die Scheibe nicht gefunden, sagt der Kamera-Bildschirm, woran es wohl liegt.
// Immer nur ein Hinweis: 'licht' | 'nah' | 'weg' | 'fest' | 'dreh'
(function (root) {
  const WARTE = 3000, SPAETER = 8000, LANG = 20000, HALT = 2500; // vor dem ersten Hinweis; nach einer erkannten Scheibe (meist steht nur jemand davor); bis zum Aufbaubild; so lange bleibt ein Hinweis mindestens
  const PUNKT = 0.5, N = 32;

  // Sammelt, was die Erkennung beim Suchen sieht. Einzelne Punkte am Rand der Scheibe findet sie auch dann, wenn es für die ganze Scheibe nicht reicht:
  // nur im engsten Ausschnitt = Scheibe zu klein, in den weiten = Scheibe angeschnitten oder zu groß.
  class Sucher {
    constructor() { this.neu(); }
    neu() { this.weit = [0, 0, 0]; this.eng = 0; this.enger = 0; this.alt = null; this.ruck = 0; this.sprung = 0; this.p90 = 255; this.runden = 0; }
    // kleines Graubild: Helligkeit und Bewegung
    bild(rgba) {
      const g = new Float32Array(rgba.length / 4);
      for (let i = 0; i < g.length; i++) g[i] = 0.3 * rgba[4 * i] + 0.59 * rgba[4 * i + 1] + 0.11 * rgba[4 * i + 2];
      this.p90 = Float32Array.from(g).sort()[Math.floor(g.length * 0.9)];
      if (this.alt) {
        const grenze = Math.max(6, this.p90 * 0.08);
        let n = 0;
        for (let i = 0; i < g.length; i++) if (Math.abs(g[i] - this.alt[i]) > grenze) n++;
        this.ruck = n / g.length > 0.35 ? this.ruck + 1 : Math.max(0, this.ruck - 2);
      }
      this.alt = g;
    }
    // i = Ausschnitt: 0 bis 2 weit, 3 eng, 4 noch enger
    punkte(i, hits) {
      const n = new Set(hits.filter((h) => h.c !== root.Board.DART && h.p >= PUNKT).map((h) => h.c)).size;
      if (i < 3) this.weit[i] = n; else if (i === 3) { this.eng = n; if (n) this.enger = 0; this.runden++; } else this.enger = n;
    }
    get nichts() { return !this.eng && !this.weit.some(Boolean); }
    gefunden(sprung) { this.sprung = sprung ? this.sprung + 1 : 0; }
    rat() {
      if (this.sprung > 3) return 'fest'; // Scheibe ist da, das Bild steht nur nicht still
      if (!this.runden) return null;
      if (this.p90 < 35) return 'licht';
      if (this.ruck > 9) return 'fest'; // wackelt schon länger, nicht nur beim Hinstellen
      if (this.weit.some((n) => n > 3)) return 'dreh'; // genug Punkte, aber zu schräg
      if (this.weit.some(Boolean)) return 'weg';
      if (this.eng || this.enger) return 'nah';
      if (this.p90 < 70) return 'licht';
      return this.ruck > 3 ? 'fest' : 'dreh';
    }
  }

  // Was der Bildschirm gerade zeigt. now in ms, r = Rat der Kamera oder null
  class Anzeige {
    constructor() { this.neu(); }
    neu() { this.seit = 0; this.war = false; this.k = null; this.t = 0; this.gruen = 0; this.letztes = ''; }
    // true, wenn sich etwas geändert hat
    stand(status, r, now) {
      const vorher = this.letztes;
      if (status === 'ok') {
        if (this.k) this.gruen = now + 1800;
        this.war = true; this.seit = 0; this.k = null;
      } else if (status !== 'suchen') { this.seit = 0; this.k = null; this.gruen = 0; if (status === 'aus') this.war = false; }
      else {
        this.gruen = 0;
        if (!this.seit) this.seit = now;
        if (r && now - this.seit >= (this.war ? SPAETER : WARTE) && r !== this.k && (!this.k || now - this.t >= HALT)) { this.k = r; this.t = now; }
      }
      this.letztes = this.bild(now);
      return this.letztes !== vorher;
    }
    bild(now) { return this.gruen > now ? 'gut' : this.k ? this.k + (now - this.seit >= LANG ? '+' : '') : ''; }
  }

  const TEXT = { licht: 'Mach mal Licht an', nah: 'Näher ran', weg: 'Etwas weiter weg', fest: 'Stell es fester hin', dreh: 'Dreh das Handy zur Scheibe', gut: 'Passt genau!' };
  const pfeil = (w) => `<path d="M12 21V4M5 11l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${w} 12 12)"/>`;
  const ZEICHEN = {
    licht: '<circle cx="12" cy="12" r="4.600" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
    nah: pfeil(0), weg: pfeil(180),
    fest: '<path d="M9 3h6v10H9zM12 13v8M12 15l-6 6M12 15l6 6" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>',
    dreh: '<path d="M19.500 9A8 8 0 1 0 20 13M20 3.500V9h-5.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    gut: '<path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const zeichen = (k) => `<span class="h-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${ZEICHEN[k]}</svg></span>`;
  const text = (k, gross) => (gross && k === 'dreh' ? 'Dreh die Kamera zur Scheibe' : TEXT[k]);

  // Aufbaubild: Scheibe, Wurfbahn und daneben das Handy auf dem Stativ
  const aufbau = () => `<svg class="h-auf" viewBox="0 -4 390 224" style="stroke:none" role="img" aria-label="Das Handy steht seitlich neben der Scheibe und nicht in der Wurfbahn"><path fill="#5b7cff" d="M-400-200H800V172H-400z"/><path fill="#3d5be0" d="M-400 172H800V500H-400z"/><path d="M100 172H222L250 260H72z" fill="#c4cefb"/><text x="161" y="215" font-family="Outfit,sans-serif" font-weight="600" font-size="16" text-anchor="middle" fill="#1c2a80">Wurfbahn</text>
<path d="M270 72L176 4A78 78 0 0 1 176 158z" fill="#fff" opacity=".26"/><circle cx="165" cy="90" r="78" fill="#070c2b" opacity=".25"/>${root.Bilder.mini(161, 83, 78)}<path d="M276 104V190M276 142L255 205M276 142L297 205M276 142V212" stroke="#070c2b" stroke-width="5" stroke-linecap="round" fill="none"/><g transform="translate(276 78) skewY(9)"><rect x="-16" y="-34" width="32" height="68" rx="8" fill="#070c2b"/><rect x="-12" y="-29" width="24" height="58" rx="4" fill="#ffd23f"/>${root.Bilder.mini(0, -3, 10)}<circle cy="20" r="3.500" fill="#070c2b"/></g></svg>`;

  root.Hilfe = { Sucher, Anzeige, N, zeichen, text, aufbau };
  if (typeof module !== 'undefined') module.exports = root.Hilfe;
})(typeof self !== 'undefined' ? self : globalThis);

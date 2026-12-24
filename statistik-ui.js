// Statistik: Bildschirm mit Entwicklung, Trefferkarte, Doppeln und Sicherung
(function (root) {
  root.StatistikUI = (X) => {
    const S = Statistik, { esc, btn, num, I } = X;
    let days = 0, sel = {}, how = 'g', saved = null;
    const mark = Store.keep('sicherung');
    mark.get().then((v) => { if (v && Number.isFinite(v.value)) saved = v.value; });
    const KEYS = ['spieler', 'rekorde', 'statistik', 'karriere', 'karrierespiel'];
    const seg = (key, v, opts) => `<div class="seg">${opts.map(([k, t]) => `<button data-a="${key}:${k}" aria-pressed="${String(k) === String(v)}">${t}</button>`).join('')}</div>`;
    const width = () => { const land = innerWidth > innerHeight && innerWidth > 900, pad = innerWidth >= 700 ? 36 : 20; return Math.round(land ? Math.min(560, (innerWidth - 2 * pad - 16) / 2 - 48) : Math.min(innerWidth, 900) - 2 * pad - (innerWidth >= 700 ? 56 : 36)); };
    const pct = (v) => (v == null ? '–' : Math.round(v) + ' %');

    function trend(games, now) { // letzte 30 Tage gegen die 30 davor
      const a = S.total(games.filter((g) => now - g.t < 30 * 864e5)), b = S.total(games.filter((g) => now - g.t >= 30 * 864e5 && now - g.t < 60 * 864e5));
      if (a.avg == null || b.avg == null || a.n < 3 || b.n < 3) return '';
      const d = a.avg - b.avg;
      return Math.abs(d) < 0.3 ? 'so gut wie im Monat davor' : `${num(Math.abs(d))} ${d > 0 ? 'mehr' : 'weniger'} als im Monat davor`;
    }

    function graph(games, what, title) {
      const p = S.series(games, what), unit = what === 'co' ? ' %' : '';
      if (!p.length) return '';
      return `<section class="box"><h2>${title}</h2>${S.chart(p, { w: width(), unit, sel: sel[what], key: what })}${p.length < 2 ? '<p class="sub">Ab dem zweiten Spieltag siehst du hier deine Entwicklung.</p>' : ''}</section>`;
    }

    function mapBox(m) {
      const n = Object.values(m.f).reduce((a, b) => a + b, 0), exact = Object.values(m.g).reduce((a, b) => a + b, 0);
      if (!n) return '';
      const mode = exact < 9 ? 'f' : how, top = Object.entries(m.f).sort((a, b) => b[1] - a[1]), max = top[0][1];
      const col = ['#24338c', '#3350d8', '#5b7cff', '#9db2ff', '#ffffff'];
      const under = mode === 'g' ? `<circle r="172" fill="#060a24" opacity=".62"/>${S.heat(m.g)}` : `<circle r="170" fill="#060a24" opacity=".8"/>${Disc.shade((f) => (m.f[f] ? col[Math.min(4, Math.floor(Math.sqrt(m.f[f] / max) * 5))] : ''))}`;
      let hint = '';
      if (m.a[0] >= 30) {
        const x = m.a[1] / m.a[0], y = m.a[2] / m.a[0], part = [];
        if (Math.abs(y) >= 5) part.push(`${Math.round(Math.abs(y))} mm zu ${y > 0 ? 'tief' : 'hoch'}`);
        if (Math.abs(x) >= 4) part.push(`${Math.round(Math.abs(x))} mm zu weit ${x > 0 ? 'rechts' : 'links'}`);
        hint = part.length ? `Rund um die Triple 20 landest du im Schnitt ${part.join(' und ')}.` : 'Rund um die Triple 20 liegst du im Schnitt genau richtig.';
      }
      const t20 = ['T20', '20', '5', '1'].map((f) => [f, (m.f[f] || 0) + (f === '5' || f === '1' ? m.f['T' + f] || 0 : 0)]);
      return `<section class="box map"><h2>Trefferkarte</h2>${exact >= 9 ? seg('show', mode, [['g', 'Genaue Stellen'], ['f', 'Nach Feldern']]) : ''}
        <div class="mapdisc">${Disc.svg({ under })}</div><p class="sub">${n.toLocaleString('de-DE')} Darts${hint ? '. ' + hint : ''}</p>
        <div class="bars">${top.slice(0, 6).map(([f, c]) => `<div><span>${f === 'Aus' ? 'Daneben' : f}</span><i style="--w:${((100 * c) / max).toFixed(1)}%"></i><b>${((100 * c) / n).toLocaleString('de-DE', { maximumFractionDigits: 1 })} %</b></div>`).join('')}</div></section>`;
    }

    function doubles(m) {
      const l = Object.entries(m.d).filter(([, q]) => q[0] > 0).sort((a, b) => b[1][0] - a[1][0]);
      if (!l.length) return '';
      const good = l.filter(([, q]) => q[0] >= 8).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]);
      return `<section class="box"><h2>Deine Doppel</h2><p class="sub">${good.length > 1 ? `Am sichersten triffst du ${good[0][0]}, am schwersten fällt dir ${good[good.length - 1][0]}.` : 'Getroffen von allen Darts, die das Leg beendet hätten.'}</p>
        <div class="bars">${l.slice(0, 8).map(([f, q]) => `<div><span>${f}</span><i style="--w:${((100 * q[1]) / q[0]).toFixed(1)}%"></i><b>${Math.round((100 * q[1]) / q[0])} % <small>${q[1]} von ${q[0]}</small></b></div>`).join('')}</div></section>`;
    }

    function view() {
      const st = X.St, now = Date.now(), games = S.since(st, days, now), t = S.total(games), m = S.maps(st, days, now), any = st.games.length;
      const tile = (b, s) => `<div><b>${b}</b><small>${s}</small></div>`;
      const old = saved ? Math.floor((now - saved) / 864e5) : null;
      return `<div class="scr page stats"><header>${btn('go:solo', 'Zurück', I.back)}<h1 class="t3">Statistik</h1></header><div class="list">
        ${any ? `<div class="wide">${seg('days', days, [[30, '30 Tage'], [90, '3 Monate'], [0, 'Alles']])}</div>` : ''}
        ${!any ? `<section class="box wide empty"><h2>Noch nichts geworfen</h2><p class="sub">Spiel ein paar Runden. Dann siehst du hier, wie sich dein Average entwickelt, wo deine Darts landen und welches Doppel dir liegt.</p></section>`
        : !games.length ? '<section class="box wide empty"><h2>In dieser Zeit kein Spiel</h2><p class="sub">Wähl oben einen längeren Zeitraum.</p></section>'
        : `<section class="box hero wide"><div class="lead"><b>${num(t.avg)}</b><span>Average<small>${trend(st.games, now) || `aus ${t.n} ${t.n === 1 ? 'Spiel' : 'Spielen'}`}</small></span></div>
          <div class="tiles">${tile(num(t.f9), 'Erste 9 Darts')}${tile(pct(t.co), 'Checkout-Quote')}${tile(t.n ? `${t.w}/${t.n}` : '–', 'Gewonnen')}${tile(t.hi || '–', 'Höchste Aufnahme')}${tile(t.fi || '–', 'Höchstes Finish')}${tile(t.bl ? t.bl.d : '–', t.bl ? `Darts, bestes Leg (${t.bl.s})` : 'Bestes Leg')}${tile(t.n180, '180er')}${tile(t.n140, '140 und mehr')}${tile(t.n100, '100 und mehr')}</div></section>
          ${graph(games, 'avg', 'Average')}${graph(games, 'co', 'Checkout-Quote')}${mapBox(m)}${doubles(m)}`}
        <section class="box wide safe"><h2>Sicherung</h2><p class="sub">Alles liegt nur in diesem Browser. Mit einer Sicherungsdatei nimmst du Spieler, Rekorde, Statistik und Karriere auf ein anderes Gerät mit. Safari löscht Daten von Seiten, die du länger nicht öffnest, also sichere ab und zu.</p>
          <p class="sub">${old == null ? 'Noch nie gesichert' : old === 0 ? 'Heute gesichert' : `Zuletzt vor ${old} ${old === 1 ? 'Tag' : 'Tagen'} gesichert`}</p>
          <div class="pair"><button class="big" data-a="backup">Sichern</button><button class="big line" data-a="restore">Einspielen</button></div><input type="file" id="datei" accept=".json,application/json" hidden></section></div></div>`;
    }

    // ---------- Sicherung ----------
    const pack = () => { const data = {}; for (const k of KEYS) { try { const v = JSON.parse(localStorage.getItem('dart-' + k)); if (v) data[k] = v; } catch { /* nichts gespeichert */ } } return { app: 'dart-spiel', v: 1, t: Date.now(), data }; };
    async function backup() {
      const p = pack(), d = new Date(), name = `autoscore-180-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`, blob = new Blob([JSON.stringify(p)], { type: 'application/json' });
      const done = () => { saved = Date.now(); mark.set(saved); X.render(); };
      try { // auf Handy und Tablet öffnet sich das Teilen-Menü: in Dateien sichern oder per AirDrop schicken
        const f = new File([blob], name, { type: 'application/json' });
        if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return done(); }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'), url = URL.createObjectURL(blob);
      a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 20000);
      done();
    }
    // Datei prüfen: lieber ablehnen als halb einspielen
    function check(text) {
      let p;
      try { p = JSON.parse(text); } catch { return null; }
      if (!p || p.app !== 'dart-spiel' || p.v !== 1 || !p.data || typeof p.data !== 'object') return null;
      const out = {}, d = p.data, val = (k) => d[k] && d[k].value;
      if (val('spieler') && Array.isArray(val('spieler').list)) out.spieler = d.spieler;
      if (val('rekorde') && typeof val('rekorde') === 'object') out.rekorde = d.rekorde;
      if (S.ok(val('statistik'))) out.statistik = d.statistik;
      if (Karriere.ok(val('karriere'))) { out.karriere = d.karriere; if (val('karrierespiel') && Array.isArray(val('karrierespiel').visits)) out.karrierespiel = d.karrierespiel; }
      return Object.keys(out).length ? { t: p.t, out } : null;
    }
    async function restore(file) {
      const c = file.size < 2e7 ? check(await file.text()) : null;
      if (!c) return X.open({ draw: () => `<div class="in">${X.X}<h2>Das ist keine Sicherung</h2><p>Wähl eine Datei, die du hier mit „Sichern“ erstellt hast. Es wurde nichts geändert.</p><button class="big" data-a="close">Fertig</button></div>` });
      const o = c.out, k = o.karriere && o.karriere.value, items = [o.spieler && `${o.spieler.value.list.length} Spieler`, o.statistik && `${o.statistik.value.games.length} Spiele in der Statistik`, o.rekorde && Object.keys(o.rekorde.value).length > 0 && 'deine Rekorde', k && `die Karriere von ${k.name}`].filter(Boolean);
      X.open({
        draw: () => `<div class="in">${X.X}<h2>Sicherung einspielen?</h2><p>Vom ${new Date(c.t || 0).toLocaleDateString('de-DE')}. Darin: ${esc(items.join(', ') || 'leere Listen')}.</p><p>Das ersetzt, was auf diesem Gerät gespeichert ist.</p><div class="pair"><button class="big line" data-a="close">Abbrechen</button><button class="big" data-a="ja">Ersetzen</button></div></div>`,
        act: ([a]) => {
          if (a !== 'ja') return;
          try { for (const n of KEYS) { if (o[n]) localStorage.setItem('dart-' + n, JSON.stringify(o[n])); else localStorage.removeItem('dart-' + n); } localStorage.removeItem('dart-spiel'); } catch { /* privater Modus */ }
          location.reload();
        },
      });
    }
    document.addEventListener('change', (e) => { if (e.target.id === 'datei' && e.target.files[0]) { restore(e.target.files[0]); e.target.value = ''; } });
    const tip = (e) => { const r = e.target.closest && e.target.closest('[data-tip]'); if (!r || X.screen !== 'stats') return; const [k, i] = r.dataset.tip.split(':'); if (sel[k] !== +i) { sel[k] = +i; X.render(); } };
    document.addEventListener('pointerover', tip); document.addEventListener('pointerdown', tip);
    addEventListener('resize', () => { if (X.screen === 'stats') X.render(); });

    return {
      views: { stats: view },
      actions: { days: (d) => { days = Number(d); sel = {}; X.render(); }, show: (h) => { how = h; X.render(); }, backup, restore: () => document.getElementById('datei').click() },
      check, pack,
    };
  };
})(self);

// Statistik: Bildschirm mit Entwicklung, Trefferkarte, Doppeln und Sicherung
(function (root) {
  root.StatistikUI = (X) => {
    const S = Statistik, { esc, btn, num, I } = X;
    let days = 0, sel = null, how = 'g', saved = null, thema = null, was = 'avg';
    const mark = Store.keep('sicherung');
    mark.get().then((v) => { if (v && Number.isFinite(v.value)) saved = v.value; });
    const KEYS = ['spieler', 'rekorde', 'statistik', 'karriere', 'karrierespiel', 'karrieren'];
    const seg = (key, v, opts) => `<div class="n-pillen">${opts.map(([k, t]) => `<button data-a="${key}:${k}" aria-pressed="${String(k) === String(v)}">${t}</button>`).join('')}</div>`;
    const chev = '<svg class="n-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    const pct = (v) => (v == null ? '–' : Math.round(v) + ' %');

    function trend(games, now) { // letzte 30 Tage gegen die 30 davor
      const a = S.total(games.filter((g) => now - g.t < 30 * 864e5)), b = S.total(games.filter((g) => now - g.t >= 30 * 864e5 && now - g.t < 60 * 864e5));
      if (a.avg == null || b.avg == null || a.n < 3 || b.n < 3) return '';
      const d = a.avg - b.avg;
      return Math.abs(d) < 0.3 ? 'so gut wie im Monat davor' : `${num(Math.abs(d))} ${d > 0 ? 'mehr' : 'weniger'} als im Monat davor`;
    }

    const pfeil = (auf) => `<svg class="n-trend" viewBox="0 0 24 24" aria-hidden="true"><path d="${auf ? 'M12 20V4M5 11l7-7 7 7' : 'M12 4v16M5 13l7 7 7-7'}"/></svg>`;
    const ZEIT = [[30, '30 Tage'], [90, '3 Monate'], [0, 'Alles']], THEMEN = [['verlauf', 'Verlauf'], ['rekorde', 'Rekorde'], ['karte', 'Trefferkarte'], ['doppel', 'Doppel']];
    const zahlen = (l) => l.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');

    // „in der letzten Woche“ und so weiter, passend zu dem, was ein Punkt der Kurve zusammenfasst
    function wann(p, now) {
      const d = new Date(p.t), h = new Date(now), tag = new Date(now); tag.setHours(0, 0, 0, 0);
      const ab = Math.round((tag - d) / 864e5), datum = d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
      if (p.art === 'day') return ab <= 0 ? 'heute' : ab === 1 ? 'gestern' : `am ${datum}`;
      if (p.art === 'week') return ab < 7 ? 'in dieser Woche' : ab < 14 ? 'in der letzten Woche' : `in der Woche ab ${datum}`;
      const m = (h.getFullYear() - d.getFullYear()) * 12 + h.getMonth() - d.getMonth();
      return m <= 0 ? 'in diesem Monat' : m === 1 ? 'im letzten Monat' : `im ${d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}`;
    }

    // Alles, was die Seiten zeigen, einmal ausgerechnet
    function werte() {
      const st = X.St, now = Date.now(), games = S.since(st, days, now), t = S.total(games), m = S.maps(st, days, now), zahl = {};
      let n = 0;
      for (const f in m.f) { n += m.f[f]; if (f !== 'Aus') { const z = /^[TD]\d/.test(f) ? f.slice(1) : f; zahl[z] = (zahl[z] || 0) + m.f[f]; } }
      const oft = Object.entries(zahl).sort((a, b) => b[1] - a[1])[0], d = Object.entries(m.d).filter(([, q]) => q[0] > 0).sort((a, b) => b[1][0] - a[1][0]), gut = d.filter(([, q]) => q[0] >= 8).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]);
      return { st, now, games, t, m, n, oft: oft && oft[0], d, gut: gut.length > 1 ? gut : null, avg: S.series(games, 'avg'), co: S.series(games, 'co') };
    }

    // ---------- Die vier Themen ----------
    const leer = (h, p) => `<div class="n-ohne"><h2>${h}</h2><p>${p}</p></div>`;
    const T = {
      verlauf(w) {
        const p = was === 'co' ? w.co : w.avg, i = p[sel] ? sel : p.length - 1, um = seg('was', was, [['avg', 'Average'], ['co', 'Checkout-Quote']]);
        if (!p.length) return `<div class="n-verlauf">${w.avg.length ? um : ''}${leer(w.avg.length ? 'Noch kein Wurf auf ein Doppel' : 'Noch kein Spiel mit Punkten', 'Sobald du gespielt hast, siehst du hier, wie du dich entwickelst.')}</div>`;
        return `<div class="n-verlauf">${um}<p class="n-haupt"><strong>${was === 'co' ? pct(p[i].v) : num(p[i].v)}</strong><span>${wann(p[i], w.now)}<small>${was === 'co' ? p[i].sub + ' getroffen' : 'aus ' + p[i].sub.replace(' Spiele', ' Spielen')}</small></span></p>
          ${S.kurve(p, { unit: was === 'co' ? ' %' : '', sel: i, key: 'k' })}${p.length < 2 ? '<p class="n-klein">Ab dem zweiten Spieltag siehst du hier deine Entwicklung.</p>' : ''}</div>`;
      },
      rekorde({ t }) {
        const pod = [['f', t.fi || '–', 'Höchstes Finish'], ['h', t.hi || '–', 'Höchste Aufnahme'], ['b', t.bl ? t.bl.d : '–', 'Darts im besten Leg', t.bl ? t.bl.s : '']];
        const rest = [['Gewonnen', t.n ? `${t.w} von ${t.n}` : '–'], ['Erste 9 Darts', num(t.f9)], ['180er', t.n180], ['140 und mehr', t.n140], ['100 und mehr', t.n100], ['Checkout-Quote', pct(t.co)]];
        return `<div class="n-rekorde"><div class="n-pokal" aria-hidden="true">${Bilder.pokal()}</div>${pod.map(([k, z, s, bei]) => `<p class="n-rk ${k}"><strong>${z}</strong><span>${s}${bei ? `<small>mit ${bei} Punkten</small>` : ''}</span></p>`).join('')}<div class="n-zahlen">${zahlen(rest)}</div></div>`;
      },
      karte({ m, n, oft }) {
        const exact = Object.values(m.g).reduce((a, b) => a + b, 0);
        if (!n) return `<div class="n-karte2">${leer('Noch keine Darts', 'Hier siehst du bald, wo deine Darts landen.')}</div>`;
        const mode = exact < 9 ? 'f' : how, top = Object.entries(m.f).sort((a, b) => b[1] - a[1]), max = top[0][1], col = ['#24338c', '#3350d8', '#5b7cff', '#9db2ff', '#ffffff'];
        const under = mode === 'g' ? `<circle r="172" fill="#060a24" opacity=".62"/>${S.heat(m.g)}` : `<circle r="170" fill="#060a24" opacity=".8"/>${Disc.shade((f) => (m.f[f] ? col[Math.min(4, Math.floor(Math.sqrt(m.f[f] / max) * 5))] : ''))}`;
        let hint = '';
        if (m.a[0] >= 30) {
          const x = m.a[1] / m.a[0], y = m.a[2] / m.a[0], part = [];
          if (Math.abs(y) >= 5) part.push(`<b>${Math.round(Math.abs(y))} mm zu ${y > 0 ? 'tief' : 'hoch'}</b>`);
          if (Math.abs(x) >= 4) part.push(`<b>${Math.round(Math.abs(x))} mm zu weit ${x > 0 ? 'rechts' : 'links'}</b>`);
          hint = part.length ? `Rund um die Triple 20 landest du ${part.join(' und ')}.` : 'Rund um die Triple 20 liegst du im Schnitt <b>genau richtig</b>.';
        }
        return `<div class="n-karte2"><div class="n-disk">${Disc.svg({ under })}</div><div class="n-txt"><h2>${oft ? `Am meisten triffst du ${oft === 'Bull' ? 'das Bull' : 'die ' + oft}.` : 'Deine Darts'}</h2>
          ${mode === 'f' ? `<div class="n-anteil">${top.slice(0, 6).map(([f, c]) => `<div><b>${f === 'Aus' ? 'Daneben' : f}</b>${((100 * c) / n).toLocaleString('de-DE', { maximumFractionDigits: 1 })} %</div>`).join('')}</div>` : `<p>${hint || `Aus ${n.toLocaleString('de-DE')} Darts.`}</p>`}</div>${exact >= 9 ? seg('show', mode, [['g', 'Genaue Stellen'], ['f', 'Nach Feldern']]) : ''}</div>`;
      },
      doppel({ d, gut }) {
        if (!d.length) return `<div class="n-doppel">${leer('Noch kein Wurf auf ein Doppel', 'Sobald du mit Double Out spielst, siehst du hier, welches Doppel dir liegt.')}</div>`;
        const eins = (k, h, [f, q]) => `<div class="n-dp ${k}"><h2>${h}</h2><strong>${f}</strong><p>${Math.round((100 * q[1]) / q[0])} von 100 treffen</p></div>`;
        const b = gut ? eins('gut', 'Dein bestes', gut[0]) + eins('schwach', 'Dein schwächstes', gut[gut.length - 1]) : eins('gut', 'Am häufigsten geworfen', d[0]) + '<div class="n-dp schwach offen"><p>Dein bestes und dein schwächstes Doppel stehen hier, sobald du auf zwei Doppel je acht Darts geworfen hast.</p></div>';
        return `<div class="n-doppel"><div class="n-disk" aria-hidden="true">${Disc.svg({ goal: [gut ? gut[0][0] : d[0][0]] })}</div>${b}<button class="n-mehr" data-a="alledoppel"><span>Alle Doppel</span>${chev}</button></div>`;
      },
    };
    function alleDoppel() {
      const l = werte().d;
      X.open({ draw: () => `<div class="in">${X.X}<h2>Alle Doppel</h2><p class="sub">Gezählt sind alle Darts, die das Leg beendet hätten.</p><div class="n-balken">${l.map(([f, q]) => `<div><b>${f}</b><i style="--w:${((100 * q[1]) / q[0]).toFixed(1)}%"></i><b>${Math.round((100 * q[1]) / q[0])} %</b><small>${q[1]} von ${q[0]}</small></div>`).join('')}</div><button class="big" data-a="close">Fertig</button></div>` });
    }

    function view() {
      const w = werte(), any = w.st.games.length > 0, land = X.wide.matches, da = w.games.length > 0, tr = trend(w.st.games, w.now);
      const th = land && da ? thema || (w.n ? 'karte' : 'verlauf') : da ? thema : null, titel = th && !land ? THEMEN.find((x) => x[0] === th)[1] : 'Statistik';
      const kopf = `<header class="n-zeile frei">${btn(th && !land ? 'thema' : 'go:solo', 'Zurück', I.back)}<h1>${titel}</h1><div class="n-rechts">${land ? '<button class="n-leise" data-a="sicherung">Daten sichern</button>' : ''}${any ? `<button class="n-zeit" data-a="zeit" aria-label="Zeitraum: ${ZEIT.find((z) => z[0] === days)[1]}">${ZEIT.find((z) => z[0] === days)[1]}<svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button>` : ''}</div></header>`;
      if (th && !land) return `<div class="scr n-stat thema">${kopf}${T[th](w)}</div>`;
      const mini = { verlauf: w.avg.length ? num(w.avg[w.avg.length - 1].v) : '–', rekorde: w.t.fi || w.t.hi || '–', karte: w.oft || '–', doppel: w.d.length ? (w.gut || w.d)[0][0] : '–' };
      const oben = da ? `<section class="n-avg" style="--n:${num(w.t.avg).length}"><h2>Dein Average</h2><strong>${num(w.t.avg)}</strong><p>${tr ? (/^so/.test(tr) ? '' : pfeil(/mehr/.test(tr))) + tr : w.t.n ? `aus ${w.t.n} ${w.t.n === 1 ? 'Spiel' : 'Spielen'}` : 'noch kein ganzes Spiel'}</p></section>`
        : `<section class="n-avg leer"><h2>${any ? 'In dieser Zeit kein Spiel' : 'Noch nichts geworfen'}</h2><p>${any ? 'Wähl oben einen längeren Zeitraum.' : 'Spiel ein paar Runden. Dann siehst du hier, wie sich dein Average entwickelt, wo deine Darts landen und welches Doppel dir liegt.'}</p></section>`;
      return `<div class="scr n-stat ${da ? '' : 'nix'}">${Bilder.licht()}${kopf}${oben}${da ? `<nav class="n-wege">${THEMEN.map(([k, t]) => `<button data-a="thema:${k}" ${land ? `aria-pressed="${k === th}"` : ''}><span>${t}</span><b>${mini[k]}</b>${chev}</button>`).join('')}</nav>` : `<div class="n-disk" aria-hidden="true">${Disc.svg({})}</div>`}${land ? (da ? `<section class="n-feldt" aria-live="polite">${T[th](w)}</section>` : '') : '<button class="n-leise" data-a="sicherung">Daten sichern</button>'}</div>`;
    }

    const zeit = () => X.open({ act: ([a, v]) => { if (a !== 'days') return; days = Number(v); sel = null; X.close(); X.render(); }, draw: () => `<div class="in">${X.X}<h2>Zeitraum</h2><div class="n-liste">${ZEIT.map(([k, t]) => `<button data-a="days:${k}" aria-pressed="${k === days}">${t}</button>`).join('')}</div></div>` });
    function sicherung() {
      const old = saved ? Math.floor((Date.now() - saved) / 864e5) : null;
      X.open({ act: ([a]) => { if (a === 'backup') backup(); if (a === 'restore') document.getElementById('datei').click(); }, draw: () => `<div class="in">${X.X}<h2>Daten sichern</h2><p>Alles liegt nur in diesem Browser. Mit einer Sicherungsdatei nimmst du Spieler, Rekorde, Statistik und Karriere auf ein anderes Gerät mit.</p><p>Safari löscht Daten von Seiten, die du länger nicht öffnest, also sichere ab und zu.</p>
        <p class="sub" role="status">${old == null ? 'Noch nie gesichert' : old === 0 ? 'Heute gesichert' : `Zuletzt vor ${old} ${old === 1 ? 'Tag' : 'Tagen'} gesichert`}</p><div class="pair"><button class="big line" data-a="restore">Einspielen</button><button class="big" data-a="backup">Sichern</button></div></div>` });
    }

    // ---------- Sicherung ----------
    const pack = () => { const data = {}; for (const k of KEYS) { try { const v = JSON.parse(localStorage.getItem('dart-' + k)); if (v) data[k] = v; } catch { /* nichts gespeichert */ } } return { app: 'dart-spiel', v: 1, t: Date.now(), data }; };
    async function backup() {
      const p = pack(), d = new Date(), name = `autoscore-180-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`, blob = new Blob([JSON.stringify(p)], { type: 'application/json' });
      const done = () => { saved = Date.now(); mark.set(saved); if (document.querySelector('#sheet[open] [data-a=backup]')) sicherung(); };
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
      if (val('karrieren') && Karrieren.lesen(val('karrieren')).l.length) out.karrieren = d.karrieren;
      return Object.keys(out).length ? { t: p.t, out } : null;
    }
    async function restore(file) {
      const c = file.size < 2e7 ? check(await file.text()) : null;
      if (!c) return X.open({ draw: () => `<div class="in">${X.X}<h2>Das ist keine Sicherung</h2><p>Wähl eine Datei, die du hier mit „Sichern“ erstellt hast. Es wurde nichts geändert.</p><button class="big" data-a="close">Fertig</button></div>` });
      const o = c.out, ks = [o.karriere && o.karriere.value, ...(o.karrieren ? Karrieren.lesen(o.karrieren.value, o.karriere && o.karriere.value).l.map((e) => e.k) : [])].filter(Boolean), items = [o.spieler && `${o.spieler.value.list.length} Spieler`, o.statistik && `${o.statistik.value.games.length} Spiele in der Statistik`, o.rekorde && Object.keys(o.rekorde.value).length > 0 && 'deine Rekorde', ks.length === 1 ? `die Karriere „${Karrieren.titel(ks[0])}“` : ks.length > 1 && `${ks.length} Karrieren`].filter(Boolean);
      X.open({
        draw: () => `<div class="in">${X.X}<h2>Sicherung einspielen?</h2><p>Vom ${new Date(c.t || 0).toLocaleDateString('de-DE')}. Darin: ${esc(items.join(', ') || 'leere Listen')}.</p><p>Das ersetzt, was auf diesem Gerät gespeichert ist.</p><div class="pair"><button class="big line" data-a="close">Abbrechen</button><button class="big" data-a="ja">Ersetzen</button></div></div>`,
        act: ([a]) => {
          if (a !== 'ja') return;
          try { for (const n of KEYS) { if (o[n]) localStorage.setItem('dart-' + n, JSON.stringify(o[n])); else localStorage.removeItem('dart-' + n); } localStorage.removeItem('dart-spiel'); } catch { /* privater Modus */ }
          location.reload();
        },
      });
    }
    const datei = document.createElement('input'); // liegt außerhalb der Seite, damit Neuzeichnen die Auswahl nicht stört
    Object.assign(datei, { type: 'file', id: 'datei', accept: '.json,application/json', hidden: true });
    document.body.append(datei);
    datei.addEventListener('change', () => { if (datei.files[0]) restore(datei.files[0]); datei.value = ''; });
    const tip = (e) => { const r = e.target.closest && e.target.closest('[data-tip]'); if (!r || X.screen !== 'stats') return; const i = +r.dataset.tip.split(':')[1]; if (sel !== i) { sel = i; X.render(); } };
    document.addEventListener('pointerover', tip); document.addEventListener('pointerdown', tip);

    return {
      views: { stats: view },
      actions: { stats: () => { thema = null; sel = null; X.go('stats'); }, thema: (k) => { thema = k || null; sel = null; X.render(); }, was: (k) => { was = k; sel = null; X.render(); }, zeit, show: (h) => { how = h; X.render(); }, alledoppel: alleDoppel, sicherung },
      check, pack,
    };
  };
})(self);

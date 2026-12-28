// Karriere: alle Bildschirme. Rechnen tut karriere.js, zeichnen orte.js, karriere-bild.js, karriere-figur.js und karriere-pokale.js
(function (root) {
  root.KarriereUI = (X) => {
    const C = Karriere, D = KDaten, T = KTexte, B = KBild, F = KFigur, { esc, btn, num, I } = X, euro = C.euro;
    const app = X.app;
    // tab = Bereich, sub = Unterseite darin, etg = gewähltes Stockwerk, fahrt = Aufzug fährt von hier los
    let tab = 'heute', sub = null, etg = null, fahrt = null, draft = null, step = 1, rep = null, shown = 0, ed = null, cupK = 'wm', o1 = null, intro = 0;
    // Nach dem Spiel zählt der Spielstand mit dem neuen Ergebnis, auch wenn es noch nicht verbucht ist
    const K = () => (rep && ['end', 'kbericht'].includes(X.screen) ? rep.k : X.K);
    const chap = () => D.CHAPTERS[K().ch];
    const ich = (k = K()) => { const l = C.person(k, 'ich').look; return l.v === 2 ? l : { ...F.neu(l), name: l.name, m: l.m }; };
    const pic = (id) => B.face(C.person(K(), id).look);
    const skillBar = (w) => { const s = C.skill(w); return `<span class="skill"><i style="--w:${s}%"></i><b>${s}</b></span>`; };
    const nickOf = (p) => (p.nick ? `„${esc(p.nick)}“` : '');
    const vorname = (n) => esc(String(n).split(' ')[0]);
    const legsText = (f) => (f.sets > 1 ? `${f.sets} Sätze zu je ${f.legs} Legs` : f.legs === 1 ? 'Ein Leg entscheidet' : `Wer zuerst ${f.legs} Legs hat`);
    const seg = (key, v, opts, x = '') => `<div class="seg ${x}">${opts.map(([k, t]) => `<button type="button" data-a="${key}:${k}" aria-pressed="${String(k) === String(v)}">${t}</button>`).join('')}</div>`;
    const farben = (k) => Orte.stil(k || (K() ? Orte.ort(K().ev) : 'bar'));
    const auf = (o) => X.open({ stil: farben(), ...o }); // Fenster in den Farben des Ortes
    const pfeil = I.next, mehr = `<span class="k-pf" aria-hidden="true">${I.right}</span>`;

    // ---------- Neue Karriere ----------
    function known() { const t = Statistik.total(Statistik.since(X.St, 90, Date.now())); return t.darts >= 90 && t.avg ? Math.round(t.avg) : null; }
    function begin() {
      const k = known();
      draft = { titel: '', name: X.P.name || '', nick: '', look: { ...(K() ? F.neu({ ...K().look, ich: true }) : F.sauber({})), kleid: 'tshirt', kette: false }, m: 'start', level: 'normal', long: 'normal', out: 'double', form: k || 40, known: k };
      step = 1; X.go('kneu');
    }
    // Figur vor dem Bild des Ortes
    const atelier = (look, x = '') => `<div class="k-atelier">${Orte.szene(K() && X.screen !== 'kneu' && !(ed && ed.from === 'kneu') ? Orte.ort(K().ev) : 'bar', !X.wide.matches)}<div class="buehne">${B.figur(look)}</div>${x}</div>`;
    const oben2 = (a, titel, x = '') => `<header class="k-leiste">${btn(a, 'Zurück', I.back)}<h1>${titel}</h1>${x}</header>`;
    const wuerfel = `<button class="wuerfel" data-a="kwurf">${I.dice}Würfeln</button>`;
    function viewNew() {
      const d = draft;
      if (step === 1) return `<div class="scr page kneu k-neu eins" style="${farben('bar')}">${oben2('kback', 'Wer bist du?')}${atelier({ ...d.look, m: d.m, name: d.name }, wuerfel)}<div class="list">
        <button class="k-breit" data-a="kchar">Charakter selbst gestalten</button><p class="hinweis">Du fängst im grauen Standard-Shirt an. Coole Oberteile kaufst du dir später im Shop.</p>
        <form id="kform" class="names"><label>Name der Karriere<input id="ktitel" maxlength="22" autocomplete="off" value="${esc(d.titel)}" placeholder="Mein Weg zur WM"></label><label>Dein Name<input id="kname" maxlength="14" autocomplete="off" autocapitalize="words" value="${esc(d.name)}" placeholder="Dein Name"></label><label>Spitzname, wenn du magst<input id="knick" maxlength="18" autocomplete="off" autocapitalize="words" value="${esc(d.nick)}" placeholder="Der Fuchs"></label></form></div><button class="k-los" form="kform">Weiter${I.right}</button></div>`;
      const lv = C.LEVELS, est = { kurz: '6 bis 10', normal: '12 bis 20', lang: '20 bis 30' }[d.long];
      return `<div class="scr page kneu k-neu" style="${farben('bar')}">${oben2('kback', 'Wie schwer soll es werden?')}<div class="list">
        <div class="levels">${Object.keys(lv).map((k) => `<button class="card ${d.level === k ? 'on' : ''}" data-a="klevel:${k}" aria-pressed="${d.level === k}"><b>${lv[k].n}</b><small>${lv[k].t}</small></button>`).join('')}</div>
        ${['leicht', 'normal'].includes(d.level) ? `<section class="box"><h2>Wie gut wirfst du?</h2><p class="sub">${d.known ? `Laut deiner Statistik liegt dein Average bei ${d.known}.` : 'Nur grob, das Spiel lernt dich schnell kennen.'} Das ist der Schnitt mit drei Darts.</p>${seg('kform', d.form, [...new Set([...(d.known ? [d.known] : []), 20, 30, 40, 50, 65])].sort((a, b) => a - b).map((v) => [v, v === d.known ? `${v}, wie zuletzt` : v]), 'wrap')}</section>` : `<section class="box"><p class="sub">${d.level === 'profi' ? 'Achtung: Schon in der Qualifikation brauchst du einen Average um 65, an der Spitze um 100.' : 'Für die Spitze brauchst du einen Average um 65 bis 70.'} Du kannst die Schwierigkeit später ändern.</p></section>`}
        <section class="box"><h2>Wie lang sind die Spiele?</h2>${seg('klong', d.long, [['kurz', 'Kurz'], ['normal', 'Normal'], ['lang', 'Lang']])}<p class="sub">Meistens ${est} Minuten pro Spiel. Bis ganz nach oben sind es ungefähr 60 bis 70 Spiele.</p></section>
        <section class="box"><h2>Womit endet ein Leg?</h2>${seg('kout', d.out, [['double', 'Double Out'], ['master', 'Master Out'], ['single', 'Single Out']])}<p class="sub">Gilt auch für deine Gegner. Single Out ist am leichtesten.</p></section>
        </div><button class="k-los" data-a="kstart">Karriere starten${I.right}</button></div>`;
    }

    // ---------- Deine Karrieren: vier Plätze ----------
    const karrieren = () => X.alleK().map((e) => e.k);
    function wostand(k) { // kurze Zeile: wo und welche Runde
      const t = turnier(k), E = D.EVENTS.find((e) => e.k === k.ev.k), wo = k.ev.k === 'wm' ? 'WM' : E ? E.ort : t.n;
      return t.art === 'einzel' ? wo : `${wo}, ${t.art === 'liga' ? `Spieltag ${t.i + 1}` : t.r}`;
    }
    function viewKarrieren() {
      const l = karrieren(), rest = Math.max(0, Karrieren.MAX - l.length);
      return `<div class="scr kk-alle"><header>${btn('go:home', 'Zurück zum Start', I.back)}<h1>Deine Karrieren</h1></header><div class="kk-plaetze">${l.map((k, i) => `<div class="kk-platz" style="--c:${Orte.FARBE[Orte.ort(k.ev)].a}"><button class="kk-wahl" data-a="kwahl:${i}"><span class="kk-kreis">${B.figur(ich(k))}</span><span class="kk-wer"><b>${esc(Karrieren.titel(k))}</b><small>${esc(wostand(k))}</small></span></button><button class="kk-mehr" data-a="kmehr:${i}" aria-label="${esc(Karrieren.titel(k))} umbenennen oder löschen"></button></div>`).join('')}${`<button class="kk-platz kk-frei" data-a="kneue">${I.plus}<span>Neue Karriere</span></button>`.repeat(rest)}</div></div>`;
    }
    function openMehr(k) {
      let weg = false;
      X.open({
        draw: () => (weg ? `<div class="in">${X.X}<h2>„${esc(Karrieren.titel(k))}“ löschen?</h2><p>Spielstand, Pokale und ${euro(k.money)} sind dann für immer weg. Deine Oberteile, Scheiben und Flights behältst du.</p><div class="pair"><button class="big" data-a="close">Behalten</button><button class="big line kk-weg" data-a="ja">Löschen</button></div></div>`
          : `<form>${X.X}<h2>Karriere bearbeiten</h2><label class="kk-tl">Name der Karriere<input id="ktneu" maxlength="22" autocomplete="off" value="${esc(k.titel || '')}" placeholder="${esc(Karrieren.titel(k))}"></label><button class="big">Speichern</button><button type="button" class="big line kk-weg" data-a="weg">Karriere löschen</button></form>`),
        act: ([a]) => {
          if (a === 'weg') { weg = true; X.redraw(); }
          if (a === 'ja') { X.wegK(k); rep = null; o1 = null; X.close(); if (karrieren().length) X.render(); else X.go('home'); }
        },
        submit: () => { k.titel = document.getElementById('ktneu').value.trim(); if (k === X.K) X.keepK(); else X.keepL(); X.close(); X.render(); },
      });
    }
    const voll = () => X.open({ draw: () => `<div class="in">${X.X}<h2>Speicher voll</h2><p>Auf diesem Gerät ist kein Platz mehr. Es wurde nichts geändert.</p><button class="big" data-a="close">Fertig</button></div>` });
    const anfang = () => { torWeg = 0; tab = 'heute'; sub = null; etg = null; fahrt = null; };

    // ---------- Einführung: drei Bilder, jederzeit zu überspringen ----------
    const steht = (wo, look) => `<div class="ki-fig ${wo}">${B.figur(look)}</div>`;
    const DARTS = `<svg class="ki-darts" viewBox="0 0 60 120" aria-hidden="true">${[-16, 0, 16].map((a) => `<g transform="rotate(${a} 30 110)"><path d="M30 6v22" stroke="#e6ebff" stroke-width="2.4"/><rect x="26" y="28" width="8" height="34" rx="3" fill="#c98a2b"/><path d="M26 36h8M26 43h8M26 50h8" stroke="#7a4d10" stroke-width="1.6"/><path d="M30 62v20" stroke="#222" stroke-width="3"/><path d="M30 78l-10 10v18l10-8 10 8V88z" fill="#fff"/><path d="M30 78l10 10v18l-10-8z" fill="#c3cae6"/></g>`).join('')}</svg>`;
    const WEG = [['bar', 'Kneipe', 'Hier fängst du an'], ['liga', 'Liga', 'Steig auf'], ['tulpe', 'Tour', 'Sechs Turniere'], ['wm', 'Weltmeister', 'Dein Ziel']];
    function viewIntro() {
      const klein = !X.wide.matches, manni = T.WHO.manni.look, kalle = C.person(K(), 'kalle');
      const [bild, titel, text] = [
        () => [`${Orte.szene('bar', klein)}<p class="ki-blase eins">„Na, auch mal werfen?“</p>${steht('ki-links', { ...ich(), kette: false })}${steht('ki-rechts', manni)}${DARTS}`, 'Alles beginnt in der Kneipe', 'Wirt Manni drückt dir drei Darts in die Hand.'],
        () => [`<ol class="ki-weg">${WEG.map(([k, t, u], i) => `<li style="${Orte.stil(k)}">${Orte.szene(k, klein)}<div><b>${t}</b><small>${u}</small></div>${i ? '' : B.figur({ ...ich(), kette: false })}</li>`).join('')}</ol>`, 'Wirf dich nach oben', 'Du wirfst zu Hause auf deine echte Scheibe. Mit Siegen steigst du auf, bis zur WM.'],
        () => [`${Orte.szene('bar', klein)}<p class="ki-blase drei">„Verlierer holt die Erdnüsse.“</p>${steht('ki-mitte', kalle.look)}`, 'Dein erster Gegner: Kalle', 'Er sitzt seit 22 Jahren auf demselben Hocker. Hol ihn da runter.'],
      ][intro]();
      return `<div class="scr k-intro b${intro + 1}" style="${farben('bar')}"><section class="ki-bild">${bild}${intro < 2 ? '<button class="ki-weiter" data-a="kintroende">Überspringen</button>' : ''}</section>
        <div class="ki-txt"><div class="ki-punkte" role="img" aria-label="Bild ${intro + 1} von 3">${[0, 1, 2].map((i) => `<i class="${i <= intro ? 'an' : ''}"></i>`).join('')}</div><h1>${titel}</h1><p>${text}</p></div>
        <button class="k-los" data-a="kintro"><span>${intro < 2 ? 'Weiter' : 'Los geht’s'}</span>${pfeil}</button></div>`;
    }

    // ---------- Wo bin ich? Schild, Rundenleiste, Leiste mit den fünf Bereichen ----------
    const RUNDE = { 1: ['Finale', 'Finale'], 2: ['Halb', 'Halbfinale'], 4: ['Viertel', 'Viertelfinale'], 8: ['Achtel', 'Achtelfinale'], 16: ['32', 'Runde der 32'], 32: ['64', 'Runde der 64'] };
    const STUFE = ['Sieger', 'Finale', 'Halbfinale', 'Viertelfinale', 'Achtelfinale', 'Runde der 32', 'Runde der 64'];
    // o = Ort, u = kleine Zeile, n = Turnier, r = Runde, l = Namen der Punkte, i = der wievielte jetzt dran ist
    function turnier(k) {
      const ev = k.ev, E = D.EVENTS.find((e) => e.k === ev.k), saison = `Saison ${k.season}`;
      const t = { o: Orte.ort(ev), k: ev.k, art: ev.type, n: ev.k === 'quali' ? 'Qualifikation' : ev.name, i: 0 };
      t.u = E ? [ev.name.includes(E.ort) ? '' : E.ort, saison, `Turnier ${k.step + 1} von 7`].filter(Boolean).join(', ') : ev.k === 'letzte' ? `${ev.ort}, ${saison}` : k.ch === 0 ? D.CHAPTERS[0].sub : ev.ort;
      if (ev.type === 'ko') {
        const n = Math.round(Math.log2(ev.n || 2 ** ev.rounds.length * ev.cur.length));
        t.l = Array.from({ length: n }, (_, i) => RUNDE[2 ** (n - 1 - i)][0]); t.i = n - Math.round(Math.log2(ev.cur.length));
        t.r = RUNDE[ev.cur.length / 2][1];
        if (ev.k === 'quali') t.u = `${ev.ort}, Tag ${k.step + 1}`;
      } else if (ev.type === 'liga') { t.l = [1, 2, 3, 4, 5, 6, 7]; t.i = ev.r; t.r = `Spieltag ${ev.r + 1} von 7`; }
      else { t.l = ['Ein Spiel']; t.r = { runde: 'Zum Warmwerden', releg: 'Alles oder nichts', letzte: 'Wer gewinnt, fährt zur WM' }[ev.k]; }
      return t;
    }
    const schild = (t, r = t.r) => `<header class="k-schild sg-${t.o}" style="--n:${Math.max(8, t.n.length)};--r:${Math.max(8, r.length)}"><div><small>${esc(t.u)}</small><h1><b>${esc(t.n)}</b> <span>${esc(r)}</span></h1></div></header>`;
    // Punkt für jede Runde: geschafft, jetzt, kommt noch. aus = hier war Schluss
    function leiste(t, { i = t.i, aus = false, last = false } = {}) {
      const liga = t.art === 'liga', punkte = t.l.map((n, j) => `<li class="${j < i ? 'ok' : j === i ? (aus ? 'aus' : 'nun') : ''}"><i>${j < i ? I.check : j === i && aus ? I.x : liga ? n : ''}</i>${liga ? '' : `<span>${n}</span>`}</li>`).join('');
      const wort = `${esc(t.n)}: ${i >= t.l.length ? 'alles geschafft' : `${esc(t.r)}, ${i + 1} von ${t.l.length}`}`, ol = `<ol style="--n:${t.l.length}" aria-hidden="true">${punkte}</ol>`;
      return t.art === 'einzel' ? `<div class="k-runden" role="img" aria-label="${wort}">${ol}</div>` : `<button class="k-runden ${liga ? 'tage' : ''}" data-a="kbaum${last ? ':last' : ''}" aria-label="${wort}. ${liga ? 'Tabelle' : 'Turnierbaum'} ansehen">${ol}</button>`;
    }
    const NI = { karte: '<path d="M9 4L3 6.500V20l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20"/>', handy: '<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M10.500 18.500h3"/>', heute: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', shop: '<path d="M5 8h14l1 12.500H4zM8.500 10.500V7a3.500 3.500 0 017 0v3.500"/>', vitrine: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v4M8.500 20h7"/>' };
    const TABS = [['karte', 'Karte'], ['handy', 'Handy'], ['heute', 'Heute'], ['shop', 'Shop'], ['vitrine', 'Vitrine']];
    const ungelesen = () => { const k = K(); return k.mail.filter((m) => m.neu).length + (k.chat || []).filter((c) => c.neu).length; };
    const nav = () => { const n = ungelesen(); return `<nav class="k-nav" aria-label="Karriere">${btn('kzur', sub ? 'Zurück' : 'Zurück zum Start', I.back, 'k-zur')}${TABS.map(([k, t]) => { const neu = k === 'handy' && n, tip = k === 'shop' && K().offers.length; return `<button class="${k === 'heute' ? 'k-rund' : ''}" data-a="ktab:${k}" ${k === tab ? 'aria-current="page"' : ''}${neu || tip ? ` aria-label="${t}, ${neu ? `${n} ${n === 1 ? 'neue Nachricht' : 'neue Nachrichten'}` : 'Angebote von Sponsoren'}"` : ''}><span class="k-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${NI[k]}</svg>${neu ? `<em>${n > 9 ? '9+' : n}</em>` : tip ? '<em class="leer"></em>' : ''}</span><span>${t}</span></button>`; }).join('')}</nav>`; };
    const zahnrad = () => btn('ksetup', 'Einstellungen der Karriere', I.gear, 'k-set');
    // Kopf der Bereiche: Streifen vom Ort mit Titel. flach = ohne Bild
    const kopf = (titel, unter, flach) => `<header class="k-kopf ${flach ? 'flach' : ''}">${flach ? '' : Orte.szene(Orte.ort(K().ev), !X.wide.matches)}<div>${btn('kzur', 'Zurück', I.back, 'k-zur')}<h1>${titel}${unter ? `<small>${unter}</small>` : ''}</h1>${zahnrad()}</div></header>`;
    const feld = (a, t, u, x = '') => `<button class="k-feld ${x}" data-a="${a}"><b>${t}</b><small>${u}</small></button>`;
    const champion = () => K().cups.some((c) => c.k === 'wm');
    const aim = () => (K().one ? (K().rank === 1 ? 'Verteidige Platz 1' : 'Hol dir Platz 1 zurück') + (champion() ? '' : ' und werde Weltmeister') : chap().ziel);
    const way = () => `<ol class="k-weg" aria-label="Dein Weg">${D.CHAPTERS.map((c, i) => [i, i < K().ch || (i === 4 && champion())]).map(([i, ok]) => `<li class="${ok ? 'ok' : i === K().ch ? 'nun' : ''}"><i>${ok ? I.check : ''}</i><span>${['Bar', 'Liga', 'Quali', 'Tour', 'WM'][i]}</span></li>`).join('')}</ol>`;
    function ziel(k) {
      const e = k.ev.k;
      if (k.ch === 0) return { runde: 'Kalle schlagen', pokal: 'Den Pokal holen' }[e] || 'Ins Finale kommen';
      if (k.ch === 1) return e === 'releg' ? 'Gewinnen und aufsteigen' : 'Unter die ersten 2';
      if (k.ch === 2) return 'Tourkarte holen';
      if (e === 'letzte') return 'Zur WM fahren';
      if (e === 'wm') return 'Weltmeister werden';
      if (k.one) return k.rank === 1 ? 'Platz 1 halten' : 'Zurück auf Platz 1';
      return k.rank > 64 ? 'Unter die ersten 64' : k.rank > 32 ? 'Unter die ersten 32' : k.rank > 10 ? 'Unter die ersten 10' : 'Nummer 1 werden';
    }
    const tisch = (k) => (k.ev.type === 'liga' ? k.ev : k.last && k.last.type === 'liga' ? k.last : null);
    // Dein Platz in der Liste, die am jetzigen Ort zählt
    function platz(k) {
      if (k.ch === 0) return ['Stammgäste', `Platz ${1 + D.BAR.filter((id) => !(k.h2h[id] && k.h2h[id][0])).length} von ${D.BAR.length + 1}`];
      if (k.ch === 1) { const l = tisch(k); return ['Tabelle', l && l.rounds.length ? `Platz ${C.standings(k, { ids: l.ids, rounds: l.rounds }).findIndex((x) => x.id === 'ich') + 1} von 8` : 'Noch kein Spiel']; }
      if (k.ch === 2) return ['Tourkarte', `${Math.min(5, k.qp)} von 5 Punkten`];
      return ['Weltrangliste', `Platz ${k.rank}`];
    }

    // ---------- Heute ----------
    function heute() {
      const k = K(), m = C.match(k), t = turnier(k), run = X.KG && X.KG.visits.length > 0, p = platz(k);
      const paar = `<div class="k-paar"><button data-a="kchar" aria-label="Deinen Charakter ändern">${B.figur(ich())}</button><button data-a="kperson:${m.id}" aria-label="${esc(m.p.n)} ansehen">${B.figur(m.p.look)}</button></div>`;
      if (X.wide.matches) return plakat(k, m, t, run, p, paar);
      return `<section class="k-buehne">${Orte.szene(t.o, !X.wide.matches)}<i class="k-saum"></i>${btn('go:karrieren', 'Zurück zu deinen Karrieren', I.back, 'k-zur')}${zahnrad()}${schild(t)}${paar}</section>
        <p class="k-namen"><b>${esc(k.name)}</b> gegen <b>${vorname(m.p.n)}</b></p>
        ${leiste(t)}
        <div class="k-tun"><button class="k-los" data-a="kvs"><span>${run ? 'Weiterspielen' : 'Zum Spiel'}<small>gegen ${esc(m.p.n)}</small></span>${pfeil}</button>${feld('kziel', 'Dein Ziel', ziel(k))}${feld('kliste', p[0], p[1])}</div>`;
    }
    // Quer: Turnier als Plakat über den ganzen Bildschirm, darunter drei Knöpfe
    function plakat(k, m, t, run, p, paar) {
      const n = t.l.length, wo = t.art === 'einzel' ? 'Ein Spiel' : t.art === 'liga' ? `${t.i} von ${n} gespielt` : `Runde ${t.i + 1} von ${n}`;
      return `<section class="k-buehne">${Orte.szene(t.o, false)}<i class="k-saum"></i>${zahnrad()}<header class="k-titel" style="--n:${t.n.length};--rl:${t.r.length}"><small>${esc(t.u)}</small><h1><b>${esc(t.n)}</b> <span>${esc(t.r)}</span></h1></header>${paar}</section>
        <div class="k-drei"><button data-a="kverlauf"><span><b>Turnierverlauf</b><small>${wo}</small></span>${t.art === 'ko' ? astwerk(n, t.i) : ''}</button><button class="k-los" data-a="kvs"><span>${run ? 'Weiterspielen' : 'Nächstes Spiel'}<small>gegen ${esc(m.p.n)}</small></span>${pfeil}</button><button data-a="kliste"><span><b>Standings</b><small>${p[0]}<br>${p[1]}</small></span>${TREPPE}</button></div>`;
    }
    // Kleiner Turnierbaum: höchstens vier Runden, dein Weg ist farbig
    function astwerk(n, i) {
      const c = Math.min(4, n), at = i - Math.max(0, Math.min(i - 1, n - c)), dx = 72 / (c - 1); let grau = '', gold = '', p = '';
      for (let r = 0; r < c; r++) for (let j = 0, z = 2 ** (c - 1 - r), h = 68 / z; j < z; j++) {
        const x0 = 4 + dx * r, y = h * (j + .5), du = !j && r <= at;
        if (r < c - 1) { const d = `M${x0} ${y}h${dx * .55}V${h * 2 * ((j >> 1) + .5)}H${x0 + dx}`; if (!j && r < at) gold += d; else grau += d; }
        p += `<circle cx="${x0}" cy="${y}" r="${r === c - 1 ? 6 : 3.6}" ${du ? 'fill="var(--a)"' : 'fill="#fff" opacity=".5"'}/>`;
      }
      return `<svg class="k-ast" viewBox="0 0 84 68" aria-hidden="true"><path d="${grau}" stroke="#fff" stroke-width="2" opacity=".35"/><path d="${gold}" stroke="var(--a)" stroke-width="3.500"/>${p}</svg>`;
    }
    const TREPPE = `<svg class="k-ast" viewBox="0 0 92 68" aria-hidden="true">${[[1, 42, 2, .75], [32, 63, 1, 1], [63, 30, 3, .5]].map(([a, h, z, o]) => `<rect x="${a}" y="${68 - h}" width="28" height="${h}" rx="4" fill="${z === 1 ? 'var(--a)' : '#fff'}" opacity="${o}"/><text x="${a + 14}" y="${84 - h}" text-anchor="middle" font-size="15" font-weight="600" fill="var(--p2)">${z}</text>`).join('')}</svg>`;
    // Turnierverlauf: oben dein Ziel, darunter Turnierbaum, Spieltage oder dein Weg
    const zielZeile = () => `<p class="k-zielz"><small>Dein Ziel</small><b>${esc(ziel(K()))}</b></p>`;
    function openVerlauf() {
      const k = K(), ev = k.ev;
      if (ev.type === 'ko') return openTree(false, zielZeile());
      const t = turnier(k);
      auf({ draw: () => `<div class="in">${X.X}<h2>${esc(t.n)}</h2>${zielZeile()}${ev.type === 'liga' ? `<ol class="k-tage">${ev.days.map((d, i) => {
        const [a, b] = d.find((g) => g.includes('ich')), geg = a === 'ich' ? b : a, g = i < ev.r && ev.rounds[i].find((z) => z.a === 'ich' || z.b === 'ich');
        const s = g && (g.a === 'ich' ? [g.sa, g.sb] : [g.sb, g.sa]), sieg = g && (C.winner(g) ? g.a : g.b) === 'ich';
        return `<li class="${g ? (sieg ? 'ok' : 'aus') : i === ev.r ? 'nun' : ''}"><i>${i + 1}</i><span>${esc(C.person(k, geg).n)}</span><b>${g ? `${s[0]}:${s[1]} ${sieg ? 'Sieg' : 'verloren'}` : i === ev.r ? 'heute' : 'offen'}</b></li>`; }).join('')}</ol>` : `<p>${esc(t.r)}</p>${way()}`}<button class="big" data-a="close">Fertig</button></div>` });
    }
    const openZiel = () => auf({ draw: () => `<div class="in">${X.X}<h2>Dein Ziel</h2><p>${esc(aim())}.</p>${way()}<button class="big" data-a="close">Fertig</button></div>` });

    // ---------- Listen: Stammgäste, Tabelle, Tourkarte, Weltrangliste ----------
    const stand = (id) => { const h = K().h2h[id]; return C.match(K()).id === id ? '<em class="k-an">heute</em>' : `<em>${h ? `${h[0]}:${h[1]}` : 'offen'}</em>`; };
    const zeile = (id, i, wert, x = '') => { const p = C.person(K(), id), ich = id === 'ich'; return `<button class="k-rz ${ich ? 'ich' : ''} ${x}" data-a="${ich ? 'kchar' : `kperson:${id}`}"><b>${i}</b><span class="k-kf">${B.face(p.look)}</span><span>${esc(p.n)}</span>${wert}</button>`; };
    const alle = (ids) => `<div class="k-alle">${ids.map((id) => { const p = C.person(K(), id), h = K().h2h[id]; return `<button data-a="kperson:${id}"><span class="k-kf">${B.face(p.look)}</span><b>${esc(p.n)}</b><small>${h ? `Bilanz ${h[0]}:${h[1]}` : nickOf(p) || esc(p.nat)}</small></button>`; }).join('')}</div>`;
    function liste() {
      const k = K(), t = turnier(k), wo = `${esc(t.n)}, ${esc(t.r)}`;
      if (k.ch === 0) return `${kopf('Die Bar', wo)}<div class="k-inhalt n-auf k-tresen"><section class="k-kreide"><h2>Stammgäste<small>Du gegen sie</small></h2>${D.BAR.map((id) => { const p = C.person(k, id); return `<button data-a="kperson:${id}"><span class="k-kf">${B.face(p.look)}</span><span>${esc(p.n)}</span>${stand(id)}</button>`; }).join('')}</section></div><div class="k-felder">${feld('kziel', 'Dein Weg', `${k.ch + 1} von 5`)}${feld('kziel', 'Dein Ziel', ziel(k))}</div>`;
      if (k.ch === 1) {
        const l = tisch(k), tab8 = C.standings(k, l && l.rounds.length ? { ids: l.ids, rounds: l.rounds } : { ids: ['ich', ...D.LIGA], rounds: [] });
        return `${kopf('Tabelle', wo)}<div class="k-inhalt n-auf k-tab8">${tab8.map((x, i) => zeile(x.id, i + 1, `<small>${x.la}:${x.lb}</small><em>${x.p}</em>`, i === 1 ? 'cut' : '')).join('')}</div>${leiste(t)}<div class="k-felder">${feld('kziel', 'Dein Ziel', ziel(k))}${feld('kgegner', 'Gegner', 'Alle sieben')}</div>`;
      }
      if (k.ch === 2) return `${kopf('Tourkarte', wo)}<div class="k-inhalt n-auf k-karte5"><section class="k-fuenf"><p><b>${Math.min(5, k.qp)}</b> von 5 Punkten</p><div role="img" aria-label="${Math.min(5, k.qp)} von 5 Punkten">${Array.from({ length: 5 }, (_, i) => `<i class="${i < k.qp ? 'on' : ''}"></i>`).join('')}</div><p class="k-leise">Jeder Sieg bringt einen Punkt, und die Punkte bleiben stehen. Ein Tagessieg reicht auch.</p></section><section class="k-reihe">${[...new Set([...D.QUALI, ...(k.ev.cur || []).filter((id) => id !== 'ich')])].map((id) => { const p = C.person(k, id); return `<button class="k-rz" data-a="kperson:${id}"><b></b><span class="k-kf">${B.face(p.look)}</span><span>${esc(p.n)}</span>${stand(id)}</button>`; }).join('')}</section></div>${leiste(t)}<div class="k-felder">${feld('kziel', 'Dein Ziel', ziel(k))}${feld('kbaum', 'Turnierbaum', esc(t.r))}</div>`;
      const l = C.table(k), my = l.findIndex((x) => x.id === 'ich'), idx = [...new Set([3, 4, 5, 6, 7, 8, 9, ...[-2, -1, 0, 1, 2].map((d) => my + d)])].filter((i) => i >= 3 && i < l.length).sort((a, b) => a - b), kurz = (n) => { const w = n.split(' '); return w.length > 1 ? `${w[0][0]}. ${w.slice(1).join(' ')}` : n; };
      let vor = 2;
      const rows = idx.map((i) => { const luecke = i - vor > 1 ? '<p class="k-luecke" aria-hidden="true">···</p>' : ''; vor = i; return luecke + zeile(l[i].id, i + 1, `<em>${l[i].p.toLocaleString('de-DE')}</em>`); }).join('');
      const sockel = [1, 0, 2].map((i) => { const p = C.person(k, l[i].id), me = l[i].id === 'ich'; return `<button class="k-so so${i + 1} ${me ? 'ich' : ''}" data-a="${me ? 'kchar' : `kperson:${l[i].id}`}"><span>${B.figur(p.look)}</span><i><strong>${i + 1}</strong><b>${esc(me ? p.n : kurz(p.n))}</b><small>${l[i].p.toLocaleString('de-DE')}</small></i></button>`; }).join('');
      return `${kopf('Weltrangliste', wo)}<div class="k-inhalt n-auf k-welt3"><div class="k-podest">${sockel}</div><div class="k-reihe">${rows}</div></div><div class="k-felder">${feld('kpunkte', 'Deine Punkte', l[my].p.toLocaleString('de-DE'))}${feld('kgegner', 'Die Großen', 'der Tour')}</div>`;
    }
    const openAlle = () => { const k = K(), [n, ids] = k.ch === 0 ? ['Stammgäste', D.BAR] : k.ch === 1 ? ['Deine Gegner', D.LIGA] : k.ch === 2 ? ['Deine Gegner', D.QUALI] : ['Die Großen der Tour', D.TOUR]; auf({ draw: () => `<div class="in">${X.X}<h2>${n}</h2>${alle(ids)}<button class="big" data-a="close">Fertig</button></div>` }); };
    const openPunkte = () => auf({ draw: () => { const p = K().pts.ich, max = Math.max(1, ...p); return `<div class="in">${X.X}<h2>Deine Punkte</h2><p>Jedes Turnier zählt ein Jahr lang. Danach ersetzt das neue Ergebnis das alte.</p><div class="k-balken">${D.EVENTS.map((E, i) => `<div><span>${T.ORT[E.k].n}</span><i style="--w:${Math.round((100 * p[i]) / max)}%"></i><b>${p[i].toLocaleString('de-DE')}</b></div>`).join('')}</div><button class="big" data-a="close">Fertig</button></div>`; } });

    // ---------- Karte: das Dart-Haus ----------
    function ergebnis(h, k) {
      if (h.da && (!h.war || k.season === 1 || h.i >= 3)) return turnier(k).r;
      if (!h.war) return '';
      if (h.i === 0) return h.r === 0 ? 'Kneipenmeister' : 'Im Finale';
      if (h.i === 1) return h.r === 0 ? 'Meister' : 'Aufgestiegen';
      if (h.i === 2) return 'Tourkarte geholt';
      return h.r === -1 ? (h.k === 'wm' ? 'Nicht dabei' : 'Gespielt') : h.k === 'wm' && h.r === 0 ? 'Weltmeister' : STUFE[h.r];
    }
    function karte() {
      const k = K(), H = C.haus(k), hier = H.findIndex((h) => h.da), m = C.match(k), wide = X.wide.matches, sel = etg == null ? hier : etg, von = fahrt == null ? hier : fahrt;
      const stock = (h) => { const zu = !h.war && !h.da, next = zu && h.i === hier + 1, n = T.ORT[h.k].n, r = zu ? (next ? 'Als Nächstes' : '') : ergebnis(h, k);
        return `<button class="k-stock ${h.da ? 'da' : zu ? `zu ${next ? 'bald' : ''}` : 'war'} ${wide && sel === h.i ? 'an' : ''}" style="${Orte.stil(h.k)}" data-a="kstock:${h.i}" ${zu ? 'disabled' : ''} aria-label="Stockwerk ${h.i + 1}: ${n}${r ? ', ' + r : ''}${h.da ? ', hier bist du' : ''}"><span class="k-nr">${h.i + 1}</span><span class="k-raum"><img src="${Orte.foto(h.k, k.use.board)}" alt="" decoding="async">${h.da ? `<span class="k-zwei2">${B.figur(ich())}${B.figur(m.p.look)}</span>` : ''}<span class="k-tafel"><b>${n}</b>${r ? `<small>${r}</small>` : ''}</span></span></button>`; };
      const unter = k.ch < 3 ? `Kapitel ${k.ch + 1}, ${chap().sub}` : `Saison ${k.season}, Turnier ${k.step + 1} von 7`;
      return `${kopf('Karte', unter, true)}<div class="k-haus n-auf"><div class="k-bau"><i class="k-dach"></i>${H.slice().reverse().map(stock).join('')}<span class="k-korb" style="--e:${hier};--von:${von}" aria-hidden="true">${B.figur(ich(), { kopf: true })}<i></i></span></div><i class="k-boden"></i></div>${wide ? etage(H[sel]) : ''}`;
    }
    // Drei Sätze aus dem, was dort wirklich passiert ist: erstes Spiel, das beste dazwischen, letztes Spiel
    function geschichte(h) {
      const k = K(), o = T.ORT[h.k], l = h.l, wer = (id) => C.person(k, id), g = [];
      const satz = (f, i, ende) => {
        const p = wer(f.i), titel = ende && f.t === 'ko' && f.n === 1, art = f.w ? (titel && ['bar', ...D.EVENTS.map((e) => e.k)].includes(f.e) ? (f.f >= 60 ? 'titelfin' : 'titel') : ['max', 'back', 'null', 'last'].includes(f.x) ? f.x : f.f >= 60 ? 'fin' : 'sieg') : titel ? 'finalweg' : f.x === 'max' ? 'max' : 'weg', s = T.SATZ[art];
        return { p: p.look, s: esc(s[i % s.length]).replace('{g}', esc(p.n)).replace('{stand}', esc(f.s)).replace('{fin}', f.f) };
      };
      const rede = ([id, s]) => ({ p: (T.WHO[id] && T.WHO[id].look) || wer(id).look, s: `${vorname(wer(id).n)}: „${esc(s)}“` }), wert = (f) => ({ max: 5, back: 4, last: 3, null: 2 })[f.x] || (f.f >= 60 ? 3 : f.w ? 1 : 0);
      if (l.length < 3) g.push({ p: ich(), s: esc(o.da) });
      if (l.length < 2) g.push(rede(o.an[0]));
      if (!l.length) g.push(rede(h.war && !h.da ? o[h.r === 0 || h.i < 3 ? 'sieg' : 'weg'][0] : o.an[1]));
      if (l.length) { const e = l.length - 1; g.push(satz(l[0], 0, e === 0 && !h.da)); if (e > 1) { const mitte = l.slice(1, e).reduce((a, b) => (wert(b) > wert(a) ? b : a)); g.push(satz(mitte, 1, false)); } if (e > 0) g.push(satz(l[e], 2, !h.da)); }
      return g.slice(0, 3).map((x, i) => `<li><span class="k-kf">${B.face(x.p)}</span><div><b>${o.t[i]}</b><p>${x.s}</p></div></li>`).join('');
    }
    function etage(h) {
      const k = K(), r = h.da ? `Hier bist du gerade, ${turnier(k).r}` : [ergebnis(h, k), h.s ? `Saison ${h.s}` : ''].filter(Boolean).join(', '), cup = k.cups.some((c) => c.k === h.k);
      return `<article class="k-etage" style="${Orte.stil(h.k)}"><header>${Orte.szene(h.k, !X.wide.matches, 'oe-')}<i class="k-saum"></i>${btn('kzur', 'Zurück zur Karte', I.back, 'k-zur')}<h1>${T.ORT[h.k].n}<small>${r}</small></h1>${cup ? `<button class="k-cup" data-a="kpokal:${h.k}" aria-label="Pokal ansehen">${B.cup(h.k)}</button>` : ''}</header><ul class="k-story n-auf">${geschichte(h)}</ul>${X.wide.matches ? '' : `<button class="k-zeile" data-a="kzur">Zurück zur Karte${mehr}</button>`}</article>`;
    }

    // ---------- Handy: Nachrichten und Schlagzeilen ----------
    function kontakt(w, g) {
      const k = K(), W = T.WHO[w];
      if (w === 'stamm') { const e = g && g.l[g.l.length - 1]; return { n: 'Stammtisch', u: 'Zum Goldenen Dart', b: B.face(C.person(k, (e && e.wer) || 'gerda').look) }; }
      if (w.startsWith('sp:')) { const s = D.SPONSORS[w.slice(3)]; return { n: s.n, u: s.was, b: B.logo(s.z, s.c) }; }
      const p = W && W.look && !D.CAST[w] ? { n: W.n, look: W.look } : C.person(k, w), m = C.match(k);
      return { n: esc(p.n), u: m.id === w ? `Nächstes Spiel, ${turnier(k).r}` : W ? W.was : nickOf(p) || esc(p.nat || ''), b: B.face(p.look) };
    }
    const zeit = (z) => { const d = K().week - z; return d <= 0 ? 'Heute' : d === 1 ? 'Vor 1 Woche' : `Vor ${d} Wochen`; };
    const sagt = (e) => (e.wer ? `${vorname(C.person(K(), e.wer).n)}: ` : '');
    const blatt = (n, gross) => `<article class="k-blatt ${gross ? 'k-gr' : ''}"><small>${esc(n.b)}, ${esc(n.d)}</small><h2>${esc(n.t)}</h2>${gross ? `<div class="k-foto">${B.figur(ich(), { jubel: 1 })}</div>` : ''}<p>${esc(n.s)}</p></article>`;
    const zeitung = () => { const l = K().news; return l.length ? l.slice(0, 25).map((n, i) => blatt(n, i === 0)).join('') : `<article class="k-blatt k-gr"><small>Dart-Kurier</small><h2>Noch keine Schlagzeilen</h2><p>Nach deinem ersten Spiel steht hier etwas über dich.</p></article>`; };
    function handy() {
      const k = K(), G = C.gespraeche(k), n = ungelesen(), wide = X.wide.matches, top = k.news[0], wahl = sub && sub.k === 'chat' ? sub.w : null;
      const reihe = (g) => { const c = kontakt(g.w, g), e = g.l[g.l.length - 1], neu = g.l.filter((x) => x.neu).length, offen = e.q && !neu;
        return `<button class="k-post ${neu ? 'neu' : ''}" data-a="kchat:${esc(g.w)}" ${wide && wahl === g.w ? 'aria-current="true"' : ''}><span class="k-kf">${c.b}</span><span><b>${c.n}</b><small>${esc(e.back || sagt(e) + e.t[e.t.length - 1])}</small></span><span><i>${zeit(e.z)}</i>${neu ? `<em>${neu}<span class="vh"> neu</span></em>` : offen ? '<em class="k-off">Antworten</em>' : ''}</span></button>`; };
      const links = `${kopf('Handy', n ? `${n} neue ${n === 1 ? 'Nachricht' : 'Nachrichten'}` : 'Alles gelesen')}<div class="k-inhalt n-auf k-eingang"><button class="k-kurier" data-a="kblatt" ${wide && !wahl ? 'aria-current="true"' : ''}><span class="k-foto">${B.figur(ich(), { jubel: 1 })}</span><span><small>Dart-Kurier${top && top.neu ? ', neu' : ''}</small><b>${top ? esc(top.t) : 'Noch keine Schlagzeilen'}</b></span></button><div class="k-liste">${G.map(reihe).join('')}</div><button class="k-zeile" data-a="kblatt">Alle Schlagzeilen${mehr}</button></div>`;
      const rechts = wahl ? gespraech(G.find((g) => g.w === wahl)) : `<div class="k-zeitung n-auf">${zeitung()}</div>`;
      if (wide) return `<div class="k-links">${links}</div><section class="k-rechts">${rechts}</section>`;
      return !sub ? links : wahl ? rechts : `${kopf('Schlagzeilen', 'Dart-Kurier')}<div class="k-inhalt k-zeitung n-auf">${zeitung()}</div>`;
    }
    function gespraech(g) {
      if (!g) return '';
      const c = kontakt(g.w, g), frage = g.l.slice().reverse().find((e) => e.q);
      let z = null;
      const teile = g.l.map((e) => { const tag = e.z !== z ? `<time>${zeit(e.z)}</time>` : ''; z = e.z; return `${tag}${e.t.map((t, i) => `<p>${i || !e.wer ? '' : `<b>${vorname(C.person(K(), e.wer).n)}</b>`}${esc(t)}</p>`).join('')}${e.ich ? `<p class="ich"><span class="vh">Du: </span>${esc(e.ich)}</p>${e.back ? `<p>${esc(e.back)}</p>` : ''}` : ''}`; }).join('');
      return `<div class="k-chat"><header><div>${btn('kzur', 'Zurück', I.back, 'k-zur')}<span class="k-kf">${c.b}</span><h1>${c.n}<small>${c.u}</small></h1></div></header><div class="k-verlauf" tabindex="0" role="log" aria-label="Nachrichten von ${c.n}">${teile}</div>
        ${frage ? `<div class="k-antwort"><p>Was antwortest du?</p><div>${frage.q.map((a, i) => `<button data-a="kschreib:${frage.art}:${frage.id}:${i}">${esc(a[0])}</button>`).join('')}<button data-a="kschreib:${frage.art}:${frage.id}:-1">Nichts schreiben</button></div></div>` : ''}</div>`;
    }

    // ---------- Shop ----------
    const contract = (o) => `<dl><div><dt>sofort</dt><dd>${euro(o.hand)}</dd></div><div><dt>${C.PER[o.per]}</dt><dd>${euro(o.je)}</dd></div><div><dt>Bonus für ${C.goalText(o)}</dt><dd>${euro(o.bonus)}</dd></div></dl>`;
    const over = (o) => (K().ch < 3 ? 'Läuft bis zum Ende dieses Turniers' : `Läuft noch ${o.left} ${o.left === 1 ? 'Turnier' : 'Turniere'}`);
    const flug = (k) => Flights.gross(k);
    const hemd = (k) => B.figur({ ...ich(), kleid: C.kleid(k), kette: false, m: k }, { kleid: 1 });
    const WARE = { board: ['Scheiben', 'Gelten in der ganzen App', (k) => Disc.as(k, () => Disc.svg({ nums: false, goal: ['D16'] }))], flight: ['Flights', 'So sehen deine Darts aus', flug], shirt: ['Oberteile', 'Zeit für etwas Schöneres als Grau', hemd] };
    const traegt = (c, k) => K().use[c] === k && (c !== 'shirt' || C.kleidung(K()) === C.kleid(k));
    function regal(c) {
      const k = K();
      const kachel = (it) => { const has = k.own[c].includes(it.k), on = traegt(c, it.k); return `<button class="${on ? 'on' : ''} ${has ? '' : 'zu'} ${it.top ? 'top' : ''}" data-a="kware:${c}:${it.k}" ${on ? 'aria-pressed="true"' : ''} ${!has && it.nur ? 'disabled' : ''}><span>${WARE[c][2](it.k)}</span><b>${it.n}</b><small>${on ? (c === 'shirt' ? 'Hast du an' : 'In Benutzung') : has ? (c === 'shirt' ? 'Anziehen' : 'Benutzen') : it.nur ? it.wie : euro(it.p)}</small></button>`; };
      const alle = D.SHOP[c].filter((it) => it.p || it.nur || k.own[c].includes(it.k)), gruppe = (t, u, f) => `<h3>${t}<small>${u}</small></h3>${alle.filter(f).map(kachel).join('')}`;
      return `<div class="k-waren k-w-${c} n-auf">${c === 'shirt' ? `${gruppe('Die große Show', 'Laut, auffällig, einmalig', (it) => it.top && !it.an && !it.sieg)}${gruppe('Trikots', 'Mit deinem Namen auf der Brust', (it) => !it.top)}${gruppe('Andenken', 'Geschenkt, sobald du das Turnier gespielt hast', (it) => it.an)}${gruppe('Siegerversionen', 'Nur für Siege, nicht zu kaufen', (it) => it.sieg)}<button class="k-breit" data-a="kchar">Charakter ändern</button>` : alle.map(kachel).join('')}</div>`;
    }
    function sponsoren() {
      const k = K(), firma = (o, inhalt, x = '') => { const s = D.SPONSORS[o.s]; return `<section class="k-firma ${x}"><h2>${B.logo(s.z, s.c)}<span>${s.n}<small>${s.was}</small></span></h2>${inhalt}</section>`; };
      const an = k.offers.map((o, i) => firma(o, `${contract(o)}<p>Für ${k.ch < 3 ? 'das nächste Turnier' : o.left + ' Turniere'}</p><button class="k-ja" data-a="kvertrag:${i}">Unterschreiben</button>`, 'neu')).join(''), da = k.deals.map((o) => firma(o, `<dl><div><dt>${C.PER[o.per]}</dt><dd>${euro(o.je)}</dd></div></dl><p>Ziel: ${C.goalText(o)}${o.ziel === 'siege' ? `, ${Math.min(o.ok, o.n)} geschafft` : ''}</p><p>${over(o)}</p>`)).join('');
      return `<div class="k-firmen n-auf">${an ? `<h3>Wer soll auf dein Trikot?</h3>${an}<button class="k-breit" data-a="kabsage">${k.offers.length > 1 ? 'Beide ablehnen' : 'Ablehnen'}</button>` : ''}${da ? `<h3>Deine Verträge</h3>${da}` : ''}${an || da ? '' : `<p class="k-nix">${k.ch < 1 ? 'In der Bar interessiert sich noch keine Firma für dich. Ab der Liga ändert sich das.' : 'Nach dem nächsten Turnier kommen neue Angebote.'}</p>`}</div>`;
    }
    function shop() {
      const k = K(), t = turnier(k), wide = X.wide.matches, s = sub && sub.k, name = (c) => D.SHOP[c].find((x) => x.k === k.use[c]).n, L = k.lohn;
      const konto = `<section class="k-konto"><p>Auf dem Konto</p><strong style="--n:${euro(k.money).length}">${euro(k.money)}</strong><p>${L ? `${euro(L.n)} ${L.in ? `für den Sieg in ${esc(L.in)}` : 'aus dem letzten Spiel'}` : k.total ? `${euro(k.total)} insgesamt verdient` : 'Noch nichts verdient'}</p>${wide ? `<div>${B.figur(ich())}</div>` : ''}</section>`;
      const logos = [...k.offers, ...k.deals].slice(0, 2).map((o) => B.logo(D.SPONSORS[o.s].z, D.SPONSORS[o.s].c)).join(''), kachel = (a, bild, t, u) => `<button data-a="ksub:${a}"><span class="k-kb ${a}">${bild}</span><b>${t}</b><small>${u}</small>${mehr}</button>`;
      const kacheln = `<div class="k-kacheln">${kachel('sponsor', logos || '<i></i>', 'Sponsoren', k.offers.length ? `${k.offers.length} ${k.offers.length === 1 ? 'Angebot' : 'Angebote'}` : k.deals.length ? `${k.deals.length} ${k.deals.length === 1 ? 'Vertrag' : 'Verträge'}` : k.ch < 1 ? 'Ab der Liga' : 'Bald neue Angebote')}${Object.keys(WARE).map((c) => kachel(c, WARE[c][2](k.use[c]), WARE[c][0], c === 'shirt' && !traegt('shirt', k.use.shirt) ? 'Eigene Kleidung' : name(c))).join('')}</div>`;
      const titel = s === 'sponsor' ? ['Sponsoren', k.deals.length ? `${k.deals.length} ${k.deals.length === 1 ? 'Vertrag' : 'Verträge'}` : 'Noch kein Vertrag'] : s === 'shirt' && C.kleidung(k) === 'trikot' ? ['Oberteile', 'Farben änderst du bei deinem Charakter'] : s ? WARE[s] : null, seite = s === 'sponsor' ? sponsoren() : s ? regal(s) : '';
      if (wide) return `${kopf(s ? titel[0] : 'Shop', s ? titel[1] : `${esc(t.n)}, ${esc(t.r)}`)}<div class="k-inhalt k-laden">${konto}${s ? seite : kacheln}</div>`;
      return s ? `${kopf(titel[0], `${euro(k.money)} auf dem Konto`)}<div class="k-inhalt k-laden">${seite}</div>` : `${kopf('Shop', `${esc(t.n)}, ${esc(t.r)}`)}<div class="k-inhalt k-laden">${konto}${kacheln}</div>`;
    }

    // ---------- Vitrine ----------
    const when = (c) => esc(String(c.d || '').replace(/, .*/, '')); // „Saison 2, Tulpen Masters“ -> „Saison 2“
    const CUPS = { pokal: ['Kleiner Pokalabend', 'Goldener Dart'], bar: ['Kneipenmeisterschaft', 'Goldener Dart'], liga: ['Kreisliga', 'Kreisliga Nord'], ...Object.fromEntries(D.EVENTS.map((e) => [e.k, [e.name, e.ort]])) };
    const KURZ = { nebel: 'Nebelhorn', hoch: 'Highland', tulpe: 'Tulpen', krone: 'Wien', iberia: 'Iberia', liga: 'Kreisliga', bar: 'Kneipe', pokal: 'Pokalabend', lichter: 'Lichter', wm: 'WM' };
    function vitrine() {
      const k = K(), won = (id) => k.cups.filter((x) => x.k === id).length, da = Object.keys(CUPS).filter(won).length, erf = `${Object.keys(k.ach).length} von ${Object.keys(D.ACH).length}`, s = sub && sub.k;
      const platz1 = (id) => { const n = won(id), t = `<span>${B.cup(id)}</span><small>${KURZ[id]}${n > 1 ? `, ${n}×` : ''}</small>`; return n ? `<button data-a="kpokal:${id}" aria-label="${CUPS[id][0]}${n > 1 ? `, ${n} Mal gewonnen` : ''}">${t}</button>` : `<div class="leer"><span class="vh">${CUPS[id][0]}, noch offen</span>${t}</div>`; };
      if (s === 'zahlen') { const n = k.num, z = (b, t) => `<div><dt>${t}</dt><dd>${b}</dd></div>`; return `${kopf('Zahlen', `${n.m} ${n.m === 1 ? 'Spiel' : 'Spiele'}`)}<dl class="k-inhalt k-zahlen n-auf">${z(`${n.w}/${n.m}`, 'Siege')}${z(num(n.darts ? (3 * n.pts) / n.darts : null), 'Average')}${z(n.m ? num(n.bestavg) : '–', 'Bester Average')}${z(n.high || '–', 'Höchste Aufnahme')}${z(n.fin || '–', 'Höchstes Finish')}${z(n.c180, '180er')}${z(n.top, 'Längste Serie')}${z(k.best ? 'Platz ' + k.best : '–', 'Beste Platzierung')}${z(k.goals, 'Verträge erfüllt')}${z(euro(k.total), 'Verdient')}</dl>`; }
      if (s === 'erfolge') return `${kopf('Erfolge', erf)}<ul class="k-inhalt k-erfolge n-auf" tabindex="0">${Object.entries(D.ACH).sort((a, b) => !!k.ach[b[0]] - !!k.ach[a[0]]).map(([id, [t, u]]) => `<li class="${k.ach[id] ? 'on' : ''}"><i>${k.ach[id] ? I.check : I.lock}</i><span><b>${t}</b><small>${u}</small></span></li>`).join('')}</ul>`;
      const bretter = X.wide.matches ? [['nebel', 'tulpe', 'hoch', 'krone', 'iberia'], ['pokal', 'bar', 'liga', 'lichter', 'wm']] : [['wm'], ['krone', 'iberia', 'lichter'], ['nebel', 'tulpe', 'hoch'], ['pokal', 'bar', 'liga']];
      return `${kopf('Vitrine', `${da} von ${Object.keys(CUPS).length} Pokalen`)}<div class="k-inhalt k-regale n-auf">${bretter.map((l) => `<div class="k-brett n${l.length}">${l.map(platz1).join('')}</div>`).join('')}</div><div class="k-felder">${feld('ksub:zahlen', 'Zahlen', 'Alle Spiele')}${feld('ksub:erfolge', 'Erfolge', erf)}</div>`;
    }

    // Ein Pokal groß im Scheinwerferlicht. Ältere Siege kennen Ergebnis und Average nicht.
    function viewCup() {
      const l = K().cups.filter((c) => c.k === cupK), c = l[0], x = (c && c.x) || {}, p = c && x.id && Object.prototype.hasOwnProperty.call(D.CAST, x.id) ? C.person(K(), x.id) : null, tile = (b, s) => `<div><b>${b}</b><small>${s}</small></div>`;
      if (!c) return karriere();
      return `<div class="scr pokalbild k-ein" style="${Orte.stil(cupK === 'pokal' ? 'bar' : cupK)}"><svg class="bild licht" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="kegel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c8" stop-opacity=".5"/><stop offset="1" stop-color="#ffd257" stop-opacity="0"/></linearGradient></defs><path d="M150-10h100l110 610H40z" fill="url(#kegel)"/><path d="M-20-10h50l230 560H110zM420-10h-50L140 550h150z" fill="url(#kegel)" opacity=".4"/></svg>
        <header>${btn('go:karriere', 'Zurück zur Vitrine', I.back)}</header><div class="gross">${B.cup(cupK)}</div>
        <div class="info2"><h1>${CUPS[cupK][0]}</h1><p>${[CUPS[cupK][1], when(c)].join(', ')}</p>
        ${x.s ? `<div class="box drei">${tile(esc(x.s), 'Finale')}${tile(num(Number(x.avg)), 'Average')}${Number(x.fin) > 0 ? tile(Number(x.fin), 'Höchstes Finish') : ''}</div>` : ''}
        ${p ? `<button class="box gegner" data-a="kperson:${x.id}"><span class="who2">${B.face(p.look, '#0004')}</span><span><small>Im Finale gegen</small><b>${esc(p.n)}</b></span></button>` : c.g ? `<div class="box"><p>Im Finale gegen <b>${esc(c.g)}</b></p></div>` : ''}
        ${l.length > 1 ? `<div class="box"><p>${l.length} Mal gewonnen: ${l.map((y) => when(y)).join(', ')}</p></div>` : ''}</div></div>`;
    }

    function karriere() {
      if (imTor()) return torBild();
      const H = tab === 'karte' && sub ? C.haus(K())[sub.i] : null;
      const inhalt = tab === 'heute' ? (sub ? liste() : heute()) : tab === 'karte' ? (H && !X.wide.matches ? etage(H) : karte()) : { handy, shop, vitrine }[tab]();
      return `<div class="scr n-k k-${tab} ${sub ? 'k-sub' : ''} tx-${Orte.ort(K().ev)}" style="${farben()}">${nav()}<main class="k-in">${inhalt}</main></div>`;
    }

    // ---------- Tor 3: geheime Spiele um Geld ----------
    const TU = TorUI(X, ich);
    let torEnde = false, torWeg = 0; // torEnde = Ergebnis steht gerade da, torWeg = verlorener Einsatz nach dem Aufgeben
    const imTor = () => X.screen === 'karriere' && tab === 'heute' && !sub && (torWeg || Tor.an(X.K) || (Tor.ruft(X.K) && !(X.KG && X.KG.visits.length)));
    const torBild = () => (torWeg ? TU.verloren(torWeg) : Tor.an(X.K) ? TU.wartet() : TU.einladung());
    const torSpiel = () => { const g = X.KG && X.KG.visits.length ? X.KG : Tor.spiel(X.K); X.start(g.done ? { ...g, done: false } : g); };
    function torAuf() { torEnde = false; torWeg = X.K.tor.e; Tor.weg(X.K); X.KG = null; X.keepK(); tab = 'heute'; sub = null; X.go('karriere'); }

    // ---------- Vor dem Spiel ----------
    function versus() {
      const k = K(), m = C.match(k), t = turnier(k), p = m.p, run = X.KG && X.KG.visits.length > 0, kopfb = (l, n) => `${B.face(l)}<b style="--n:${Math.max(6, n.length)}">${esc(n)}</b>`;
      return `<div class="scr k-vor" style="${farben(t.o)}"><section class="k-buehne">${Orte.szene(t.o, !X.wide.matches)}<i class="k-saum"></i></section>${btn('go:karriere', 'Zurück', I.back, 'k-zur')}${schild(t)}
        <div class="k-koepfe"><button class="ich" data-a="kchar" aria-label="${esc(k.name)}, Charakter ändern">${kopfb(ich(), k.name)}</button><strong aria-label="gegen">VS</strong><button data-a="kperson:${m.id}" aria-label="${esc(p.n)} ansehen">${kopfb(p.look, p.n)}</button></div>
        ${leiste(t)}
        <section class="k-text"><blockquote>${esc(m.line)}</blockquote><p class="k-werte"><span>Stärke <b>${C.skill(p.w)}</b></span> <span>Direkter Vergleich <b>${m.h[0] + m.h[1] ? `${m.h[0]}:${m.h[1]}` : 'noch keiner'}</b></span></p>
          <p>${legsText(m.f)}, ${m.f.start}, ${{ double: 'Double Out', master: 'Master Out', single: 'Single Out' }[k.out]}. ${run ? 'Das Spiel läuft schon.' : m.first ? `${vorname(p.n)} beginnt.` : 'Du beginnst.'}</p></section>
        <button class="k-los" data-a="kspiel"><span>${run ? 'Weiterspielen' : 'An die Scheibe'}</span>${pfeil}</button></div>`;
    }
    const rankOr = (id) => (K().ch >= 3 && K().pts[id] ? 'Platz ' + C.rankOf(K(), id) : esc(C.person(K(), id).nat));

    // ---------- Nach dem Spiel ----------
    const neueTeile = () => D.TEILE.filter((t) => rep.ach.includes(t.ach) && !(rep.had || []).includes(t.k));
    // Ergebnis ausrechnen, aber erst mit „Weiter“ verbuchen: So bleibt die letzte Aufnahme änderbar
    function rechne(r) {
      const key = `${X.K.mid}/${JSON.stringify(r)}`;
      if (rep && rep.key === key) return;
      const k = JSON.parse(JSON.stringify(X.K)), wo = turnier(k);
      rep = { ...C.finish(k, r), k, wo, key }; shown = 0;
    }
    const aus = (o) => (o.stage < 5 ? `Aus im ${STUFE[o.stage]}` : 'Ausgeschieden');
    function wie() { // Zeile auf dem Schild und im farbigen Streifen
      const r = rep.r, o = rep.over, t = rep.wo, kurz = t.art === 'liga' ? `Spieltag ${t.i + 1}` : t.r;
      if (!o) return [`${kurz} ${t.art === 'liga' && !r.won ? 'vorbei' : 'geschafft'}`, `Jetzt ${t.art === 'liga' ? `Spieltag ${t.i + 2}` : turnier(rep.k).r}`];
      if (o.type === 'liga') return ['Alle Spieltage vorbei', o.stage === 0 ? 'Meister!' : o.stage === 1 ? 'Aufgestiegen' : `Platz ${o.stage + 1}, jetzt Relegation`];
      if (o.k === 'runde') return [r.won ? 'Gewonnen' : 'Verloren', 'Jetzt kommt der Pokalabend'];
      if (o.k === 'releg') return [r.won ? 'Gewonnen' : 'Verloren', r.won ? 'Aufgestiegen' : 'Noch eine Chance'];
      if (o.k === 'letzte') return [r.won ? 'Gewonnen' : 'Verloren', r.won ? 'Du fährst zur WM' : 'WM verpasst'];
      if (o.k === 'quali' && rep.up) return [r.won ? 'Tagessieg' : `${t.r} verloren`, 'Tourkarte geholt'];
      return o.won ? ['Gewonnen', o.k === 'wm' ? 'Weltmeister!' : o.k === 'bar' ? 'Kneipenmeister!' : 'Turnier gewonnen'] : [`${t.r} verloren`, rep.up === 1 ? 'Du bist in der Liga' : aus(o)];
    }
    function nachher(fest) {
      const k = rep.k, r = rep.r, m = rep.m, t = rep.wo, o = rep.over, [auf1, band] = wie(), satz = m.f.sets > 1 ? `${r.sa}:${r.sb}` : `${r.la}:${r.lb}`, geld = rep.money.reduce((n, x) => n + x[1], 0), p = rep.up ? ['Neues Kapitel', D.CHAPTERS[rep.up].name] : platz(k), hoch = rep.rank && rep.rank[1] !== rep.rank[0] ? rep.rank[0] - rep.rank[1] : 0;
      const i = t.art === 'liga' || r.won ? t.i + 1 : t.i;
      return `<div class="scr k-nach ${r.won ? 'gut' : ''}" style="${farben(t.o)}"><section class="k-buehne">${Orte.szene(t.o, !X.wide.matches)}<i class="k-saum"></i></section>${fest ? '' : btn('undo', 'Letzte Aufnahme zurückholen', I.undo, 'k-zur')}${schild(t, auf1)}
        <div class="k-held">${B.figur(ich(), r.won ? { jubel: 1 } : { ernst: 1 })}</div>
        <p class="k-band" role="status"><b>${band}</b> <span>${satz} ${r.won ? 'gewonnen' : 'verloren'}</span></p>${leiste(t, { i, aus: !r.won && t.art !== 'liga', last: !!o })}
        <dl class="k-werte2"><div><dt>${p[0]}</dt><dd>${p[1]}${hoch ? `<em class="${hoch > 0 ? 'hoch' : ''}" aria-label="${Math.abs(hoch)} ${hoch > 0 ? 'nach oben' : 'nach unten'}">${hoch > 0 ? I.up : I.down}${Math.abs(hoch)}</em>` : ''}</dd></div><div><dt>Verdient</dt><dd>${euro(geld)}</dd></div></dl>
        <button class="k-zeile" data-a="kganz">Ganzer Spielbericht${mehr}</button><button class="k-los w" data-a="${fest ? 'kweiter' : 'kfertig'}"><span>Weiter</span>${pfeil}</button></div>`;
    }
    function openBericht() {
      const k = rep.k, r = rep.r, m = rep.m, o = rep.over, st = (a, b, n) => `<tr><td>${a}</td><th scope="row">${n}</th><td>${b}</td></tr>`, neu = [...rep.ach.map((id) => [I.check, D.ACH[id][0], D.ACH[id][1]]), ...rep.gift.map(([c, id]) => { const it = D.SHOP[c].find((x) => x.k === id); return [I.plus, it.n, it.an ? `Andenken ${it.aus}` : it.sieg ? `Siegerversion ${it.aus}` : `${{ board: 'Neue Scheibe', flight: 'Neue Flights', shirt: 'Neues Trikot' }[c]} im Shop`]; }), ...neueTeile().map((t) => [I.plus, t.n, 'Neu für deinen Charakter'])];
      auf({ stil: farben(rep.wo.o), draw: () => `<div class="in k-ber">${X.X}<h2>${r.won ? 'Gewonnen' : 'Verloren'} gegen ${esc(m.p.n)}</h2>
        ${r.darts ? `<table><thead><tr><td>${esc(k.name)}</td><td></td><td>${vorname(m.p.n)}</td></tr></thead><tbody>${st(r.la, r.lb, 'Legs')}${st(num(r.avg), num(r.opp), 'Average')}${r.co ? st(r.co, r.oco, 'Doppel getroffen') : ''}${st(r.high, r.ohigh || '–', 'Höchste Aufnahme')}</tbody></table>` : '<p>Du hast aufgegeben. Das zählt als Niederlage.</p>'}
        ${o && o.pts ? `<section><h3>${o.k === 'quali' ? 'Punkte für die Tourkarte' : 'Punkte für die Weltrangliste'}</h3><p>${o.pts.toLocaleString('de-DE')} ${o.pts === 1 ? 'Punkt' : 'Punkte'} aus diesem Turnier${rep.rank ? `, du stehst jetzt auf Platz ${rep.rank[1]}` : ''}.</p></section>` : ''}
        ${rep.up ? `<section><h3>Neues Kapitel: ${D.CHAPTERS[rep.up].name}</h3><p>${D.CHAPTERS[rep.up].ziel}.</p></section>` : ''}
        ${rep.money.length ? `<section><h3>Verdient</h3>${rep.money.map(([t, n]) => `<p class="k-geld"><span>${esc(t)}</span><b>${euro(n)}</b></p>`).join('')}</section>` : ''}
        ${neu.length ? `<section><h3>Neu</h3><ul class="k-erfolge">${neu.map(([i, t, s]) => `<li class="on"><i>${i}</i><span><b>${t}</b><small>${s}</small></span></li>`).join('')}</ul></section>` : ''}
        ${rep.deal ? `<section><h3>${D.SPONSORS[rep.deal.s].n}</h3><p>${rep.deal.done ? 'Ziel erreicht, der Bonus ist auf deinem Konto.' : 'Der Vertrag ist ausgelaufen, das Ziel wurde nicht erreicht.'}</p></section>` : ''}
        ${rep.news ? blatt(rep.news) : ''}${k.last && o && o.type !== 'einzel' ? '<button class="big line" data-a="kbaum:last">Alle Ergebnisse</button>' : ''}<button class="big" data-a="close">Fertig</button></div>` });
    }
    // Gewonnenes Turnier und, einmal in der Karriere, Platz 1 der Welt
    // [Oberteil, bekommt man beides?] Wer gewinnt, sieht nur die goldene Version, das Andenken gibt es dazu
    const andenken = () => { const l = rep.gift.map(([c, k]) => c === 'shirt' && D.SHOP.shirt.find((x) => x.k === k)).filter((it) => it && (it.an || it.sieg)), it = l.find((x) => x.sieg) || l[0]; return it ? [it, l.length > 1] : null; };
    const feste = () => (rep ? [rep.cup && 'pokal', andenken() && 'andenken', rep.crown && 'krone'].filter(Boolean) : []);
    // Nach einem Turnier: das Oberteil vom Ort als Geschenk
    function geschenk() {
      const [it, beide] = andenken(), wo = it.an || it.sieg;
      return `<div class="scr k-intro" style="${farben(wo)}"><section class="ki-bild">${Orte.szene(wo, !X.wide.matches)}${steht('ki-mitte', { ...ich(), kleid: it.k, kette: false })}</section>
        <div class="ki-txt" role="status"><p class="ki-an">${it.sieg ? 'Siegerversion' : 'Andenken'} ${it.aus}</p><h1>${it.n}</h1><p>${it.sieg ? `Für ${it.fuer}.${beide ? ' Das normale Andenken bekommst du dazu.' : ''}` : `Geschenkt, weil du ${it.bei} dabei warst.`}</p></div>
        <div class="ki-zwei"><button class="k-los" data-a="kanziehen:${it.k}">Gleich anziehen</button><button class="k-los" data-a="kjubel">Später</button></div></div>`;
    }
    function feier() {
      const k = rep.k, o = rep.over, m = rep.m, party = feste()[shown], name = o && (o.type === 'liga' ? 'Meister der Kreisliga' : esc(o.name));
      if (party === 'pokal') return `<div class="scr krone sieg k-ehre" style="${farben(rep.wo.o)}">${B.konfetti()}<div class="oben"><p>${esc(m.ev.name)}, ${esc(m.label)}</p><h1>${o.type === 'liga' ? 'Meister!' : 'Gewonnen!'}</h1></div><div class="jubel">${B.figur(ich(), { jubel: 1 })}</div><div class="unten"><div class="preis">${B.cup(o.k)}<div><h2>${name}</h2><p class="sub">Dieser Pokal steht jetzt in deiner Vitrine.</p></div></div><button class="k-los w" data-a="kjubel"><span>Weiter</span>${pfeil}</button></div></div>`;
      if (party === 'andenken') return geschenk();
      if (party === 'krone') return `<div class="scr krone k-ehre" style="${farben('wm')}"><div class="k-buehne">${Orte.szene('wm', !X.wide.matches)}<i class="k-saum"></i></div>${B.konfetti()}<div class="jubel">${B.figur({ ...ich(), hut: 'krone' }, { jubel: 1 })}</div><h1>Nummer 1<br>der Welt</h1><p>${esc(k.name)}, nach ${k.one.m} Spielen von der Kneipe bis ganz nach oben.</p><button class="k-los w" data-a="kjubel"><span>Weiter</span>${pfeil}</button></div>`;
      return nachher(true);
    }
    // Weiter nach dem Spiel: neues Stockwerk heißt erst einmal Aufzug fahren
    function weiter() { const h = rep && rep.hoch; tab = h ? 'karte' : 'heute'; sub = null; etg = null; fahrt = h ? h[0] : null; X.go('karriere'); if (h) zumStock(h[0], h[1]); }
    function naechstesFest() { shown++; if (shown < feste().length) X.render(); else weiter(); }
    // Dart-Haus so rollen, dass das eigene Stockwerk in der Mitte liegt
    function zumStock(von, nach) {
      const box = app.querySelector('.k-haus');
      if (!box) return;
      const ziel = (i) => { const el = box.querySelector(`[data-a="kstock:${i}"]`); return el ? el.offsetTop + el.offsetHeight / 2 - box.clientHeight / 2 : 0; };
      box.scrollTop = ziel(von);
      if (nach != null) setTimeout(() => { if (box.isConnected) box.scrollTo({ top: ziel(nach), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 700);
    }

    // ---------- Baukasten für den eigenen Charakter ----------
    const ETABS = [['koerper', 'Körper'], ['kopf', 'Kopf'], ['haare', 'Haare'], ['gesicht', 'Gesicht'], ['extras', 'Extras'], ['kleidung', 'Outfit']];
    const locked = (key, v) => { const t = D.TEILE.find((x) => x.k === `${key}:${v === true ? 1 : v}`); return t && !C.parts(K()).includes(t.k) ? t : null; };
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const now = () => ({ look: ed.look, m: ed.m });
    function editor(from) {
      const k = K(), l = from === 'kneu' ? draft : { look: F.neu({ ...k.look, ich: true }), m: k.use.shirt };
      ed = { from, look: F.sauber(l.look), m: l.m, tab: 'koerper', undo: [], memo: {}, n: 0, name: from === 'kneu' ? draft.name : k.name };
      ed.start = now(); X.go('kchar');
    }
    const model = (x = {}) => ({ ...ed.look, m: ed.m, name: ed.name, ...x });
    // Kacheln mit kleinen Bildern. crop: welcher Ausschnitt, x: was für das Bild anders sein soll
    function tiles(title, key, crop, { names = false, x = {}, list = Object.keys(F.NAMEN[key]) } = {}) {
      return `<h2>${title}</h2><div class="kacheln ${crop.kleid ? 'breit' : ''}">${list.map((v) => {
        const multi = key === 'extra', on = multi ? ed.look.extra.includes(v) : ed.look[key] === v, no = locked(key, v), n = F.NAMEN[key][v], art = key === 'art' ? skin(v) : {};
        return `<button type="button" class="${no ? 'zu' : ''}" data-a="${no ? 'kzu' : 'kteil'}:${key}:${v}" aria-pressed="${on}" aria-label="${n}${no ? ', noch gesperrt' : ''}"><span>${B.figur(model({ ...x, ...art, [key]: multi ? [v] : v }), crop)}${no ? `<i>${I.lock}</i>` : ''}</span>${names ? `<small>${no ? no.wie : n}</small>` : ''}</button>`;
      }).join('')}</div>`;
    }
    function colors(title, key, list, none) {
      const v = ed.look[key], own = v && !list.includes(v);
      return `<h2>${title}</h2><div class="farben" role="group" aria-label="${title}">${none ? `<button type="button" class="ohne" data-a="kfarbe:${key}:" aria-pressed="${!v}">${none}</button>` : ''}${list.map((c, i) => `<button type="button" data-a="kfarbe:${key}:${c}" style="--c:${c}" aria-pressed="${c === v}" aria-label="${title} ${i + 1}"></button>`).join('')}<label class="frei ${own ? 'on' : ''}" ${own ? `style="--c:${v}"` : ''}><input type="color" data-f="${key}" value="${v || list[0]}" aria-label="${title}, eigene Farbe"></label></div>`;
    }
    const skin = (a) => { const [haut, af, hf] = F.WESEN[a], old = ed.memo[a]; return a === ed.look.art ? {} : old || { haut, af, ...(hf ? { hf } : {}), ...(['roboter', 'skelett'].includes(a) ? { haar: 'glatze', bart: '' } : {}) }; };
    function panel() {
      const l = ed.look, a = l.art, P = F.FARBEN, face = ['mensch', 'zombie'].includes(a), k1 = { kopf: 1 }, bare = { hut: '', brille: '' }, note = (t) => `<p class="hinweis">${t}</p>`;
      return {
        koerper: () => tiles('Körperbau', 'bau', {}, { names: true, x: { hut: '', gr: 'normal' } }) + tiles('Größe', 'gr', {}, { names: true, x: { hut: '' } }) + (face ? tiles('Hals', 'hals', {}, { names: true, x: { hut: '', bart: '', gr: 'normal' } }) : '')
          + colors({ roboter: 'Metall', katze: 'Fell', skelett: 'Knochen' }[a] || 'Haut', 'haut', P.haut[a]) + (a === 'katze' ? colors('Streifen im Fell', 'hf', ['#c96a1f', ...P.hf]) : '') + (a === 'mensch' ? '' : note(`Du bist gerade ${{ roboter: 'ein Roboter', alien: 'ein Alien', zombie: 'ein Zombie', katze: 'eine Katze', skelett: 'ein Skelett' }[a]}. Unter „Extras“ kannst du das ändern.`)),
        kopf: () => (face ? tiles('Kopfform', 'kopf', k1, { names: true, x: { ...bare, bart: '' } }) : '') + tiles('Breite', 'breit', k1, { names: true, x: { ...bare, bart: '' } }) + (face ? tiles('Ohren', 'ohren', k1, { names: true, x: { ...bare, haar: ['lang', 'locken', 'afro', 'pony', 'dreads'].includes(l.haar) ? 'kurz' : l.haar } }) + tiles('Kinn', 'kinn', k1, { names: true, x: { ...bare, bart: '' } }) : ''),
        haare: () => (['alien', 'katze'].includes(a) ? note(`${a === 'alien' ? 'Aliens haben keine Haare' : 'Katzen haben Fell statt Frisuren'}. Unter „Extras“ kannst du ein anderes Wesen wählen.`)
          : tiles('Frisur', 'haar', k1, { x: bare }) + colors('Haarfarbe', 'hf', P.hf) + colors('Strähnen', 'hs', P.hs, 'Keine') + (a === 'mensch' ? tiles('Bart', 'bart', k1, { x: bare }) : '')),
        gesicht: () => (a === 'mensch' ? tiles('Augen', 'auge', k1, { x: bare }) + tiles('Größe der Augen', 'blick', k1, { names: true, x: bare }) : '') + (a === 'zombie' ? '' : colors('Augenfarbe', 'af', P.af)) + (a === 'mensch' ? tiles('Augenbrauen', 'braue', k1, { x: bare }) : '') + (face ? tiles('Nase', 'nase', k1, { x: { ...bare, bart: '' } }) : '') + (a === 'mensch' ? tiles('Mund', 'mund', k1, { x: { ...bare, bart: '' } }) : '') + (face ? tiles('Falten', 'falten', k1, { names: true, x: { ...bare, haar: l.haar === 'pony' ? 'kurz' : l.haar } }) : '') + (face ? tiles('Besonderes', 'extra', k1, { x: bare, names: true }) : '')
          + (a === 'mensch' ? '' : note('Mehr Auswahl fürs Gesicht gibt es für Menschen.')),
        kleidung: () => { const teile = K() && ed.from !== 'kneu' ? C.oberteile(K()) : [['tshirt', 'start'], ...(K() && C.parts(K()).includes('kleid:koenig') ? [['koenig', null]] : [])], hemd = D.SHOP.shirt, an = ([kl, m]) => l.kleid === kl && (kl !== 'trikot' || ed.m === m);
          return `<h2>Deine Oberteile</h2><div class="kacheln breit">${teile.map((t) => `<button type="button" data-a="kanzug:${t[0]}:${t[1] || ''}" aria-pressed="${an(t)}"><span>${B.figur(model({ kleid: t[0], m: t[1] || ed.m, kette: false }), { kleid: 1 })}</span><small>${t[1] ? hemd.find((s) => s.k === t[1]).n : F.NAMEN.kleid[t[0]]}</small></button>`).join('')}</div>
          <div class="k-tipp"><p><b>${l.kleid === 'tshirt' ? 'Ganz schön grau, oder?' : 'Lust auf etwas Neues?'}</b>${ed.from === 'kneu' ? 'Mit deinem Preisgeld kaufst du dir im Shop coole Oberteile.' : 'Coole Oberteile gibt es im Shop.'}</p>${ed.from === 'kneu' ? '' : '<button type="button" data-a="kzumshop">Zum Shop</button>'}</div>`
          + (l.kleid === 'tshirt' || hemd.some((s) => s.top && s.k === l.kleid) ? '' : colors('Farbe', 'kf', P.kf)) + (['trikot', 'hoodie', 'anzug', 'held'].includes(l.kleid) ? colors('Zweite Farbe', 'kd', P.kd, 'Passend') : '')
          + `<h2>Schmuck</h2><div class="kacheln breit">${[false, true].map((v) => { const no = v && locked('kette', true); return `<button type="button" class="${no ? 'zu' : ''}" data-a="${no ? 'kzu' : 'kteil'}:kette:${v ? 1 : ''}" aria-pressed="${l.kette === v}"><span>${B.figur(model({ kette: v }), { kleid: 1 })}${no ? `<i>${I.lock}</i>` : ''}</span><small>${no ? no.wie : v ? 'Goldkette' : 'Keiner'}</small></button>`; }).join('')}</div>`; },
        extras: () => tiles('Wesen', 'art', k1, { names: true, x: bare }) + tiles('Hüte', 'hut', k1, { names: true }) + (['kappe', 'muetze', 'cowboy', 'zylinder', 'kopfhoerer'].includes(l.hut) || (l.brille === 'maske' && a === 'mensch') ? colors(l.hut ? 'Farbe vom Hut' : 'Farbe der Maske', 'hutf', P.hutf) : '')
          + tiles('Brillen und Masken', 'brille', k1, { names: true, x: { hut: '' }, list: Object.keys(F.NAMEN.brille).filter((v) => v !== 'maske' || a === 'mensch') }),
      }[ed.tab]();
    }
    const viewChar = () => `<div class="scr kchar k-neu" data-n="${ed.n}" style="${farben(ed.from === 'kneu' ? 'bar' : '')}">${oben2('kraus', 'Dein Charakter', `<button class="ib" data-a="kzurueck" aria-label="Letzte Änderung zurücknehmen" ${ed.undo.length ? '' : 'disabled'}>${I.undo}</button>`)}
      ${atelier(model(), wuerfel)}
      <div class="etabs" role="group" aria-label="Bereiche">${ETABS.map(([k, t]) => `<button data-a="ketab:${k}" aria-pressed="${k === ed.tab}">${t}</button>`).join('')}</div><div class="list teile">${panel()}</div><button class="k-los" data-a="kfertigchar">Fertig${I.check}</button></div>`;
    const change = (f) => { ed.undo.push(now()); if (ed.undo.length > 60) ed.undo.shift(); f(); X.render(); };
    const done = () => { if (ed.from === 'kneu') { draft.look = ed.look; draft.m = ed.m; } else { C.dressUp(K(), ed.look, ed.m); X.keepK(); } const to = ed.from; ed = null; X.go(to); };
    // Freie Farbe: beim Ziehen nur die Figur neu zeichnen, sonst schließt sich das Farbfeld
    app.addEventListener('input', (e) => {
      const k = e.target.dataset.f;
      if (!k || !ed) return;
      if (ed.live !== k) { ed.undo.push(now()); ed.live = k; }
      ed.look = F.sauber({ ...ed.look, [k]: e.target.value }); ed.n++; // ed.n: damit das nächste Zeichnen nicht als unverändert gilt
      app.querySelector('.kchar .buehne').innerHTML = B.figur(model());
      const l = e.target.parentNode; l.classList.add('on'); l.style.setProperty('--c', e.target.value);
      for (const b of l.parentNode.querySelectorAll('[aria-pressed=true]')) b.setAttribute('aria-pressed', 'false');
      app.querySelector('[data-a=kzurueck]').disabled = false;
    });
    app.addEventListener('change', (e) => {
      if (!e.target.dataset.f || !ed) return;
      ed.live = null;
      const t = document.createElement('div'); t.innerHTML = panel();
      const a = app.querySelectorAll('.teile .kacheln'), b = t.querySelectorAll('.kacheln');
      a.forEach((x, i) => { if (b[i]) x.innerHTML = b[i].innerHTML; });
    });

    // ---------- Fenster ----------
    function openPerson(id) {
      const p = C.person(K(), id), h = K().h2h[id], t = D.TRAITS[p.t];
      auf({ draw: () => `<div class="in persona">${X.X}<div class="portrait">${B.face(p.look)}</div><h2>${esc(p.n)}</h2><p class="sub">${[nickOf(p), p.nat, rankOr(id).startsWith('Platz') ? rankOr(id) : ''].filter(Boolean).join(', ')}</p>${p.bio ? `<p>${esc(p.bio)}</p>` : ''}<div class="facts2"><div><small>Stärke</small>${skillBar(p.w)}</div><div><small>Direkter Vergleich</small><b>${h ? `${h[0]}:${h[1]}` : 'Noch kein Spiel'}</b></div></div><ul><li class="plus">${t.plus}</li><li class="minus">${t.minus}</li></ul><button class="big" data-a="close">Fertig</button></div>` });
    }
    const tafel8 = (ev) => `<table class="tab"><thead><tr><th></th><th>Name</th><th>Sp.</th><th>Legs</th><th>Pkt.</th></tr></thead><tbody>${C.standings(K(), { ids: ev.ids, rounds: ev.rounds }).map((x, i) => `<tr class="${x.id === 'ich' ? 'ich' : ''} ${i === 1 ? 'cut' : ''}"><td>${i + 1}</td><td>${esc(C.person(K(), x.id).n)}</td><td>${x.sp}</td><td>${x.la}:${x.lb}</td><td><b>${x.p}</b></td></tr>`).join('')}</tbody></table><p class="sub">Die ersten zwei steigen direkt auf.</p>`;
    function openTree(last, oben = '') {
      const k = K(), ev = last ? k.last : k.ev;
      if (!ev || ev.type === 'einzel') return;
      if (ev.type === 'liga') return auf({ draw: () => `<div class="in">${X.X}<h2>Kreisliga Nord</h2>${ev.rounds.length ? tafel8(ev) : '<p>Die Tabelle beginnt nach dem ersten Spieltag.</p>'}<button class="big" data-a="close">Fertig</button></div>` });
      const open = !last && ev.cur && ev.cur.length > 1, n = ev.rounds.length + (open ? 1 : 0);
      let at = last ? n - 1 : ev.rounds.length - (open ? 0 : 1);
      const N = (id) => (id === 'ich' ? k.name : C.person(k, id).n), name = (i) => { const g = i < ev.rounds.length ? ev.rounds[i].length : ev.cur.length / 2; return { 1: 'Finale', 2: 'Halbfinale', 4: 'Viertelfinale', 8: 'Achtelfinale', 16: 'Letzte 32', 32: 'Letzte 64' }[g]; };
      auf({
        draw: () => {
          const ms = at < ev.rounds.length ? ev.rounds[at] : Array.from({ length: ev.cur.length / 2 }, (_, i) => ({ a: ev.cur[2 * i], b: ev.cur[2 * i + 1] }));
          return `<div class="in">${X.X}<h2>${esc(ev.name)}</h2>${oben}<div class="seg runden">${Array.from({ length: n }, (_, i) => `<button data-a="runde:${i}" aria-pressed="${i === at}">${name(i)}</button>`).join('')}</div><div class="baum">${ms.map((g) => { const done = g.sa != null, aw = done && C.winner(g); return `<div class="${g.a === 'ich' || g.b === 'ich' ? 'ich' : ''}"><span class="${done && !aw ? 'raus' : ''}">${esc(N(g.a))}</span><b>${done ? `${g.sa}:${g.sb}` : 'gegen'}</b><span class="${done && aw ? 'raus' : ''}">${esc(N(g.b))}</span></div>`; }).join('')}</div><button class="big" data-a="close">Fertig</button></div>`;
        },
        act: ([a, i]) => { if (a === 'runde') { at = Number(i); X.redraw(); } },
      });
    }
    function openSetup() {
      auf({
        draw: () => { const k = K(); return `<div class="in">${X.X}<h2>Karriere</h2><fieldset><legend>Schwierigkeit</legend>${seg('level', k.level, Object.entries(C.LEVELS).map(([a, b]) => [a, b.n]))}</fieldset><p class="sub">${C.LEVELS[k.level].t}</p><fieldset><legend>Länge der Spiele</legend>${seg('long', k.long, [['kurz', 'Kurz'], ['normal', 'Normal'], ['lang', 'Lang']])}</fieldset><fieldset><legend>Ein Leg endet mit</legend>${seg('out', k.out, [['double', 'Double Out'], ['master', 'Master Out'], ['single', 'Single Out']])}</fieldset><p class="sub">Gilt ab dem nächsten Spiel.</p><button class="big line" data-a="char">Charakter ändern</button><button class="big line" data-a="alle">Alle Karrieren</button><button class="big" data-a="close">Fertig</button></div>`; },
        act: ([a, v]) => {
          if (a === 'char') { X.close(); return editor('karriere'); }
          if (a === 'alle') { X.close(); return X.go('karrieren'); }
          if (['level', 'long', 'out'].includes(a)) { K()[a] = v; X.keepK(); X.redraw(); X.render(); }
        },
      });
    }

    // „Weiter“ auf dem Ergebnis: jetzt wird verbucht
    function book(r) { rechne(r); X.K = rep.k; X.KG = null; X.keepK(); X.dress(); if (feste().length) X.go('kbericht'); else weiter(); }
    const readNews = () => { if (tab === 'handy' && K()) { let n = 0; for (const x of K().news) { n += x.neu ? 1 : 0; x.neu = 0; } if (n) X.keepK(); } };
    const unten = () => { const l = app.querySelector('.k-verlauf'); if (l) l.scrollTop = l.scrollHeight; };
    const oben = () => { const l = app.querySelector('.k-inhalt.n-auf,.k-inhalt .n-auf,.k-story'); if (l) l.scrollTop = 0; };
    function zurueck() {
      if (!sub) { readNews(); return X.go('karrieren'); }
      const war = sub; sub = null; X.render();
      if (war.k === 'stock') zumStock(war.i);
    }

    app.addEventListener('submit', (e) => {
      if (e.target.id !== 'kform') return;
      e.preventDefault();
      draft.titel = document.getElementById('ktitel').value.trim(); draft.name = document.getElementById('kname').value.trim() || 'Du'; draft.nick = document.getElementById('knick').value.trim(); step = 2; X.render();
    });
    app.addEventListener('input', (e) => { if (e.target.id === 'ktitel') draft.titel = e.target.value; if (e.target.id === 'kname') draft.name = e.target.value.slice(0, 14); if (e.target.id === 'knick') draft.nick = e.target.value; });

    return {
      views: { karrieren: viewKarrieren, kneu: viewNew, kintro: viewIntro, karriere, kvs: versus, kbericht: feier, kchar: viewChar, kpokal: viewCup },
      // Ergebnisbildschirm eines Karrierespiels, solange es noch nicht verbucht ist
      ende: (r) => { torEnde = Tor.an(X.K); if (torEnde) { rep = null; return TU.ende(r); } rechne(r); return nachher(false); },
      imTor,
      // Entscheidung nach einem Spiel hinter Tor 3: weiter, geld oder weg
      torBuch: (r, was) => {
        torEnde = false; X.KG = null; tab = 'heute'; sub = null;
        if (!r.won) Tor.weg(X.K); else if (was === 'weiter') Tor.weiter(X.K); else Tor.geld(X.K);
        X.keepK();
        if (Tor.an(X.K)) torSpiel(); else X.go('karriere');
      },
      ortEnde: () => (torEnde ? 'still' : rep ? rep.wo.o : null),
      actions: {
        karriere: () => (karrieren().length ? X.go('karrieren') : begin()),
        kwahl: (i) => { const e = X.alleK()[i]; if (!X.holeK(e.k, e.g)) return voll(); rep = null; o1 = null; anfang(); if (X.KG && X.KG.done) return X.replayDone(); X.go('karriere'); },
        kmehr: (i) => openMehr(karrieren()[i]),
        kneue: () => { if (karrieren().length < Karrieren.MAX) begin(); },
        kback: () => { if (step === 2) { step = 1; X.render(); } else X.go(karrieren().length ? 'karrieren' : 'home'); },
        kzur: zurueck, kziel: openZiel, kverlauf: openVerlauf, kgegner: openAlle, kpunkte: openPunkte, kganz: openBericht,
        kliste: () => { sub = { k: 'liste' }; X.render(); oben(); },
        ksub: (k) => { sub = { k }; X.render(); oben(); },
        kstock: (i) => { fahrt = null; if (X.wide.matches) { etg = Number(i); X.render(); const l = app.querySelector('.k-story'); if (l) l.scrollTop = 0; } else { sub = { k: 'stock', i: Number(i) }; X.render(); oben(); } },
        kblatt: () => { sub = X.wide.matches ? null : { k: 'zeitung' }; X.render(); oben(); },
        kchat: (...w) => { const id = w.join(':'); sub = { k: 'chat', w: id }; X.render(); unten(); C.gelesen(K(), id); X.keepK(); },
        kschreib: (art, id, i) => { if (art === 'm') C.answer(K(), id, Number(i)); else C.antworte(K(), Number(id), Number(i)); if (sub && sub.w) C.gelesen(K(), sub.w); X.keepK(); X.render(); unten(); },
        kchar: () => editor(['kneu', 'kvs'].includes(app.dataset.s) ? app.dataset.s : 'karriere'),
        ketab: (t) => { ed.tab = t; X.render(); app.querySelector('.teile').scrollTop = 0; },
        kteil: (k, v) => change(() => {
          const l = { ...ed.look };
          if (k === 'extra') l.extra.includes(v) ? (l.extra = l.extra.filter((x) => x !== v)) : (l.extra = [...l.extra, v]);
          else if (k === 'art') { if (v !== l.art) { const x = skin(v); ed.memo[l.art] = { haut: l.haut, af: l.af, hf: l.hf, haar: l.haar, bart: l.bart }; Object.assign(l, x, { art: v }); } }
          else l[k] = k === 'kette' ? !!v : v;
          ed.look = F.sauber(l);
        }),
        kfarbe: (k, c) => change(() => { ed.look = F.sauber({ ...ed.look, [k]: c || null }); }),
        kanzug: (k, m) => change(() => { ed.look = F.sauber({ ...ed.look, kleid: k }); if (m) ed.m = m; }),
        kzumshop: () => { const hin = () => { tab = 'shop'; sub = { k: 'shirt' }; etg = null; fahrt = null; X.go('karriere'); }; if (same(ed.start, now())) { ed = null; return hin(); } done(); hin(); },
        kzu: (k, v) => { const t = locked(k, k === 'kette' ? true : v); auf({ draw: () => `<div class="in">${X.X}<h2>${t.n}</h2><p>Das Teil verdienst du dir in der Karriere: ${t.wie}. Danach gehört es dir für immer.</p><button class="big" data-a="close">Alles klar</button></div>` }); },
        kwurf: () => { const alt = ed ? ed.look : draft.look, neu = { ...F.zufall((k, v) => !!locked(k, v)), kleid: alt.kleid, kf: alt.kf, kd: alt.kd, kette: alt.kette }; if (ed) return change(() => { ed.look = neu; ed.memo = {}; }); draft.look = neu; X.render(); },
        kzurueck: () => { const u = ed.undo.pop(); if (u) { ed.look = u.look; ed.m = u.m; X.render(); } },
        kfertigchar: () => done(),
        kraus: () => {
          const out = () => { const to = ed.from; ed = null; X.go(to); };
          if (same(ed.start, now())) return out();
          auf({ draw: () => `<div class="in">${X.X}<h2>Änderungen behalten?</h2><p>Du hast deinen Charakter verändert.</p><div class="pair"><button class="big line" data-a="weg">Verwerfen</button><button class="big" data-a="ja">Behalten</button></div></div>`, act: ([a]) => { if (a === 'weg') { X.close(); out(); } if (a === 'ja') { X.close(); done(); } } });
        },
        kpokal: (id) => { cupK = id; X.go('kpokal'); },
        klevel: (v) => { draft.level = v; X.render(); }, kform: (v) => { draft.form = Number(v); X.render(); }, klong: (v) => { draft.long = v; X.render(); }, kout: (v) => { draft.out = v; X.render(); },
        kstart: () => { const { known: _, m, ...o } = draft; const l = karrieren(), s = Karrieren.schrank(l, X.KS), k = C.neu(o, { ...s, ach: {}, use: X.K ? X.K.use : null }); k.titel = o.titel; k.nr = Karrieren.nr(l); C.dressUp(k, draft.look, m); if (!X.holeK(k, null)) return voll(); o1 = null; X.P.name = X.P.name || (draft.name === 'Du' ? '' : draft.name); X.keepP(); X.keepK(); X.dress(); tab = 'heute'; sub = null; etg = null; fahrt = null; rep = null; intro = 0; X.go('kintro'); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); },
        kintro: () => { if (intro < 2) { intro++; X.render(); } else X.go('karriere'); }, kintroende: () => X.go('karriere'),
        ktab: (t) => { readNews(); tab = t; sub = null; etg = null; fahrt = null; X.render(); if (t === 'karte') zumStock(C.etage(K())); else oben(); },
        kperson: openPerson, kbaum: openTree, ksetup: openSetup,
        ktorja: () => { Tor.ja(X.K); X.KG = null; X.keepK(); torSpiel(); },
        ktornein: () => { Tor.nein(X.K); X.keepK(); X.render(); },
        ktorspiel: torSpiel,
        ktorauf: () => auf({ stil: farben('still'), draw: () => `<div class="in">${X.X}<h2>Wirklich aufgeben?</h2><p>Dein Einsatz von ${euro(X.K.tor.e)} ist dann weg.</p><div class="pair"><button class="big line" data-a="ja">Aufgeben</button><button class="big" data-a="close">Bleiben</button></div></div>`, act: ([a]) => { if (a === 'ja') { X.close(); torAuf(); } } }),
        ktorraus: () => { torWeg = 0; X.render(); },
        kvs: () => X.go('kvs'),
        kspiel: () => { const g = X.KG && X.KG.visits.length ? X.KG : C.game(K()); X.keepK(); X.start(g.done ? { ...g, done: false } : g); },
        kvertrag: (i) => { const r = C.sign(K(), Number(i)); X.keepK(); X.render(); if (r) auf({ draw: () => { const d = K().deals[K().deals.length - 1], s = D.SPONSORS[d.s]; return `<div class="in persona">${X.X}<div class="portrait">${B.logo(s.z, s.c)}</div><h2>${s.n} ist dabei</h2><p>${euro(r.hand)} sind auf deinem Konto. Ziel: ${C.goalText(d)}.</p><button class="big" data-a="close">Fertig</button></div>`; } }); },
        kabsage: () => { C.refuse(K()); X.keepK(); X.render(); },
        kware: (c, k) => {
          const own = K().own[c].includes(k), it = D.SHOP[c].find((x) => x.k === k);
          if (own) { C.wear(K(), c, k); X.keepK(); X.dress(); return X.render(); }
          const ok = K().money >= it.p;
          auf({ draw: () => `<div class="in">${X.X}<h2>${it.n}</h2><p>${ok ? `Für ${euro(it.p)} freischalten? Danach bleiben ${euro(K().money - it.p)}.` : `Das kostet ${euro(it.p)}. Dir fehlen noch ${euro(it.p - K().money)}.`}</p>${ok ? '<div class="pair"><button class="big line" data-a="close">Abbrechen</button><button class="big" data-a="kauf">Freischalten</button></div>' : '<button class="big" data-a="close">Fertig</button>'}</div>`, act: ([a]) => { if (a === 'kauf') { C.buy(K(), c, k); X.keepK(); X.dress(); X.close(); X.render(); } } });
        },
        kjubel: naechstesFest,
        kweiter: () => { if (shown < 0 && feste().length) { shown = 0; X.render(); } else weiter(); },
        kanziehen: (k) => { C.wear(K(), 'shirt', k); X.keepK(); X.dress(); naechstesFest(); },
      },
      // Was der Spielbildschirm vom laufenden Turnier wissen muss
      ort: () => {
        const k = X.K, tor = Tor.an(k), key = k.mid + k.name + (tor ? `/${k.tor.r}` : '');
        if (tor && (!o1 || o1.key !== key)) o1 = { key, k: 'still', n: 'Tor 3', u: Tor.RUNDE[k.tor.r], ich: { bild: B.face(ich(k)), nick: '' }, er: { bild: TU.gestalt(true), nick: '' } };
        if (!o1 || o1.key !== key) {
          const m = C.match(k), t = turnier(k), who = (id) => { const p = C.person(k, id); return { bild: B.face(p.look), nick: nickOf(p) }; };
          o1 = { key, k: t.o, n: esc(t.n), u: esc(t.r), ich: who('ich'), er: who(m.id) };
        }
        return o1;
      },
      book,
      forfeit: () => { if (Tor.an(X.K)) return torAuf(); const wo = turnier(X.K); rep = { ...C.forfeit(X.K), k: X.K, wo, key: '' }; shown = -1; X.KG = null; X.keepK(); X.dress(); X.go('kbericht'); }, // erst das Ergebnis, dann die Feiern
    };
  };
})(self);

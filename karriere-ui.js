// Karriere: alle Bildschirme. Rechnen tut karriere.js, zeichnen karriere-bild.js, karriere-figur.js und karriere-pokale.js
(function (root) {
  root.KarriereUI = (X) => {
    const C = Karriere, D = KDaten, T = KTexte, B = KBild, F = KFigur, { esc, btn, num, I } = X, euro = C.euro;
    const app = X.app;
    let tab = 'heute', draft = null, step = 1, rep = null, shown = 0, ed = null, cupK = 'wm', o1 = null;
    const K = () => X.K;
    const chap = () => D.CHAPTERS[K().ch];
    const pic = (id) => B.face(C.person(K(), id).look);
    const skillBar = (w) => { const s = C.skill(w); return `<span class="skill"><i style="--w:${s}%"></i><b>${s}</b></span>`; };
    const nickOf = (p) => (p.nick ? `„${esc(p.nick)}“` : '');
    const legsText = (f) => (f.sets > 1 ? `${f.sets} Sätze zu je ${f.legs} Legs` : f.legs === 1 ? 'Ein Leg entscheidet' : `Wer zuerst ${f.legs} Legs hat`);
    const seg = (key, v, opts, x = '') => `<div class="seg ${x}">${opts.map(([k, t]) => `<button type="button" data-a="${key}:${k}" aria-pressed="${String(k) === String(v)}">${t}</button>`).join('')}</div>`;

    // ---------- Neue Karriere ----------
    function known() { const t = Statistik.total(Statistik.since(X.St, 90, Date.now())); return t.darts >= 90 && t.avg ? Math.round(t.avg) : null; }
    function begin() {
      const k = known();
      draft = { name: X.P.name || '', nick: '', look: K() ? F.neu({ ...K().look, ich: true }) : F.sauber({}), m: K() ? K().use.shirt : 'glatt', level: 'normal', long: 'normal', out: 'double', form: k || 40, known: k };
      step = 1; X.go('kneu');
    }
    function viewNew() {
      const d = draft;
      if (step === 1) return `<div class="scr page kneu"><header>${btn('kback', 'Zurück', I.back)}<h1 class="t3">Wer bist du?</h1></header><div class="list">
        <div class="wer"><div class="buehne">${B.figur({ ...d.look, m: d.m, name: d.name })}</div><div class="pair"><button class="big line" data-a="kwurf">${I.dice}Würfeln</button><button class="big" data-a="kchar">Selbst gestalten</button></div></div>
        <form id="kform" class="names"><label>Name<input id="kname" maxlength="14" autocomplete="off" autocapitalize="words" value="${esc(d.name)}" placeholder="Dein Name"></label><label>Spitzname, wenn du magst<input id="knick" maxlength="18" autocomplete="off" autocapitalize="words" value="${esc(d.nick)}" placeholder="Der Fuchs"></label><button class="big">Weiter</button></form></div></div>`;
      const lv = C.LEVELS, est = { kurz: '6 bis 10', normal: '12 bis 20', lang: '20 bis 30' }[d.long];
      return `<div class="scr page kneu"><header>${btn('kback', 'Zurück', I.back)}<h1 class="t3">Wie schwer soll es werden?</h1></header><div class="list">
        <div class="levels">${Object.keys(lv).map((k) => `<button class="card ${d.level === k ? 'on' : ''}" data-a="klevel:${k}" aria-pressed="${d.level === k}"><b>${lv[k].n}</b><small>${lv[k].t}</small></button>`).join('')}</div>
        ${['leicht', 'normal'].includes(d.level) ? `<section class="box"><h2>Wie gut wirfst du?</h2><p class="sub">${d.known ? `Laut deiner Statistik liegt dein Average bei ${d.known}.` : 'Nur grob, das Spiel lernt dich schnell kennen.'} Das ist der Schnitt mit drei Darts.</p>${seg('kform', d.form, [...new Set([...(d.known ? [d.known] : []), 20, 30, 40, 50, 65])].sort((a, b) => a - b).map((v) => [v, v === d.known ? `${v}, wie zuletzt` : v]), 'wrap')}</section>` : `<section class="box"><p class="sub">${d.level === 'profi' ? 'Achtung: Schon in der Qualifikation brauchst du einen Average um 65, an der Spitze um 100.' : 'Für die Spitze brauchst du einen Average um 65 bis 70.'} Du kannst die Schwierigkeit später ändern.</p></section>`}
        <section class="box"><h2>Wie lang sind die Spiele?</h2>${seg('klong', d.long, [['kurz', 'Kurz'], ['normal', 'Normal'], ['lang', 'Lang']])}<p class="sub">Meistens ${est} Minuten pro Spiel. Bis ganz nach oben sind es ungefähr 60 bis 70 Spiele.</p></section>
        <section class="box"><h2>Womit endet ein Leg?</h2>${seg('kout', d.out, [['double', 'Double Out'], ['master', 'Master Out'], ['single', 'Single Out']])}<p class="sub">Gilt auch für deine Gegner. Single Out ist am leichtesten.</p></section>
        <button class="big wide" data-a="kstart">Karriere starten</button></div></div>`;
    }

    // ---------- Übersicht ----------
    const TABS = [['heute', 'Heute', '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.500"/>'], ['liste', 'Rangliste', '<path d="M4 20v-6h5v6M9.500 20V8h5v12M15 20v-9h5v9"/>'], ['zeitung', 'Zeitung', '<path d="M4 5h13v14H6a2 2 0 01-2-2zM17 9h3v8a2 2 0 01-2 2M7.500 9h6M7.500 12.500h6M7.500 16h4"/>'], ['geld', 'Geld', '<path d="M4 8h16v11H4zM4 8l11-4v4M16 13.500h1"/>'], ['vitrine', 'Vitrine', '<path d="M8 4h8v5a4 4 0 01-8 0zM8 5.500H4.500c0 3 1 4.500 3.700 4.700M16 5.500h3.500c0 3-1 4.500-3.700 4.700M12 13v4M8.500 20h7M9.500 17h5"/>']];
    const unread = () => K().mail.filter((m) => m.neu).length + K().news.filter((n) => n.neu).length;
    const nav = () => `<nav class="ktabs">${TABS.map(([k, t, d]) => `<button data-a="ktab:${k}" ${k === tab ? 'aria-current="page"' : ''}><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">${d}</svg><span>${t}</span>${k === 'geld' && K().offers.length ? '<i class="dot"></i>' : k === 'zeitung' && unread() ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>`;
    const champion = () => K().cups.some((c) => c.k === 'wm');
    const aim = () => (K().one ? (K().rank === 1 ? 'Verteidige Platz 1' : 'Hol dir Platz 1 zurück') + (champion() ? '' : ' und werde Weltmeister') : chap().ziel);
    const way = () => `<ol class="weg" aria-label="Dein Weg">${D.CHAPTERS.map((c, i) => [i, i < K().ch || (i === 4 && champion())]).map(([i, ok]) => `<li class="${ok ? 'done' : i === K().ch ? 'hier' : ''}"><i>${ok ? I.check : ''}</i><span>${['Bar', 'Liga', 'Quali', 'Tour', 'WM'][i]}</span></li>`).join('')}</ol>`;
    const rankLine = () => (K().ch >= 3 ? `Weltrangliste: Platz ${K().rank}` : K().ch === 2 ? `${K().qp} von 5 Punkten` : chap().sub);

    function msg(m) {
      const t = T.MAIL[m.id], w = T.WHO[t.von], look = w.look || C.person(K(), t.von).look;
      return `<article class="msg ${m.neu ? 'neu' : ''}"><div class="who2">${B.face(look)}</div><div><h3>${w.n}<small>${w.was}</small></h3>${t.t.map((x) => `<p>${esc(x)}</p>`).join('')}
        ${t.a ? (m.a === null ? `<div class="answers">${t.a.map((a, i) => `<button data-a="kantwort:${m.id}:${i}">${esc(a[0])}</button>`).join('')}</div>` : `<p class="ich">${esc(t.a[m.a][0])}</p><p>${esc(t.a[m.a][2])}</p>`) : ''}</div></article>`;
    }
    const paper = (n, big) => `<article class="paper ${big ? 'front' : ''}"><small>${esc(n.b)}, ${esc(n.d)}</small><h3>${esc(n.t)}</h3><p>${esc(n.s)}</p></article>`;

    function today() {
      const k = K(), m = C.match(k), run = X.KG && X.KG.visits.length > 0, waits = k.mail.filter((x) => x.neu || (x.a === null && T.MAIL[x.id].a)).slice(-3).reverse(), n = k.news[0];
      const ko = m.ev.type === 'ko' || m.ev.type === 'liga';
      return `<section class="match box"><div class="vs"><button data-a="kchar" aria-label="Deinen Charakter ändern"><span class="stift">${pic('ich')}<i>${I.edit}</i></span><b>${esc(k.name)}</b></button><i>gegen</i><button data-a="kperson:${m.id}">${B.face(m.p.look)}<b>${esc(m.p.n)}</b></button></div>
          <p class="sub">${legsText(m.f)}, ${m.f.start}, ungefähr ${m.min} Minuten</p>
          <button class="big" data-a="kvs">${run ? 'Weiterspielen' : 'Zum Spiel'}</button>${ko ? `<button class="link" data-a="kbaum">${m.ev.type === 'liga' ? 'Tabelle ansehen' : 'Turnierbaum ansehen'}</button>` : ''}</section>
        <section class="box ziel"><h2>Dein Ziel</h2><p>${esc(aim())}</p>${way()}</section>
        ${waits.length ? `<div class="msgs">${waits.map(msg).join('')}</div>` : ''}
        ${k.offers.length ? `<button class="card tipp" data-a="ktab:geld">${B.logo(D.SPONSORS[k.offers[0].s].z, D.SPONSORS[k.offers[0].s].c)}<span><b>Ein Sponsor will dich</b><small>Zwei Angebote liegen bereit</small></span></button>` : ''}
        ${n ? paper(n) : ''}`;
    }

    const row = (id, i, val, x = '') => { const p = C.person(K(), id); return `<button class="rrow ${id === 'ich' ? 'ich' : ''}" ${id === 'ich' ? 'disabled' : `data-a="kperson:${id}"`}><b>${i}</b><span class="who2">${B.face(p.look)}</span><span>${esc(p.n)}<small>${[nickOf(p), p.nat].filter(Boolean).join(', ')}</small></span><em>${val}</em>${x}</button>`; };
    function ranking() {
      const k = K();
      if (k.ch === 0) return `<section class="box wide"><h2>Stammgäste im Goldenen Dart</h2><div class="cardsp">${D.BAR.map(person).join('')}</div></section>`;
      if (k.ch === 1) return `<section class="box wide"><h2>Kreisliga Nord</h2>${league(k.ev.type === 'liga' ? k.ev : k.last && k.last.type === 'liga' ? k.last : null)}</section><section class="box wide"><h2>Deine Gegner</h2><div class="cardsp">${D.LIGA.map(person).join('')}</div></section>`;
      if (k.ch === 2) return `<section class="box wide"><h2>Weg zur Tourkarte</h2><div class="qp">${Array.from({ length: 5 }, (_, i) => `<i class="${i < k.qp ? 'on' : ''}"></i>`).join('')}</div><p class="sub">Jeder Sieg bringt einen Punkt. Bei fünf Punkten hast du die Karte, ein Tagessieg reicht auch. Deine Punkte bleiben über alle Tage stehen.</p></section><section class="box wide"><h2>Auf die solltest du achten</h2><div class="cardsp">${D.QUALI.map(person).join('')}</div></section>`;
      const t = C.table(k), my = t.findIndex((x) => x.id === 'ich'), idx = [...new Set([0, 1, 2, 3, 4, 5, 6, 7, ...[-2, -1, 0, 1, 2].map((d) => my + d)])].filter((i) => i >= 0 && i < t.length).sort((a, b) => a - b);
      let last = -1;
      const rows = idx.map((i) => { const gap = i - last > 1 ? '<p class="gap">···</p>' : ''; last = i; return gap + row(t[i].id, i + 1, t[i].p.toLocaleString('de-DE')); }).join('');
      return `<section class="box wide"><h2>Weltrangliste</h2>${rows}</section>
        <section class="box wide"><h2>Deine Punkte</h2><p class="sub">Jedes Turnier zählt ein Jahr lang. Danach ersetzt das neue Ergebnis das alte.</p><div class="bars pts">${D.EVENTS.map((E, i) => `<div><span>${E.name}</span><i style="--w:${Math.min(100, k.pts.ich[i] / (10 * E.x))}%"></i><b>${k.pts.ich[i].toLocaleString('de-DE')}</b></div>`).join('')}</div></section>
        <section class="box wide"><h2>Die Großen der Tour</h2><div class="cardsp">${D.TOUR.map(person).join('')}</div></section>`;
    }
    const person = (id) => { const p = C.person(K(), id), h = K().h2h[id]; return `<button class="pcard" data-a="kperson:${id}">${B.face(p.look)}<b>${esc(p.n)}</b><small>${nickOf(p)}</small>${h ? `<em>${h[0]}:${h[1]}</em>` : ''}</button>`; };
    function league(ev) {
      if (!ev) return '<p class="sub">Die Tabelle kommt nach dem ersten Spieltag.</p>';
      const t = C.standings(K(), { ids: ev.ids, rounds: ev.rounds });
      return `<table class="tab"><thead><tr><th></th><th>Name</th><th>Sp.</th><th>Legs</th><th>Pkt.</th></tr></thead><tbody>${t.map((x, i) => `<tr class="${x.id === 'ich' ? 'ich' : ''} ${i === 1 ? 'cut' : ''}"><td>${i + 1}</td><td>${esc(C.person(K(), x.id).n)}</td><td>${x.sp}</td><td>${x.la}:${x.lb}</td><td><b>${x.p}</b></td></tr>`).join('')}</tbody></table><p class="sub">Die ersten zwei steigen direkt auf.</p>`;
    }

    function press() {
      const k = K();
      return `<div class="col">${k.news.length ? k.news.slice(0, 25).map((n, i) => paper(n, i === 0)).join('') : '<section class="box"><h2>Noch keine Schlagzeilen</h2><p class="sub">Nach deinem ersten Spiel steht hier etwas über dich.</p></section>'}</div><div class="col msgs">${k.mail.slice().reverse().map(msg).join('')}</div>`;
    }

    const contract = (o) => `<p><b>${euro(o.hand)}</b> sofort</p><p><b>${euro(o.je)}</b> ${C.PER[o.per]}</p><p><b>${euro(o.bonus)}</b> Bonus für ${C.goalText(o)}</p>`;
    const over = (o) => (K().ch < 3 ? 'Läuft bis zum Ende dieses Turniers' : `Läuft noch ${o.left} ${o.left === 1 ? 'Turnier' : 'Turniere'}`);
    function money() {
      const k = K(), item = (cat) => (it) => {
        const has = k.own[cat].includes(it.k), on = k.use[cat] === it.k && (cat !== 'shirt' || !k.look.kleid || k.look.kleid === 'trikot'), pic = cat === 'board' ? Disc.as(it.k, () => Disc.svg({ nums: false, goal: ['D16'] })) : cat === 'shirt' ? B.figur({ ...C.person(k, 'ich').look, kleid: 'trikot', kette: false, m: it.k }, { kleid: 1 }) : `<svg viewBox="0 0 60 60" aria-hidden="true" class="fl"><path d="M30 8L8 26v26l22-14z" fill="${Disc.FLIGHTS[it.k][0]}"/><path d="M30 8l22 18v26L30 38z" fill="${Disc.FLIGHTS[it.k][1]}"/></svg>`;
        return `<button class="ware ${on ? 'on' : ''} ${has ? '' : 'zu'}" data-a="kware:${cat}:${it.k}" ${!has && it.nur ? 'disabled' : ''}>${pic}<b>${it.n}</b><small>${on ? 'In Benutzung' : has ? 'Benutzen' : it.nur ? it.wie : euro(it.p)}</small></button>`;
      };
      return `<section class="box wide konto"><div><small>Auf dem Konto</small><b>${euro(k.money)}</b></div><div><small>Verdient, alles zusammen</small><b>${euro(k.total)}</b></div></section>
        ${k.offers.length ? `<section class="box wide"><h2>Wer soll auf dein Trikot?</h2><div class="offers">${k.offers.map((o, i) => { const s = D.SPONSORS[o.s]; return `<div class="offer">${B.logo(s.z, s.c)}<h3>${s.n}<small>${s.was}</small></h3>${contract(o)}<small>Für ${K().ch < 3 ? 'das nächste Turnier' : o.left + ' Turniere'}</small><button class="big" data-a="kvertrag:${i}">Unterschreiben</button></div>`; }).join('')}</div><button class="link" data-a="kabsage">Beide ablehnen</button></section>` : ''}
        ${k.deals.length ? `<section class="box wide"><h2>Deine Sponsoren</h2><div class="offers">${k.deals.map((o) => { const s = D.SPONSORS[o.s]; return `<div class="offer">${B.logo(s.z, s.c)}<h3>${s.n}<small>${over(o)}</small></h3><p><b>${euro(o.je)}</b> ${C.PER[o.per]}</p><p>Ziel: ${C.goalText(o)}${o.ziel === 'siege' ? `, ${Math.min(o.ok, o.n)} geschafft` : ''}</p></div>`; }).join('')}</div></section>` : k.offers.length ? '' : `<section class="box wide"><h2>Sponsoren</h2><p class="sub">${k.ch < 1 ? 'In der Bar interessiert sich noch keine Firma für dich. Ab der Liga ändert sich das.' : 'Nach dem nächsten Turnier kommen neue Angebote.'}</p></section>`}
        ${[['board', 'Scheiben', 'Gelten in der ganzen App.'], ['flight', 'Flights', 'So sehen deine Darts auf der Scheibe aus.'], ['shirt', 'Trikots', 'Die Farbe und alles andere änderst du unter „Dein Charakter“.']].map(([c, t, s]) => `<section class="box wide"><h2>${t}</h2>${s ? `<p class="sub">${s}</p>` : ''}<div class="waren w-${c}">${D.SHOP[c].map(item(c)).join('')}</div>${c === 'shirt' ? '<button class="big line" data-a="kchar">Charakter ändern</button>' : ''}</section>`).join('')}`;
    }

    const when = (c) => esc(String(c.d || '').replace(/, .*/, '')); // „Saison 2, Tulpen Masters“ -> „Saison 2“
    const CUPS = { pokal: ['Kleiner Pokalabend', 'Goldener Dart'], bar: ['Kneipenmeisterschaft', 'Goldener Dart'], liga: ['Kreisliga', 'Kreisliga Nord'], ...Object.fromEntries(D.EVENTS.map((e) => [e.k, [e.name, e.ort]])) };
    function cabinet() {
      const k = K(), n = k.num, tile = (b, s) => `<div><b>${b}</b><small>${s}</small></div>`, won = (id) => k.cups.filter((x) => x.k === id);
      const spot = (id) => { const l = won(id), t = `${B.cup(id, !l.length)}<span><b>${CUPS[id][0]}</b><small>${l.length ? (l.length > 1 ? `${l.length} Mal gewonnen` : when(l[0])) : 'Noch offen'}</small></span>`; return l.length ? `<button data-a="kpokal:${id}" aria-label="${CUPS[id][0]} ansehen">${t}</button>` : `<div class="leer">${t}</div>`; };
      return `<section class="box wide schrank"><h2>Pokale <small>${Object.keys(CUPS).filter((id) => won(id).length).length} von ${Object.keys(CUPS).length}</small></h2><div class="regale">${[['wm'], ['krone', 'lichter', 'tulpe'], ['nebel', 'hoch', 'iberia'], ['liga', 'bar', 'pokal']].map((l) => `<div class="regal n${l.length}">${l.map(spot).join('')}</div>`).join('')}</div></section>
        <section class="box wide"><h2>Zahlen</h2><div class="tiles">${tile(`${n.w}/${n.m}`, 'Siege')}${tile(num(n.darts ? (3 * n.pts) / n.darts : null), 'Average')}${tile(n.m ? num(n.bestavg) : '–', 'Bester Average')}${tile(n.high || '–', 'Höchste Aufnahme')}${tile(n.fin || '–', 'Höchstes Finish')}${tile(n.c180, '180er')}${tile(n.top, 'Längste Serie')}${tile(k.best ? 'Platz ' + k.best : '–', 'Beste Weltranglistenposition')}${tile(k.goals, 'Verträge erfüllt')}</div></section>
        <section class="box wide"><h2>Erfolge <small>${Object.keys(k.ach).length} von ${Object.keys(D.ACH).length}</small></h2><div class="achs">${Object.entries(D.ACH).sort((a, b) => !!k.ach[b[0]] - !!k.ach[a[0]]).map(([id, [t, s]]) => `<div class="${k.ach[id] ? 'on' : ''}"><i>${k.ach[id] ? I.check : I.lock}</i><span><b>${t}</b><small>${s}</small></span></div>`).join('')}</div></section>`;
    }

    // Ein Pokal groß im Scheinwerferlicht. Ältere Siege kennen Ergebnis und Average nicht.
    function viewCup() {
      const l = K().cups.filter((c) => c.k === cupK), c = l[0], x = (c && c.x) || {}, p = c && x.id && Object.prototype.hasOwnProperty.call(D.CAST, x.id) ? C.person(K(), x.id) : null, tile = (b, s) => `<div><b>${b}</b><small>${s}</small></div>`;
      if (!c) return hub();
      return `<div class="scr pokalbild"><svg class="bild licht" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="kegel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c8" stop-opacity=".5"/><stop offset="1" stop-color="#ffd257" stop-opacity="0"/></linearGradient></defs><path d="M150-10h100l110 610H40z" fill="url(#kegel)"/><path d="M-20-10h50l230 560H110zM420-10h-50L140 550h150z" fill="url(#kegel)" opacity=".4"/></svg>
        <header>${btn('go:karriere', 'Zurück zur Vitrine', I.back)}</header><div class="gross">${B.cup(cupK)}</div>
        <div class="info2"><h1>${CUPS[cupK][0]}</h1><p>${[CUPS[cupK][1], when(c)].join(', ')}</p>
        ${x.s ? `<div class="box drei">${tile(esc(x.s), 'Finale')}${tile(num(Number(x.avg)), 'Average')}${Number(x.fin) > 0 ? tile(Number(x.fin), 'Höchstes Finish') : ''}</div>` : ''}
        ${p ? `<button class="box gegner" data-a="kperson:${x.id}"><span class="who2">${B.face(p.look, '#33408f')}</span><span><small>Im Finale gegen</small><b>${esc(p.n)}</b></span></button>` : c.g ? `<div class="box"><p>Im Finale gegen <b>${esc(c.g)}</b></p></div>` : ''}
        ${l.length > 1 ? `<div class="box"><p>${l.length} Mal gewonnen: ${l.map((y) => when(y)).join(', ')}</p></div>` : ''}</div></div>`;
    }

    function hub() {
      const k = K(), m = C.match(k), c = chap();
      return `<div class="scr hub"><div class="kopfbild">${B.scene(c.k)}<div class="top">${btn('go:home', 'Zurück', I.back)}<span class="geld">${euro(k.money)}</span>${btn('ksetup', 'Einstellungen', I.gear)}</div><div class="titel"><small>${esc(rankLine() === m.ev.name ? c.name : rankLine())}</small><h1>${esc(m.ev.name)}</h1><p>${esc(m.label)}${m.ev.ort ? ', ' + esc(m.ev.ort) : ''}</p></div></div>
        <div class="list k-${tab}">${{ heute: today, liste: ranking, zeitung: press, geld: money, vitrine: cabinet }[tab]()}</div>${nav()}</div>`;
    }

    // ---------- Vor dem Spiel ----------
    function versus() {
      const k = K(), m = C.match(k), p = m.p, t = D.TRAITS[p.t];
      const run = X.KG && X.KG.visits.length > 0;
      return `<div class="scr versus vor" style="${Orte.stil(Orte.ort(m.ev))}"><div class="kopfbild">${Orte.bild(Orte.ort(m.ev), innerWidth < innerHeight)}</div>${btn('go:karriere', 'Zurück', I.back, 'back')}
        <h1 class="t3">${esc(m.label)}<small>${esc(m.ev.name)}</small></h1>
        <div class="duo"><div class="ich">${pic('ich')}<b>${esc(k.name)}</b><small>${k.nick ? `„${esc(k.nick)}“` : rankOr('ich')}</small></div><strong>VS</strong><div>${B.face(p.look)}<b>${esc(p.n)}</b><small>${nickOf(p) || rankOr(m.id)}</small></div></div>
        <section class="box"><blockquote>${esc(m.line)}</blockquote><div class="facts2"><div><small>Stärke</small>${skillBar(p.w)}</div><div><small>Direkter Vergleich</small><b>${m.h[0] + m.h[1] ? `${m.h[0]}:${m.h[1]}` : 'Erstes Treffen'}</b></div></div>
          <ul><li class="plus">${t.plus}</li><li class="minus">${t.minus}</li></ul>
          <p class="sub">${legsText(m.f)}, ${m.f.start}, ${{ double: 'Double Out', master: 'Master Out', single: 'Single Out' }[k.out]}. ${run ? '' : m.first ? `${esc(p.n)} beginnt.` : 'Du beginnst.'}</p>
          <button class="big" data-a="kspiel">${run ? 'Weiterspielen' : 'An die Scheibe'}</button></section></div>`;
    }
    const rankOr = (id) => (K().ch >= 3 && K().pts[id] ? 'Platz ' + C.rankOf(K(), id) : esc(C.person(K(), id).nat));

    // ---------- Nach dem Spiel ----------
    const neueTeile = () => D.TEILE.filter((t) => rep.ach.includes(t.ach) && !(rep.had || []).includes(t.k));
    function report() {
      const k = K(), r = rep.r, m = rep.m, o = rep.over, up = rep.up, scene = up ? D.CHAPTERS[up - 1].k : null;
      const place = !o ? '' : o.type === 'liga' ? `Platz ${o.stage + 1} in der Liga` : o.type === 'einzel' ? '' : o.won ? `Sieg: ${o.name}` : `Aus im ${['', 'Finale', 'Halbfinale', 'Viertelfinale', 'Achtelfinale'][o.stage] || ''}`.replace(/Aus im $/, o.stage === 5 ? 'Aus in der Runde der 32' : 'Aus in der Runde der 64');
      const st = (a, b, n) => `<tr><td>${a}</td><th>${n}</th><td>${b}</td></tr>`;
      // Erst der Jubel, dann der Bericht: gewonnenes Turnier und, einmal in der Karriere, Platz 1 der Welt
      const me = C.person(k, 'ich').look, party = [rep.cup && 'pokal', rep.crown && 'krone'].filter(Boolean)[shown], cupName = o && (o.type === 'liga' ? 'Meister der Kreisliga' : esc(o.name));
      if (party === 'pokal') return `<div class="scr krone sieg">${B.konfetti()}<div class="oben"><p>${esc(m.ev.name)}, ${esc(m.label)}</p><h1>${o.type === 'liga' ? 'Meister!' : 'Gewonnen!'}</h1></div><div class="jubel">${B.figur(me, { jubel: 1 })}</div><div class="unten"><div class="preis">${B.cup(o.k)}<div><h2>${cupName}</h2><p class="sub">Dieser Pokal steht jetzt in deiner Vitrine.</p></div></div><button class="big" data-a="kjubel">Weiter</button></div></div>`;
      if (party === 'krone') return `<div class="scr krone"><div class="kopfbild">${B.scene('wm')}</div>${B.konfetti()}<div class="jubel">${B.figur({ ...me, hut: 'krone' }, { jubel: 1 })}</div><h1>Nummer 1<br>der Welt</h1><p>${esc(k.name)}, nach ${k.one.m} Spielen von der Kneipe bis ganz nach oben.</p><button class="big" data-a="kjubel">Weiter</button></div>`;
      return `<div class="scr page bericht ${r.won ? 'gut' : ''}"><div class="kopfbild">${B.scene(scene || D.CHAPTERS[o && o.k === 'wm' ? 4 : Math.min(k.ch, 4)].k)}<div class="titel"><small>${esc(m.ev.name)}, ${esc(m.label)}</small><h1>${r.won ? 'Gewonnen' : 'Verloren'}</h1><p>${m.f.sets > 1 ? `${r.sa}:${r.sb}` : `${r.la}:${r.lb}`} gegen ${esc(m.p.n)}</p></div></div><div class="list">
        ${rep.cup ? `<section class="box pokalbox">${B.cup(o.k)}<div><h2>${cupName}</h2><p class="sub">Dieser Pokal steht jetzt in deiner Vitrine.</p></div></section>` : place ? `<section class="box"><h2>${esc(place)}</h2>${o.k === 'quali' ? `<p class="sub">${o.pts} ${o.pts === 1 ? 'Punkt' : 'Punkte'} an diesem Tag, ${Math.min(5, k.qp)} von 5 insgesamt.</p>` : ''}${o.pts && o.k !== 'quali' ? `<p class="sub">${o.pts.toLocaleString('de-DE')} Punkte für die Weltrangliste</p>` : ''}${rep.m.ev.type === 'ko' || o.type === 'liga' ? '<button class="link" data-a="kbaum:last">Alle Ergebnisse</button>' : ''}</section>` : ''}
        ${up ? `<section class="box aufstieg"><small>Neues Kapitel</small><h2>${D.CHAPTERS[up].name}</h2><p class="sub">${D.CHAPTERS[up].ziel}</p></section>` : ''}
        ${rep.rank ? `<section class="box rang"><div><small>Weltrangliste</small><b>Platz ${rep.rank[1]}</b></div><em class="${rep.rank[1] < rep.rank[0] ? 'up' : rep.rank[1] > rep.rank[0] ? 'down' : ''}">${rep.rank[1] === rep.rank[0] ? 'wie vorher' : `${rep.rank[1] < rep.rank[0] ? I.up : I.down}${Math.abs(rep.rank[0] - rep.rank[1])} ${Math.abs(rep.rank[0] - rep.rank[1]) === 1 ? 'Platz' : 'Plätze'}`}</em></section>` : ''}
        ${rep.money.length ? `<section class="box"><h2>Verdient</h2>${rep.money.map(([t, n]) => `<div class="zeile"><span>${esc(t)}</span><b>${euro(n)}</b></div>`).join('')}</section>` : ''}
        ${rep.ach.length || rep.gift.length || neueTeile().length ? `<section class="box"><h2>${rep.ach.length ? 'Neuer Erfolg' : 'Freigeschaltet'}</h2><div class="achs">${rep.ach.map((id) => `<div class="on"><i>${I.check}</i><span><b>${D.ACH[id][0]}</b><small>${D.ACH[id][1]}</small></span></div>`).join('')}${rep.gift.map(([c, id]) => `<div class="on"><i>${I.plus}</i><span><b>${D.SHOP[c].find((x) => x.k === id).n}</b><small>${{ board: 'Neue Scheibe', flight: 'Neue Flights', shirt: 'Neues Trikot' }[c]} unter Geld</small></span></div>`).join('')}${neueTeile().map((t) => `<div class="on"><i>${I.plus}</i><span><b>${t.n}</b><small>Neu für deinen Charakter</small></span></div>`).join('')}</div></section>` : ''}
        ${rep.deal ? `<section class="box"><h2>${D.SPONSORS[rep.deal.s].n}</h2><p class="sub">${rep.deal.done ? 'Ziel erreicht, der Bonus ist auf deinem Konto.' : 'Der Vertrag ist ausgelaufen, das Ziel wurde nicht erreicht.'}</p></section>` : ''}
        ${r.darts ? `<section class="box"><table class="tab mitte"><thead><tr><td>${esc(k.name)}</td><th></th><td>${esc(m.p.n)}</td></tr></thead><tbody>${st(num(r.avg), num(r.opp), 'Average')}${st(r.la, r.lb, 'Legs')}${r.co ? st(r.co, r.oco, 'Doppel getroffen') : ''}${st(r.high, r.ohigh || '–', 'Höchste Aufnahme')}</tbody></table></section>` : ''}
        ${rep.news ? paper(rep.news, true) : ''}<button class="big wide" data-a="kweiter">Weiter</button></div></div>`;
    }

    // ---------- Baukasten für den eigenen Charakter ----------
    const ETABS = [['kopf', 'Kopf'], ['haare', 'Haare'], ['gesicht', 'Gesicht'], ['kleidung', 'Kleidung'], ['extras', 'Extras']];
    const locked = (key, v) => { const t = D.TEILE.find((x) => x.k === `${key}:${v === true ? 1 : v}`); return t && !C.parts(K()).includes(t.k) ? t : null; };
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const now = () => ({ look: ed.look, m: ed.m });
    function editor(from) {
      const k = K(), l = from === 'kneu' ? draft : { look: F.neu({ ...k.look, ich: true }), m: k.use.shirt };
      ed = { from, look: F.sauber(l.look), m: l.m, tab: 'kopf', undo: [], memo: {}, n: 0, name: from === 'kneu' ? draft.name : k.name };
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
      const l = ed.look, a = l.art, P = F.FARBEN, face = ['mensch', 'zombie'].includes(a), k1 = { kopf: 1 }, bare = { hut: '', brille: '' }, note = (t) => `<p class="hinweis">${t}</p>`, own = K() ? D.SHOP.shirt.filter((s) => K().own.shirt.includes(s.k)) : [];
      return {
        kopf: () => (face ? tiles('Kopfform', 'kopf', k1, { x: { ...bare, bart: '' } }) : '') + colors({ roboter: 'Metall', katze: 'Fell', skelett: 'Knochen' }[a] || 'Haut', 'haut', P.haut[a]) + (a === 'katze' ? colors('Streifen im Fell', 'hf', ['#c96a1f', ...P.hf]) : '') + (a === 'mensch' ? '' : note(`Du bist gerade ${{ roboter: 'ein Roboter', alien: 'ein Alien', zombie: 'ein Zombie', katze: 'eine Katze', skelett: 'ein Skelett' }[a]}. Unter „Extras“ kannst du das ändern.`)),
        haare: () => (['alien', 'katze'].includes(a) ? note(`${a === 'alien' ? 'Aliens haben keine Haare' : 'Katzen haben Fell statt Frisuren'}. Unter „Extras“ kannst du ein anderes Wesen wählen.`)
          : tiles('Frisur', 'haar', k1, { x: bare }) + colors('Haarfarbe', 'hf', P.hf) + colors('Strähnen', 'hs', P.hs, 'Keine') + (a === 'mensch' ? tiles('Bart', 'bart', k1, { x: bare }) : '')),
        gesicht: () => (a === 'mensch' ? tiles('Augen', 'auge', k1, { x: bare }) : '') + (a === 'zombie' ? '' : colors('Augenfarbe', 'af', P.af)) + (a === 'mensch' ? tiles('Augenbrauen', 'braue', k1, { x: bare }) : '') + (face ? tiles('Nase', 'nase', k1, { x: { ...bare, bart: '' } }) : '') + (a === 'mensch' ? tiles('Mund', 'mund', k1, { x: { ...bare, bart: '' } }) : '') + (face ? tiles('Besonderes', 'extra', k1, { x: bare, names: true }) : '')
          + (a === 'mensch' ? '' : note('Mehr Auswahl fürs Gesicht gibt es für Menschen.')),
        kleidung: () => tiles('Kleidung', 'kleid', { kleid: 1 }, { names: true, x: { kette: false } }) + (own.length > 1 && l.kleid === 'trikot' ? `<h2>Muster auf dem Trikot</h2><div class="kacheln breit">${own.map((s) => `<button type="button" data-a="kmuster:${s.k}" aria-pressed="${ed.m === s.k}"><span>${B.figur(model({ m: s.k, kette: false }), { kleid: 1 })}</span><small>${s.n}</small></button>`).join('')}</div>` : '')
          + colors('Farbe', 'kf', P.kf) + (['trikot', 'hoodie', 'anzug', 'held'].includes(l.kleid) ? colors('Zweite Farbe', 'kd', P.kd, 'Passend') : '')
          + `<h2>Schmuck</h2><div class="kacheln breit">${[false, true].map((v) => { const no = v && locked('kette', true); return `<button type="button" class="${no ? 'zu' : ''}" data-a="${no ? 'kzu' : 'kteil'}:kette:${v ? 1 : ''}" aria-pressed="${l.kette === v}"><span>${B.figur(model({ kette: v }), { kleid: 1 })}${no ? `<i>${I.lock}</i>` : ''}</span><small>${no ? no.wie : v ? 'Goldkette' : 'Keiner'}</small></button>`; }).join('')}</div>`,
        extras: () => tiles('Wesen', 'art', k1, { names: true, x: bare }) + tiles('Hüte', 'hut', k1, { names: true }) + (['kappe', 'muetze', 'cowboy', 'zylinder', 'kopfhoerer'].includes(l.hut) || (l.brille === 'maske' && a === 'mensch') ? colors(l.hut ? 'Farbe vom Hut' : 'Farbe der Maske', 'hutf', P.hutf) : '')
          + tiles('Brillen und Masken', 'brille', k1, { names: true, x: { hut: '' }, list: Object.keys(F.NAMEN.brille).filter((v) => v !== 'maske' || a === 'mensch') }),
      }[ed.tab]();
    }
    const viewChar = () => `<div class="scr kchar" data-n="${ed.n}"><header>${btn('kraus', 'Zurück', I.back)}<h1 class="t3">Dein Charakter</h1><button class="ib" data-a="kzurueck" aria-label="Letzte Änderung zurücknehmen" ${ed.undo.length ? '' : 'disabled'}>${I.undo}</button></header>
      <div class="buehne">${B.figur(model())}</div><button class="wuerfel" data-a="kwurf">${I.dice}Würfeln</button>
      <div class="etabs" role="group" aria-label="Bereiche">${ETABS.map(([k, t]) => `<button data-a="ketab:${k}" aria-pressed="${k === ed.tab}">${t}</button>`).join('')}</div><div class="list teile">${panel()}</div><button class="big fertig" data-a="kfertigchar">Fertig</button></div>`;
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
      X.open({ draw: () => `<div class="in persona">${X.X}<div class="portrait">${B.face(p.look, '#141d55')}</div><h2>${esc(p.n)}</h2><p class="sub">${[nickOf(p), p.nat, rankOr(id).startsWith('Platz') ? rankOr(id) : ''].filter(Boolean).join(', ')}</p>${p.bio ? `<p>${esc(p.bio)}</p>` : ''}<div class="facts2"><div><small>Stärke</small>${skillBar(p.w)}</div><div><small>Direkter Vergleich</small><b>${h ? `${h[0]}:${h[1]}` : 'Noch kein Spiel'}</b></div></div><ul><li class="plus">${t.plus}</li><li class="minus">${t.minus}</li></ul><button class="big" data-a="close">Fertig</button></div>` });
    }
    function openTree(last) {
      const k = K(), ev = last ? k.last : k.ev;
      if (!ev) return;
      if (ev.type === 'liga') return X.open({ draw: () => `<div class="in">${X.X}<h2>Kreisliga Nord</h2>${league(ev)}<button class="big" data-a="close">Fertig</button></div>` });
      const open = !last && ev.cur && ev.cur.length > 1, n = ev.rounds.length + (open ? 1 : 0);
      let at = last ? n - 1 : ev.rounds.length - (open ? 0 : 1);
      const N = (id) => (id === 'ich' ? k.name : C.person(k, id).n), name = (i) => { const g = i < ev.rounds.length ? ev.rounds[i].length : ev.cur.length / 2; return { 1: 'Finale', 2: 'Halbfinale', 4: 'Viertelfinale', 8: 'Achtelfinale', 16: 'Letzte 32', 32: 'Letzte 64' }[g]; };
      X.open({
        draw: () => {
          const ms = at < ev.rounds.length ? ev.rounds[at] : Array.from({ length: ev.cur.length / 2 }, (_, i) => ({ a: ev.cur[2 * i], b: ev.cur[2 * i + 1] }));
          return `<div class="in">${X.X}<h2>${esc(ev.name)}</h2><div class="seg runden">${Array.from({ length: n }, (_, i) => `<button data-a="runde:${i}" aria-pressed="${i === at}">${name(i)}</button>`).join('')}</div><div class="baum">${ms.map((g) => { const done = g.sa != null, aw = done && C.winner(g); return `<div class="${g.a === 'ich' || g.b === 'ich' ? 'ich' : ''}"><span class="${done && !aw ? 'raus' : ''}">${esc(N(g.a))}</span><b>${done ? `${g.sa}:${g.sb}` : 'gegen'}</b><span class="${done && aw ? 'raus' : ''}">${esc(N(g.b))}</span></div>`; }).join('')}</div><button class="big" data-a="close">Fertig</button></div>`;
        },
        act: ([a, i]) => { if (a === 'runde') { at = Number(i); X.redraw(); } },
      });
    }
    function openSetup() {
      let sure = false;
      X.open({
        draw: () => { const k = K(); return sure ? `<div class="in">${X.X}<h2>Wirklich neu anfangen?</h2><p>Deine Karriere, Pokale und das Geld sind dann weg. Freigeschaltete Scheiben, Flights, Trikots und Teile für deinen Charakter behältst du.</p><div class="pair"><button class="big line" data-a="close">Abbrechen</button><button class="big" data-a="neu">Neu anfangen</button></div></div>`
          : `<div class="in">${X.X}<h2>Karriere</h2><fieldset><legend>Schwierigkeit</legend>${seg('level', k.level, Object.entries(C.LEVELS).map(([a, b]) => [a, b.n]))}</fieldset><p class="sub">${C.LEVELS[k.level].t}</p><fieldset><legend>Länge der Spiele</legend>${seg('long', k.long, [['kurz', 'Kurz'], ['normal', 'Normal'], ['lang', 'Lang']])}</fieldset><fieldset><legend>Ein Leg endet mit</legend>${seg('out', k.out, [['double', 'Double Out'], ['master', 'Master Out'], ['single', 'Single Out']])}</fieldset><p class="sub">Gilt ab dem nächsten Spiel.</p><button class="big line" data-a="char">Charakter ändern</button><button class="big line" data-a="frage">Neue Karriere</button><button class="big" data-a="close">Fertig</button></div>`; },
        act: ([a, v]) => {
          if (a === 'char') { X.close(); return editor('karriere'); }
          if (a === 'frage') { sure = true; return X.redraw(); }
          if (a === 'neu') { X.close(); return begin(); }
          if (['level', 'long', 'out'].includes(a)) { K()[a] = v; X.keepK(); X.redraw(); X.render(); }
        },
      });
    }

    // Spiel zu Ende: Ergebnis verbuchen
    function book(r) { rep = C.finish(K(), r); shown = 0; X.KG = null; X.keepK(); X.dress(); X.go('kbericht'); }
    const readNews = () => { for (const n of K().news) n.neu = 0; };

    app.addEventListener('submit', (e) => {
      if (e.target.id !== 'kform') return;
      e.preventDefault();
      draft.name = document.getElementById('kname').value.trim() || 'Du'; draft.nick = document.getElementById('knick').value.trim(); step = 2; X.render();
    });
    app.addEventListener('input', (e) => { if (e.target.id === 'kname') draft.name = e.target.value.slice(0, 14); if (e.target.id === 'knick') draft.nick = e.target.value; });

    return {
      views: { kneu: viewNew, karriere: hub, kvs: versus, kbericht: report, kchar: viewChar, kpokal: viewCup },
      actions: {
        karriere: () => { if (!K()) return begin(); tab = 'heute'; if (X.KG && X.KG.done) return X.replayDone(); X.go('karriere'); },
        kback: () => { if (step === 2) { step = 1; X.render(); } else X.go(K() ? 'karriere' : 'home'); },
        kchar: () => editor(app.dataset.s === 'kneu' ? 'kneu' : 'karriere'),
        ketab: (t) => { ed.tab = t; X.render(); app.querySelector('.teile').scrollTop = 0; },
        kteil: (k, v) => change(() => {
          const l = { ...ed.look };
          if (k === 'extra') l.extra.includes(v) ? (l.extra = l.extra.filter((x) => x !== v)) : (l.extra = [...l.extra, v]);
          else if (k === 'art') { if (v !== l.art) { const x = skin(v); ed.memo[l.art] = { haut: l.haut, af: l.af, hf: l.hf, haar: l.haar, bart: l.bart }; Object.assign(l, x, { art: v }); } }
          else l[k] = k === 'kette' ? !!v : v;
          ed.look = F.sauber(l);
        }),
        kfarbe: (k, c) => change(() => { ed.look = F.sauber({ ...ed.look, [k]: c || null }); }),
        kmuster: (m) => change(() => { ed.m = m; }),
        kzu: (k, v) => { const t = locked(k, k === 'kette' ? true : v); X.open({ draw: () => `<div class="in">${X.X}<h2>${t.n}</h2><p>Das Teil verdienst du dir in der Karriere: ${t.wie}. Danach gehört es dir für immer.</p><button class="big" data-a="close">Alles klar</button></div>` }); },
        kwurf: () => { const neu = F.zufall((k, v) => !!locked(k, v)); if (ed) return change(() => { ed.look = neu; ed.memo = {}; }); draft.look = neu; X.render(); },
        kzurueck: () => { const u = ed.undo.pop(); if (u) { ed.look = u.look; ed.m = u.m; X.render(); } },
        kfertigchar: () => done(),
        kraus: () => {
          const out = () => { const to = ed.from; ed = null; X.go(to); };
          if (same(ed.start, now())) return out();
          X.open({ draw: () => `<div class="in">${X.X}<h2>Änderungen behalten?</h2><p>Du hast deinen Charakter verändert.</p><div class="pair"><button class="big line" data-a="weg">Verwerfen</button><button class="big" data-a="ja">Behalten</button></div></div>`, act: ([a]) => { if (a === 'weg') { X.close(); out(); } if (a === 'ja') { X.close(); done(); } } });
        },
        kpokal: (id) => { cupK = id; X.go('kpokal'); },
        klevel: (v) => { draft.level = v; X.render(); }, kform: (v) => { draft.form = Number(v); X.render(); }, klong: (v) => { draft.long = v; X.render(); }, kout: (v) => { draft.out = v; X.render(); },
        kstart: () => { const { known: _, m, ...o } = draft; X.K = C.neu(o, K()); C.dressUp(X.K, draft.look, m); X.KG = null; X.P.name = X.P.name || (draft.name === 'Du' ? '' : draft.name); X.keepP(); X.keepK(); X.dress(); tab = 'heute'; X.go('karriere'); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); },
        ktab: (t) => { if (tab === 'zeitung' && t !== 'zeitung') { C.seen(K()); readNews(); X.keepK(); } tab = t; X.render(); const l = app.querySelector('.list'); if (l) l.scrollTop = 0; },
        kperson: openPerson, kbaum: openTree, ksetup: openSetup,
        kantwort: (id, i) => { C.answer(K(), id, Number(i)); X.keepK(); X.render(); },
        kvs: () => X.go('kvs'),
        kspiel: () => { const g = X.KG && X.KG.visits.length ? X.KG : C.game(K()); for (const m of K().mail) if (T.MAIL[m.id].a ? m.a !== null : true) m.neu = 0; X.keepK(); X.start(g.done ? { ...g, done: false } : g); },
        kvertrag: (i) => { const r = C.sign(K(), Number(i)); X.keepK(); X.render(); if (r) X.open({ draw: () => { const d = K().deals[K().deals.length - 1], s = D.SPONSORS[d.s]; return `<div class="in persona">${X.X}<div class="portrait">${B.logo(s.z, s.c)}</div><h2>${s.n} ist dabei</h2><p>${euro(r.hand)} sind auf deinem Konto. Ziel: ${C.goalText(d)}.</p><button class="big" data-a="close">Fertig</button></div>`; } }); },
        kabsage: () => { C.refuse(K()); X.keepK(); X.render(); },
        kware: (c, k) => {
          const own = K().own[c].includes(k), it = D.SHOP[c].find((x) => x.k === k);
          if (own) { C.wear(K(), c, k); X.keepK(); X.dress(); return X.render(); }
          const ok = K().money >= it.p;
          X.open({ draw: () => `<div class="in">${X.X}<h2>${it.n}</h2><p>${ok ? `Für ${euro(it.p)} freischalten? Danach bleiben ${euro(K().money - it.p)}.` : `Das kostet ${euro(it.p)}. Dir fehlen noch ${euro(it.p - K().money)}.`}</p>${ok ? '<div class="pair"><button class="big line" data-a="close">Abbrechen</button><button class="big" data-a="kauf">Freischalten</button></div>' : '<button class="big" data-a="close">Fertig</button>'}</div>`, act: ([a]) => { if (a === 'kauf') { C.buy(K(), c, k); X.keepK(); X.dress(); X.close(); X.render(); } } });
        },
        kjubel: () => { shown++; X.render(); },
        kweiter: () => { tab = 'heute'; X.go('karriere'); },
      },
      // Was der Spielbildschirm vom laufenden Turnier wissen muss
      ort: () => {
        const k = K(), key = k.mid + k.name;
        if (!o1 || o1.key !== key) {
          const m = C.match(k), who = (id) => { const p = C.person(k, id); return { bild: B.figur(p.look, { kopf: true }), nick: nickOf(p) }; };
          o1 = { key, k: Orte.ort(m.ev), n: esc(m.ev.name), u: esc(m.label), ich: who('ich'), er: who(m.id) };
        }
        return o1;
      },
      book, forfeit: () => { rep = C.forfeit(K()); shown = 0; X.KG = null; X.keepK(); X.dress(); X.go('kbericht'); },
    };
  };
})(self);

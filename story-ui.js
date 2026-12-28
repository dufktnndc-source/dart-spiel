// Karriere: Story vor dem Turnier, Bildschirm vor und nach dem Spiel, Turnierverlauf und Rangliste. Gezeichnet mit story.css
(function (root) {
  // H = was karriere-ui.js mitgibt: K, turnier, platz, ich, vorname, farben, zahl der Runden und so weiter
  root.StoryUI = (X, H) => {
    const C = Karriere, D = KDaten, T = KTexte, B = KBild, F = KFigur, { esc, btn, num, I } = X, { K, turnier, ich, vorname, farben, pfeil } = H, euro = C.euro;
    const pers = (id) => C.person(K(), id), nm = (id) => (id === 'ich' ? K().name : pers(id).n), kurz = (id) => vorname(nm(id));
    const kreis = (id, x = '') => `<span class="k-kf ${x}">${B.face(id === 'ich' ? ich() : pers(id).look)}</span>`;
    const los = (a, t, x = '') => `<button class="k-los st-los ${x}" data-a="${a}"><span>${t}</span>${pfeil}</button>`;
    const RUND = { 1: 'Finale', 2: 'Halbfinale', 4: 'Viertelfinale', 8: 'Achtelfinale', 16: 'Letzte 32', 32: 'Letzte 64' };
    const wand = (o) => `<section class="k-buehne">${Orte.szene(o, !X.wide.matches)}<i class="st-dunkel"></i></section>`;
    const tourname = (E) => (E.k === 'wm' ? 'WM' : E.name);

    // ---------- Ein Satz auf „Heute“: worum es gerade geht ----------
    function satz() {
      const k = K(), ev = k.ev, t = turnier(k), rest = t.l.length - t.i, n = ev.cur ? ev.cur.length : 0;
      if (ev.k === 'runde') return 'Dein erstes Spiel. Danach geht es zum Pokalabend.';
      if (ev.k === 'pokal') return n === 2 ? 'Hol den Pokal. Danach kommt die Kneipenmeisterschaft.' : 'Noch zwei Siege, dann gehört der Pokal dir.';
      if (ev.k === 'bar') return n === 8 ? 'Komm ins Finale, dann holt dich die Kreisliga.' : n === 4 ? 'Noch ein Sieg, dann bist du in der Kreisliga.' : 'Die Kreisliga hast du sicher. Jetzt geht es um den Titel.';
      if (ev.k === 'liga') return 'Werde Erster oder Zweiter, dann steigst du auf.';
      if (ev.k === 'releg') return 'Gewinn dieses Spiel, dann steigst du auf.';
      if (ev.k === 'letzte') return 'Gewinnst du, fährst du doch noch zur WM.';
      if (ev.k === 'quali') { const f = 5 - k.qp - ev.r; return f > 1 ? `Noch ${f} Siege bis zur Tourkarte.` : f === 1 ? 'Noch ein Sieg bis zur Tourkarte.' : 'Die Tourkarte hast du sicher. Jetzt geht es um den Tagessieg.'; }
      if (ev.k === 'wm') return rest === 1 ? 'Noch ein Sieg, dann bist du Weltmeister.' : `Noch ${rest} Siege, dann bist du Weltmeister.`;
      if (rest === 1) return 'Gewinn das Finale, dann gehört der Pokal dir.';
      return k.rank > 64 ? 'Sammle Punkte. Die besten 64 fahren zur WM.' : k.rank > 10 ? 'Jeder Sieg bringt Punkte für die Weltrangliste.' : k.rank > 1 ? 'Jeder Sieg bringt dich näher an Platz 1.' : 'Du bist die Nummer 1. Verteidige deinen Platz.';
    }

    // Pokal des Turniers, in der Qualifikation die Tourkarte
    const preis = (k) => (k === 'quali' ? '<svg viewBox="0 0 120 130" aria-hidden="true"><g transform="rotate(-8 60 65)"><path d="M44 6h32l-10 34H54z" fill="var(--a2)"/><rect x="10" y="34" width="100" height="72" rx="12" fill="#fdf6e3"/><path d="M10 46a12 12 0 0 1 12-12h76a12 12 0 0 1 12 12v10H10z" fill="var(--a)"/><rect x="50" y="39" width="20" height="7" rx="3.500" fill="var(--p2)"/><circle cx="35" cy="81" r="15" fill="var(--p2)"/><circle cx="35" cy="81" r="9.500" fill="#fdf6e3"/><circle cx="35" cy="81" r="4.500" fill="var(--a2)"/><path d="M60 73h40M60 87h26" stroke="var(--p2)" stroke-width="6" stroke-linecap="round"/></g></svg>' : B.cup(k));

    // ---------- Story: einmal vor jedem neuen Turnier ----------
    const marke = (k) => `${k.season}/${k.ch}/${k.step}/${k.tries || 0}/${k.ev.k}`;
    // Nur solange im Turnier noch nichts gespielt ist
    const neu = (k = K()) => k.gelesen !== marke(k) && !(k.ev.rounds && k.ev.rounds.length);
    const PUNKTE = 1000;
    function story() { // u = kleine Zeile, was/klein = heute, wenn/dann = so kommst du weiter, wo/ziel = Ort dahinter, sonst = wenn es nicht klappt
      const k = K(), ev = k.ev, t = turnier(k), geg = ev.type === 'einzel' ? kurz(ev.opp) : '', n = ev.cur ? ev.cur.length : 0, E = D.EVENTS.findIndex((e) => e.k === ev.k), nach = D.EVENTS[E + 1];
      const s = {
        runde: { u: 'Erster Abend im Goldenen Dart', was: `Ein Spiel gegen ${geg}`, klein: 'Zum Warmwerden.', wenn: 'Du gewinnst', dann: `${euro(ev.geld)} für dich`, wo: 'bar', cup: 'pokal', ziel: 'Pokalabend', sonst: 'Zum Pokalabend darfst du trotzdem' },
        pokal: { u: 'Zweiter Abend im Goldenen Dart', was: '4 Leute, 2 Runden', klein: 'Wer verliert, ist raus.', wenn: 'Du gewinnst beide', dann: 'Dann gehört der Pokal dir', wo: 'bar', cup: 'pokal', ziel: 'Kneipenmeisterschaft', sonst: 'Zur Meisterschaft darfst du trotzdem' },
        bar: { u: k.step > 2 ? 'Neuer Versuch im Goldenen Dart' : 'Dritter Abend im Goldenen Dart', was: '8 Leute, 3 Runden', klein: 'Wer verliert, ist raus.', wenn: 'Du kommst ins Finale', dann: 'Dann holt dich die Kreisliga', wo: 'liga', cup: 'bar', ziel: 'Kreisliga Nord', sonst: 'Nächste Woche noch einmal' },
        liga: { u: 'Vereinsheim', was: '8 Leute, 7 Spieltage', klein: 'Jeder spielt gegen jeden.', wenn: 'Du wirst Erster oder Zweiter', dann: 'Dann steigst du auf', wo: 'quali', cup: 'liga', ziel: 'Qualifikation', sonst: 'Letzte Chance in der Relegation' },
        releg: { u: 'Stadthalle', was: `Ein Spiel gegen ${geg}`, klein: 'Alles oder nichts.', wenn: 'Du gewinnst', dann: 'Dann steigst du doch noch auf', wo: 'quali', cup: 'liga', ziel: 'Qualifikation', sonst: 'Du darfst es noch einmal versuchen' },
        quali: { u: t.u, was: `${n} Leute, ${t.l.length} Runden`, klein: 'Jeder Sieg ist ein Punkt.', wenn: '5 Punkte oder ein Tagessieg', dann: 'Dann bekommst du die Tourkarte', wo: 'nebel', cup: 'quali', ziel: 'Die Profi-Tour', sonst: 'Punkte bleiben, morgen geht es weiter' },
        letzte: { u: t.u, was: `Ein Spiel gegen ${geg}`, klein: 'Alles oder nichts.', wenn: 'Du gewinnst', dann: 'Dann fährst du zur WM', wo: 'wm', cup: 'wm', ziel: 'Weltmeisterschaft', sonst: 'Die WM läuft ohne dich, dann neue Saison' },
        wm: { u: t.u, was: `${n} Leute, ${t.l.length} Runden`, klein: 'Wer verliert, ist raus.', wenn: 'Du gewinnst alle Spiele', dann: 'Dann bist du Weltmeister', wo: 'wm', cup: 'wm', ziel: euro(ev.geld), sonst: 'Neue Saison, neuer Versuch' },
      }[ev.k];
      if (s) return s;
      return { u: t.u, was: `${n} Leute, ${t.l.length} Runden`, klein: 'Wer verliert, ist raus.', wenn: 'Du gewinnst', dann: `${euro(ev.geld)} und ${(PUNKTE * ev.x).toLocaleString('de-DE')} Punkte`, wo: nach.k, cup: ev.k, ziel: nach.name, vor: 'Danach', sonst: `Weiter geht es ${nach.k === 'wm' ? (k.rank > 64 ? 'mit der letzten Chance' : 'zur WM') : `in ${nach.ort}`}` };
    }
    function koepfe(k) { // höchstens acht, du und dein Gegner zuerst
      const ev = k.ev, alle = ev.type === 'einzel' ? [ev.opp] : ev.type === 'liga' ? ev.ids : ev.cur, m = C.match(k).id;
      return ['ich', m, ...(alle.length > 8 ? C.table(k).map((x) => x.id) : alle).filter((id) => alle.includes(id) && id !== 'ich' && id !== m), ...(alle.length > 8 ? alle.filter((id) => id !== 'ich' && id !== m) : [])].filter((id, i, l) => l.indexOf(id) === i).slice(0, ev.type === 'einzel' ? 2 : 8);
    }
    function viewStory() {
      const k = K(), t = turnier(k), s = story(), l = koepfe(k);
      return `<div class="scr st st-story" style="${farben(t.o)}">${wand(t.o)}<header><small>${esc(s.u)}</small><h1 style="--n:${Math.max(12, t.n.length)}">${esc(t.n)}</h1></header>
        <section class="st-k st-heute"><small>Heute</small><b>${esc(s.was)}</b><div class="st-l${l.length}">${l.map((id) => kreis(id)).join('')}</div><p>${s.klein}</p></section>
        <section class="st-k st-gut"><small>${s.wenn}</small><b>${s.dann}</b><span class="st-cup">${preis(s.cup)}</span></section>
        <section class="st-ziel" style="${Orte.stil(s.wo)}">${Orte.szene(s.wo, true, 'sz-')}<div>${s.vor ? `<small>${s.vor}</small>` : ''}<b>${esc(s.ziel)}</b></div></section>
        <section class="st-k st-sonst"><small>Klappt es nicht?</small><b>${s.sonst}</b></section>
        <i class="st-linie"></i>${los('kgelesen', 'Alles klar')}</div>`;
    }

    // ---------- Vor dem Spiel ----------
    const HEMD = { tshirt: '#5b7cff', leder: '#6b6a86', astro: '#7d8acb' };
    const farbe = (l) => { const o = F.neu(l), c = HEMD[o.kleid] || o.kf; return c.toLowerCase() === '#f2f4ff' ? '#7d8acb' : c; };
    function gewinn(k) { // was ein Sieg bringt
      const ev = k.ev, n = ev.cur ? ev.cur.length : 0;
      if (ev.type === 'liga') return `2 Punkte und ${euro(ev.geld)}`;
      if (ev.type === 'einzel') return { runde: euro(ev.geld), releg: 'Aufstieg', letzte: 'Du fährst zur WM' }[ev.k];
      if (n === 2) return { quali: 'Tourkarte', bar: 'Kneipenmeister', wm: 'Weltmeister' }[ev.k] || 'Der Pokal gehört dir';
      return ev.k === 'bar' && n === 4 ? 'Finale und Kreisliga' : RUND[n / 4];
    }
    function versus() {
      const k = K(), m = C.match(k), t = turnier(k), run = X.KG && X.KG.visits.length > 0, me = farbe(ich()), er = farbe(m.p.look), g = m.f, an = vorname(m.p.n), da = vorname(k.name);
      const laenge = `${g.sets > 1 ? `${g.sets} Sätze zu ${g.legs} Legs` : g.legs === 1 ? '1 Leg' : `Bis ${g.legs} Legs`}, ${g.start}, ${{ double: 'Double Out', master: 'Master Out', single: 'Single Out' }[k.out]}`;
      return `<div class="scr st st-vor" style="${farben(t.o)};--me:${me};--er:${er === me ? '#2fb8a6' : er}"><section class="st-duell"><button class="st-s er" data-a="kperson:${m.id}" aria-label="${esc(m.p.n)} ansehen"><h2 style="--n:${Math.max(4, an.length)}">${an}</h2>${B.figur(m.p.look)}</button><button class="st-s me" data-a="kchar" aria-label="${esc(k.name)}, Charakter ändern"><h2 style="--n:${Math.max(4, da.length)}">${da}</h2>${B.figur(ich())}</button><i class="st-strich"></i><strong aria-label="gegen">VS</strong></section>
        ${btn('go:karriere', 'Zurück', I.back, 'st-zur')}<h1 class="st-pille" style="--n:${Math.max(24, t.n.length + t.r.length)}"><span>${esc(t.n)}</span> <b>${esc(t.r)}</b></h1>
        <section class="st-fakt"><dl><div><dt>Sieg</dt><dd>${gewinn(k)}</dd></div><div><dt>Spiel</dt><dd>${laenge}</dd></div><div><dt>Dauer</dt><dd>${run ? 'Das Spiel läuft schon' : `etwa ${m.min} Minuten`}</dd></div></dl>${los('kspiel', run ? 'Weiterspielen' : 'An die Scheibe')}</section></div>`;
    }

    // ---------- Nach dem Spiel ----------
    const RAYS = `<svg class="st-strahl" viewBox="0 0 500 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => { const p = (w) => `${(250 + 900 * Math.cos(w)).toFixed(0)} ${(250 + 900 * Math.sin(w)).toFixed(0)}`, w = (i * Math.PI) / 6; return `<path d="M250 250L${p(w)}L${p(w + .26)}z"/>`; }).join('')}</svg>`;
    // Rundenweg: ok = geschafft, nun = als Nächstes, aus = hier war Schluss
    function pfad(rep) {
      const t = rep.wo, o = rep.over, liga = t.art === 'liga', sieg = rep.r.won, l = t.k === 'bar' ? [...t.l, 'Kreisliga'] : t.l, lang = { Halb: 'Halbfinale', Viertel: 'Viertelfinale', Achtel: 'Achtelfinale' };
      if (t.art === 'einzel') return '';
      const art = (i) => (i < t.i ? 'ok' : i === t.i ? (liga || sieg ? 'ok' : 'aus') : t.k === 'bar' && i === 3 && o && rep.up === 1 ? 'ok' : i === t.i + 1 && !o ? 'nun' : '');
      return `<button class="st-pfad ${liga ? 'tage' : ''}" data-a="kbaum${o ? ':last' : ''}" style="--n:${l.length}" aria-label="${esc(t.n)}, ${esc(t.r)}: ${sieg ? 'gewonnen' : 'verloren'}. ${liga ? 'Tabelle' : 'Alle Spiele'} ansehen">${l.map((n, i) => `<span class="${art(i)}" aria-hidden="true"><i>${art(i) === 'ok' ? I.check : art(i) === 'aus' ? I.x : liga ? n : ''}</i>${liga ? '' : l.length < 5 ? lang[n] || n : n}</span>`).join('')}</button>`;
    }
    function danach(rep) { // [groß, klein, Gegner]
      const k = rep.k, o = rep.over, t = turnier(k), m = C.match(k);
      if (rep.up) return [t.n, { 1: 'Du bist aufgestiegen', 2: 'Du bist aufgestiegen', 3: 'Deine erste Tour' }[rep.up] || ''];
      if (!o) return [t.r.replace(' von 7', ''), `gegen ${m.p.n}`, m.id];
      if (o.k === k.ev.k && ['bar', 'releg'].includes(o.k)) return ['Noch einmal', 'Nächste Woche'];
      if (o.k === 'quali') return [`Tag ${k.step + 1}`, 'Deine Punkte bleiben'];
      if (k.ev.k === 'releg') return ['Relegation', 'Deine letzte Chance'];
      return [t.n, k.season !== rep.saison ? `Saison ${k.season} beginnt` : k.ev.type === 'einzel' ? `gegen ${m.p.n}` : k.ev.ort];
    }
    function nachher(rep, fest, zeile) {
      const r = rep.r, m = rep.m, t = rep.wo, o = rep.over, k = rep.k, sets = m.f.sets > 1, da = vorname(k.name), er = vorname(m.p.n), summe = rep.money.reduce((n, x) => n + x[1], 0);
      const sicher = !o && t.art === 'ko', geld = sicher ? C.sicher(k) : summe, n = danach(rep), hoch = rep.rank && rep.rank[1] !== rep.rank[0] ? rep.rank[0] - rep.rank[1] : 0;
      const neben = sicher && summe ? `Heute ${euro(summe)} vom Sponsor` : t.art === 'liga' || (o && k.ch >= 3 && !rep.up) ? `${H.platz(k)[1]}${hoch ? `, ${Math.abs(hoch)} ${hoch > 0 ? 'hoch' : 'runter'}` : ''}` : '';
      const co = (s) => (s && !/\/0$/.test(s) ? s.replace('/', ' von ') : '–'), wert = (a, w, b) => `<tr><td>${a}</td><th scope="row">${w}</th><td>${b}</td></tr>`;
      return `<div class="scr st st-nach k-nach ${r.won ? 'gut' : ''}" style="${farben(t.o)}"><section class="st-held">${r.won ? RAYS : ''}<h1 role="status">${r.won ? 'Gewonnen' : 'Verloren'}${o ? `<small>${esc(zeile)}</small>` : ''}</h1><div>${B.figur(ich(), r.won ? { jubel: 1 } : { ernst: 1 })}</div></section>${fest ? '' : btn('undo', 'Letzte Aufnahme zurückholen', I.undo, 'st-zur k-zur')}
        <main><p class="st-wo">${esc(t.n)}, ${esc(t.r)}</p><div class="st-stand"><span style="--n:${da.length}">${kreis('ich')}<b>${da}</b></span><strong class="${r.won ? 'gut' : ''}"><i>${sets ? r.sa : r.la}</i>:<i>${sets ? r.sb : r.lb}</i></strong><span style="--n:${er.length}"><b>${er}</b>${kreis(m.id)}</span></div>
        ${r.darts ? `<table class="st-werte"><thead class="vh"><tr><th>${da}</th><th></th><th>${er}</th></tr></thead><tbody>${wert(num(r.avg), 'Average', num(r.opp))}${wert(r.high, 'Höchste Aufnahme', r.ohigh || '–')}${r.co ? wert(co(r.co), 'Doppel getroffen', co(r.oco)) : ''}</tbody></table>` : '<p class="st-auf">Du hast aufgegeben. Das zählt als Niederlage.</p>'}
        ${pfad(rep)}<div class="st-zwei"><section class="st-k"><small>${sicher ? 'Schon sicher' : 'Verdient'}</small><b class="st-geld" style="--n:${Math.max(5, euro(geld).length)}">${euro(geld)}</b>${neben ? `<p>${neben}</p>` : ''}</section><section class="st-k st-next"><div><small>Als Nächstes</small><b style="--n:${Math.max(11, n[0].length)}">${esc(n[0])}</b><p>${esc(n[1])}</p></div>${n[2] ? kreis(n[2]) : ''}</section></div>
        ${los(fest ? 'kweiter' : 'kfertig', 'Weiter', r.won ? '' : 'w')}<button class="st-ber" data-a="kganz">Ganzer Spielbericht</button></main></div>`;
    }

    // ---------- Turnierverlauf ----------
    function baum(k) {
      const ev = k.ev, feld = (r) => (r < ev.rounds.length ? ev.rounds[r].flatMap((g) => [g.a, g.b]) : r === ev.rounds.length ? ev.cur : null), jetzt = ev.rounds.length;
      let b = 0; // hier beginnt der gezeigte Teil: bei acht Leuten, vorher bei deiner Achtergruppe
      while (b < jetzt && feld(b).length > 8) b++;
      const start = feld(b), n = Math.min(8, start.length), ab = Math.floor(start.indexOf('ich') / n) * n, ganz = start.length <= 8, S = Math.log2(n), quer = X.wide.matches;
      const wer = (s, j) => { const l = feld(b + s); return l ? l[ab / 2 ** s + j] : null; }, Q = { 3: [8, 25, 38.5], 2: [18, 36], 1: [24] }[S], HO = { 3: [9.5, 26, 37.5], 2: [13, 33], 1: [22] }[S], q = quer ? Q : HO;
      const ort = (s, j) => { const m = n / 2 ** s / 2, seite = j >= m, i = j % m, a = seite ? 100 - q[s] : q[s], z = ((i + .5) / m) * 100; return quer ? [a, z] : [z, a]; };
      let linien = '', gold = '', o = '';
      for (let s = 0; s < S; s++) for (let j = 0; j < n / 2 ** s; j++) {
        const id = wer(s, j), [x, y] = ort(s, j), nx = s < S - 1 ? ort(s + 1, j >> 1) : [50, 50], raus = id && b + s < jetzt && wer(s + 1, j >> 1) !== id, meins = id === 'ich';
        const d = quer ? `M${x} ${y}H${(x + nx[0]) / 2}V${nx[1]}H${nx[0]}` : `M${x} ${y}V${(y + nx[1]) / 2}H${nx[0]}V${nx[1]}`;
        if (meins) gold += d; else linien += d;
        o += `<span class="st-p s${s} ${meins ? 'ich' : ''} ${raus ? 'st-aus' : ''} ${quer ? '' : y > 50 ? '' : 'st-ob'}" style="left:${x}%;top:${y}%">${id ? kreis(id) : '<span class="k-kf">?</span>'}${s ? '' : `<b>${kurz(id)}</b>`}</span>`;
      }
      const mitte = !ganz ? `<div class="st-mitte wort"><small>Weiter ins</small><b>${RUND[start.length / 16]}</b></div>` : `<div class="st-mitte">${preis(ev.k)}</div>`;
      const reden = [];
      for (let s = 0; s < S; s++) for (let j = 0; j < n / 2 ** s; j += 2) if (wer(s, j)) reden.push(`${RUND[start.length / 2 ** s / 2]}: ${kurz(wer(s, j))} gegen ${kurz(wer(s, j + 1))}`);
      return `<div class="st-baum b${n}" role="img" aria-label="${reden.join('. ')}"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${linien}"/><path class="an" d="${gold}"/></svg>${o}${mitte}</div>`;
    }
    function tage(k) {
      const ev = k.ev;
      return `<ol class="st-tage">${ev.days.map((d, i) => {
        const [a, b] = d.find((g) => g.includes('ich')), id = a === 'ich' ? b : a, g = i < ev.r && ev.rounds[i].find((z) => z.a === 'ich' || z.b === 'ich'), s = g && (g.a === 'ich' ? [g.sa, g.sb] : [g.sb, g.sa]), sieg = g && (C.winner(g) ? g.a : g.b) === 'ich';
        return `<li class="${g ? (sieg ? 'ok' : 'aus') : i === ev.r ? 'nun' : ''}"><i>${i + 1}</i>${kreis(id)}<span>${esc(nm(id))}</span><b>${g ? `${s[0]}:${s[1]} ${sieg ? 'Sieg' : 'verloren'}` : i === ev.r ? 'heute' : 'offen'}</b></li>`; }).join('')}</ol>`;
    }
    // Vier Stationen: was war, wo du bist, was kommt. st: 1 = vorbei, 0 = jetzt, 2 = später
    function weg(k) {
      const ev = k.ev, STUFE = ['Sieg', 'Finale', 'Halbfinale', 'Viertelfinale', 'Achtelfinale', 'Letzte 32', 'Letzte 64'];
      if (k.ch === 0) {
        const l = (k.haus && k.haus.bar && k.haus.bar.l) || [], e1 = l.find((x) => x.e === 'runde'), e2 = l.filter((x) => x.e === 'pokal').pop();
        const u = [e1 ? (e1.w ? 'gewonnen' : 'verloren') : 'vorbei', e2 ? (e2.n === 1 ? (e2.w ? 'gewonnen' : 'Finale') : 'Halbfinale') : 'vorbei'], hier = Math.min(2, k.step);
        return ['Feierabend-Runde', 'Pokalabend', 'Kneipenmeisterschaft', 'Kreisliga'].map((n, i) => [n, i < hier ? u[i] : i === hier ? 'heute' : i === 3 ? 'dein Ziel' : 'kommt noch', i < hier ? 1 : i === hier ? 0 : 2]);
      }
      if (k.ch < 3) return [['Kneipe', 'geschafft', 1], k.ch === 1 ? [ev.k === 'releg' ? 'Relegation' : 'Kreisliga', 'heute', 0] : ['Kreisliga', 'geschafft', 1], ['Qualifikation', k.ch === 2 ? 'heute' : 'dein Ziel', k.ch === 2 ? 0 : 2], ['Tour', k.ch === 2 ? 'dein Ziel' : 'später', 2]];
      const H9 = C.haus(k), E = D.EVENTS, i = k.step, ab = Math.max(0, Math.min(i - 1, 3)), l = [ab, ab + 1, ab + 2, 6];
      return l.map((e) => { const h = H9[3 + e]; return [e === 6 ? 'WM' : E[e].ort, e < i ? (h.r != null && h.r >= 0 ? STUFE[h.r] : 'gespielt') : e === i ? 'heute' : e === 6 ? 'dein Ziel' : 'kommt noch', e < i ? 1 : e === i ? 0 : 2]; });
    }
    function verlauf() {
      const k = K(), ev = k.ev, t = turnier(k), m = C.match(k);
      const inhalt = ev.type === 'ko' ? baum(k) : ev.type === 'liga' ? tage(k) : `<div class="st-paar"><span class="ich">${kreis('ich')}<b>${vorname(k.name)}</b></span><strong>VS</strong><span>${kreis(m.id)}<b>${vorname(m.p.n)}</b></span></div>`;
      return `<div class="scr st st-verlauf" style="${farben(t.o)}">${wand(t.o)}${btn('go:karriere', 'Zurück', I.back, 'st-zur')}<header><h1 style="--n:${Math.max(14, t.n.length)}">${esc(t.n)}</h1><p>${ev.type === 'einzel' ? 'Ein Spiel' : esc(t.r)} gegen ${vorname(m.p.n)}</p></header>${ev.type === 'ko' && ev.rounds.length ? '<button class="st-alle" data-a="kspiele">Alle Spiele</button>' : ''}${inhalt}
        <ol class="st-weg">${weg(k).map(([n, u, s]) => `<li class="${['nun', 'ok', ''][s]}"><i>${s === 1 ? I.check : ''}</i><span><b>${n.replace('nmeister', 'n\u00admeister').replace('d-R', 'd-\u200bR')}</b><small>${u}</small></span></li>`).join('')}</ol></div>`;
    }

    // ---------- Rangliste ----------
    function plaetze(k) {
      const m = C.match(k).id, sieg = (id) => !!(k.h2h[id] && k.h2h[id][0]), bil = (id) => { const h = k.h2h[id]; return h ? `Bilanz ${h[0]}:${h[1]}` : 'noch nicht gespielt'; };
      if (k.ch === 0) {
        const nach = D.BAR.slice().sort((a, b) => pers(b).w - pers(a).w), n = nach.filter(sieg).length, l = [...nach.filter((id) => !sieg(id)), 'ich', ...nach.filter(sieg)];
        return { titel: 'Rangliste', wo: 'im Goldenen Dart', l: l.map((id, i) => ({ id, i, u: id === 'ich' ? (n ? `${n} ${n === 1 ? 'Platz' : 'Plätze'} gutgemacht` : 'Hier fängst du an') : id === m ? 'heute dein Gegner' : sieg(id) ? 'von dir geschlagen' : bil(id) })), tip: ['So steigst du auf', n === 7 ? 'Höher geht es hier nicht.' : 'Schlag jemanden, der über dir steht.'] };
      }
      if (k.ch === 1) {
        const l = k.ev.type === 'liga' ? k.ev : k.last && k.last.type === 'liga' ? k.last : null, r = C.standings(k, l && l.rounds.length ? { ids: l.ids, rounds: l.rounds } : { ids: ['ich', ...D.LIGA], rounds: [] });
        return { titel: 'Tabelle', wo: 'der Kreisliga Nord', l: r.map((x, i) => ({ id: x.id, i, w: `${x.p}`, u: x.id === m ? 'heute dein Gegner' : `Legs ${x.la}:${x.lb}` })), tip: ['So steigst du auf', 'Die ersten zwei sind direkt weiter.'] };
      }
      const r = C.table(k), my = r.findIndex((x) => x.id === 'ich'), z = [...new Set([0, 1, 2, 3, 4, 5, ...(my < 10 ? [6, 7, 8, 9] : []), ...(X.wide.matches ? [-1, 0, 1] : [-2, -1, 0, 1, 2]).map((d) => my + d)])].filter((i) => i >= 0 && i < r.length).sort((a, b) => a - b);
      return { titel: 'Weltrangliste', wo: `Saison ${k.season}`, l: z.map((i) => ({ id: r[i].id, i, w: r[i].p.toLocaleString('de-DE'), u: r[i].id === m ? 'heute dein Gegner' : r[i].id === 'ich' ? 'Hier bist du' : '' })), tip: ['Deine Punkte', 'Jedes Turnier zählt ein Jahr lang.', 'kpunkte'] };
    }
    function rang() {
      const k = K(), t = turnier(k), g = plaetze(k), akt = (id) => (id === 'ich' ? 'kchar' : `kperson:${id}`);
      const kn = (id) => { const n = nm(id), w = n.split(' '); return esc(k.ch >= 3 && w.length > 1 ? w.slice(1).join(' ') : w[0]); };
      const podest = [1, 0, 2].map((i) => { const x = g.l[i]; return `<button class="p${i + 1} ${x.id === 'ich' ? 'ich' : ''}" data-a="${akt(x.id)}" aria-label="Platz ${i + 1}: ${esc(nm(x.id))}">${B.figur(x.id === 'ich' ? ich() : pers(x.id).look)}<i><strong>${i + 1}</strong><b>${kn(x.id)}</b>${x.w ? `<small>${x.w}</small>` : ''}</i></button>`; }).join('');
      let vor = 2;
      const reihen = g.l.slice(3).map((x) => { const l = x.i - vor > 1 ? '<p class="st-luecke" aria-hidden="true">···</p>' : ''; vor = x.i; return `${l}<button class="${x.id === 'ich' ? 'ich' : ''}" data-a="${akt(x.id)}"><strong>${x.i + 1}</strong>${kreis(x.id)}<span><b>${esc(nm(x.id))}</b>${x.u ? `<small>${x.u}</small>` : ''}</span>${x.w ? `<em>${x.w}</em>` : ''}</button>`; }).join('');
      const tip = `<small>${g.tip[0]}</small><b>${g.tip[1]}</b>`;
      return `<div class="scr st st-rang" style="${farben(t.o)}">${wand(t.o)}${btn('go:karriere', 'Zurück', I.back, 'st-zur')}<header><h1>${g.titel} <small>${g.wo}</small></h1></header><section class="st-podest">${podest}</section><section class="st-reihen n-auf">${reihen}</section>${g.tip[2] ? `<button class="st-k st-tip" data-a="${g.tip[2]}">${tip}</button>` : `<section class="st-k st-tip">${tip}</section>`}</div>`;
    }

    return { satz, neu, marke, viewStory, versus, nachher, verlauf, rang };
  };
})(self);

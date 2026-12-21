/* Mitfahrt · SV Blau-Weiß. Läuft in jedem Gerät der Hülle als eigene Instanz; alle teilen einen Zustand (st).
   Ablauf: Eltern bieten Plätze an → andere Eltern fragen für ihr Kind an → Trainer teilt ein und bestätigt → Eltern sehen ihre Fahrkarte. */
window.App = (() => {
  const D = window.DEMO, KEY = 'mitfahrt.v1';
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fresh = () => ({ users: {}, seq: 0, events: [], games: JSON.parse(JSON.stringify(D.games)) });
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const st = load() || fresh();
  const subs = new Set();
  const commit = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} subs.forEach(f => f()); };
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) { Object.assign(st, JSON.parse(e.newValue)); subs.forEach(f => f()); } });

  /* Hilfen rund um Personen, Kinder und Plätze */
  const person = id => D.people.find(p => p.id === id);
  const kid = id => D.kids.find(k => k.id === id);
  const kidsOf = pid => D.kids.filter(k => k.parent === pid);
  const game = id => st.games.find(g => g.id === id);
  const first = p => p.name.split(' ')[0];
  const coach = () => D.people.find(p => p.role === 'coach');
  const occ = (g, drv) => [...kidsOf(drv).map(k => ({ kid: k.id, own: true })), ...g.reqs.filter(r => r.ride === drv && !r.self)];
  const cap = r => kidsOf(r.driver).length + r.seats;
  const free = (g, r) => cap(r) - occ(g, r.driver).length;
  const pool = g => g.reqs.filter(r => !r.self && !r.ride);
  const silent = g => D.kids.filter(k => !g.rides.some(r => r.driver === k.parent) && !g.reqs.some(r => r.kid === k.id));
  const freeAll = g => g.rides.reduce((n, r) => n + Math.max(0, free(g, r)), 0);
  const openReqs = () => st.games.reduce((n, g) => n + g.reqs.filter(r => !r.self && r.status === 'angefragt').length, 0);
  const upcoming = () => st.games.slice().sort((a, b) => a.date.localeCompare(b.date));
  const legTxt = l => ({ both: 'Hin & zurück', hin: 'Nur hin', rueck: 'Nur zurück' }[l] || 'Hin & zurück');
  /* Status eines Kindes für ein Spiel, aus Sicht der Eltern */
  function kidState(g, k) {
    if (g.rides.some(r => r.driver === k.parent)) return { t: 'own', txt: 'Fährt bei dir mit' };
    const r = g.reqs.find(x => x.kid === k.id);
    if (!r) return { t: 'open', txt: 'Braucht noch einen Platz' };
    if (r.self) return { t: 'self', txt: 'Ihr fahrt selbst' };
    if (r.ride && r.status === 'bestätigt') return { t: 'ok', txt: `Bestätigt · fährt bei ${person(r.ride).name}`, r };
    return { t: 'wait', txt: `Angefragt · ${first(coach())} teilt ein`, r };
  }

  const D_ = d => new Date(d + 'T12:00:00');
  const wd = d => D_(d).toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '');
  const dm = d => D_(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
  const day = d => D_(d).getDate(), mon = d => D_(d).toLocaleDateString('de-DE', { month: 'short' }).replace('.', '');
  const av = (p, cls = '') => p.photo ? `<img class="av ${cls}" src="${p.photo}" alt="">` : `<span class="av av--ini ${cls}">${esc(p.name[0])}</span>`;
  const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    home: ic('<path d="M4.5 10.5 12 4l7.5 6.5V19a1 1 0 0 1-1 1H15v-5.5H9V20H5.5a1 1 0 0 1-1-1z"/>'),
    cal: ic('<rect x="4" y="5.5" width="16" height="14.5" rx="1.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
    car: ic('<path d="M5 16.5V12l1.8-4.6A1.5 1.5 0 0 1 8.2 6.5h7.6a1.5 1.5 0 0 1 1.4.9L19 12v4.5"/><path d="M3.5 12h17v4.5h-17zM6.5 16.5V19M17.5 16.5V19"/><circle cx="7.5" cy="14.2" r=".6"/><circle cx="16.5" cy="14.2" r=".6"/>'),
    board: ic('<rect x="3.5" y="4.5" width="7" height="15" rx="1"/><rect x="13.5" y="4.5" width="7" height="9" rx="1"/><path d="M13.5 17h7"/>'),
    ticket: ic('<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"/><path d="M14.5 6v12" stroke-dasharray="1.6 2"/>'),
    check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    pin: ic('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>'),
    clock: ic('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'),
    back: ic('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
    arrow: ic('<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>'),
    swap: ic('<path d="M7 7h11l-3-3M17 17H6l3 3"/>'),
    ball: ic('<circle cx="12" cy="12" r="8"/><path d="m12 8.2 3.2 2.3-1.2 3.8h-4l-1.2-3.8z"/><path d="M12 4v4.2M15.2 10.5l4.3-1.4M14 14.3l2.6 3.6M10 14.3l-2.6 3.6M8.8 10.5 4.5 9.1"/>'),
    bell: ic('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.5h4"/>')
  };
  let crestN = 0;
  const crest = (s = 30, id = 'cr' + (++crestN)) => `<svg class="crest" width="${s}" height="${Math.round(s * 1.15)}" viewBox="-2 -2 44 50" aria-hidden="true"><path d="M20 2 37 6.5V22c0 11-7.4 18.6-17 22C10.4 40.6 3 33 3 22V6.5z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><defs><clipPath id="${id}"><path d="M20 2 37 6.5V22c0 11-7.4 18.6-17 22C10.4 40.6 3 33 3 22V6.5z"/></clipPath></defs><g clip-path="url(#${id})"><rect width="40" height="46" fill="#fff"/><rect width="20" height="46" fill="#123A7A"/><rect y="17" width="40" height="5" fill="#123A7A"/><rect x="20" y="17" width="20" height="5" fill="#fff"/></g><path d="M20 2 37 6.5V22c0 11-7.4 18.6-17 22C10.4 40.6 3 33 3 22V6.5z" fill="none" stroke="#123A7A" stroke-width="2.4"/><text x="11.3" y="36" fill="#fff" font-size="10" font-weight="800" text-anchor="middle" font-family="Archivo,sans-serif">B</text><text x="28.6" y="36" fill="#123A7A" font-size="10" font-weight="800" text-anchor="middle" font-family="Archivo,sans-serif">W</text><text x="20" y="14" fill="#123A7A" font-size="7.5" font-weight="800" text-anchor="middle" font-family="Archivo,sans-serif" stroke="#fff" stroke-width="2.4" paint-order="stroke">SV</text></svg>`;

  function mount(screen, ctx) {
    const dev = ctx.mobile ? 'mob' : 'web', me = () => person(st.users[dev]);
    const myKids = () => me() ? kidsOf(me().id) : [];
    let page = me() ? 'start' : 'login', gid = 'g2', form = {}, sel = null, seen = st.seq, back = 'start', ret = null, shown = '', animNext = false;
    const wrap = screen.closest('.screen-wrap');
    const toast = msg => { const t = wrap.querySelector('.toast'); t.innerHTML = msg; t.classList.remove('is-on'); void t.offsetWidth; t.classList.add('is-on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('is-on'), 3200); };
    const notify = (to, msg) => { st.events.push({ id: ++st.seq, to, msg }); };

    /* Navigation: Web oben mit Marke, Handy unten als Tab-Leiste */
    const tabsFor = u => u.role === 'coach'
      ? [['start', 'Übersicht', I.home], ['plan', 'Spielplan', I.cal], ['einteilen', 'Einteilen', I.board]]
      : [['start', 'Start', I.home], ['plan', 'Spielplan', I.cal], ['fahrten', 'Fahrten', I.ticket]];
    const tabOf = p => ({ spiel: 'plan', anbieten: 'plan', anfragen: 'plan' }[p] || p);
    function nav() {
      const u = me(); if (!u) return '';
      const open = u.role === 'coach' ? openReqs() : 0;
      const tabs = tabsFor(u).map(([k, l, i]) => `<button data-go="${k}" class="${tabOf(page) === k ? 'on' : ''}">${i}<span>${l}</span>${k === 'einteilen' && open ? `<b class="dot">${open}</b>` : ''}</button>`).join('');
      return `<nav class="nav"><div class="nav-brand">${crest(26)}<b>Mitfahrt</b><span class="nav-team">${esc(D.club)} · ${D.team}</span></div>
        <div class="nav-tabs">${tabs}</div>
        <button class="nav-me" data-k="logout" title="Person wechseln">${av(u)}<span><b>${esc(u.name)}</b><i>Wechseln</i></span></button></nav>`;
    }
    const top = () => { const u = me(); return ctx.mobile ? `<header class="mtop">${crest(24)}<span><b>${esc(D.club)}</b> · ${D.team}</span><button data-k="logout" aria-label="Person wechseln">${av(u)}</button></header>` : ''; };

    /* Ein Auto als Sitzplan: Fahrer vorne links, dann die Plätze. Eigene Kinder fest, Anfragen gestrichelt, frei = leer */
    function car(g, r, mode) {
      const d = person(r.driver), o = occ(g, r.driver), n = cap(r), f = n - o.length;
      const seats = Array.from({ length: n }, (_, i) => o[i] || null);
      const seat = s => {
        if (!s) return `<button class="seat seat--free" data-seat="${r.driver}" ${mode === 'board' && sel ? '' : 'tabindex="-1"'}><span>frei</span></button>`;
        const k = kid(s.kid), cls = s.own ? 'own' : s.status === 'bestätigt' ? 'ok' : 'req';
        return `<button class="seat seat--${cls}${sel === s.kid ? ' is-sel' : ''}" ${mode === 'board' && !s.own ? `data-unseat="${s.kid}"` : 'tabindex="-1"'}><span>${esc(k.name)}</span>${s.wish && s.wish === r.driver && !s.own && s.status !== 'bestätigt' ? '<i>Wunsch</i>' : ''}</button>`;
      };
      const rows = [`<div class="row row--front"><span class="seat seat--drv">${av(d)}</span>${seat(seats[0])}</div>`];
      for (let i = 1; i < n; i += 3) rows.push(`<div class="row">${seats.slice(i, i + 3).map(seat).join('')}</div>`);
      return `<article class="car${mode === 'board' && sel && f > 0 ? ' is-target' : ''}" data-car="${r.driver}" data-rise>
        <header>${av(d, 'av--s')}<div><b>${esc(d.name)}</b><span>${esc(d.car || '')} · ${legTxt(r.legs)}</span></div><em class="${f > 0 ? 'f' : 'z'}">${f > 0 ? f + ' frei' : 'voll'}</em></header>
        <div class="body">${rows.join('')}</div></article>`;
    }
    const meter = g => { const need = pool(g).length + silent(g).length, f = freeAll(g);
      return `<span class="meter"><b class="f">${f}</b> frei <b class="n">${pool(g).length}</b> ohne Platz</span>`; };
    const dateBlock = g => `<div class="date"><span>${wd(g.date)}</span><b>${day(g.date)}</b><span>${mon(g.date)}</span></div>`;
    const ticket = (g, k, st_) => { const d = person(st_.r.ride);
      return `<article class="ticket" data-go="spiel" data-g="${g.id}" data-rise>
        <div class="t-main"><span class="t-lbl">Fahrkarte · ${esc(k.name)}</span><h3>${esc(g.opp)}</h3>
          <div class="t-row"><span>${I.clock}<b>${g.dep}</b> Abfahrt</span><span>${I.pin}${esc(D.meetPoint)}</span></div>
          <div class="t-drv">${av(d, 'av--s')}<span>fährt bei <b>${esc(d.name)}</b> · ${esc(d.car)}</span></div></div>
        <div class="t-stub"><span>${wd(g.date)}</span><b>${day(g.date)}</b><span>${mon(g.date)}</span><i>${I.check}</i></div></article>`; };

    const P = {
      login: () => `<section class="pg pg-login">
          <div class="lg-hero"><img src="${D.hero}" alt=""><div class="lg-brand">${crest(54)}<div><b>Mitfahrt</b><span>${esc(D.club)} · Jugend</span></div></div></div>
          <div class="lg-pick"><h1>Wer bist du?</h1><p class="mut">Demo: Person antippen.</p>
          <div class="who">${D.people.filter(p => p.login).map(p => `<button data-login="${p.id}">${av(p)}<span><b>${esc(p.name)}</b><i>${p.role === 'coach' ? 'Trainer ' + D.team : 'Elternteil · ' + kidsOf(p.id).map(k => k.name).join(', ')}</i></span>${I.arrow}</button>`).join('')}</div></div></section>`,

      start: () => me().role === 'coach' ? P.coachStart() : P.parentStart(),
      parentStart: () => { const u = me(), ks = myKids(), gs = upcoming();
        const tix = [], todo = [];
        gs.forEach(g => ks.forEach(k => { const s = kidState(g, k);
          if (s.t === 'ok') tix.push(ticket(g, k, s));
          else if (s.t === 'open') todo.push(`<article class="todo" data-rise>${dateBlock(g)}<div class="td-b"><b>${esc(g.opp)}</b><span class="mut">${esc(g.comp)} · Abfahrt ${g.dep}</span>
              <p class="need">${esc(k.name)} braucht noch einen Platz</p>
              <div class="td-a"><button class="btn btn--s" data-flow="anfragen" data-g="${g.id}">Platz anfragen</button>${u.car ? `<button class="btn btn--s btn--line" data-flow="anbieten" data-g="${g.id}">Ich fahre</button>` : ''}<button class="lnk" data-self="${g.id}" data-kid="${k.id}">Wir fahren selbst</button></div></div></article>`);
          else if (s.t === 'wait') todo.push(`<article class="todo todo--wait" data-go="spiel" data-g="${g.id}" data-rise>${dateBlock(g)}<div class="td-b"><b>${esc(g.opp)}</b><span class="mut">${esc(g.comp)} · Abfahrt ${g.dep}</span><p class="wait">${esc(k.name)}: ${esc(s.txt)}</p></div></article>`);
          else if (s.t === 'own') { const r = g.rides.find(x => x.driver === u.id), o = occ(g, u.id).filter(x => !x.own);
            todo.push(`<article class="todo todo--drive" data-go="spiel" data-g="${g.id}" data-rise>${dateBlock(g)}<div class="td-b"><b>${esc(g.opp)}</b><span class="mut">Du fährst · ${legTxt(r.legs)}</span><p class="drive">${o.length ? 'Mit: ' + o.map(x => esc(kid(x.kid).name) + (x.status === 'bestätigt' ? '' : ' (angefragt)')).join(', ') : 'Noch niemand eingeteilt'}${free(g, r) > 0 ? ` · ${free(g, r)} frei` : ''}</p></div></article>`); }
        }));
        return `<section class="pg pg-start">${top()}<div class="pad"><p class="hi" data-rise>Hallo ${esc(first(u))}!</p>
          <h1 data-rise>${todo.some(x => x.includes('data-flow')) ? 'Wer fährt mit?' : 'Alles geregelt.'}</h1>
          ${tix.length ? `<h2 class="sec" data-rise>Platz sicher</h2><div class="tix">${tix.join('')}</div>` : ''}
          ${todo.length ? `<h2 class="sec" data-rise>Auswärtsspiele</h2><div class="todos">${todo.join('')}</div>` : ''}</div></section>`; },

      coachStart: () => { const u = me(), gs = upcoming();
        return `<section class="pg pg-start">${top()}<div class="pad"><p class="hi" data-rise>Hallo ${esc(first(u))}!</p>
          <h1 data-rise>${openReqs() ? `${openReqs()} Anfragen offen` : 'Alles eingeteilt.'}</h1>
          <div class="todos">${gs.map(g => { const p = pool(g).length, a = g.reqs.filter(r => !r.self && r.status === 'angefragt').length, s = silent(g).length;
            return `<article class="todo${g.confirmed ? ' todo--done' : ''}" data-rise>${dateBlock(g)}<div class="td-b"><b>${esc(g.opp)}</b><span class="mut">${esc(g.comp)} · Abfahrt ${g.dep}</span>
              <p class="stats">${g.confirmed ? `<span class="okt">${I.check}Bestätigt</span>` : `<span><b>${a}</b> angefragt</span><span><b>${p}</b> ohne Platz</span>`}<span><b>${freeAll(g)}</b> Plätze frei</span>${s ? `<span><b>${s}</b> ohne Rückmeldung</span>` : ''}</p>
              <div class="td-a"><button class="btn btn--s${g.confirmed ? ' btn--line' : ''}" data-board="${g.id}">${g.confirmed ? 'Ansehen' : 'Einteilen'}</button></div></div></article>`; }).join('')}</div></div></section>`; },

      plan: () => { const u = me(), gs = upcoming();
        return `<section class="pg pg-plan">${top()}<div class="pad"><h1 data-rise>Auswärts</h1><p class="mut sub" data-rise>${esc(D.club)} ${D.team} · nächste Spiele</p>
          <ol class="fixtures">${gs.map(g => { const mk = u.role === 'parent' ? myKids().map(k => kidState(g, k)) : [];
            return `<li data-rise><button data-go="spiel" data-g="${g.id}">
              <span class="fx-d"><b>${day(g.date)}.</b> ${mon(g.date)}<i>${wd(g.date)} · ${g.kick}</i></span>
              <span class="fx-o"><b>${esc(g.opp)}</b><i>${esc(g.comp)} · ${esc(g.place)}</i></span>
              <span class="fx-s">${u.role === 'coach' ? (g.confirmed ? `<em class="tg tg--ok">Bestätigt</em>` : meter(g)) : mk.map(s => `<em class="tg tg--${s.t}">${s.t === 'ok' ? 'Platz sicher' : s.t === 'own' ? 'Du fährst' : s.t === 'wait' ? 'Angefragt' : s.t === 'self' ? 'Fahrt selbst' : 'Kein Platz'}</em>`).join('')}</span>
              ${I.arrow}</button></li>`; }).join('')}</ol></div></section>`; },

      spiel: () => { const u = me(), g = game(gid), coachView = u.role === 'coach';
        const ks = myKids(), drives = g.rides.some(r => r.driver === u.id);
        const kidOpen = ks.find(k => kidState(g, k).t === 'open');
        const acts = coachView ? `<button class="btn" data-board="${g.id}">${I.board}${g.confirmed ? 'Einteilung ansehen' : 'Jetzt einteilen'}</button>`
          : [kidOpen ? `<button class="btn" data-flow="anfragen" data-g="${g.id}">Platz für ${esc(kidOpen.name)} anfragen</button>` : '',
             u.car && !drives ? `<button class="btn btn--line" data-flow="anbieten" data-g="${g.id}">${I.car}Ich fahre</button>` : ''].join('');
        const status = g.confirmed ? `<p class="banner banner--ok">${I.check}Einteilung von ${esc(first(coach()))} bestätigt</p>` : `<p class="banner">${I.clock}${esc(first(coach()))} bestätigt die Einteilung, sobald alle einen Platz haben</p>`;
        const p = pool(g);
        return `<section class="pg pg-game">${top()}
          <div class="gm-hero" style="--img:url('${g.img}')"><button class="gm-back" data-go="${back === 'spiel' ? 'plan' : back}" aria-label="Zurück">${I.back}</button>
            <div class="gm-h"><span class="gm-comp">${esc(g.comp)} · ${wd(g.date)}, ${dm(g.date)}</span><h1>${esc(g.opp)}</h1></div></div>
          <div class="pad pad--game">
          <div class="facts" data-rise><span>${I.clock}<b>${g.dep}</b>Abfahrt</span><span>${I.pin}<b>${esc(D.meetPoint.split(',')[0])}</b>Treffpunkt</span><span>${I.car}<b>${g.km} km</b>ca. ${g.min} min</span><span>${I.ball}<b>${g.kick}</b>Anstoß</span></div>
          ${status}
          ${acts ? `<div class="acts" data-rise>${acts}</div>` : ''}
          <h2 class="sec" data-rise>Autos <span>${g.rides.length}</span></h2>
          <div class="cars">${g.rides.map(r => car(g, r, 'view')).join('')}</div>
          ${p.length ? `<h2 class="sec" data-rise>Noch ohne Platz <span>${p.length}</span></h2><div class="kids" data-rise>${p.map(r => `<span class="kid">${esc(kid(r.kid).name)}</span>`).join('')}</div>` : ''}
          </div></section>`; },

      einteilen: () => { const g = game(gid), p = pool(g), s = silent(g), selfs = g.reqs.filter(r => r.self);
        const tabs = upcoming().map(x => `<button data-board="${x.id}" class="${x.id === g.id ? 'on' : ''}"><b>${day(x.date)}. ${mon(x.date)}</b><span>${esc(x.opp)}</span>${x.reqs.some(r => !r.self && r.status === 'angefragt') ? '<i class="pip"></i>' : ''}</button>`).join('');
        const ready = !p.length && g.reqs.some(r => !r.self && r.status === 'angefragt');
        return `<section class="pg pg-board">${top()}<div class="pad pad--board">
          <div class="bd-tabs" data-rise>${tabs}</div>
          <div class="bd-head" data-rise><h1>Einteilen</h1><span class="mut">${esc(g.opp)} · Abfahrt ${g.dep}, ${esc(D.meetPoint.split(',')[0])}</span></div>
          <div class="bd-grid">
            <aside class="bd-pool" data-rise>
              <h2 class="sec">Ohne Platz <span>${p.length}</span></h2>
              ${p.length ? `<div class="kids kids--pick">${p.map(r => `<button class="kid${sel === r.kid ? ' is-sel' : ''}" data-pick="${r.kid}">${esc(kid(r.kid).name)}${r.wish ? `<i>will zu ${esc(first(person(r.wish)))}</i>` : ''}</button>`).join('')}</div>
                <p class="hint">${sel ? `${esc(kid(sel).name)}: jetzt ein Auto antippen` : 'Kind antippen, dann Auto'}</p>
                <button class="btn btn--line btn--s" data-k="auto">${I.swap}Automatisch verteilen</button>` : `<p class="mut">Alle, die angefragt haben, sitzen.</p>`}
              ${s.length ? `<h2 class="sec">Keine Rückmeldung <span>${s.length}</span></h2><p class="mut small">${s.map(k => esc(k.name)).join(', ')}</p><button class="lnk" data-k="remind" ${g.reminded ? 'disabled' : ''}>${I.bell}${g.reminded ? 'Erinnert' : 'Eltern erinnern'}</button>` : ''}
              ${selfs.length ? `<h2 class="sec">Fahren selbst <span>${selfs.length}</span></h2><p class="mut small">${selfs.map(r => esc(kid(r.kid).name)).join(', ')}</p>` : ''}
            </aside>
            <div class="cars cars--board">${g.rides.map(r => car(g, r, 'board')).join('')}</div>
          </div></div>
          <div class="bd-bar"><span>${g.confirmed ? `${I.check}Bestätigt` : p.length ? `<b>${p.length}</b> noch ohne Platz` : ready ? 'Alle haben einen Platz' : 'Keine neuen Anfragen'}</span>
            <button class="btn btn--go" data-k="confirm" ${ready && !g.confirmed ? '' : 'disabled'}>Einteilung bestätigen</button></div></section>`; },

      fahrten: () => { const u = me(), ks = myKids(), gs = upcoming(), tix = [], wait = [], drv = [];
        gs.forEach(g => { ks.forEach(k => { const s = kidState(g, k); if (s.t === 'ok') tix.push(ticket(g, k, s)); else if (s.t === 'wait') wait.push(`<li data-go="spiel" data-g="${g.id}" data-rise><b>${dm(g.date)}</b> ${esc(g.opp)}<span>${esc(k.name)} · angefragt</span></li>`); });
          const r = g.rides.find(x => x.driver === u.id); if (r) drv.push(`<li data-go="spiel" data-g="${g.id}" data-rise><b>${dm(g.date)}</b> ${esc(g.opp)}<span>Du fährst · ${occ(g, u.id).filter(x => !x.own).map(x => esc(kid(x.kid).name)).join(', ') || 'noch niemand'}</span></li>`); });
        return `<section class="pg pg-tix">${top()}<div class="pad"><h1 data-rise>Fahrten</h1>
          ${tix.length ? `<div class="tix">${tix.join('')}</div>` : '<p class="mut" data-rise>Noch keine bestätigte Fahrt.</p>'}
          ${drv.length ? `<h2 class="sec" data-rise>Du fährst</h2><ul class="lines">${drv.join('')}</ul>` : ''}
          ${wait.length ? `<h2 class="sec" data-rise>Wartet auf ${esc(first(coach()))}</h2><ul class="lines">${wait.join('')}</ul>` : ''}</div></section>`; },

      /* Ich fahre: zwei Schritte */
      anbieten: () => { const g = game(gid), s = form.step;
        if (s === 2) return done('Plätze angeboten.', `${esc(first(coach()))} sieht dein Auto jetzt bei der Einteilung.`, g);
        const body = s === 0
          ? `<div class="nums">${[1, 2, 3, 4, 5].map(n => `<button data-set="seats" data-v="${n}" class="${form.seats === n ? 'on' : ''}">${n}</button>`).join('')}</div><p class="mut">Ohne ${myKids().map(k => esc(k.name)).join(' und ')}, ${myKids().length > 1 ? 'die' : 'das'} sowieso mitfährt.</p>`
          : legsPick();
        return wizard(g, ['Wie viele Plätze frei?', 'Welche Strecke?'], s, body, [form.seats, form.legs][s], s ? 'Plätze anbieten' : 'Weiter'); },

      /* Platz anfragen: zwei Schritte, mit Einverständnis */
      anfragen: () => { const g = game(gid), s = form.step, k = kid(form.kid);
        if (s === 2) return done('Angefragt.', `${esc(first(coach()))} teilt ein und bestätigt. Du bekommst Bescheid.`, g);
        const cars = g.rides.filter(r => free(g, r) > 0);
        const body = s === 0
          ? `<div class="pick">${cars.map(r => { const d = person(r.driver); return `<button data-set="wish" data-v="${r.driver}" class="${form.wish === r.driver ? 'on' : ''}">${av(d)}<span><b>${esc(d.name)}</b><i>${esc(d.car)} · ${legTxt(r.legs)}</i></span><em>${free(g, r)} frei</em></button>`; }).join('')}
             <button data-set="wish" data-v="any" class="${form.wish === 'any' ? 'on' : ''}"><span class="av av--any">?</span><span><b>Egal</b><i>${esc(first(coach()))} teilt ein</i></span></button></div>`
          : `${legsPick()}<label class="ok"><input type="checkbox" data-consent ${form.consent ? 'checked' : ''}><span>${esc(k.name)} darf bei anderen Eltern aus dem Team mitfahren.</span></label>`;
        return wizard(g, [`Bei wem soll ${esc(k.name)} mitfahren?`, 'Welche Strecke?'], s, body, [form.wish, form.legs && form.consent][s], s ? `An ${esc(first(coach()))} senden` : 'Weiter'); }
    };
    const legsPick = () => `<div class="opts">${[['both', 'Hin & zurück'], ['hin', 'Nur hin'], ['rueck', 'Nur zurück']].map(([v, l]) => `<button data-set="legs" data-v="${v}" class="${form.legs === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const wizard = (g, steps, s, body, ok, label) => `<section class="pg pg-flow">${top()}<div class="pad pad--flow">
        <div class="fl-top"><button class="gm-back gm-back--ink" data-k="${s ? 'prev' : 'cancel'}" aria-label="Zurück">${I.back}</button><span class="mut">${esc(g.opp)} · ${wd(g.date)}, ${dm(g.date)}</span></div>
        <div class="steps">${steps.map((t, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div>
        <h1 data-rise>${steps[s]}</h1><div data-rise>${body}</div>
        <button class="btn" data-k="next" ${ok ? '' : 'disabled'}>${label}</button></div></section>`;
    const done = (h, p, g) => `<section class="pg pg-flow">${top()}<div class="pad done" data-rise>${I.check}<h1>${h}</h1><p class="mut">${p}</p><button class="btn" data-go="spiel" data-g="${g.id}">Zum Spiel</button></div></section>`;

    function render(anim = true) {
      const y = anim ? 0 : screen.scrollTop;
      screen.innerHTML = `<div class="app ${ctx.mobile ? 'is-mob' : ''} pg-is-${page}">${nav()}${P[page]()}</div>`;
      const sb = wrap.querySelector('.statusbar'); if (sb) { sb.style.setProperty('--sb-bg', '#123A7A'); sb.style.setProperty('--sb-ink', '#fff'); }
      shown = page;
      if (anim) $$('[data-rise]', screen).forEach((el, i) => el.style.setProperty('--d', Math.min(i * 50, 300) + 'ms'));
      else { screen.classList.add('no-anim'); screen.scrollTop = y; requestAnimationFrame(() => screen.classList.remove('no-anim')); }
    }
    function go(p, g) {
      if (p === 'spiel' && page !== 'spiel') back = tabOf(page);
      if (g) gid = g;
      if (p === 'einteilen' && !g) { const o = upcoming().find(x => x.reqs.some(r => !r.self && r.status === 'angefragt')); if (o) gid = o.id; }
      page = p; sel = null; screen.scrollTop = 0; render();
    }

    screen.addEventListener('click', onClick);
    screen.addEventListener('change', e => { if (e.target.matches('[data-consent]')) { form.consent = e.target.checked; render(false); } });
    function onClick(e) {
      const t = e.target.closest('button,[data-go]'); if (!t || t.disabled) return;
      const u = me(), g = game(gid);
      if (t.dataset.login) { st.users[dev] = t.dataset.login; seen = st.seq; page = 'start'; commit(); return; }
      if (t.dataset.k === 'logout') { delete st.users[dev]; page = 'login'; commit(); return; }
      if (t.dataset.board) return go('einteilen', t.dataset.board);
      if (t.dataset.go) return go(t.dataset.go, t.dataset.g);
      if (t.dataset.flow) { ret = page; gid = t.dataset.g; const k = myKids().find(x => kidState(game(gid), x).t === 'open') || myKids()[0]; form = { step: 0, kid: k && k.id, legs: 'both' }; return go(t.dataset.flow); }
      if (t.dataset.self) { const gg = game(t.dataset.self); gg.reqs.push({ kid: t.dataset.kid, self: true }); notify([coach().id], `${esc(kid(t.dataset.kid).name)} fährt selbst · ${esc(gg.opp)}`); commit(); toast('Gemerkt: ihr fahrt selbst'); return; }
      if (t.dataset.set) { form[t.dataset.set] = t.dataset.set === 'seats' ? +t.dataset.v : t.dataset.v; render(false); return; }
      if (t.dataset.k === 'cancel') { page = ret || 'start'; screen.scrollTop = 0; render(); return; }
      if (t.dataset.k === 'prev') { form.step--; render(); return; }
      if (t.dataset.k === 'next') {
        if (form.step < 1) { form.step++; render(); return; }
        if (page === 'anbieten') {
          g.rides.push({ driver: u.id, seats: form.seats, legs: form.legs });
          const ownReq = g.reqs.filter(r => myKids().some(k => k.id === r.kid)); ownReq.forEach(r => g.reqs.splice(g.reqs.indexOf(r), 1));
          if (g.confirmed) g.confirmed = null;
          notify([coach().id], `${esc(u.name)} bietet ${form.seats} ${form.seats > 1 ? 'Plätze' : 'Platz'} an · ${esc(g.opp)}`);
          form.step = 2; animNext = true; commit(); toast(`${form.seats} ${form.seats > 1 ? 'Plätze' : 'Platz'} angeboten`); return;
        }
        const wish = form.wish === 'any' ? null : form.wish, r = g.rides.find(x => x.driver === wish);
        g.reqs = g.reqs.filter(x => x.kid !== form.kid);
        g.reqs.push({ kid: form.kid, by: u.id, wish, ride: r && free(g, r) > 0 ? wish : null, status: 'angefragt', legs: form.legs });
        if (g.confirmed) g.confirmed = null;
        notify([coach().id], `Neue Anfrage: <b>${esc(kid(form.kid).name)}</b> · ${esc(g.opp)}`);
        form.step = 2; animNext = true; commit(); toast(`An ${esc(coach().name)} gesendet`); return;
      }
      /* Einteilen (Trainer): Kind wählen, dann Auto antippen. Gesetztes Kind antippen = zurück in die Liste */
      if (t.dataset.pick) { sel = sel === t.dataset.pick ? null : t.dataset.pick; render(false); return; }
      if (page === 'einteilen' && (t.dataset.seat || t.dataset.car) && sel) return place(g, t.dataset.seat || t.dataset.car);
      if (t.dataset.unseat) { const r = g.reqs.find(x => x.kid === t.dataset.unseat); r.ride = null; r.status = 'angefragt'; g.confirmed = null; sel = r.kid; commit(); return; }
      if (t.dataset.k === 'auto') { pool(g).forEach(r => { const w = g.rides.find(x => x.driver === r.wish && free(g, x) > 0); const best = w || g.rides.filter(x => free(g, x) > 0).sort((a, b) => free(g, b) - free(g, a))[0]; if (best) r.ride = best.driver; });
        sel = null; commit(); toast(pool(g).length ? 'Nicht genug Plätze für alle' : 'Verteilt. Bitte kurz prüfen.'); return; }
      if (t.dataset.k === 'remind') { g.reminded = true; commit(); toast(`Erinnerung an ${silent(g).length} Familien gesendet`); return; }
      if (t.dataset.k === 'confirm') {
        const fam = new Set();
        g.reqs.forEach(r => { if (!r.self && r.ride) { const pa = kid(r.kid).parent; r.status = 'bestätigt'; fam.add(pa === 'eltern' ? 'k:' + r.kid : pa); fam.add(r.ride); } });
        g.confirmed = new Date().toISOString().slice(0, 10);
        D.kids.forEach(k => { const r = g.reqs.find(x => x.kid === k.id && x.ride); if (r && person(k.parent).login) notify([k.parent], `Bestätigt: <b>${esc(k.name)}</b> fährt bei ${esc(person(r.ride).name)}`); });
        g.rides.forEach(r => { const n = occ(g, r.driver).filter(x => !x.own).length; if (person(r.driver).login && n) notify([r.driver], `Bestätigt: Du nimmst ${n} ${n > 1 ? 'Kinder' : 'Kind'} mit · ${esc(g.opp)}`); });
        commit(); toast(`Bestätigt · ${fam.size} Familien benachrichtigt`); return;
      }
    }
    function place(g, drv) {
      const r = g.rides.find(x => x.driver === drv), q = g.reqs.find(x => x.kid === sel);
      if (!r || !q) return;
      if (free(g, r) <= 0) { toast(`Bei ${esc(person(drv).name)} ist kein Platz mehr`); return; }
      q.ride = drv; q.status = 'angefragt'; g.confirmed = null; sel = null; commit();
    }
    /* Etwas hat sich geändert (auch auf dem anderen Gerät): neu zeichnen, außer mitten in einem Formular. Neue Nachrichten an mich als Hinweis */
    const sub = () => {
      if (!me()) page = 'login'; else if (page === 'login') page = 'start';
      if (!['anbieten', 'anfragen'].includes(page) || form.step === 2) { render(page !== shown || animNext); animNext = false; }
      const u = me(), mine = u ? st.events.filter(e => e.id > seen && e.to.includes(u.id)) : [];
      seen = st.seq; if (mine.length) toast(`${I.bell}<span>${mine[mine.length - 1].msg}</span>`);
    };
    subs.add(sub);
    render();
    return () => { subs.delete(sub); screen.removeEventListener('click', onClick); };
  }
  return { mount, reset() { localStorage.removeItem(KEY); location.reload(); } };
})();

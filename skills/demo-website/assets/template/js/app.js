/* Die App selbst. Läuft in jedem Gerät der Hülle als eigene Instanz, alle teilen einen Zustand (st) und hören auf Änderungen.
   Muster: Login mit Schnellwahl der Rollen → Begrüßung mit Namen → Karte → Planen in Schritten → Freigabe durch die Leitung → Live auf der Karte */
window.App = (() => {
  const D = window.DEMO, KEY = 'proto.v1';
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  /* items sind geteilt, angemeldet ist jedes Gerät für sich: so zeigt die Hülle zwei Personen gleichzeitig (Handy: Mitglied, Web: Leitung) */
  const st = load() || { users: {}, items: D.items.map(x => ({ ...x })) };
  const subs = new Set();
  const commit = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} subs.forEach(f => f()); };
  const person = id => D.people.find(p => p.id === id);
  const fmt = d => new Date(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
  const av = p => p.photo ? `<img class="av" src="${p.photo}" alt="">` : `<span class="av av--ini">${esc(p.name[0])}</span>`;
  const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    map: ic('<path d="M9 4.5 3.5 6.6v12.9L9 17.4l6 2.1 5.5-2.1V4.5L15 6.6z"/><path d="M9 4.5v12.9M15 6.6v12.9"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'),
    check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    home: ic('<path d="M4.5 10.5 12 4l7.5 6.5V19a1 1 0 0 1-1 1H15v-5.5H9V20H5.5a1 1 0 0 1-1-1z"/>'),
    inbox: ic('<path d="M4 13.5 6.5 5h11L20 13.5V19H4z"/><path d="M4 13.5h4.5l1 2h5l1-2H20"/>'),
    out: ic('<path d="M14 5h3.5A1.5 1.5 0 0 1 19 6.5v11a1.5 1.5 0 0 1-1.5 1.5H14M10 8l-4 4 4 4M6 12h9"/>')
  };

  function mount(screen, ctx) {
    const dev = ctx.mobile ? 'mob' : 'web', me = () => person(st.users[dev]);
    let page = me() ? 'start' : 'login', map = null, form = { step: 0, kind: '', city: '', title: '' };
    const wrap = screen.closest('.screen-wrap');
    const toast = msg => { const t = wrap.querySelector('.toast'); t.textContent = msg; t.classList.remove('is-on'); void t.offsetWidth; t.classList.add('is-on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('is-on'), 2600); };

    const nav = () => {
      const u = me(); if (!u) return '';
      const tabs = [['start', 'Start', I.home], ['karte', 'Karte', I.map], ['planen', 'Planen', I.plus]];
      if (u.role === 'lead') tabs.push(['freigaben', 'Freigaben', I.inbox]);
      const open = st.items.filter(x => x.status === 'pending' && person(x.by).appr === u.id).length;
      return `<nav class="nav">${tabs.map(([k, l, i]) => `<button data-go="${k}" class="${page === k ? 'on' : ''}">${i}<span>${l}</span>${k === 'freigaben' && open ? `<b class="dot">${open}</b>` : ''}</button>`).join('')}
        <button data-k="logout" class="nav-out" aria-label="Abmelden">${I.out}</button></nav>`;
    };

    const P = {
      login: () => `<section class="pg pg-login">
          <div class="hero"><img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=70" alt=""><h1>Schön, dass du da bist.</h1></div>
          <div class="pad"><h2>Anmelden</h2><p class="mut">Demo: wähle eine Person, um die App aus ihrer Sicht zu sehen.</p>${D.hinweis ? `<p class="note">${esc(D.hinweis)}</p>` : ''}
          <div class="who">${D.people.map(p => `<button data-login="${p.id}">${av(p)}<span><b>${esc(p.name)}</b><i>${esc(p.roleLabel)}</i></span></button>`).join('')}</div></div></section>`,
      start: () => { const u = me(), mine = st.items.filter(x => x.by === u.id && x.status !== 'live');
        return `<section class="pg"><div class="pad"><p class="hi" data-rise>Hallo ${esc(u.name.split(' ')[0])}!</p>
          <h1 data-rise>Was steht an?</h1>
          ${mine.map(x => `<div class="card" data-rise><b>${esc(x.title)}</b><span class="mut">${esc(x.city)} · wartet auf ${esc(person(u.appr).name)}</span></div>`).join('')}
          <div class="list">${st.items.filter(x => x.status === 'live').map(x => `<article class="card card--img" data-rise><img src="${x.img}" alt=""><div><b>${esc(x.title)}</b><span class="mut">${esc(x.city)} · ${fmt(x.date)}</span>${x.help ? '<em class="tag">sucht Hilfe</em>' : ''}</div></article>`).join('')}</div></div></section>`; },
      karte: () => `<section class="pg pg-map"><div class="map" tabindex="0" aria-label="Karte"><svg><g data-world></g></svg><div class="ov" data-ov></div></div></section>`,
      planen: () => { const u = me(), steps = ['Was?', 'Wo?', 'Name'], s = form.step;
        if (s === 3) return `<section class="pg"><div class="pad done" data-rise>${I.check}<h1>${u.role === 'lead' ? 'Ist live.' : 'Gesendet.'}</h1><p class="mut">${u.role === 'lead' ? 'Deine Aktion steht jetzt auf der Karte.' : `${esc(person(u.appr).name)} leitet dein Team und gibt sie frei.`}</p><button class="btn" data-go="karte">Zur Karte</button></div></section>`;
        const body = s === 0 ? `<div class="opts">${D.kinds.map(k => `<button data-pick="kind" data-v="${k}" class="${form.kind === k ? 'on' : ''}">${k}</button>`).join('')}</div>`
          : s === 1 ? `<div class="opts">${D.cities.map(([c]) => `<button data-pick="city" data-v="${c}" class="${form.city === c ? 'on' : ''}">${c}</button>`).join('')}</div>`
          : `<input class="in" data-title placeholder="z. B. ${esc(form.kind)} am Markt" value="${esc(form.title)}">`;
        const ok = [form.kind, form.city, form.title.trim()][s];
        return `<section class="pg"><div class="pad"><div class="steps">${steps.map((t, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div>
          <h1>${steps[s]}</h1>${body}
          <button class="btn" data-k="next" ${ok ? '' : 'disabled'}>${s < 2 ? 'Weiter' : u.role === 'lead' ? 'Veröffentlichen' : `An ${esc(person(u.appr).name.split(' ')[0])} senden`}</button></div></section>`; },
      freigaben: () => { const u = me(), open = st.items.filter(x => x.status === 'pending' && person(x.by).appr === u.id);
        return `<section class="pg"><div class="pad"><h1>Freigaben</h1>${open.length ? open.map(x => `<div class="card" data-rise>${av(person(x.by))}<div><b>${esc(x.title)}</b><span class="mut">${esc(x.city)} · von ${esc(person(x.by).name)}</span></div><button class="btn btn--s" data-approve="${x.id}">Freigeben</button></div>`).join('') : '<p class="mut">Alles erledigt.</p>'}</div></section>`; }
    };

    function render(anim = true) {
      map && map.destroy(); map = null;
      screen.innerHTML = `<div class="app ${ctx.mobile ? 'is-mob' : ''}">${nav()}${P[page]()}</div>`;
      const sb = wrap.querySelector('.statusbar'); if (sb) sb.style.setProperty('--sb-bg', getComputedStyle(screen.firstElementChild).backgroundColor);
      if (anim) $$('[data-rise]', screen).forEach((el, i) => el.style.setProperty('--d', Math.min(i * 60, 360) + 'ms'));
      else screen.classList.add('no-anim'), requestAnimationFrame(() => screen.classList.remove('no-anim'));
      if (page === 'karte') mapUp();
    }
    function go(p) { if (p === 'planen' && page !== 'planen') form = { step: 0, kind: '', city: '', title: '' }; page = p; screen.scrollTop = 0; render(); }

    function mapUp() {
      const host = $('.map', screen), pj = makeProjection(D.bbox);
      $('[data-world]', screen).innerHTML = `<rect width="${pj.world[0]}" height="${pj.world[1]}" rx="24" class="land"/>` +
        D.cities.map(([n, lo, la]) => { const [x, y] = pj.project(lo, la); return `<circle cx="${x}" cy="${y}" r="3" class="city"/>`; }).join('');
      const ov = $('[data-ov]', screen);
      const live = st.items.filter(x => x.status === 'live');
      ov.innerHTML = live.map(x => `<button class="pin${x.help ? ' pin--help' : ''}${x.id === st.dropId ? ' is-drop' : ''}" data-id="${x.id}" aria-label="${esc(x.title)}"><img src="${x.img}" alt=""></button>`).join('')
        + D.cities.map(([n, lo, la]) => `<span class="lbl" data-ll="${lo},${la}">${n}</span>`).join('');
      st.dropId = null;
      const pins = $$('.pin', ov).map(el => ({ el, x: live.find(i => i.id === el.dataset.id) })), lbls = $$('.lbl', ov).map(el => ({ el, ll: el.dataset.ll.split(',').map(Number) }));
      map = makeMap(host, { ...pj, maxS: 20, root: screen.firstElementChild,
        draw(m) { const pp = pins.map(({ el, x }) => { const [px, py] = m.pt(x.lon, x.lat); el.style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`; return [px, py]; });
          /* Ortsnamen sitzen fest neben ihrem Punkt. Liegt dort ein Pin, rückt der Name rechts neben den Pin statt darunter */
          lbls.forEach(({ el, ll }) => { const [px, py] = m.pt(...ll), hit = pp.find(([x, y]) => Math.hypot(x - px, y - py) < 30);
            el.style.translate = hit ? `${(hit[0] + 20).toFixed(1)}px ${hit[1].toFixed(1)}px` : `${px.toFixed(1)}px ${py.toFixed(1)}px`;
            /* verdeckt ein fremder Pin den Namen, Namen ausblenden statt überlappen */
            el.classList.toggle('is-hid', !hit && pp.some(([x, y]) => x > px - 26 && x < px + 80 && Math.abs(y - py) < 26)); }); } });
      requestAnimationFrame(() => { map.resize(); map.set(map.home()); });
    }

    screen.addEventListener('click', onClick);
    screen.addEventListener('input', e => { if (e.target.matches('[data-title]')) { form.title = e.target.value; $('[data-k="next"]', screen).disabled = !form.title.trim(); } });
    function onClick(e) {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.login) { st.users[dev] = t.dataset.login; page = 'start'; commit(); return; }
      if (t.dataset.go) return go(t.dataset.go);
      if (t.dataset.k === 'logout') { delete st.users[dev]; page = 'login'; commit(); return; }
      if (t.dataset.pick) { form[t.dataset.pick] = t.dataset.v; render(false); return; }
      if (t.dataset.k === 'next') {
        if (form.step < 2) { form.step++; render(); return; }
        const u = me(), [, lon, lat] = D.cities.find(c => c[0] === form.city);
        const it = { id: 'n' + Date.now(), title: form.title.trim(), city: form.city, lon, lat, date: new Date(Date.now() + 864e6).toISOString().slice(0, 10), by: u.id, status: u.role === 'lead' ? 'live' : 'pending', img: D.items[0].img };
        if (it.status === 'live') st.dropId = it.id;
        st.items.push(it); form.step = 3; commit();
        toast(it.status === 'live' ? 'Veröffentlicht' : `An ${person(u.appr).name} gesendet`); return;
      }
      if (t.dataset.approve) { const it = st.items.find(x => x.id === t.dataset.approve); it.status = 'live'; st.dropId = it.id; commit(); toast(`„${it.title}“ ist live`); return; }
      if (t.classList.contains('pin')) { const it = st.items.find(x => x.id === t.dataset.id); map.fly(map.focus(it.lon, it.lat, 6)); toast(`${it.title} · ${it.city}`); }
    }
    /* Etwas hat sich geändert (auch auf dem anderen Gerät): neu zeichnen, außer mitten im Formular */
    const sub = () => { if (!me()) page = 'login'; else if (page === 'login') page = 'start'; if (page !== 'planen' || form.step === 3) render(false); };
    subs.add(sub);
    render();
    const ro = new ResizeObserver(() => map && map.resize()); ro.observe(screen);
    return () => { subs.delete(sub); ro.disconnect(); map && map.destroy(); screen.removeEventListener('click', onClick); };
  }
  return { mount, reset() { localStorage.removeItem(KEY); location.reload(); } };
})();

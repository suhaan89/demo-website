/* Hülle: Web/Mobile/Beide, Skalierung der Geräte, Demo-Modus (?demo=web|mob) für Screenshots und Videos.
   Auf schmalen Bildschirmen (echtes Handy) zeigt sie automatisch nur die App im Vollbild, ohne Rahmen und Kopfleiste. */
(() => {
  const $ = s => document.querySelector(s);
  const SIZE = { web: [1440, 944], mob: [414, 868] }, holds = { web: $('#hold-web'), mob: $('#hold-mob') };
  const DEMO_Q = new URLSearchParams(location.search).get('demo'), narrow = matchMedia('(max-width: 760px)');
  let DEMO = null, mode = localStorage.getItem('proto.mode') || 'both';
  if (!['web', 'mob', 'both'].includes(mode)) mode = 'both';
  function applyDemo() {
    DEMO = DEMO_Q || (narrow.matches ? 'mob' : null);
    const c = document.documentElement.classList;
    c.remove('demo-web', 'demo-mob'); c.toggle('demo', !!DEMO); if (DEMO) c.add('demo-' + DEMO);
    c.toggle('narrow', !DEMO_Q && narrow.matches);
  }
  applyDemo();
  const HW = window.DEMO && window.DEMO.hinweis; if (HW) { const s = $('.brand small'); if (s) s.textContent += ' · ' + HW; }
  narrow.addEventListener('change', () => { applyDemo(); render(); });
  const cur = () => DEMO || mode;
  const cleanups = {};
  $('#modes').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) { mode = b.dataset.mode; localStorage.setItem('proto.mode', mode); render(); } });
  addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; const k = { w: 'web', m: 'mob', b: 'both' }[e.key.toLowerCase()]; if (k && !DEMO) { mode = k; render(); } if (e.key === '0' && e.altKey) App.reset(); });
  addEventListener('resize', () => requestAnimationFrame(layout));
  function layout() {
    const r = $('#stage').getBoundingClientRect(), W = r.width - 80, H = r.height - 56;
    if (DEMO) { ['web', 'mob'].forEach(k => { holds[k].hidden = cur() !== k; holds[k].style.width = innerWidth + 'px'; holds[k].style.height = innerHeight + 'px'; holds[k].firstElementChild.style.transform = 'none'; }); return; }
    const s = mode === 'web' ? Math.min(W / SIZE.web[0], H / SIZE.web[1]) : mode === 'mob' ? Math.min(W / SIZE.mob[0], H / SIZE.mob[1], 1) : Math.min((W - 56) / (SIZE.web[0] + SIZE.mob[0]), H / SIZE.web[1]);
    ['web', 'mob'].forEach(k => {
      const h = holds[k]; h.hidden = !(mode === 'both' || mode === k);
      h.style.width = SIZE[k][0] * s + 'px'; h.style.height = SIZE[k][1] * s + 'px'; h.firstElementChild.style.transform = `scale(${s})`;
    });
  }
  function render() {
    document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.mode === cur()));
    layout();
    ['web', 'mob'].forEach(k => {
      cleanups[k] && cleanups[k](); cleanups[k] = null;
      const screen = holds[k].querySelector('.screen');
      if (holds[k].hidden) { screen.innerHTML = ''; return; }
      cleanups[k] = App.mount(screen, { mobile: k === 'mob' });
    });
  }
  render();
})();

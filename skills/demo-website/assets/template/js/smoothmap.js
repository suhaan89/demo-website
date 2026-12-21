/* Flüssige Karte ohne Bibliothek.
   Trick: Die SVG-Welt ist größer als der sichtbare Ausschnitt (Puffer BUF). Während der Bewegung wird nur das fertige Bild
   per translate3d/scale auf der GPU verschoben, scharf neu gezeichnet (SVG-transform) erst, wenn die Karte zur Ruhe kommt.
   Alle Eingaben laufen gebündelt einmal pro Frame (rAF). Während der Bewegung bekommt root die Klasse is-mapmove:
   damit im CSS backdrop-filter und Schatten über der Karte abschalten, sonst ruckelt es.
   Aufbau im HTML: <div class="map" tabindex="0"><svg><g data-world>…Weltinhalt in Weltkoordinaten…</g></svg><div data-ov></div></div>
   o: { world:[WW,WH], project:(lon,lat)=>[x,y], unproject:(x,y)=>[lon,lat], maxS, draw(api), settle(), onTap(lon,lat), onDrag(), root } */
window.makeMap = function (host, o) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [WW, WH] = o.world, P = o.project, UNP = o.unproject;
  const g = host.querySelector('[data-world]'), svg = host.querySelector('svg'), root = o.root || host, BUF = .35;
  const v = { cx: WW / 2, cy: WH / 2, s: 1 };
  let W = 0, H = 0, ani = 0, bx = 0, by = 0, cv = null, raf = 0, moving = false;
  const commit = () => {
    cv = { cx: v.cx, cy: v.cy, s: v.s };
    g.setAttribute('transform', `translate(${(bx + W / 2 - v.cx * v.s).toFixed(2)} ${(by + H / 2 - v.cy * v.s).toFixed(2)}) scale(${v.s.toFixed(4)})`);
    svg.style.transform = '';
  };
  const still = () => { moving = false; root.classList.remove('is-mapmove'); if (cv && (cv.cx !== v.cx || cv.cy !== v.cy || cv.s !== v.s)) commit(); };
  const fitS = () => W && H ? Math.min(W / (WW + 70), H / (WH + 70)) : 1;
  const clamp = () => { v.s = Math.max(fitS() * .85, Math.min(o.maxS || 40, v.s)); v.cx = Math.max(-40, Math.min(WW + 40, v.cx)); v.cy = Math.max(-40, Math.min(WH + 40, v.cy)); };
  const apply = () => {
    if (!W) return;
    clamp();
    if (moving && cv) {
      /* Nur GPU-Transform, solange das Bild im Puffer bleibt und nicht zu stark skaliert */
      const k = v.s / cv.s, A = W / 2 - cv.cx * cv.s, Ay = H / 2 - cv.cy * cv.s, tx = bx + W / 2 - v.cx * v.s - k * (bx + A), ty = by + H / 2 - v.cy * v.s - k * (by + Ay);
      const ok = k > .55 && k < 3 && (bx - tx) / k >= 0 && (by - ty) / k >= 0 && (bx + W - tx) / k <= W + 2 * bx && (by + H - ty) / k <= H + 2 * by;
      if (ok) svg.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${k.toFixed(5)})`; else commit();
    } else commit();
    o.draw && o.draw(api);
  };
  const move = () => { if (!moving) { moving = true; root.classList.add('is-mapmove'); } if (!raf) raf = requestAnimationFrame(() => { raf = 0; apply(); }); };
  /* Die Hülle skaliert das Gerät per transform: Mauskoordinaten zurückrechnen */
  const sc = () => (host.getBoundingClientRect().width / host.clientWidth) || 1;
  const local = e => { const r = host.getBoundingClientRect(), k = sc(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
  const toW = (x, y) => [v.cx + (x - W / 2) / v.s, v.cy + (y - H / 2) / v.s];
  const api = {
    v,
    pt: (lon, lat) => { const [x, y] = P(lon, lat); return [W / 2 + (x - v.cx) * v.s, H / 2 + (y - v.cy) * v.s]; },
    ll: (x, y) => UNP(...toW(x, y)),
    size: () => [W, H],
    resize() {
      W = host.clientWidth; H = host.clientHeight; if (!W) return false;
      bx = Math.round(W * BUF); by = Math.round(H * BUF); cv = null;
      Object.assign(svg.style, { position: 'absolute', left: -bx + 'px', top: -by + 'px', width: W + 2 * bx + 'px', height: H + 2 * by + 'px', transformOrigin: '0 0' });
      svg.setAttribute('viewBox', `0 0 ${W + 2 * bx} ${H + 2 * by}`); moving = false; apply(); return true;
    },
    set(n, soon) { cancelAnimationFrame(ani); Object.assign(v, n); if (soon) { clamp(); move(); } else { moving = false; apply(); } },
    /* Flug mit logarithmischem Zoom: wirkt ruhig, auch bei großen Sprüngen */
    fly(n, dur = 620) {
      cancelAnimationFrame(ani);
      if (reduce || !W) return api.set(n);
      const a = { ...v }, b = { ...v, ...n }, t0 = performance.now(), la = Math.log(a.s), lb = Math.log(b.s);
      const step = now => {
        const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const s = Math.exp(la + (lb - la) * e);
        const f = Math.abs(lb - la) > .05 ? Math.abs(1 / s - 1 / a.s) / (Math.abs(1 / b.s - 1 / a.s) || 1) : e;
        v.s = s; v.cx = a.cx + (b.cx - a.cx) * f; v.cy = a.cy + (b.cy - a.cy) * f;
        if (!moving) { moving = true; root.classList.add('is-mapmove'); }
        apply();
        if (t < 1) ani = requestAnimationFrame(step); else { still(); o.settle && o.settle(); }
      };
      ani = requestAnimationFrame(step);
    },
    home() { const s = fitS(); return { s, cx: WW / 2, cy: WH / 2 }; },
    focus(lon, lat, s) { const [x, y] = P(lon, lat); return { s, cx: x, cy: y }; },
    zoomAt(x, y, f, animate) {
      const [wx, wy] = toW(x, y), ns = Math.max(fitS() * .85, Math.min(o.maxS || 40, v.s * f));
      const n = { s: ns, cx: wx - (x - W / 2) / ns, cy: wy - (y - H / 2) / ns };
      animate ? api.fly(n, 380) : api.set(n, true);
    },
    destroy() { cancelAnimationFrame(ani); cancelAnimationFrame(raf); ac.abort(); }
  };
  /* Gesten: Ziehen, Mausrad, Doppelklick, zwei Finger, Tastatur */
  const ac = new AbortController(), on = (t, e, f, opt) => host.addEventListener(e, f, { signal: ac.signal, ...(opt || {}) });
  const pts = new Map(); let drag = null, pinch = null, settleT = 0, dragT = 0;
  on(host, 'click', e => { if (Date.now() - dragT < 300) { e.stopPropagation(); e.preventDefault(); } }, { capture: true });
  const settleSoon = () => { clearTimeout(settleT); settleT = setTimeout(() => { if (pts.size) return; cancelAnimationFrame(raf); raf = 0; if (moving) apply(); still(); o.settle && o.settle(); }, 140); };
  on(host, 'pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('a,input')) return;
    pts.set(e.pointerId, local(e));
    if (pts.size === 1) drag = { p: local(e), c: [v.cx, v.cy], moved: 0 };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s: v.s }; drag = null; }
    cancelAnimationFrame(ani);
  });
  on(host, 'pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e));
    if (pinch && pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      api.zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (pinch.s * d / pinch.d) / v.s);
    } else if (drag) {
      const p = local(e), dx = p[0] - drag.p[0], dy = p[1] - drag.p[1];
      drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
      if (drag.moved > 4) {
        /* erst ab 4 px ziehen, sonst wird jeder Tipp auf einen Marker zum Wackler */
        if (!drag.cap) { drag.cap = 1; try { host.setPointerCapture(e.pointerId); } catch (er) {} o.onDrag && o.onDrag(); }
        host.classList.add('is-drag'); api.set({ cx: drag.c[0] - dx / v.s, cy: drag.c[1] - dy / v.s }, true);
      }
    }
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    const p = pts.get(e.pointerId);
    pts.delete(e.pointerId);
    if (drag && drag.moved > 4) dragT = Date.now();
    if (drag && drag.moved <= 4 && e.type === 'pointerup' && o.onTap && !e.target.closest('button')) o.onTap(...api.ll(...p));
    if (pts.size < 2) pinch = null;
    if (!pts.size) { drag = null; host.classList.remove('is-drag'); settleSoon(); }
  };
  on(host, 'pointerup', up); on(host, 'pointercancel', up);
  on(host, 'wheel', e => { e.preventDefault(); const [x, y] = local(e); api.zoomAt(x, y, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); settleSoon(); }, { passive: false });
  on(host, 'dblclick', e => { if (e.target.closest('button')) return; const [x, y] = local(e); api.zoomAt(x, y, 2.2, true); });
  on(host, 'keydown', e => {
    const m = { ArrowLeft: [-80, 0], ArrowRight: [80, 0], ArrowUp: [0, -80], ArrowDown: [0, 80] }[e.key];
    if (m) { e.preventDefault(); api.fly({ cx: v.cx + m[0] / v.s, cy: v.cy + m[1] / v.s }, 220); return; }
    if (e.key === '+' || e.key === '=') api.zoomAt(W / 2, H / 2, 1.8, true);
    if (e.key === '-') api.zoomAt(W / 2, H / 2, 1 / 1.8, true);
  });
  return api;
};

/* Einfache Projektion für ein Land oder eine Region: gleichabständig mit Breitenkorrektur.
   bbox = [lonMin, latMin, lonMax, latMax], WW = Weltbreite in Einheiten */
window.makeProjection = function (bbox, WW = 1000) {
  const [x0, y0, x1, y1] = bbox, k = Math.cos((y0 + y1) / 2 * Math.PI / 180), sx = WW / ((x1 - x0) * k), WH = Math.round((y1 - y0) * sx);
  return { world: [WW, WH], project: (lon, lat) => [(lon - x0) * k * sx, (y1 - lat) * sx], unproject: (x, y) => [x / (k * sx) + x0, y1 - y / sx] };
};

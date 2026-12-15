/* lift.js: behaviour for the home page's second layer (see lift.css). No network, no innerHTML. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('lift');

  /* things that play once, when they are first seen */
  const once = $$('.lg, .so, .pk');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .3 });
    once.forEach((el) => io.observe(el));
  } else once.forEach((el) => el.classList.add('in'));

  /* ---------- concept previews ---------- */
  const list = $('.mk');
  const live = () => (list ? $$('.mk-i', list).filter((li) => !li.hidden) : []);

  const lb = $('#mk-lb');
  if (list && lb && typeof lb.showModal === 'function') {
    let cur = 0;
    const show = (i) => {
      const items = live(); if (!items.length) return;
      cur = (i + items.length) % items.length;
      const li = items[cur], img = $('img', li), yt = $('.mk-yt', li), t = $('time', li), name = $('h3', li).textContent;
      const big = $('.lb-v img', lb);
      big.src = img.currentSrc || img.src; big.alt = name + ', concept mockup cover';
      $('#lb-t', lb).textContent = name;
      $('.lb-d', lb).textContent = $('.mk-d', li).textContent;
      $('.lb-m', lb).textContent = (t ? t.textContent + ' · ' : '') + (cur + 1) + ' of ' + items.length;
      const a = $('.lb-yt', lb);
      if (yt) { a.href = yt.href; a.setAttribute('aria-label', yt.getAttribute('aria-label')); }
    };
    list.addEventListener('click', (e) => {
      const b = e.target.closest('.mk-o'); if (!b) return;
      show(live().indexOf(b.closest('.mk-i'))); lb.showModal();
    });
    $('.lb-x', lb).addEventListener('click', () => lb.close());
    $('.lb-prev', lb).addEventListener('click', () => show(cur - 1));
    $('.lb-next', lb).addEventListener('click', () => show(cur + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  if (list) {
    const n = live().length, ct = $('.mk-ct'), all = $('.mk-all');
    if (ct) ct.textContent = n + ' concepts · sample data';
    const step = (d) => list.scrollBy({ left: d * list.clientWidth * .8, behavior: calm ? 'auto' : 'smooth' });
    const prev = $('.mk-prev'), next = $('.mk-next');
    if (prev) prev.addEventListener('click', () => step(-1));
    if (next) next.addEventListener('click', () => step(1));
    if (all) {
      all.textContent = 'View all ' + n;
      all.addEventListener('click', () => {
        const on = list.classList.toggle('all');
        all.setAttribute('aria-pressed', String(on));
        all.textContent = on ? 'Back to one row' : 'View all ' + n;
        if (!on) list.scrollLeft = 0;
      });
    }
  }

  /* ---------- the chart: concepts published, counted from the dates on this page ---------- */
  const pk = $('.pk');
  if (pk && list) {
    const days = {};
    live().forEach((li) => { const t = $('time[datetime]', li); if (t) days[t.dateTime] = (days[t.dateTime] || 0) + 1; });
    const keys = Object.keys(days).sort();
    if (keys.length > 1) {
      const d0 = Date.parse(keys[0]), d1 = Date.parse(keys[keys.length - 1]);
      const span = Math.round((d1 - d0) / 864e5) + 1;
      const pts = []; let run = 0;
      for (let i = 0; i < span; i++) { run += days[new Date(d0 + i * 864e5).toISOString().slice(0, 10)] || 0; pts.push(run); }
      const W = 300, H = 96, px = 8, top = 12, base = H - 6;
      const x = (i) => px + i * (W - 2 * px) / (span - 1), y = (v) => base - (v / run) * (base - top);
      let d = 'M' + x(0).toFixed(1) + ' ' + y(pts[0]).toFixed(1);
      for (let i = 1; i < span; i++) {
        const m = ((x(i - 1) + x(i)) / 2).toFixed(1);
        d += ' C' + m + ' ' + y(pts[i - 1]).toFixed(1) + ' ' + m + ' ' + y(pts[i]).toFixed(1) + ' ' + x(i).toFixed(1) + ' ' + y(pts[i]).toFixed(1);
      }
      $('.pk-l', pk).setAttribute('d', d);
      $('.pk-a', pk).setAttribute('d', d + ' L' + x(span - 1).toFixed(1) + ' ' + H + ' L' + x(0).toFixed(1) + ' ' + H + ' Z');
      $$('.pk-d, .pk-h', pk).forEach((c) => { c.setAttribute('cx', x(span - 1).toFixed(1)); c.setAttribute('cy', y(run).toFixed(1)); });
      const day = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
      $('.pk-n b', pk).textContent = run;
      $('.pk-n span', pk).textContent = 'concepts, ' + day(d0) + ' to ' + day(d1);
      pk.hidden = false;
    }
  }

  /* ---------- sign-off: the characters look at the pointer ---------- */
  const so = $('.so');
  if (so && !calm && matchMedia('(pointer: fine)').matches && 'IntersectionObserver' in window) {
    const crs = $$('.cr', so); let ev = null, queued = false, seen = false;
    new IntersectionObserver((es) => { seen = es[0].isIntersecting; }).observe(so);
    const paint = () => {
      queued = false;
      crs.forEach((c) => {
        const r = c.getBoundingClientRect();
        const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
        const m = Math.hypot(dx, dy) || 1, k = Math.min(1, m / 180);
        c.style.setProperty('--ex', (dx / m * k).toFixed(2)); c.style.setProperty('--ey', (dy / m * k).toFixed(2));
      });
    };
    addEventListener('pointermove', (e) => { if (!seen) return; ev = e; if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
  }
})();

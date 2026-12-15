/* crew.js: builds the chip characters (each one different) and drives their motion: eyes that follow the pointer or a tap,
   3D tilt from the pointer, the phone's tilt sensor or scrolling, chips you can drag and click, and the helper chip.
   Nothing is fetched or stored. Reduced motion: characters are built, nothing moves. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, W = window;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var HOME = !!d.querySelector('.hero.cwh');
  var COL = ['#FF4F1F', '#0F0E0D', '#FFB199', '#D8D4CC', '#BDB8AE', '#FFD9CC', '#FFFFFF'];
  var RAD = ['26%', '50%', '18%', '40%', '50% 50% 24% 24%', '24% 24% 50% 50%', '34% 50%'];
  var faces = [], tilt = [], cast = [], kick = null;

  function el(tag, cls) { var e = d.createElement(tag); if (cls) e.className = cls; return e; }
  function qa(s) { return [].slice.call(d.querySelectorAll(s)); }
  function cl(v, m) { return Math.max(-m, Math.min(m, v)); }
  function sp(e, k, v) { e.style.setProperty(k, v); }

  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var t = e.target;
      t._on = e.isIntersecting;
      if (t._hi && !RM && e.isIntersecting) act(t, 'hop');
      if (kick && t._k >= 0 && e.isIntersecting) kick();
    });
  }) : null;
  function watch(e) { if (io) io.observe(e); else e._on = true; }
  function act(e, a) { e.removeAttribute('data-a'); void e.offsetWidth; e.setAttribute('data-a', a); }

  /* A face is two eyes, a mouth and one accessory; the index picks a different mix for every character. */
  function face(host, i) {
    host.classList.add('fc', 'e' + (i % 5), 'm' + ((i * 3) % 5), 'a' + ((i * 5) % 8));
    host.appendChild(el('b')); host.appendChild(el('b')); host.appendChild(el('u')); host.appendChild(el('s'));
    sp(host, '--bd', (-((i * 0.7) % 5)).toFixed(1) + 's');
    faces.push(host);
    watch(host);
  }

  /* Working: a small bubble over every character, either typing dots or a code tag, each starting at a different moment. */
  function work(host, i) {
    if (host.querySelector('.cw-wk')) return;
    var w = el('em', 'cw-wk' + (i % 2 ? ' tag' : ''));
    w.setAttribute('aria-hidden', 'true');
    if (!(i % 2)) { w.appendChild(el('span')); w.appendChild(el('span')); w.appendChild(el('span')); }
    sp(w, '--wd', ((i * 0.43) % 1.8).toFixed(2) + 's');
    host.appendChild(w);
  }

  function build(c) {
    var i = +c.getAttribute('data-i') || 0;
    if (!c.style.getPropertyValue('--c')) sp(c, '--c', COL[(i * 4 + 2 + Math.floor(i / 7)) % 7]);
    sp(c, '--rad', RAD[i % 7]);
    if (c.classList.contains('c3')) {
      for (var z = -4; z <= 4; z++) {
        var s = el('i', z === 0 ? 'm' : z === 4 ? 'f' : '');
        sp(s, '--z', z);
        c.appendChild(s);
        if (z === 4) { face(s, i); c._f = s; }
      }
      tilt.push(c);
      if (c.parentNode && c.parentNode.classList.contains('c3w')) work(c.parentNode, i);
    } else {
      c.classList.add('p' + (i % 3));
      c._hi = !c.closest('.so');
      c._f = c;
      face(c, i);
      work(c, i);
    }
    cast.push(c);
  }

  /* Inner pages: one solid chip sits at the end of the page heading, a different one per page. */
  if (!HOME) {
    var h1 = d.querySelector('main h1') || d.querySelector('h1');
    if (h1 && !h1.querySelector('.c3w')) {
      var n = (location.pathname.length * 7) % 40, hw = el('i', 'c3w cw-in'), hc = el('i', 'c3');
      hw.setAttribute('aria-hidden', 'true');
      hc.setAttribute('data-i', n);
      sp(hc, '--c', COL[[0, 2, 3, 4, 5][n % 5]]);
      hw.appendChild(hc); h1.appendChild(hw);
    }
  }

  qa('.c3, .c2[data-i]').forEach(build);
  qa('.cw-k').forEach(function (k) { tilt.push(k); });

  /* Concepts: every card gets its own character and its number, newest first. */
  var items = qa('.mk-i');
  var shown = items.filter(function (li) { return !li.hidden; });
  items.forEach(function (li, k) {
    var v = li.querySelector('.mk-v');
    if (!v) return;
    var c = el('i', 'c2');
    c.setAttribute('data-i', k + 5);
    c.setAttribute('aria-hidden', 'true');
    v.appendChild(c);
    build(c);
    var x = shown.indexOf(li);
    if (x > -1) {
      var no = el('em', 'cw-no');
      no.setAttribute('aria-hidden', 'true');
      no.textContent = 'No. ' + (shown.length - x);
      v.appendChild(no);
    }
  });
  root.classList.add('cwj');
  if (RM) return;

  /* Sparks: a few small squares fly out from where a character was clicked. */
  function burst(x, y) {
    for (var i = 0; i < 9; i++) {
      var s = el('i', 'cw-sp'), a = (i / 9) * 6.283 + Math.random() * 0.5, r = 44 + Math.random() * 50;
      s.setAttribute('aria-hidden', 'true');
      s.style.left = x + 'px'; s.style.top = y + 'px';
      sp(s, '--bx', (Math.cos(a) * r).toFixed(0) + 'px');
      sp(s, '--by', (Math.sin(a) * r).toFixed(0) + 'px');
      sp(s, '--c', COL[i % 6]);
      s.addEventListener('animationend', function () { this.remove(); });
      d.body.appendChild(s);
    }
  }
  function replay(e, cls) { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }

  d.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var w = e.target.closest('.c3w'), c;
    if (!w) qa('.cw-rm').forEach(function (o) {   /* roamers never take clicks away from the page, so they are hit-tested here */
      var r = o.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom + 12) w = o.querySelector('.c3w');
    });
    if (w) {
      if (w._drag) return;
      replay(w, 'hop');
      burst(e.clientX, e.clientY);
      return;
    }
    c = e.target.closest('.c2');
    if (c && !c.closest('button, a')) { act(c, 'hop'); burst(e.clientX, e.clientY); }
  });
  d.addEventListener('animationend', function (e) {
    if (e.animationName !== 'cwSpin') return;
    e.target.classList.remove('hop');
    if (!e.target.parentNode.classList.contains('cw-rm')) e.target.classList.add('was');
  });

  /* On their own: every second or so one character on screen hops, wiggles or turns round. */
  setInterval(function () {
    if (d.hidden) return;
    var on = cast.filter(function (c) { return c._f._on && !c._rm; });
    if (!on.length) return;
    var c = on[Math.floor(Math.random() * on.length)], w = c.parentNode;
    if (c.classList.contains('c3')) { if (!w.classList.contains('drag') && !w.classList.contains('hop')) replay(w, 'hop'); }
    else if (!c.closest('.so:not(.in)')) act(c, ['hop', 'wig', 'tw'][Math.floor(Math.random() * 3)]);
  }, 1300);

  /* Concept cards turn over by themselves, one at a time, to show the real screen behind the character. */
  var wins = qa('.mk-v'), fl = null;
  if (wins.length) setInterval(function () {
    if (d.hidden) return;
    if (fl) { fl.classList.remove('flip'); fl = null; return; }
    var on = wins.filter(function (v) { var c = v.querySelector('.c2'); return c && c._on; });
    if (!on.length) return;
    fl = on[Math.floor(Math.random() * on.length)];
    fl.classList.add('flip');
  }, 2100);

  /* Eyes look at the pointer (or at the last tap); with a mouse the solid pieces also lean towards it. */
  var px = innerWidth / 2, py = innerHeight / 2, raf = 0;
  function look() {
    raf = 0;
    var i, r, dx, dy, m, k, rs = [];
    for (i = 0; i < faces.length; i++) rs[i] = faces[i]._on ? faces[i].getBoundingClientRect() : null;
    for (i = 0; i < faces.length; i++) {
      r = rs[i];
      if (!r) continue;
      dx = px - (r.left + r.width / 2); dy = py - (r.top + r.height / 2);
      m = Math.sqrt(dx * dx + dy * dy) || 1; k = Math.min(1, m / 160);
      sp(faces[i], '--px', (dx / m * k).toFixed(2));
      sp(faces[i], '--py', (dy / m * k).toFixed(2));
    }
    if (!FINE) return;
    var mx = ((px / innerWidth) * 2 - 1).toFixed(3), my = ((py / innerHeight) * 2 - 1).toFixed(3);
    for (i = 0; i < tilt.length; i++) { sp(tilt[i], '--mx', mx); sp(tilt[i], '--my', my); }
  }
  function point(e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(look); }
  addEventListener(FINE ? 'pointermove' : 'pointerdown', point, { passive: true });

  var tiles = qa('.tile.cw');
  tiles.forEach(function (t, k) {
    t._k = k;
    watch(t);
    if (!FINE) return;
    t.addEventListener('pointermove', function (e) {
      var r = t.getBoundingClientRect();
      sp(t, '--tx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(2));
      sp(t, '--ty', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(2));
    });
    t.addEventListener('pointerleave', function () { sp(t, '--tx', 0); sp(t, '--ty', 0); });
  });

  /* Phones and tablets: the tilt sensor leans the solid pieces, and the characters glance around on their own until it reports. */
  var stage = d.querySelector('.cw-stage'), gyro = false;
  if (stage) watch(stage);
  if (!FINE) {
    var graf = 0, gx = 0, gy = 0, base = null;
    addEventListener('deviceorientation', function (e) {
      if (e.gamma === null || e.beta === null) return;
      if (base === null) base = e.beta;
      gyro = true;
      gx = cl(e.gamma / 26, 1); gy = cl((e.beta - base) / 26, 1);
      if (graf) return;
      graf = requestAnimationFrame(function () {
        var i, x = gx.toFixed(2), y = gy.toFixed(2);
        graf = 0;
        if (!stage || stage._on) for (i = 0; i < tilt.length; i++) { sp(tilt[i], '--mx', x); sp(tilt[i], '--my', y); }
        for (i = 0; i < faces.length; i++) if (faces[i]._on) { sp(faces[i], '--px', x); sp(faces[i], '--py', y); }
      });
    }, { passive: true });
    setInterval(function () {
      if (d.hidden || gyro) return;
      faces.forEach(function (f) {
        if (!f._on || Math.random() < 0.45) return;
        sp(f, '--px', (Math.random() * 1.6 - 0.8).toFixed(2));
        sp(f, '--py', (Math.random() * 1.0 - 0.5).toFixed(2));
      });
    }, 1700);
  }

  /* Scrolling: the hero pieces drift and turn by depth, the ticker bands lean with scroll speed, the badge turns,
     and on touch screens each project card tilts as it passes the middle of the screen. */
  var deep = qa('.cw-stage .c3, .cw-stage .cw-k'), bands = qa('.cw-mq'), ring = d.querySelector('.cw-badge svg');
  var sraf = 0, lastY = W.scrollY, calm = 0;
  function sframe() {
    sraf = 0;
    var y = W.scrollY, vh = innerHeight, v = y - lastY, i, sc, o, r, t;
    lastY = y;
    if (stage) {
      sc = Math.max(0, Math.min(1, y / (vh * 0.9))).toFixed(3);
      if (sc !== stage._sc) { stage._sc = sc; for (i = 0; i < deep.length; i++) sp(deep[i], '--sc', sc); }
    }
    if (bands.length) {
      o = cl(v * 0.14, 8).toFixed(1) + 'deg';
      for (i = 0; i < bands.length; i++) sp(bands[i], '--sk', o);
      clearTimeout(calm);
      calm = setTimeout(function () { bands.forEach(function (b) { sp(b, '--sk', '0deg'); }); }, 110);
    }
    if (ring) ring.style.rotate = (y * 0.3).toFixed(1) + 'deg';
    if (!FINE) for (i = 0; i < tiles.length; i++) {
      t = tiles[i];
      if (!t._on) continue;
      r = t.getBoundingClientRect();
      o = cl(((r.top + r.height / 2) - vh / 2) / (vh / 2), 1);
      sp(t, '--ty', (o * 0.5).toFixed(2));
      sp(t, '--tx', ((t._k % 2 ? -0.4 : 0.4) * o).toFixed(2));
      t.classList.toggle('mid', Math.abs(o) < 0.42);
    }
  }
  if (stage || bands.length || tiles.length) {
    kick = function () { if (!sraf) sraf = requestAnimationFrame(sframe); };
    addEventListener('scroll', kick, { passive: true });
    sframe();
  }

  /* The hero chips can be picked up and dragged; they spring back when let go. */
  qa('.cw-stage .c3w').forEach(function (w) {
    var id = null, sx = 0, sy = 0, moved = false;
    w.addEventListener('pointerdown', function (e) {
      id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false;
      if (w.setPointerCapture) w.setPointerCapture(id);
    });
    w.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && dx * dx + dy * dy < 64) return;
      moved = true;
      w.classList.add('drag');
      w.style.translate = dx.toFixed(0) + 'px ' + dy.toFixed(0) + 'px';
    });
    var up = function (e) {
      if (e.pointerId !== id) return;
      id = null;
      if (!moved) return;
      w._drag = true;
      w.classList.remove('drag');
      w.style.translate = '';
      burst(e.clientX, e.clientY);
      setTimeout(function () { w._drag = false; }, 60);
    };
    w.addEventListener('pointerup', up);
    w.addEventListener('pointercancel', up);
  });

  /* Roamers: a few solid chips with legs that live on every page. They walk along the top edges of cards and headings,
     jump from one to the next, and follow the reader down the page. One loop, paused while the tab is hidden. */
  (function () {
    var small = innerWidth < 700, size = small ? 40 : 50, FLOOR = {};
    var SEL = '.cw-k, .cw-gl, .wb-card, .pk, .cta-band, main h1, main h2, main figure, main table, main pre, main blockquote';
    var look = [[2, '#FF4F1F'], [9, '#FFB199'], [23, '#D8D4CC']], rs = [], plats = [], pt = -1e9, last = 0, rid = 0;
    var layer = el('div', 'cw-roam');
    layer.setAttribute('aria-hidden', 'true');
    sp(layer, '--s', size + 'px');
    for (var i = 0; i < (small ? 2 : 3); i++) {
      var o = el('i', 'cw-rm'), w = el('i', 'c3w'), c = el('i', 'c3');
      c.setAttribute('data-i', look[i][0]);
      sp(c, '--c', look[i][1]);
      w.appendChild(c); o.appendChild(el('i', 'cw-sh')); o.appendChild(w); layer.appendChild(o);
      build(c);
      tilt.splice(tilt.indexOf(c), 1);
      c._rm = true;
      c.appendChild(el('em', 'lg')); c.appendChild(el('em', 'lg r'));
      rs.push({ o: o, c: c, w: w, st: 'new', p: null, u: 0, x: 0, y: 0, t: 0, gone: 0, wait: 1.2 + i * 1.1 });
    }
    d.body.appendChild(layer);

    /* FLOOR is a resting place just below the window, used while nothing on screen is safe to stand on. */
    function rect(p) { return p === FLOOR ? { left: 0, top: innerHeight + size * 2.5, bottom: innerHeight + size * 3, width: root.clientWidth } : p.getBoundingClientRect(); }
    /* Never stand in front of a link, button or form field. */
    function clear(r) {
      var n = Math.min(8, Math.max(2, Math.round(r.width / (size * 2)))), y = r.top - size * 0.7, k, h;
      for (k = 0; k < n; k++) {
        h = d.elementFromPoint(r.left + r.width * (k + 0.5) / n, y);
        if (h && h.closest('a, button, input, select, textarea, label, summary')) return false;
      }
      return true;
    }
    /* Places to stand that are on screen now: wide enough, below the menu bar, feet inside the window. */
    function vis() {
      var now = performance.now(), es, k, r, vh = innerHeight, vw = root.clientWidth;
      if (now - pt < 600) return plats;
      pt = now; plats = []; es = d.querySelectorAll(SEL);
      for (k = 0; k < es.length; k++) {
        r = es[k].getBoundingClientRect();
        if (r.width < size * 2.2 || r.height < 20 || r.top - size * 1.2 < 78 || r.top > vh - 10 || r.right < size * 2 || r.left > vw - size * 2) continue;
        if (clear(r)) plats.push(es[k]);
      }
      return plats;
    }
    function pick(q) {
      var all = vis(), ps = all.filter(function (p) { return p !== q.p; });
      var free = ps.filter(function (p) { return !rs.some(function (x) { return x !== q && x.p === p; }); });
      if (free.length) ps = free;
      if (ps.length) return ps[Math.floor(Math.random() * ps.length)];
      return all.length || q.p === FLOOR ? null : FLOOR;
    }
    function turn(q, dir) { sp(q.c, '--ry', dir ? dir * 34 + 'deg' : '-8deg'); }
    function jump(q, p) {
      var r = rect(p), sy = W.scrollY, vh = innerHeight, tx, ty, dist;
      q.y = Math.max(sy - size * 2.5, Math.min(sy + vh + size, q.y));
      q.p = p; q.st = 'jump'; q.t = 0; q.gone = 0;
      q.u = Math.random() * Math.max(0, r.width - size);
      q.x0 = q.x; q.y0 = q.y;
      tx = r.left + W.scrollX + q.u; ty = r.top + sy - size * 1.2;
      dist = Math.sqrt((tx - q.x) * (tx - q.x) + (ty - q.y) * (ty - q.y));
      q.T = Math.min(1.15, 0.5 + dist / 1500);
      q.h = Math.min(180, 46 + dist * 0.18);
      turn(q, tx > q.x ? 1 : -1);
      sp(q.o, '--jt', q.T.toFixed(2) + 's');
      q.o.className = 'cw-rm jump' + (Math.random() < 0.4 ? ' flip' : '');
    }
    function decide(q, r) {
      var roll = Math.random(), maxU = Math.max(0, r.width - size), p;
      if (q.p === FLOOR && vis().length) roll = 1;
      if (roll < 0.5 && maxU > 40) {
        q.tu = Math.random() * maxU;
        if (Math.abs(q.tu - q.u) < 30) q.tu = q.u < maxU / 2 ? maxU : 0;
        q.dir = q.tu > q.u ? 1 : -1;
        q.v = 44 + Math.random() * 30;
        q.st = 'walk';
        q.o.className = 'cw-rm walk';
        turn(q, q.dir);
      } else if (roll < 0.62) {
        replay(q.w, 'hop');
        q.wait = 1.3 + Math.random();
      } else {
        p = pick(q);
        if (p) jump(q, p); else q.wait = 1;
      }
    }
    function tick(now) {
      rid = requestAnimationFrame(tick);
      var dt = Math.min(0.05, (now - last) / 1000), vh = innerHeight, vw = root.clientWidth, sy = W.scrollY, sx = W.scrollX, i, q, r, k, p;
      last = now;
      for (i = 0; i < rs.length; i++) {
        q = rs[i];
        if (q.st === 'new') {
          q.wait -= dt;
          if (q.wait > 0) continue;
          p = pick(q);
          if (!p) { q.wait = 1; continue; }
          q.x = 20 + Math.random() * (vw - size - 40); q.y = sy - size * 2.5;
          q.o.style.opacity = 1;
          jump(q, p);
        }
        r = rect(q.p);
        if (q.st === 'jump') {
          q.t += dt / q.T; k = Math.min(1, q.t);
          q.x = q.x0 + (r.left + sx + q.u - q.x0) * k;
          q.y = q.y0 + (r.top + sy - size * 1.2 - q.y0) * k - q.h * 4 * k * (1 - k);
          if (k >= 1) { q.st = 'idle'; q.wait = 0.5 + Math.random() * 1.5; q.o.className = 'cw-rm land'; turn(q, 0); }
        } else {
          if (q.p !== FLOOR && (!r.width || r.bottom < 70 || r.top > vh + 30 || r.top - size * 1.2 < 60)) q.gone += dt; else q.gone = 0;
          if (q.gone > 0.3 && (p = pick(q))) { jump(q, p); continue; }
          if (q.st === 'walk') {
            q.u += q.dir * q.v * dt;
            if (q.dir > 0 ? q.u >= q.tu : q.u <= q.tu) { q.u = q.tu; q.st = 'idle'; q.wait = 0.7 + Math.random() * 2.2; q.o.className = 'cw-rm'; turn(q, 0); }
          } else {
            q.wait -= dt;
            if (q.wait <= 0) { decide(q, r); if (q.st === 'jump') continue; }
          }
          q.u = Math.max(0, Math.min(Math.max(0, r.width - size), q.u));
          q.x = r.left + sx + q.u; q.y = r.top + sy - size * 1.2;
        }
        q.x = Math.max(4, Math.min(vw - size - 4, q.x));
        q.y = Math.min(q.y, d.body.offsetHeight - size * 1.1);   /* never below the end of the page, or the page grows as you scroll */
        q.o.style.transform = 'translate3d(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px,0)';
      }
    }
    function go() { if (!rid && !d.hidden) { last = performance.now(); rid = requestAnimationFrame(tick); } }
    d.addEventListener('visibilitychange', function () { if (d.hidden) { cancelAnimationFrame(rid); rid = 0; } else go(); });
    go();
  })();

  /* Helper chip in the corner: says one short, true line per section. Home page, desktop only. */
  if (HOME && FINE && io && innerWidth >= 900) {
    var bud = el('div', 'cw-bud'), say = el('span', 'cw-say'), bw = el('i', 'c3w'), c3 = el('i', 'c3');
    bud.setAttribute('aria-hidden', 'true');
    c3.setAttribute('data-i', '12');
    sp(c3, '--c', '#FF4F1F');
    sp(c3, '--d', '6');
    bw.appendChild(c3); bud.appendChild(say); bud.appendChild(bw); d.body.appendChild(bud);
    build(c3);
    var tips = {
      top: 'Hi. Click or drag any of us.',
      work: 'Every demo runs in your browser.',
      mockups: shown.length + ' concepts so far. Open one.',
      services: 'Bring the idea.',
      start: 'We reply within a day.'
    };
    var cur = '', tm = 0;
    var tip = function (id) {
      if (!tips[id]) return;
      cur = id;
      say.textContent = tips[id];
      say.classList.add('on');
      clearTimeout(tm);
      tm = setTimeout(function () { say.classList.remove('on'); }, 4200);
    };
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && e.target.id !== cur) tip(e.target.id); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Object.keys(tips).forEach(function (id) { var s = d.getElementById(id); if (s) so.observe(s); });
    bw.addEventListener('click', function () { tip(cur || 'top'); });
  }
})();

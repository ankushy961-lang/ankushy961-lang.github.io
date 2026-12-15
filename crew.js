/* crew.js: builds the chip characters (each one different), eye tracking, 3D tilt, hop on click, and the helper chip. Home page only. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var COL = ['#FF5A3C', '#2F5BFF', '#FFC533', '#19C39A', '#B9A5FF', '#FF9EC0', '#FFFFFF'];
  var RAD = ['26%', '50%', '18%', '40%', '50% 50% 24% 24%', '24% 24% 50% 50%', '34% 50%'];
  var faces = [], tilt = [];
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target._on = e.isIntersecting; });
  }) : null;

  function el(tag, cls) { var e = d.createElement(tag); if (cls) e.className = cls; return e; }

  /* A face is two eyes, a mouth and one accessory; the index picks a different mix for every character. */
  function face(host, i) {
    host.classList.add('fc', 'e' + (i % 5), 'm' + ((i * 3) % 5), 'a' + ((i * 5) % 8));
    host.appendChild(el('b')); host.appendChild(el('b')); host.appendChild(el('u')); host.appendChild(el('s'));
    host.style.setProperty('--bd', (-((i * 0.7) % 5)).toFixed(1) + 's');
    faces.push(host);
    if (io) io.observe(host); else host._on = true;
  }

  function build(c) {
    var i = +c.getAttribute('data-i') || 0;
    if (!c.style.getPropertyValue('--c')) c.style.setProperty('--c', COL[(i * 4 + 2 + Math.floor(i / 7)) % 7]);
    c.style.setProperty('--rad', RAD[i % 7]);
    if (c.classList.contains('c3')) {
      for (var z = -4; z <= 4; z++) {
        var s = el('i', z === 0 ? 'm' : z === 4 ? 'f' : '');
        s.style.setProperty('--z', z);
        c.appendChild(s);
        if (z === 4) face(s, i);
      }
      tilt.push(c);
    } else {
      c.classList.add('p' + (i % 3));
      face(c, i);
    }
  }

  [].forEach.call(d.querySelectorAll('.c3, .c2[data-i]'), build);
  [].forEach.call(d.querySelectorAll('.cw-k'), function (k) { tilt.push(k); });

  /* Concepts: every card gets its own character and its number, newest first. */
  var items = [].slice.call(d.querySelectorAll('.mk-i'));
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
      var n = el('em', 'cw-no');
      n.setAttribute('aria-hidden', 'true');
      n.textContent = 'No. ' + (shown.length - x);
      v.appendChild(n);
    }
  });
  root.classList.add('cwj');

  /* Hop and spin when a solid chip is clicked. */
  d.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('.c3w');
    if (!w || RM) return;
    w.classList.remove('hop');
    void w.offsetWidth;
    w.classList.add('hop');
  });

  if (FINE && !RM) {
    var px = 0, py = 0, raf = 0;
    var frame = function () {
      raf = 0;
      var mx = (px / innerWidth) * 2 - 1, my = (py / innerHeight) * 2 - 1, i, r, dx, dy, m, k, rs = [];
      for (i = 0; i < faces.length; i++) rs[i] = faces[i]._on ? faces[i].getBoundingClientRect() : null;
      for (i = 0; i < faces.length; i++) {
        r = rs[i];
        if (!r) continue;
        dx = px - (r.left + r.width / 2); dy = py - (r.top + r.height / 2);
        m = Math.sqrt(dx * dx + dy * dy) || 1; k = Math.min(1, m / 160);
        faces[i].style.setProperty('--px', (dx / m * k).toFixed(2));
        faces[i].style.setProperty('--py', (dy / m * k).toFixed(2));
      }
      for (i = 0; i < tilt.length; i++) {
        tilt[i].style.setProperty('--mx', mx.toFixed(3));
        tilt[i].style.setProperty('--my', my.toFixed(3));
      }
    };
    addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: true });

    [].forEach.call(d.querySelectorAll('.tile.cw'), function (t) {
      t.addEventListener('pointermove', function (e) {
        var r = t.getBoundingClientRect();
        t.style.setProperty('--tx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(2));
        t.style.setProperty('--ty', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(2));
      });
      t.addEventListener('pointerleave', function () {
        t.style.setProperty('--tx', 0); t.style.setProperty('--ty', 0);
      });
    });
  }

  /* Helper chip in the corner: says one short, true line per section. Desktop only. */
  if (FINE && io && innerWidth >= 900) {
    var bud = el('div', 'cw-bud'), say = el('span', 'cw-say'), w = el('i', 'c3w'), c3 = el('i', 'c3');
    bud.setAttribute('aria-hidden', 'true');
    c3.setAttribute('data-i', '12');
    c3.style.setProperty('--c', '#FF5A3C');
    c3.style.setProperty('--d', '6');
    w.appendChild(c3); bud.appendChild(say); bud.appendChild(w); d.body.appendChild(bud);
    build(c3);
    var tips = {
      top: 'Hi. Click any of us.',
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
    w.addEventListener('click', function () { tip(cur || 'top'); });
  }
})();

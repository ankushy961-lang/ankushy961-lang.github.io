/* Home page helpers. The page is complete and readable without this file. Nothing is fetched or stored. */
(() => {
  // Old addresses such as /#strikedeck now live on the work page.
  const h = location.hash.slice(1);
  if (["mikazuki", "strikedeck", "inbox-agent", "storefront", "toolkit", "customs", "mockups", "start"].includes(h)) { location.replace("work.html#" + h); return; }
  const $ = s => [...document.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // WhatsApp: number with country code in data-wa, digits only. Empty keeps the button hidden.
  $("[data-wa]").forEach(a => { const n = a.dataset.wa.replace(/\D/g, ""); if (n) { a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent("Hello Ankush, I saw your website. I would like to build: "); a.hidden = false; } });
  const m = document.querySelector(".mn");
  if (m) { m.addEventListener("click", e => { if (e.target.closest("a")) m.open = false; }); document.addEventListener("keydown", e => { if (e.key === "Escape") m.open = false; }); document.addEventListener("click", e => { if (!m.contains(e.target)) m.open = false; }); }
  // Sections below the story arrive once.
  const rv = $(".sec h2, .can li, .pv, .three, .cases>li, .how li, .night, .s h2, .s .sub, .make>li, .qa, .std>div").filter(e => e.getBoundingClientRect().top > innerHeight), laps = $(".lap");
  if (!calm && "IntersectionObserver" in window) {
    rv.forEach(e => e.classList.add("rv")); document.documentElement.classList.add("js");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    [...rv, ...laps].forEach(e => io.observe(e));
  }
  // If the 3D library cannot load, show the still phones.
  if (document.documentElement.classList.contains("gl")) setTimeout(() => { if (!document.documentElement.classList.contains("gl-on")) document.documentElement.classList.remove("gl"); }, 15000);
  // What I build: a small scene acts out the line you point at. Untouched, it moves on by itself, but only while you can see it.
  const pv = document.querySelector(".pv"), rows = $(".can a"); if (pv) { const sc = $(".pv .scn"); let at = 0, held = false, vis = false; const go = i => { at = i; sc.forEach((e, k) => e.classList.toggle("on", k === i)); rows.forEach((e, k) => e.classList.toggle("on", k === i)); pv.dataset.at = i; }; rows.forEach((a, i) => { a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { held = true; if (i !== at) go(i); } }); a.addEventListener("pointerleave", () => { held = false; }); a.addEventListener("focus", () => go(i)); }); go(0); new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: .3 }).observe(pv); if (!calm) setInterval(() => { if (vis && !held && !document.hidden) go((at + 1) % sc.length); }, 4600); }
  // A normal Monday: loose notes with weight. Throw them, then one button puts every one in its place.
  const ms = document.querySelector(".mess"); if (ms) {
    const ul = ms.querySelector("ul"), btn = ms.querySelector(".sort"), yay = ms.querySelector(".yay"), B = [...ul.children].map((e, i) => ({ e, i, c: +e.dataset.c, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, w: 0, h: 0 })); let W = 0, H = 0, tidy = false, raf = 0, last = 0, vis = false, born = false, held = null, px = 0, py = 0, pt = 0, calmT = 0, idle = 0;
    const size = () => { W = ms.clientWidth; H = ms.clientHeight; B.forEach(b => { b.w = b.e.offsetWidth; b.h = b.e.offsetHeight; }); }, put = b => { b.e.style.transform = `translate(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px) rotate(${b.r.toFixed(2)}deg)`; };
    const spots = () => { const pad = W < 700 ? 12 : 30, gap = W < 700 ? 8 : 18, cw = (W - pad * 2 - gap * 2) / 3, n = [0, 0, 0], top = W < 700 ? 62 : 84, row = W < 700 ? 74 : 72; ms.style.setProperty("--cw", cw + "px"); B.forEach(b => { b.tx = pad + b.c * (cw + gap) + cw / 2; b.ty = top + n[b.c]++ * row + 30; }); };
    const spill = () => B.forEach((b, i) => { b.x = W * (.14 + .72 * ((i * .618) % 1)); b.y = -40 - i * 46; b.vx = (((i * 37) % 11) - 5) * 26; b.vy = 0; b.r = ((i * 53) % 50) - 25; b.vr = (((i * 29) % 13) - 6) * 16; });
    const solve = dt => { B.forEach(b => { if (b === held) return; b.vy += 2300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.vx *= 1 - .8 * dt; b.vr *= 1 - 2.4 * dt; });
      for (let q = 0; q < 5; q++) { for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = (b.x - a.x) / ((a.w + b.w) * .43), dy = (b.y - a.y) / ((a.h + b.h) * .5), d = Math.hypot(dx, dy); if (d >= 1 || !d) continue; const f = (1 - d) * .5, ux = dx / d, uy = dy / d, sx = ux * f * (a.w + b.w) * .43, sy = uy * f * (a.h + b.h) * .5; if (a !== held) { a.x -= sx; a.y -= sy; } if (b !== held) { b.x += sx; b.y += sy; } const rv = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy; if (rv < 0) { const g = rv * .58; if (a !== held) { a.vx += g * ux; a.vy += g * uy; a.vr -= g * ux * .1; } if (b !== held) { b.vx -= g * ux; b.vy -= g * uy; b.vr += g * ux * .1; } } }
        B.forEach(b => { if (b === held) return; const an = b.r * Math.PI / 180, cs = Math.abs(Math.cos(an)), sn = Math.abs(Math.sin(an)), hw = Math.min(W / 2, b.w / 2 * cs + b.h / 2 * sn + 6), fl = H - (b.h / 2 * cs + b.w / 2 * sn) - 8; if (b.x < hw) { b.x = hw; b.vx = Math.abs(b.vx) * .45; } if (b.x > W - hw) { b.x = W - hw; b.vx = -Math.abs(b.vx) * .45; } if (b.y > fl) { b.y = fl; if (b.vy > 0) b.vy *= b.vy > 260 ? -.26 : 0; b.vx *= .9; b.vr = b.vr * .7 - b.r * .5; } }); } B.forEach(b => { if (Math.abs(b.r) > 28) { b.r = Math.sign(b.r) * 28; b.vr *= -.3; } }); };
    const step = t => { raf = 0; const dt = Math.min(.024, last ? (t - last) / 1000 : .016); last = t; let e = 0; if (tidy) B.forEach((b, i) => { if (t < b.go) { e = 1; return; } b.vx += ((b.tx - b.x) * 190 - b.vx * 21) * dt; b.vy += ((b.ty - b.y) * 190 - b.vy * 21) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += (0 - b.r) * Math.min(1, dt * 13); e = Math.max(e, Math.abs(b.vx) + Math.abs(b.vy) > 2 || Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) > .4 ? 1 : 0); }); else { solve(dt / 2); solve(dt / 2); e = held || B.some(b => Math.hypot(b.x - b.lx, b.y - b.ly) + Math.abs(b.r - b.lr) > .35) ? 1 : 0; B.forEach(b => { b.lx = b.x; b.ly = b.y; b.lr = b.r; }); idle += dt; calmT = e ? 0 : calmT + dt; e = held || (calmT < .25 && idle < 7) ? 1 : 0; } B.forEach(put); if (e && vis) raf = requestAnimationFrame(step); else last = 0; }, go = () => { calmT = 0; idle = 0; if (!raf && vis) { last = 0; raf = requestAnimationFrame(step); } };
    const flip = on => { tidy = on; held = null; ms.classList.toggle("tidy", on); btn.setAttribute("aria-pressed", String(on)); btn.firstChild.textContent = on ? "Mess it up again" : "Sort it out"; yay.textContent = on ? "12 loose ends. One place. Breathe" : ""; W = ms.clientWidth; spots(); size(); if (on) { const now = performance.now(); B.forEach((b, i) => { b.go = now + i * 38; b.vx *= .2; b.vy *= .2; }); if (calm) B.forEach(b => { b.x = b.tx; b.y = b.ty; b.r = 0; put(b); }); } else B.forEach((b, i) => { b.vx = (((i * 41) % 13) - 6) * 95; b.vy = -500 - ((i * 67) % 9) * 62; b.vr = (((i * 31) % 11) - 5) * 42; }); if (!calm) go(); };
    btn.addEventListener("click", () => flip(!tidy)); B.forEach(b => b.e.addEventListener("pointerdown", e => { if (tidy || calm) return; held = b; b.e.setPointerCapture(e.pointerId); b.e.style.zIndex = ++pt0; px = e.clientX; py = e.clientY; pt = e.timeStamp; b.vx = b.vy = 0; go(); })); let pt0 = 5;
    ul.addEventListener("pointermove", e => { if (!held) return; const s = Math.max(8, e.timeStamp - pt) / 1000, dx = e.clientX - px, dy = e.clientY - py; held.x += dx; held.y += dy; held.vx = held.vx * .4 + dx / s * .6; held.vy = held.vy * .4 + dy / s * .6; held.vr = held.vx * .06; px = e.clientX; py = e.clientY; pt = e.timeStamp; go(); }); const let0 = () => { if (held) { held.vx = Math.max(-1900, Math.min(1900, held.vx)); held.vy = Math.max(-1900, Math.min(1500, held.vy)); held = null; go(); } }; ul.addEventListener("pointerup", let0); ul.addEventListener("pointercancel", let0);
    ms.classList.add("run"); size(); if (calm) { spill(); for (let i = 0; i < 260; i++) solve(.012); B.forEach(put); } else { spill(); B.forEach(put); }
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !calm) { if (!born && es[0].intersectionRatio < .25) return; born = true; go(); } }, { threshold: [0, .3] }).observe(ms); let ow = innerWidth; addEventListener("resize", () => { if (innerWidth === ow) return; ow = innerWidth; W = ms.clientWidth; spots(); size(); if (tidy) { B.forEach(b => { b.x = b.tx; b.y = b.ty; put(b); }); } else go(); });
  }
  // An app opens over the page: inside a phone on larger screens, full screen with a Close button on phones.
  const d = document.querySelector(".dlg");
  if (d && d.showModal) {
    const sc = d.querySelector(".sc"), full = d.querySelector(".full");
    $(".use").forEach(a => a.addEventListener("click", e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
      const fr = document.createElement("iframe"); fr.src = a.dataset.src || a.getAttribute("href"); fr.title = a.dataset.name + ", working sample app"; sc.prepend(fr); full.href = a.href; fr.addEventListener("load", () => { try { fr.contentWindow.addEventListener("keydown", k => { if (k.key === "Escape" && !fr.contentDocument.querySelector("dialog[open]")) d.close(); }); } catch (e) { /* closed with the button */ } }); d.setAttribute("aria-label", a.dataset.name + " sample app"); d.showModal(); d.querySelector(".x").focus({ preventScroll: true });
    }));
    d.addEventListener("close", () => { const fr = sc.querySelector("iframe"); if (fr) fr.remove(); });
    d.addEventListener("click", e => { if (e.target === d || e.target.closest(".x")) d.close(); });
  }
  // ---- small touches. Each one also works, or is simply absent, without a mouse and with reduced motion
  const root = document.documentElement, fine = matchMedia("(hover: hover) and (pointer: fine)").matches, bar = document.querySelector(".bar");
  // The header wears the colour of the section under it, and steps aside while you scroll down on a phone.
  const zones = $(".hero, .lead, .story, .sec, .s, .ft"); let lastY = scrollY, tick = 0;
  if (bar && zones.length) { const look = () => { tick = 0; const y = scrollY, h = bar.offsetHeight; let z = zones[0]; for (const e of zones) if (e.getBoundingClientRect().top <= h * .6) z = e; bar.dataset.on = z.matches(".ink, .ft") ? "ink" : z.matches(".lime") ? "lime" : z.matches(".hero, .lead") || (z.matches(".story") && z.getBoundingClientRect().top > -200) ? "lil" : "white"; bar.classList.toggle("away", innerWidth < 901 && y > 500 && y > lastY + 2 && !(m && m.open)); if (Math.abs(y - lastY) > 2) lastY = y; }; addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(look); }, { passive: true }); look(); }
  // The dark pill slides to the app you choose.
  const pk = document.querySelector(".pick"); if (pk) { const move = () => { const b = pk.querySelector("[aria-pressed=true]"); if (b) { pk.style.setProperty("--x", b.offsetLeft + "px"); pk.style.setProperty("--w", b.offsetWidth + "px"); pk.classList.add("run"); } }; new MutationObserver(move).observe(pk, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] }); addEventListener("resize", move); (document.fonts ? document.fonts.ready : Promise.resolve()).then(move); }
  if (fine && !calm) {
    // Pictures lean towards the pointer.
    $(".wk .im").forEach(e => { e.addEventListener("pointermove", q => { const r = e.getBoundingClientRect(); e.style.transform = `perspective(900px) rotateX(${((.5 - (q.clientY - r.top) / r.height) * 7).toFixed(2)}deg) rotateY(${(((q.clientX - r.left) / r.width - .5) * 9).toFixed(2)}deg)`; }); e.addEventListener("pointerleave", () => { e.style.transform = ""; }); });
    // Buttons follow the pointer a little.
    $(".btn").forEach(e => { e.addEventListener("pointermove", q => { const r = e.getBoundingClientRect(); e.style.translate = `${((q.clientX - r.left - r.width / 2) * .16).toFixed(1)}px ${((q.clientY - r.top - r.height / 2) * .24).toFixed(1)}px`; }); e.addEventListener("pointerleave", () => { e.style.translate = ""; }); });
  }
  // Copy the address, and say so.
  $(".copy").forEach(b => b.addEventListener("click", async () => { const t = b.dataset.text, s = b.querySelector("i"); try { await navigator.clipboard.writeText(t); s.textContent = "Copied. Your move"; } catch (e) { s.textContent = "Press and hold to copy"; } b.classList.add("ok"); clearTimeout(b._t); b._t = setTimeout(() => { s.textContent = "Copy"; b.classList.remove("ok"); }, 2600); }));
  // The time where I am, so nobody has to work it out.
  const ck = document.querySelector(".clock"); if (ck) { const say = () => { const d = new Date(), o = { timeZone: "Asia/Kolkata" }, hr = +new Intl.DateTimeFormat("en-GB", { ...o, hour: "2-digit", hourCycle: "h23" }).format(d), tm = new Intl.DateTimeFormat("en-US", { ...o, hour: "numeric", minute: "2-digit" }).format(d); ck.textContent = `It’s ${tm} in Gurgaon. ` + (hr < 7 ? "I’m asleep, so write now and I’ll read it with my first chai." : hr < 23 ? "I’m up." : "Up late, probably still coding."); }; say(); setInterval(say, 30000); }
  const f = document.getElementById("talk-form"); if (!f) return;
  f.addEventListener("submit", e => {
    e.preventDefault(); const v = n => f.elements[n].value.trim(), er = f.querySelector(".er"), miss = ["business", "need"].find(n => !v(n));
    if (miss) { er.textContent = miss === "business" ? "Write the name of your company or project." : "Write what you need, in one line."; f.elements[miss].focus(); return; }
    er.textContent = "";
    location.href = "mailto:studio@ankushyadav.com?subject=" + encodeURIComponent("Project: " + v("business")) + "&body=" + encodeURIComponent("Company or project: " + v("business") + "\n\nWhat I need: " + v("need") + "\n\nReach me on: " + (v("reach") || "this email") + "\n");
    f.querySelector(".nt").textContent = "Your email app should be open now. If nothing happened, write to studio@ankushyadav.com.";
  });
})();

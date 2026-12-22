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
  // By hand, or with an app: drag anywhere on the picture. It nudges once so you know it moves.
  $(".cmp").forEach(c => { const r = c.querySelector("input"), set = v => c.style.setProperty("--p", v + "%"); r.addEventListener("input", () => { c.classList.add("used"); set(r.value); }); if (!calm) new IntersectionObserver((es, ob) => { if (!es[0].isIntersecting) return; ob.disconnect(); const t0 = performance.now(), f = t => { if (c.classList.contains("used")) return; const u = Math.min(1, (t - t0) / 1900); set(52 + Math.sin(u * Math.PI * 2) * 17 * (1 - u * .35)); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .6 }).observe(c); });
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

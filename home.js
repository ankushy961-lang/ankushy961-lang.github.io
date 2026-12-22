/* Home page helpers. The page is complete and readable without this file. Nothing is fetched or stored. */
(() => {
  // Old addresses such as /#strikedeck now live on the work page.
  const h = location.hash.slice(1);
  if (["mikazuki", "strikedeck", "inbox-agent", "storefront", "toolkit", "customs", "mockups", "start"].includes(h)) { location.replace("work.html#" + h); return; }
  const $ = s => [...document.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // WhatsApp: number with country code in data-wa, digits only. Empty keeps the button hidden.
  $("[data-wa]").forEach(a => { const n = a.dataset.wa.replace(/\D/g, ""); if (n) { a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent("Hello Ankush, I saw your website. My business is: "); a.hidden = false; } });
  const m = document.querySelector(".mn");
  if (m) { m.addEventListener("click", e => { if (e.target.closest("a")) m.open = false; }); document.addEventListener("keydown", e => { if (e.key === "Escape") m.open = false; }); document.addEventListener("click", e => { if (!m.contains(e.target)) m.open = false; }); }
  // Sections below the first screen arrive once. If anything goes wrong they are shown after two seconds.
  const rv = $(".s h2, .s .sub, .pick, .make>li, .steps li, .wk li, .say p, .qa, .ct .box, .facts dl>div").filter(e => e.getBoundingClientRect().top > innerHeight), laps = $(".lap");
  if (!calm && "IntersectionObserver" in window) {
    rv.forEach(e => e.classList.add("rv")); document.documentElement.classList.add("js");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    [...rv, ...laps].forEach(e => io.observe(e));
    // Phones: they open out as you scroll and lean a little towards the pointer. One update per frame, only while visible.
    const fan = document.querySelector(".fan"), inner = fan && fan.firstElementChild; let q = 0, live = true;
    if (fan) {
      new IntersectionObserver(es => { live = es[0].isIntersecting; }).observe(fan);
      const top = fan.getBoundingClientRect().top + scrollY, tick = () => { q = 0; fan.style.setProperty("--p", Math.min(1, Math.max(0, scrollY / (top + 80))).toFixed(3)); };
      addEventListener("scroll", () => { if (live && !q) q = requestAnimationFrame(tick); }, { passive: true }); tick();
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) addEventListener("pointermove", e => { if (live) { inner.style.setProperty("--mx", (e.clientX / innerWidth * 2 - 1).toFixed(2)); inner.style.setProperty("--my", (e.clientY / innerHeight * 2 - 1).toFixed(2)); } }, { passive: true });
    }
  }
  // On larger screens the real app can be used inside the phone. It is loaded only when asked for.
  if (matchMedia("(min-width: 901px)").matches) $(".pan").forEach(p => {
    const a = p.querySelector(".btn"), v = p.querySelector(".v"), b = document.createElement("button");
    b.type = "button"; b.className = "btn try"; b.textContent = "Use it in this phone"; a.classList.add("q"); a.before(b);
    b.addEventListener("click", () => {
      const fr = document.createElement("iframe"); fr.src = a.getAttribute("href"); fr.title = p.querySelector("h3").textContent + ", working sample app"; fr.tabIndex = 0;
      v.querySelector(".sc>img").after(fr); v.removeAttribute("aria-hidden"); v.classList.add("live"); b.remove(); a.classList.remove("q"); fr.addEventListener("load", () => fr.focus({ preventScroll: true }), { once: true });
    });
  });
  const f = document.getElementById("talk-form"); if (!f) return;
  f.addEventListener("submit", e => {
    e.preventDefault(); const v = n => f.elements[n].value.trim(), er = f.querySelector(".er"), miss = ["business", "need"].find(n => !v(n));
    if (miss) { er.textContent = miss === "business" ? "Write what your business is, for example: gym in Sector 45." : "Write what you need, in one line."; f.elements[miss].focus(); return; }
    er.textContent = "";
    location.href = "mailto:studio@ankushyadav.com?subject=" + encodeURIComponent("Project: " + v("business")) + "&body=" + encodeURIComponent("Business: " + v("business") + "\n\nWhat I need: " + v("need") + "\n\nReach me on: " + (v("reach") || "this email") + "\n");
    f.querySelector(".nt").textContent = "Your email app should be open now. If nothing happened, write to studio@ankushyadav.com.";
  });
})();

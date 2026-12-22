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
  const rv = $(".s h2, .s .sub, .make>li, .steps li, .wk, .say p:not(.fill), .qa, .ct .box, .facts dl>div").filter(e => e.getBoundingClientRect().top > innerHeight), laps = $(".lap");
  if (!calm && innerWidth > 900 && "IntersectionObserver" in window) {
    rv.forEach(e => e.classList.add("rv")); document.documentElement.classList.add("js");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    [...rv, ...laps].forEach(e => io.observe(e));
  }
  // If the 3D library cannot load, show the still phones.
  if (document.documentElement.classList.contains("gl")) setTimeout(() => { if (!document.documentElement.classList.contains("gl-on")) document.documentElement.classList.remove("gl"); }, 15000);
  // On larger screens an app opens in a phone over the page. On phones the link opens it full screen.
  const d = document.querySelector(".dlg");
  if (d && d.showModal) {
    const sc = d.querySelector(".sc"), full = d.querySelector(".full");
    $(".use").forEach(a => a.addEventListener("click", e => {
      if (innerWidth < 901 || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
      const fr = document.createElement("iframe"); fr.src = a.dataset.src || a.getAttribute("href"); fr.title = a.dataset.name + ", working sample app"; sc.prepend(fr); full.href = a.href; fr.addEventListener("load", () => { try { fr.contentWindow.addEventListener("keydown", k => { if (k.key === "Escape" && !fr.contentDocument.querySelector("dialog[open]")) d.close(); }); } catch (e) { /* closed with the button */ } }); d.setAttribute("aria-label", a.dataset.name + " sample app"); d.showModal(); d.querySelector(".x").focus({ preventScroll: true });
    }));
    d.addEventListener("close", () => { const fr = sc.querySelector("iframe"); if (fr) fr.remove(); });
    d.addEventListener("click", e => { if (e.target === d || e.target.closest(".x")) d.close(); });
  }
  const f = document.getElementById("talk-form"); if (!f) return;
  f.addEventListener("submit", e => {
    e.preventDefault(); const v = n => f.elements[n].value.trim(), er = f.querySelector(".er"), miss = ["business", "need"].find(n => !v(n));
    if (miss) { er.textContent = miss === "business" ? "Write the name of your company or project." : "Write what you need, in one line."; f.elements[miss].focus(); return; }
    er.textContent = "";
    location.href = "mailto:studio@ankushyadav.com?subject=" + encodeURIComponent("Project: " + v("business")) + "&body=" + encodeURIComponent("Company or project: " + v("business") + "\n\nWhat I need: " + v("need") + "\n\nReach me on: " + (v("reach") || "this email") + "\n");
    f.querySelector(".nt").textContent = "Your email app should be open now. If nothing happened, write to studio@ankushyadav.com.";
  });
})();

/* Home page helpers. The page is complete without this file. */
(() => {
  // Old addresses such as /#strikedeck now live on the work page.
  const moved = ["mikazuki", "strikedeck", "inbox-agent", "storefront", "toolkit", "customs", "mockups", "start"], h = location.hash.slice(1);
  if (moved.includes(h) || (h && !document.getElementById(h) && !h.startsWith(":"))) { location.replace("work.html#" + h); return; }
  // WhatsApp: put the number with country code in data-wa, digits only. Empty means the button stays hidden.
  document.querySelectorAll("[data-wa]").forEach(a => { const n = a.dataset.wa.replace(/\D/g, ""); if (n) { a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent("Hello Ankush, I saw your website. My business is: "); a.hidden = false; } });
  const m = document.querySelector(".mn"); if (m) { m.addEventListener("click", e => { if (e.target.closest("a")) m.open = false; }); document.addEventListener("keydown", e => { if (e.key === "Escape") m.open = false; }); document.addEventListener("click", e => { if (!m.contains(e.target)) m.open = false; }); }
  // The crew: pointing at a character shows its app on the phone; choosing one opens it in the picker below.
  const crew = [...document.querySelectorAll(".crew a")], ph = document.getElementById("hero-ph"), pics = ph ? [...ph.querySelectorAll("img")] : [];
  const show = i => { pics.forEach((p, n) => p.classList.toggle("on", n === i)); crew.forEach((c, n) => c.classList.toggle("on", n === i)); if (ph) ph.href = document.querySelector("#p" + i + " .btn").getAttribute("href"); };
  crew.forEach((c, i) => { ["pointerenter", "focus"].forEach(e => c.addEventListener(e, () => show(i))); c.addEventListener("click", () => { document.getElementById("t" + i).checked = true; show(i); }); });
  if (crew.length) show(0);
  // Eyes follow the pointer: one update per frame, only for characters on the screen, off for reduced motion.
  const eyes = document.querySelectorAll(".ch"), seen = new Set();
  if (eyes.length && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); eyes.forEach(e => io.observe(e));
    let q = 0, x = 0, y = 0;
    addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; if (!q) q = requestAnimationFrame(() => { q = 0; [...seen].map(s => [s, s.getBoundingClientRect()]).forEach(([s, b]) => { const dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120) * 4.5; s.style.setProperty("--ex", (dx / d * k).toFixed(1) + "px"); s.style.setProperty("--ey", (dy / d * k).toFixed(1) + "px"); }); }); }, { passive: true });
  }
  const f = document.getElementById("talk-form"); if (!f) return;
  f.addEventListener("submit", e => {
    e.preventDefault(); const v = n => f.elements[n].value.trim(), er = f.querySelector(".er"), miss = ["business", "need"].find(n => !v(n));
    if (miss) { er.textContent = miss === "business" ? "Write what your business is, for example: gym in Sector 45." : "Write what you need, in one line."; f.elements[miss].focus(); return; }
    er.textContent = "";
    location.href = "mailto:studio@ankushyadav.com?subject=" + encodeURIComponent("Project: " + v("business")) + "&body=" + encodeURIComponent("Business: " + v("business") + "\n\nWhat I need: " + v("need") + "\n\nReach me on: " + (v("reach") || "this email") + "\n");
    f.querySelector(".nt").textContent = "Your email app should be open now. If nothing happened, write to studio@ankushyadav.com.";
  });
})();

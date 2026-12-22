/* Home page helpers. The page is complete without this file. */
(() => {
  // Old addresses such as /#strikedeck now live on the work page.
  const moved = ["mikazuki", "strikedeck", "inbox-agent", "storefront", "toolkit", "customs", "mockups", "start"], h = location.hash.slice(1);
  if (moved.includes(h) || (h && !document.getElementById(h) && !h.startsWith(":"))) { location.replace("work.html#" + h); return; }
  // WhatsApp: put the number with country code in data-wa, digits only. Empty means the button stays hidden.
  document.querySelectorAll("[data-wa]").forEach(a => { const n = a.dataset.wa.replace(/\D/g, ""); if (n) { a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent("Hello Ankush, I saw your website. My business is: "); a.hidden = false; } });
  const m = document.querySelector(".mn"); if (m) { m.addEventListener("click", e => { if (e.target.closest("a")) m.open = false; }); document.addEventListener("keydown", e => { if (e.key === "Escape") m.open = false; }); document.addEventListener("click", e => { if (!m.contains(e.target)) m.open = false; }); }
  const f = document.getElementById("talk-form"); if (!f) return;
  f.addEventListener("submit", e => {
    e.preventDefault(); const v = n => f.elements[n].value.trim(), er = f.querySelector(".er"), miss = ["business", "need"].find(n => !v(n));
    if (miss) { er.textContent = miss === "business" ? "Write what your business is, for example: gym in Sector 45." : "Write what you need, in one line."; f.elements[miss].focus(); return; }
    er.textContent = "";
    location.href = "mailto:studio@ankushyadav.com?subject=" + encodeURIComponent("Project: " + v("business")) + "&body=" + encodeURIComponent("Business: " + v("business") + "\n\nWhat I need: " + v("need") + "\n\nReach me on: " + (v("reach") || "this email") + "\n");
    f.querySelector(".nt").textContent = "Your email app should be open now. If nothing happened, write to studio@ankushyadav.com.";
  });
})();

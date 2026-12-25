/* Keeps the campaign name from the link you arrived with in the address while you move around this site, so an enquiry can say which link it came from.
   It only copies it from this page's address to the links on this page. Nothing is stored in the browser and nothing is sent. */
(() => {
  const now = new URLSearchParams(location.search), tags = ["utm_source", "utm_medium", "utm_campaign", "utm_content"].map(k => [k, now.get(k)]).filter(([, v]) => v && /^[\w.-]{1,60}$/.test(v));
  if (!tags.length) return;
  const add = a => {
    const h = a.getAttribute("href"); if (!h || h[0] === "#" || a.hasAttribute("download")) return;
    let u; try { u = new URL(a.href); } catch (e) { return; }
    if (u.origin !== location.origin || !/(\/|\.html)$/.test(u.pathname) || [...u.searchParams.keys()].some(k => k.startsWith("utm_"))) return;
    tags.forEach(([k, v]) => u.searchParams.set(k, v)); a.href = u.href;
  };
  const all = () => document.querySelectorAll("a[href]").forEach(add);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all); else all();
  ["click", "auxclick", "contextmenu"].forEach(n => document.addEventListener(n, e => { const a = e.target.closest && e.target.closest("a[href]"); if (a) add(a); }, true));   // links made later by other scripts
})();

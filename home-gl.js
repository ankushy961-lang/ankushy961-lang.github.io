/* Runs before the page is drawn: turns the 3D phone on only where it will work well. */
(() => { try {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || (innerWidth > 900 && innerHeight < 560) || (navigator.connection && navigator.connection.saveData) || !("noModule" in HTMLScriptElement.prototype)) return;
  const c = document.createElement("canvas").getContext("webgl2"); if (!c) return;
  const l = c.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); document.documentElement.classList.add("gl");
} catch (e) { /* still phones are shown instead */ } })();

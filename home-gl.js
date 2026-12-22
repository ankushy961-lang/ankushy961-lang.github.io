/* Runs before the page is drawn: decides whether the 3D phone will be used. Costs nothing: no 3D is started here. */
(() => { const c = navigator.connection; if (window.WebGL2RenderingContext && !matchMedia("(prefers-reduced-motion: reduce)").matches && !(innerWidth > 900 && innerHeight < 560) && !(c && c.saveData)) document.documentElement.classList.add("gl"); })();

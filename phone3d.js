/* The folding phone on the home page. Closed, it shows the logo on its cover; open, it shows one of six apps.
   Large screens: scrolling moves from app to app. Phones: swiping does. The app is swapped while the phone is shut.
   It draws only when something moves. If 3D is not available the page shows still phones instead. */
import * as T from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.180.0/three.module.min.js";
const root = document.documentElement, story = document.querySelector(".story"), cv = document.getElementById("cv");
const fail = () => { root.classList.remove("gl"); };
try { if (root.classList.contains("gl") && story && cv) start(); } catch (e) { fail(); }

function start() {
  const PI = Math.PI, CH = [...story.querySelectorAll(".chap")].map(c => ({ el: c, src: c.dataset.app, hue: new T.Color(c.dataset.hue), tint: c.dataset.tint.split(",").map(Number) })), N = CH.length;
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  const S = new T.Scene(), FOV = 24, cam = new T.PerspectiveCamera(FOV, 1, .1, 50); cam.position.z = 1 / Math.tan(FOV * PI / 360);
  // studio light: a dark room with bright soft panels, baked once into a reflection map
  const room = new T.Scene(), panel = (w, h, x, y, z, k, c = "#fff") => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  room.background = new T.Color("#8d9096"); panel(5, 9, -7, 2, 3, 9); panel(3, 9, 7, 1, 2, 7, "#fff4ea"); panel(9, 3, 0, 8, 1, 8); panel(7, 5, 0, 2, 9, 2.4); panel(6, 6, 0, -8, 0, .35); panel(3, 8, 4, 2, -8, 6); panel(3, 8, -5, 0, -8, 4, "#eaf1ff");
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(room, .035).texture; pm.dispose(); const key = new T.DirectionalLight("#fff", 1.2); key.position.set(-2, 3, 4); S.add(key);

  // ---- model. Open it is 1.55 tall; the fold is at y = 0 on the front surface
  const H = 1.5, HH = H + .05, W = H * 390 / 844 + .05, HF = HH / 2, D = .05, RAD = .11;
  const shape = (w, h, r, q) => { const s = new T.Shape(), x = w / 2; s.moveTo(-x + q, 0); s.lineTo(x - q, 0); s.absarc(x - q, q, q, -PI / 2, 0); s.lineTo(x, h - r); s.absarc(x - r, h - r, r, 0, PI / 2); s.lineTo(-x + r, h); s.absarc(-x + r, h - r, r, PI / 2, PI); s.lineTo(-x, q); s.absarc(-x + q, q, q, PI, PI * 1.5); return s; }; // hinge side at y = 0, small corners there
  const plate = (w, h, r, q, u = null) => { const g = new T.ShapeGeometry(shape(w, h, r, q), 24); if (u) { const p = g.attributes.position, a = g.attributes.uv; for (let i = 0; i < p.count; i++) a.setXY(i, p.getX(i) / w + .5, u(p.getY(i) / h)); } return g; };
  const slab = (s, d, b) => { const g = new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 28 }); g.translate(0, 0, -d + b); return g; }; // front face at z = 0
  const metal = new T.MeshPhysicalMaterial({ color: "#bdbab5", metalness: 1, roughness: .25 }), black = new T.MeshPhysicalMaterial({ color: "#050506", roughness: .22, metalness: .1, clearcoat: 1 }), body = new T.MeshPhysicalMaterial({ color: CH[0].hue, roughness: .32, metalness: .15, clearcoat: .6, clearcoatRoughness: .3 });
  const scr = new T.MeshBasicMaterial({ color: "#fff", toneMapped: false }), shine = new T.MeshPhysicalMaterial({ color: "#000", roughness: .04, transparent: true, opacity: .05, clearcoat: 1, envMapIntensity: 1.5, blending: T.AdditiveBlending, depthWrite: false });
  const put = (o, g, m, x = 0, y = 0, z = 0) => { const a = new T.Mesh(g, m); a.position.set(x, y, z); o.add(a); return a; }, P = new T.Group(), up = new T.Group(), lo = new T.Group(), SW = H * 390 / 844 - .004, SHF = H / 2 - .002;
  P.position.z = 0; P.add(lo, up);
  const half = (g, dir) => { const k = new T.Group(); g.add(k); put(k, slab(shape(W, HF - .003, RAD, .016), D, .012), metal, 0, .003); put(k, plate(W - .014, HF - .012, RAD - .008, .008), black, 0, .004, .0007); const uv = dir > 0 ? v => .5 + v * .5 : v => .5 - v * .5; const sc = plate(SW, SHF, RAD - .028, .001, uv); if (dir < 0) { k.scale.y = -1; } put(k, sc, scr, 0, 0, .0016); put(k, sc, shine, 0, 0, .0026); const b = put(k, plate(W - .016, HF - .018, RAD - .009, .012), body, 0, .008, -D - .0007); b.material.side = T.DoubleSide; return k; };
  half(up, 1); half(lo, -1); [metal, black, scr, shine].forEach(m => { m.side = T.DoubleSide; });
  put(lo, new T.PlaneGeometry(W - .012, .03), new T.MeshBasicMaterial({ color: "#0a0a0c", side: T.DoubleSide }), 0, 0, -.004);
  const barrel = put(P, new T.CylinderGeometry(1, 1, W - .05, 40), metal); barrel.rotation.z = PI / 2; const caps = [-1, 1].map(s => { const c = put(P, new T.CylinderGeometry(1, 1, .012, 40), metal, s * (W / 2 - .018)); c.rotation.z = PI / 2; return c; });
  const btn = (g, h, x, y) => { const s = new T.Shape(); s.moveTo(-.008, -h / 2); s.lineTo(.008, -h / 2); s.lineTo(.008, h / 2); s.lineTo(-.008, h / 2); put(g, slab(s, .02, .003), metal, x, y, -D / 2 + .01); }; btn(up, .16, W / 2 + .003, .3); btn(up, .09, W / 2 + .003, .5);
  // cover: a dark outer screen with the logo, two lenses and a flash. It faces away when open and faces you when shut
  const cov = new T.Group(); cov.position.set(0, HF / 2 + .004, -D - .0014); cov.rotation.x = PI; up.add(cov);
  const CW = W - .062, CHH = HF - .07, rr = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s; };
  const cg = new T.ShapeGeometry(rr(CW, CHH, .078), 24); { const p = cg.attributes.position, a = cg.attributes.uv; for (let i = 0; i < p.count; i++) a.setXY(i, p.getX(i) / CW + .5, p.getY(i) / CHH + .5); }
  const face0 = new T.MeshBasicMaterial({ color: "#fff", toneMapped: false }), glass = new T.MeshPhysicalMaterial({ color: "#000", roughness: .06, transparent: true, opacity: .16, clearcoat: 1, envMapIntensity: 1.2, blending: T.AdditiveBlending, depthWrite: false }); face0.color.set("#0E1512"); put(cov, cg, face0, 0, 0, .0004); put(cov, cg, glass, 0, 0, .0014);
  const lens = (x, y) => { const g = new T.Group(), c = (r, d, m, z) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, d, 44), m); o.rotation.x = PI / 2; o.position.z = z; g.add(o); }; c(.052, .02, metal, 0); c(.044, .021, new T.MeshPhysicalMaterial({ color: "#07080b", roughness: .08, clearcoat: 1 }), .001); c(.021, .022, new T.MeshPhysicalMaterial({ color: "#16204a", roughness: .02, metalness: .5, clearcoat: 1 }), .002); g.position.set(x, y, .008); cov.add(g); };
  lens(-CW / 2 + .083, -CHH / 2 + .083); lens(-CW / 2 + .203, -CHH / 2 + .083); const fl = put(cov, new T.CylinderGeometry(.013, .013, .006, 20), new T.MeshBasicMaterial({ color: "#fff3d6" }), -CW / 2 + .285, -CHH / 2 + .083, .002); fl.rotation.x = PI / 2;
  const hold = new T.Group(); hold.add(P); S.add(hold);
  // soft shadow on the ground
  const sc0 = document.createElement("canvas"); sc0.width = 256; sc0.height = 64; { const x = sc0.getContext("2d"); x.scale(1, .25); const g = x.createRadialGradient(128, 128, 0, 128, 128, 126); g.addColorStop(0, "rgba(17,17,30,.42)"); g.addColorStop(.5, "rgba(17,17,30,.15)"); g.addColorStop(1, "rgba(17,17,30,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  const shade = new T.Mesh(new T.PlaneGeometry(1.25, .16), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc0), transparent: true, depthWrite: false, toneMapped: false })); S.add(shade);

  // ---- pictures
  const tex = [], MAXA = R.capabilities.getMaxAnisotropy(), asTex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = MAXA; R.initTexture(t); return t; }, pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  pic(cv.dataset.logo).then(im => { const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d"); x.fillStyle = "#0E1512"; x.fillRect(0, 0, 1024, 1024); const k = 1024 * CHH / CW; x.setTransform(1, 0, 0, CW / CHH, 0, 0); x.drawImage(im, 92, k / 2 - 470, 840, 840); x.setTransform(1, 0, 0, 1, 0, 0); face0.map = asTex(c); face0.color.set("#fff"); face0.needsUpdate = true; wake(); }).catch(() => {});
  const load = i => tex[i] || (tex[i] = pic(CH[i].src).then(im => { const c = document.createElement("canvas"); c.width = 780; c.height = 1688; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 780, 1688); x.fillStyle = "#050506"; x.beginPath(); x.arc(390, 55, 19, 0, PI * 2); x.fill(); x.font = "600 36px Geist, system-ui, sans-serif"; x.textBaseline = "middle"; x.textAlign = "center"; x.fillStyle = "#111113"; x.fillText("9:41", 118, 57); x.beginPath(); x.roundRect(632, 44, 58, 27, 8); x.fill(); x.beginPath(); x.roundRect(270, 1662, 240, 9, 5); x.fill(); const g = x.createLinearGradient(0, 818, 0, 870); g.addColorStop(0, "rgba(20,20,35,0)"); g.addColorStop(.42, "rgba(20,20,35,.05)"); g.addColorStop(.5, "rgba(20,20,35,.085)"); g.addColorStop(.58, "rgba(255,255,255,.25)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 818, 780, 52); return asTex(c); }));
  let shown = -1, ready = -1; const face = i => { if (i === shown) return; shown = i; load(i).then(t => { if (shown === i) { scr.map = t; scr.needsUpdate = true; ready = i; wake(); } }).catch(() => { ready = i; }); };

  // ---- where the phone is. k = 0 first screen, 1 to N the apps, N + 1 leaving
  const lay = story.querySelector(".lay"), row = story.querySelector(".chaps"), OPEN = .06, SHUT = PI * .985; let vw = 0, vh = 0, asp = 1, small = false, top = 0, box = 1;
  const mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ramp = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1));
  const pose = k => { if (small) return { x: 0, y: 0, s: Math.min(1.14, asp * 2 / W * .74), rx: .02, ry: -.34 }; const x = Math.min(asp * .47, .84); return k <= 0 ? { x: 0, y: -.45, s: .95, rx: -.1, ry: -.5 } : { x, y: k > N ? 1.9 : -.02, s: 1.0, rx: .05, ry: -.46 }; };
  const now = { x: 0, y: -.9, s: .9, rx: -.5, ry: -2.2, th: .9 }, tip = { x: 0, y: 0, tx: 0, ty: 0 }, spin = { a: 0, v: 0, on: false }, col = CH[0].hue.clone(); let k = 0, raf = 0, seen = true, last = 0, born = 0;
  // keeps it smooth: if frames are slow, draw fewer pixels, in steps, and stay there
  const steps = [2, 1.5, 1.15, .85]; let lvl = 0, slow = 0, count = 0;
  function pace(ms) { count++; if (ms < 400) slow += ms > 26 ? 1 : 0; if (count >= 16) { if (slow > 9 && lvl < steps.length - 1) { lvl++; R.setPixelRatio(Math.min(devicePixelRatio || 1, steps[lvl])); R.setSize(vw, vh, false); } count = slow = 0; } }
  function measure() { const w = cv.clientWidth, h = cv.clientHeight, sm = innerWidth < 901; if (w !== vw || h !== vh || sm !== small) { vw = w; vh = h; small = sm; asp = vw / vh; cam.aspect = asp; cam.updateProjectionMatrix(); R.setPixelRatio(Math.min(devicePixelRatio || 1, steps[lvl])); R.setSize(vw, vh, false); } top = story.getBoundingClientRect().top + scrollY; box = innerHeight; }
  const step = () => { if (small) return 1 + clamp(row.scrollLeft / Math.max(1, row.clientWidth), 0, N - 1); let i = 0; const y = scrollY + 1; for (; i < N; i++) if (y < CH[i].el.offsetTop + row.offsetTop + top) break; const o = n => CH[n].el.offsetTop + row.offsetTop, a = i === 0 ? 0 : o(i - 1), b = i < N ? o(i) : o(N - 1) + CH[N - 1].el.offsetHeight; return clamp(i + (scrollY - top - a) / Math.max(1, b - a), 0, N + 1); };
  const pills = [...story.querySelectorAll(".jump a")], jump = story.querySelector(".jump"); let hot = -1;
  function paint(t) {
    raf = 0; const gap = last ? t - last : 16, dt = Math.min(.09, gap / 1000 || .016); last = t; pace(gap); born += dt; k = step();
    const i = Math.floor(k), f = k - i, e = ramp(f, .1, .9), first = i === 0 && !small, A = pose(i), B = pose(i + 1), idx = clamp(Math.round(k) - 1, 0, N - 1);
    // how far it is folded: shut on the first screen, shut half way between two apps
    let shut = first ? 1 - ramp(f, .3, .86) : i > N - 1 ? 0 : ramp(f, .1, .44) * (1 - ramp(f, .56, .9)); const lift = small ? ramp(scrollY, 24, Math.max(120, lay.getBoundingClientRect().top + scrollY - 90)) : 1; if (small) shut = Math.max(shut, 1 - lift);
    if (idx !== shown || ready !== shown) shut = shown < 0 && born < .1 ? shut : 1; if (now.th > 2.5 || shown < 0) face(idx);
    const want = { x: mix(A.x, B.x, e), y: mix(A.y, B.y, e), s: mix(A.s, B.s, e), rx: mix(A.rx, B.rx, e), ry: mix(A.ry, B.ry, e), th: mix(OPEN, SHUT, shut) }; if (born < .55) want.th = OPEN + .5;
    const c = 1 - Math.exp(-dt * 9), ct = 1 - Math.exp(-dt * 7.5); for (const q in want) now[q] += (want[q] - now[q]) * (q === "th" ? ct : c);
    tip.x += (tip.tx - tip.x) * c; tip.y += (tip.ty - tip.y) * c; if (!spin.on) { spin.a += spin.v * dt; spin.v *= Math.exp(-dt * 2.6); const rest = Math.round(spin.a / (PI * 2)) * PI * 2; if (Math.abs(spin.v) < 2.2) spin.a += (rest - spin.a) * (1 - Math.exp(-dt * 4)); if (Math.abs(spin.v) < .05 && Math.abs(rest - spin.a) < .004) spin.a = spin.v = 0; }
    const cl = clamp((now.th - OPEN) / (SHUT - OPEN), 0, 1), q = ease(cl);
    up.rotation.x = now.th; lo.rotation.x = 0; P.position.y = HF / 2 * q; P.position.z = -D * q * .2; const rad = D * (.38 + .56 * now.th / PI), bz = -D / 2 * (1 - now.th / PI); [barrel, ...caps].forEach((m, n) => { m.scale.set(rad * (n ? 1.02 : 1), 1, rad * (n ? 1.02 : 1)); m.position.z = bz; });
    hold.position.set(now.x, now.y + (small ? (1 - lift) * .42 : 0), 0); hold.scale.setScalar(now.s * (1 + q * (small ? .1 : .14))); hold.rotation.set(now.rx + q * .04 - OPEN * .5 * (1 - q) + tip.y * .16, now.ry * (1 - q * .28) + tip.x * .26 + spin.a, .02);
    scr.color.setScalar(1 - q * .55); col.lerp(CH[idx].hue, 1 - Math.exp(-dt * 6)); body.color.copy(col);
    const bot = now.y + (small ? (1 - lift) * .42 : 0) - now.s * mix(HF, HF / 2, q) * 1.08; shade.position.set(now.x, bot - .035, -.2); shade.scale.set(now.s * (1 + q * .1), 1, 1); shade.material.opacity = i > N - 1 ? 1 - e : 1;
    const g = small ? lift : clamp(k, 0, 1) * clamp(N + .75 - k, 0, 1), a = CH[clamp(i - 1, 0, N - 1)].tint, b = CH[clamp(i, 0, N - 1)].tint; story.style.setProperty("--bgc", `rgb(${[0, 1, 2].map(n => Math.round(mix(mix(i < 1 ? CH[0].tint[n] : a[n], b[n], e), 251, i < 1 ? 0 : Math.sin(e * PI) * .8))).join(" ")} / ${g.toFixed(3)})`);
    story.style.setProperty("--hero", small ? (1 - lift).toFixed(3) : clamp(1 - k * 1.7, 0, 1).toFixed(3)); jump.classList.toggle("on", small || (k > .55 && k < N + .45));
    if (idx !== hot) { hot = idx; pills.forEach((p, n) => n === idx ? p.setAttribute("aria-current", "true") : p.removeAttribute("aria-current")); const p = pills[idx]; if (small && p) jump.scrollTo({ left: p.offsetLeft - (jump.clientWidth - p.offsetWidth) / 2, behavior: "smooth" }); }
    if (!small) CH.forEach((h, n) => h.el.style.setProperty("--o", clamp(1.75 - Math.abs(k - n - 1) * 4.3, 0, 1).toFixed(3))); else if (CH[0].el.style.getPropertyValue("--o")) CH.forEach(h => h.el.style.removeProperty("--o"));
    R.render(S, cam);
    const still = born > .7 && ["x", "y", "s", "rx", "ry", "th"].every(z => Math.abs(want[z] - now[z]) < .0008) && Math.abs(tip.tx - tip.x) + Math.abs(tip.ty - tip.y) < .002 && !spin.on && spin.a === 0 && spin.v === 0 && idx === shown && ready === shown && Math.abs(col.r - CH[idx].hue.r) + Math.abs(col.g - CH[idx].hue.g) < .004; if (!still && seen) wake(); else last = 0;
  }
  function wake() { if (!raf && seen) raf = requestAnimationFrame(paint); }
  addEventListener("scroll", wake, { passive: true }); row.addEventListener("scroll", wake, { passive: true }); addEventListener("resize", () => { measure(); wake(); });
  new IntersectionObserver(es => { seen = es[0].isIntersecting; wake(); }, { rootMargin: "80px" }).observe(story);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) addEventListener("pointermove", e => { if (!seen) return; tip.tx = e.clientX / innerWidth * 2 - 1; tip.ty = e.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });
  pills.forEach((p, n) => p.addEventListener("click", e => { if (!small) return; e.preventDefault(); row.scrollTo({ left: n * row.clientWidth, behavior: "smooth" }); }));
  const grab = story.querySelector(".grab"); let px = 0, pt = 0;
  grab.addEventListener("pointerdown", e => { spin.on = true; spin.v = 0; px = e.clientX; pt = e.timeStamp; grab.setPointerCapture(e.pointerId); grab.classList.add("on"); });
  grab.addEventListener("pointermove", e => { if (!spin.on) return; const d = (e.clientX - px) * .011, s = Math.max(8, e.timeStamp - pt) / 1000; spin.a += d; spin.v = clamp(mix(spin.v, d / s, .5), -16, 16); px = e.clientX; pt = e.timeStamp; wake(); });
  const drop = () => { spin.on = false; grab.classList.remove("on"); wake(); }; grab.addEventListener("pointerup", drop); grab.addEventListener("pointercancel", drop);
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); fail(); });
  measure(); wake(); root.classList.add("gl-on"); setTimeout(() => CH.forEach((_, i) => load(i).catch(() => {})), 1500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); wake(); }); addEventListener("load", () => { measure(); wake(); });
  window.__phone = { get k() { return k; }, get shown() { return shown; }, get busy() { return !!raf; }, get th() { return now.th; }, get level() { return lvl; } };
}

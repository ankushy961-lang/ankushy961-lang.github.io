/* The 3D phone on the home page. One model, six app screens. It draws only when something moves and stops when out of view.
   If 3D is not available, home-gl.js never adds the "gl" class (or this file removes it) and the page shows still phones instead. */
import * as T from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.180.0/three.module.min.js";
const root = document.documentElement, story = document.querySelector(".story"), cv = document.getElementById("cv");
const fail = () => { root.classList.remove("gl"); };
try { if (root.classList.contains("gl") && story && cv) start(); } catch (e) { fail(); }

function start() {
  const CH = [...story.querySelectorAll(".chap")].map(c => ({ el: c, src: c.dataset.app, hue: new T.Color(c.dataset.hue), tint: c.dataset.tint.split(",").map(Number) })), N = CH.length;
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  const S = new T.Scene(), FOV = 24, cam = new T.PerspectiveCamera(FOV, 1, .1, 50); cam.position.z = 1 / Math.tan(FOV * Math.PI / 360);
  // studio light: a dark room with bright soft panels, baked once into a reflection map
  const room = new T.Scene(), panel = (w, h, x, y, z, k, c = "#fff") => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  room.background = new T.Color("#8d9096"); panel(5, 9, -7, 2, 3, 9); panel(3, 9, 7, 1, 2, 7, "#fff4ea"); panel(9, 3, 0, 8, 1, 8); panel(7, 5, 0, 2, 9, 2.4); panel(6, 6, 0, -8, 0, .35); panel(3, 8, 4, 2, -8, 6); panel(3, 8, -5, 0, -8, 4, "#eaf1ff");
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(room, .035).texture; pm.dispose();
  const key = new T.DirectionalLight("#fff", 1.2); key.position.set(-2, 3, 4); S.add(key);

  // ---- model, in units where the phone is 1.5 tall
  const H = 1.5, W = H * 390 / 844 + .052, D = .075, rr = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const flat = (w, h, r) => { const g = new T.ShapeGeometry(rr(w, h, r), 24), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
  const slab = (w, h, r, d, b) => { const g = new T.ExtrudeGeometry(rr(w - b * 2, h - b * 2, r - b), { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 28 }); g.translate(0, 0, -(d - b * 2) / 2); return g; };
  const P = new T.Group(), metal = new T.MeshPhysicalMaterial({ color: "#b8b5b0", metalness: 1, roughness: .27 }), add = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); P.add(o); return o; };
  const HH = H + .052, RAD = .125; add(slab(W, HH, RAD, D, .014), metal);
  add(flat(W - .014, HH - .014, RAD - .007), new T.MeshPhysicalMaterial({ color: "#050506", roughness: .22, metalness: .1, clearcoat: 1 }), 0, 0, D / 2 + .0006);
  const scr = new T.MeshBasicMaterial({ color: "#fff", toneMapped: false }), SW = H * 390 / 844 - .004, SH = H - .004; add(flat(SW, SH, RAD - .03), scr, 0, 0, D / 2 + .0014);
  const gloss = add(flat(SW, SH, RAD - .03), new T.MeshPhysicalMaterial({ color: "#000", roughness: .04, metalness: 0, transparent: true, opacity: .055, clearcoat: 1, envMapIntensity: 1.5, blending: T.AdditiveBlending, depthWrite: false }), 0, 0, D / 2 + .0024);
  const back = new T.MeshPhysicalMaterial({ color: CH[0].hue, roughness: .34, metalness: .12, clearcoat: .55, clearcoatRoughness: .35 }), bk = add(flat(W - .016, HH - .016, RAD - .008), back, 0, 0, -D / 2 - .0006); bk.rotation.y = Math.PI;
  const isle = add(slab(.33, .34, .085, .03, .009), back, W / 2 - .2, HH / 2 - .205, -D / 2 - .009), lens = (x, y) => { const g = new T.Group(), c = (r, d, m, z) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, d, 44), m); o.rotation.x = Math.PI / 2; o.position.z = z; g.add(o); }; c(.066, .026, metal, 0); c(.056, .027, new T.MeshPhysicalMaterial({ color: "#07080b", roughness: .08, clearcoat: 1 }), -.001); c(.027, .028, new T.MeshPhysicalMaterial({ color: "#141a33", roughness: .02, metalness: .5, clearcoat: 1 }), -.002); g.position.set(isle.position.x + x, isle.position.y + y, -D / 2 - .033); P.add(g); };
  lens(.075, .078); lens(.075, -.078); lens(-.078, 0);
  const flash = add(new T.CylinderGeometry(.017, .017, .008, 24), new T.MeshStandardMaterial({ color: "#fff6dd", emissive: "#fff1cc", emissiveIntensity: .5 }), isle.position.x - .078, isle.position.y + .105, -D / 2 - .026); flash.rotation.x = Math.PI / 2;
  const btn = (h, x, y) => add(slab(.016, h, .008, .022, .003), metal, x, y, 0); btn(.17, W / 2 + .003, .28); btn(.1, -W / 2 - .003, .34); btn(.1, -W / 2 - .003, .21); btn(.055, -W / 2 - .003, .47);
  const mk = document.createElement("canvas"); mk.width = 512; mk.height = 256; const mx = mk.getContext("2d"); mx.font = "600 128px Geist, system-ui, sans-serif"; mx.textAlign = "center"; mx.textBaseline = "middle"; mx.fillStyle = "#fff"; mx.fillText("ay_", 256, 128);
  const mark = add(new T.PlaneGeometry(.34, .17), new T.MeshBasicMaterial({ map: new T.CanvasTexture(mk), transparent: true, opacity: .82, depthWrite: false }), 0, -.05, -D / 2 - .0016); mark.rotation.y = Math.PI;
  const hold = new T.Group(); hold.add(P); S.add(hold);

  // ---- screens: the app picture with a status bar, drawn once each
  const tex = [], MAXA = R.capabilities.getMaxAnisotropy(); let shown = -1;
  const load = i => tex[i] || (tex[i] = new Promise((ok, no) => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 780; c.height = 1688; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 780, 1688); x.fillStyle = "#050506"; x.beginPath(); x.roundRect(276, 24, 228, 64, 32); x.fill(); x.font = "600 36px Geist, system-ui, sans-serif"; x.textBaseline = "middle"; x.textAlign = "center"; x.fillStyle = "#111113"; x.fillText("9:41", 138, 57); x.beginPath(); x.roundRect(616, 44, 58, 27, 8); x.fill(); x.beginPath(); x.roundRect(260, 1664, 260, 9, 5); x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = MAXA; t.generateMipmaps = true; R.initTexture(t); ok(t); }; im.onerror = no; im.src = CH[i].src; }));
  const face = i => { if (i === shown) return; shown = i; back.color.copy(CH[i].hue); load(i).then(t => { if (shown === i) { scr.map = t; scr.needsUpdate = true; wake(); } }).catch(() => {}); };

  // ---- where the phone is for each step: 0 is the first screen, 1 to N are the businesses, N + 1 is on the way out
  let vw = 1, vh = 1, asp = 1, small = false, top = 0, box = 1, room2 = { y: .3, s: .6 };
  const pose = k => { if (small) return k <= 0 ? { x: 0, y: -.86, s: .86, rx: -.3, ry: -.42 } : { x: 0, y: k > N ? 1.7 : room2.y, s: room2.s, rx: .04, ry: -.4 }; const x = Math.min(asp * .47, .84); return k <= 0 ? { x: 0, y: -.93, s: 1.2, rx: -.34, ry: -.5 } : { x, y: k > N ? 1.9 : -.02, s: 1.0, rx: .05, ry: -.48 }; };
  const mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const now = { x: 0, y: -2.6, s: 1, rx: -.9, ry: -3.4 }, tip = { x: 0, y: 0, tx: 0, ty: 0 }, spin = { a: 0, v: 0, on: false }; let k = 0, raf = 0, seen = true, last = 0;
  function measure() { const w = cv.clientWidth, h = cv.clientHeight; if (w !== vw || h !== vh) { vw = w; vh = h; asp = vw / vh; small = vw < 901; cam.aspect = asp; cam.updateProjectionMatrix(); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(vw, vh, false); const free = vh - 330 - 14 - 76; room2 = { s: Math.min(.8, asp * 1.3, free / (HH * vh / 2) / 1.05), y: 1 - 2 * (76 + free / 2) / vh }; } top = story.getBoundingClientRect().top + scrollY; box = innerHeight; }
  const step = () => { const y = scrollY + box * .5; let i = 0; for (; i < N; i++) if (y < CH[i].el.offsetTop + top + box * .5) break; const a = i === 0 ? 0 : CH[i - 1].el.offsetTop, b = i < N ? CH[i].el.offsetTop : CH[N - 1].el.offsetTop + CH[N - 1].el.offsetHeight; return clamp(i + (scrollY - top - a) / Math.max(1, b - a), 0, N + 1); };
  const pills = [...story.querySelectorAll(".jump a")], jump = story.querySelector(".jump"); let hot = -1;
  function paint(t) {
    raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; k = step();
    const i = Math.floor(k), f = k - i, e = ease(clamp((f - .14) / .72, 0, 1)), A = pose(i), B = pose(i + 1), turns = i > N - 1 ? N : i + e, ang = Math.PI * 2 * turns;
    const want = { x: mix(A.x, B.x, e), y: mix(A.y, B.y, e), s: mix(A.s, B.s, e) - Math.sin(e * Math.PI) * .07, rx: mix(A.rx, B.rx, e), ry: mix(A.ry, B.ry, e) + ang };
    const c = 1 - Math.exp(-dt * 9); for (const q in want) now[q] += (want[q] - now[q]) * c;
    tip.x += (tip.tx - tip.x) * c; tip.y += (tip.ty - tip.y) * c; if (!spin.on) { spin.a += spin.v * dt; spin.v *= Math.exp(-dt * 2.6); const rest = Math.round(spin.a / (Math.PI * 2)) * Math.PI * 2; if (Math.abs(spin.v) < 2.2) spin.a += (rest - spin.a) * (1 - Math.exp(-dt * 4)); if (Math.abs(spin.v) < .05 && Math.abs(rest - spin.a) < .004) spin.a = spin.v = 0; }
    hold.position.set(now.x, now.y, 0); hold.scale.setScalar(now.s); P.rotation.set(now.rx + tip.y * .16, now.ry + tip.x * .26 + spin.a, .03);
    // the app changes while the back is facing you
    const lap = (now.ry + .45) / (Math.PI * 2); face(clamp(Math.round(lap) - 1, 0, N - 1) * (lap >= .5 ? 1 : 0));
    const near = clamp(Math.round(k) - 1, 0, N - 1), g = clamp(k, 0, 1) * clamp(N + .75 - k, 0, 1), a = CH[clamp(i - 1, 0, N - 1)].tint, b = CH[clamp(i, 0, N - 1)].tint; story.style.setProperty("--bgc", `rgb(${[0, 1, 2].map(n => Math.round(mix(i < 1 ? CH[0].tint[n] : a[n], b[n], e))).join(" ")} / ${g.toFixed(3)})`);
    story.style.setProperty("--hero", clamp(1 - k * 1.7, 0, 1).toFixed(3));
    jump.classList.toggle("on", k > .55 && k < N + .45); if (near !== hot) { hot = near; pills.forEach((p, n) => n === near ? p.setAttribute("aria-current", "true") : p.removeAttribute("aria-current")); const p = pills[near]; if (small && p) jump.scrollTo({ left: p.offsetLeft - (jump.clientWidth - p.offsetWidth) / 2, behavior: "smooth" }); }
    CH.forEach((q, n) => { const d = k - (n + 1); q.el.style.setProperty("--o", clamp(small ? 1.95 - Math.abs(d) * 6 : 1.75 - Math.abs(d) * 4.3, 0, 1).toFixed(3)); });
    R.render(S, cam);
    const still = ["x", "y", "s", "rx", "ry"].every(q => Math.abs(want[q] - now[q]) < .0006) && Math.abs(tip.tx - tip.x) + Math.abs(tip.ty - tip.y) < .002 && !spin.on && spin.a === 0 && spin.v === 0; if (!still && seen) wake(); else last = 0;
  }
  function wake() { if (!raf && seen) raf = requestAnimationFrame(paint); }
  addEventListener("scroll", wake, { passive: true }); addEventListener("resize", () => { measure(); wake(); });
  new IntersectionObserver(es => { seen = es[0].isIntersecting; wake(); }, { rootMargin: "80px" }).observe(story);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) addEventListener("pointermove", e => { if (!seen) return; tip.tx = e.clientX / innerWidth * 2 - 1; tip.ty = e.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });
  const grab = story.querySelector(".grab"); let px = 0, pt = 0;
  grab.addEventListener("pointerdown", e => { spin.on = true; spin.v = 0; px = e.clientX; pt = e.timeStamp; grab.setPointerCapture(e.pointerId); grab.classList.add("on"); });
  grab.addEventListener("pointermove", e => { if (!spin.on) return; const d = (e.clientX - px) * .011, s = Math.max(8, e.timeStamp - pt) / 1000; spin.a += d; spin.v = clamp(mix(spin.v, d / s, .5), -16, 16); px = e.clientX; pt = e.timeStamp; wake(); });
  const drop = () => { spin.on = false; grab.classList.remove("on"); wake(); }; grab.addEventListener("pointerup", drop); grab.addEventListener("pointercancel", drop);
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); fail(); });
  measure(); face(0); wake(); root.classList.add("gl-on"); setTimeout(() => CH.forEach((_, i) => load(i).catch(() => {})), 1200);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); wake(); }); addEventListener("load", () => { measure(); wake(); }); window.__phone = { get k() { return k; }, get shown() { return shown; }, get busy() { return !!raf; } };
}

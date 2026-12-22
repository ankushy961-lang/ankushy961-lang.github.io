/* The closing scene: light dust gathers into the logo above still water. A few thousand points, one tiny shader, no library.
   It is made when the visitor comes near and it draws only while it is on screen. */
(() => {
  const cv = document.querySelector(".dust"); if (!cv || !window.WebGL2RenderingContext) return; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let made = false; const make = () => { if (made) return; made = true; const i = new Image(); i.src = cv.dataset.logo; i.decode().then(() => start(i)).catch(() => cv.remove()); };
  // prepared once the phone is ready, so nothing has to be prepared in the middle of a scroll
  addEventListener("phone-ready", make, { once: true }); new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { ob.disconnect(); make(); } }, { rootMargin: "500px" }).observe(cv);
  async function start(img) {
    const gl = cv.getContext("webgl2", { alpha: true, antialias: false, depth: false, premultipliedAlpha: true }); if (!gl) return cv.remove();
    // where the logo is lit, a grain of dust belongs
    const W = 240, H = Math.round(W * img.height / img.width), c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, on = []; let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let i = 0; i < W * H; i++) if (d[i * 4 + 2] > 120) { on.push(i); const a = i % W, b = i / W | 0; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } if (!on.length) return cv.remove();
    const N = innerWidth < 901 ? 7000 : 17000, f = new Float32Array(N * 9), s = 1 / (y1 - y0), R = Math.random;
    for (let i = 0; i < N; i++) { const p = on[R() * on.length | 0], free = i % 9 === 0; f.set([((p % W) + R() - (x0 + x1) / 2) * s, -(((p / W) | 0) + R() - (y0 + y1) / 2) * s, (R() - .5) * .16, d[p * 4] / 255, d[p * 4 + 1] / 255, d[p * 4 + 2] / 255, R(), R(), free ? 1 : 0], i * 9); }
    const sh = (t, q) => { const o = gl.createShader(t); gl.shaderSource(o, q); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 c;layout(location=2) in vec3 r;uniform float t,g,a,px,flip;uniform vec2 tilt;out vec4 v;
void main(){float k=r.x*6.283,e=smoothstep(0.,1.,clamp(g*1.7-r.y*.7,0.,1.))*(1.-r.z);
vec3 far=vec3(cos(k+t*.05*(r.y+.3))*a*(.25+r.y*.95),sin(k*3.+t*.07)*.5+(r.x-.5)*.5,sin(k)*.6);
vec3 q=p*.86+vec3(sin(t*.9+k*5.),cos(t*.8+k*7.),0.)*.005;float s=sin(tilt.x),o=cos(tilt.x);q=vec3(q.x*o+q.z*s,q.y,q.z*o-q.x*s);q.y+=q.z*tilt.y;
float m=e*(1.-e)*4.;vec3 z=mix(far,q,e)+vec3(sin(e*5.+k),cos(e*4.+k),0.)*m*.22;z.y+=.24;
float l=1.;if(flip>.5){float h=z.y+.4;z.y=-.4-h*.62;z.x+=sin(z.y*46.+t*1.6)*.012*(1.+h*2.)+sin(z.y*17.-t)*.01;l=.5*(1.-smoothstep(0.,1.15,h));}else l=smoothstep(-.42,-.34,z.y);
float w=1./(1.-z.z*.25);gl_Position=vec4(z.x*w/a,z.y,0.,1.);gl_PointSize=px*(1.9+r.y*r.y*r.y*4.2)*w*(1.+m*.5);
float tw=.72+.28*sin(t*(.8+r.x*2.)+k*9.);v=vec4(mix(vec3(.55,.68,1.),c*1.12,.3+.7*e),l*tw*mix(.42,.92,e));}`));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision mediump float;in vec4 v;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float q=(smoothstep(1.,.35,d)*.44+smoothstep(.5,0.,d)*.42)*v.a;o=vec4(v.rgb*q,q*.6);}`));
    gl.linkProgram(pr); const bg = gl.getExtension("KHR_parallel_shader_compile"); for (let i = 0; bg && i < 300 && !gl.getProgramParameter(pr, bg.COMPLETION_STATUS_KHR); i++) await new Promise(r => setTimeout(r, 16));
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return cv.remove(); gl.useProgram(pr); const U = {}; ["t", "g", "a", "px", "flip", "tilt"].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); [0, 1, 2].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
    let w = 0, h = 0, seen = false, raf = 0, last = 0, t = 0, g = calm ? 1 : 0, tx = 0, ty = 0, ax = 0, ay = 0;
    const size = () => { const r = Math.min(devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(U.a, w / h); gl.uniform1f(U.px, r * Math.max(.85, h / 380)); };
    const draw = now => { raf = 0; const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; t += dt; g = Math.min(1, g + dt / 2.6); ax += (tx - ax) * dt * 4; ay += (ty - ay) * dt * 4; gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.t, t); gl.uniform1f(U.g, g); gl.uniform2f(U.tilt, ax + (calm ? 0 : Math.sin(t * .35) * .22), ay); for (const k of [1, 0]) { gl.uniform1f(U.flip, k); gl.drawArrays(gl.POINTS, 0, N); } if (seen && !calm) raf = requestAnimationFrame(draw); };
    cv.addEventListener("pointerdown", () => { if (!calm && g > .9) { g = 0; go(); } });
    const go = () => { if (!raf && seen) { last = 0; raf = requestAnimationFrame(draw); } }; size(); draw(0); cancelAnimationFrame(raf); raf = 0; g = calm ? 1 : 0; addEventListener("resize", () => { if (cv.clientWidth !== w || cv.clientHeight !== h) { size(); go(); } });
    new IntersectionObserver(es => { seen = es[0].isIntersecting; go(); }, { threshold: .15 }).observe(cv); cv.addEventListener("webglcontextlost", () => cv.remove());
    if (!calm) cv.parentElement.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const b = cv.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - .5) * 1.3; ty = ((e.clientY - b.top) / b.height - .5) * -.5; }, { passive: true });
  }
})();

/**
 * Gives a still picture real depth. Each `[data-deep]` holds an <img> and a <canvas>; `data-map` is a small picture whose
 * red says how near each part is, green how much it stirs in the wind, and blue where the sky is.
 * The view shifts with the pointer, or with the scroll on a phone. The <img> stays if anything here fails.
 */
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `precision highp float;
uniform sampler2D pic, map; uniform vec4 box; uniform vec2 size, view; uniform float t, wind, ratio, focus; uniform vec3 lamp, drift; uniform float trim;
float near(vec2 q){ return texture2D(map, q).r; }
void main(){
  vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 q = (at - box.xy) / box.zw;
  q = (q - .5) * trim + .5;
  // Walk from the nearest layer to the furthest until the picture is met.
  float l = 1., step = 1. / 28., last = 0.; vec2 s = q; float d = near(s + view * (1. - focus));
  for (int i = 0; i < 28; i++) {
    s = q + view * (l - focus); d = near(s);
    if (d >= l) break;
    last = l - d; l -= step;
  }
  float over = d - l, mix_ = over / max(over + last, 1e-4);
  s = q + view * (l + step * mix_ - focus);
  vec3 m = texture2D(map, s).rgb;
  if (wind > 0.) {
    float gust = .55 + .45 * sin(t * .37 + s.x * 2.1);
    vec2 sway = vec2(sin(t * 1.15 + s.y * 9. + s.x * 5.) + .5 * sin(t * 2.3 + s.y * 23. + s.x * 17.), .45 * sin(t * 1.5 + s.x * 13. + s.y * 7.));
    s += sway * m.g * gust * vec2(.0021, .0021 * ratio) * wind;
  }
  vec3 c = texture2D(pic, s).rgb;
  if (wind > 0. && m.b > .02) {
    // Clouds: two slow drifts, each fading out as the other fades in, so the sky never jumps.
    float a = fract(t / drift.z), b = fract(a + .5); vec2 way = drift.xy;
    vec3 one = texture2D(pic, s - way * (a - .5)).rgb, two = texture2D(pic, s - way * (b - .5)).rgb;
    float ka = texture2D(map, s - way * (a - .5)).b, kb = texture2D(map, s - way * (b - .5)).b;
    float w = abs(a * 2. - 1.); one = mix(c, one, smoothstep(.6, 1., ka)); two = mix(c, two, smoothstep(.6, 1., kb));
    c = mix(c, mix(one, two, w), m.b);
  }
  if (lamp.z > 0.) {
    float r = length((s - lamp.xy) * vec2(1., 1. / ratio)) / lamp.z, f = .85 + .1 * sin(t * 7.3) * sin(t * 3.1) + .05 * sin(t * 13.);
    c += vec3(1., .62, .24) * f * (.75 * exp(-r * r * 9.) + .2 * exp(-r * r * 1.4));
  }
  gl_FragColor = vec4(c, 1.);
}`;

const fetchPic = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

async function deepen(el: HTMLElement) {
  const img = el.querySelector('img')!;
  const canvas = el.querySelector('canvas')!;
  const [map] = await Promise.all([fetchPic(el.dataset.map!), img.complete ? null : new Promise((r) => img.addEventListener('load', r, { once: true }))]);
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return;
  const prog = gl.createProgram()!;
  for (const [kind, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(kind)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  [img, map].forEach((pic, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
  });
  const at = (n: string) => gl.getUniformLocation(prog, n);
  const u = { box: at('box'), size: at('size'), view: at('view'), t: at('t') };
  const num = (k: string, d: number) => Number(el.dataset[k] ?? d);
  const reach = num('reach', 0.03), wind = num('wind', 0), ratio = img.naturalWidth / img.naturalHeight;
  gl.uniform1i(at('pic'), 0); gl.uniform1i(at('map'), 1);
  gl.uniform1f(at('wind'), wind); gl.uniform1f(at('ratio'), ratio); gl.uniform1f(at('focus'), num('focus', 0.35));
  gl.uniform1f(at('trim'), num('trim', 0.955));
  gl.uniform3fv(at('drift'), (el.dataset.drift ?? '0.05,-0.012,46').split(',').map(Number));
  gl.uniform3fv(at('lamp'), (el.dataset.lamp ?? '0,0,0').split(',').map(Number));

  let want = [0, 0], have = [0, 0], running = false, lost = false, slow = 0, scale = 1, before = 0;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (mouse) addEventListener('pointermove', (e) => { want = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; }, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; el.classList.remove('deep'); });
  const draw = (now: number) => {
    if (!running || lost) return;
    // If the device can't keep up, draw fewer dots rather than dropping frames.
    const gap = now - before; before = now;
    if (gap > 34 && gap < 400) { if (++slow > 40 && scale > 0.5) { scale -= 0.2; slow = 0; } } else slow = Math.max(0, slow - 1);
    const c = canvas.getBoundingClientRect(), r = img.getBoundingClientRect();
    if (c.width && r.width) {
      const k = Math.min(devicePixelRatio, 1.6, 2000 / c.width) * scale;
      // Rooms scale as you walk in, so measure the canvas itself, not the screen.
      const grown = c.width / canvas.offsetWidth, w = Math.round(canvas.offsetWidth * k), h = Math.round(canvas.offsetHeight * k);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      if (!mouse) { const mid = (c.top + c.height / 2) / innerHeight; want = [Math.sin(now / 5200) * 0.75, wind ? Math.cos(now / 6900) * 0.4 : (mid - 0.5) * 1.6]; }
      have = have.map((v, i) => v + (want[i] - v) * 0.055);
      const j = k / grown;
      gl.uniform2f(u.size, w, h);
      gl.uniform4f(u.box, (r.left - c.left) * j, (r.top - c.top) * j, r.width * j, r.height * j);
      gl.uniform2f(u.view, have[0] * reach, have[1] * reach * ratio * 0.6);
      gl.uniform1f(u.t, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      el.classList.add('deep');
    }
    requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => {
    const was = running; running = e.isIntersecting && !document.hidden;
    if (running && !was) { before = performance.now(); requestAnimationFrame(draw); }
  }, { rootMargin: '10%' }).observe(el);
  document.addEventListener('visibilitychange', () => {
    const r = el.getBoundingClientRect(), was = running;
    running = !document.hidden && r.bottom > 0 && r.top < innerHeight;
    if (running && !was) requestAnimationFrame(draw);
  });
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const soon = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) { soon.unobserve(e.target); deepen(e.target as HTMLElement).catch(() => {}); }
  }, { rootMargin: '120%' });
  document.querySelectorAll('[data-deep]').forEach((el) => soon.observe(el));
}

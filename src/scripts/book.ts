/**
 * The brochure as a real magazine. Scrolling opens the cover and turns the first pages; a tap or a sideways drag turns
 * them by hand. Each sheet is a bent surface, so paper curls, shades and casts a shadow as it goes over.
 * On a wide screen the book lies open, two pages at a time. On a phone one page fills the width, spine at the left.
 */
const VERT = `#version 300 es
precision highp float;
in vec2 at; out vec2 uv; out vec3 n; out vec3 pos;
uniform float turn, stiff, tall, lay, sheet; uniform vec2 screen, mid, tilt; uniform float width, slide, reach;
const float PI = 3.14159265;
float ease(float v){ v = clamp(v, 0., 1.); return v * v * (3. - 2. * v); }
void main(){
  uv = at;
  vec3 p;
  if (sheet > .5) {
    // The free edge leads and the spine follows; the lower corner is a little ahead, as under a thumb.
    float t = turn + (at.y - .5) * .13 * (1. - stiff) * sin(PI * turn), lag = mix(.62, .1, stiff), x = 0., z = 0.;
    for (int i = 0; i < 28; i++) {
      float s = (float(i) + .5) / 28. * at.x, bend = PI * ease(t * (1. + lag) - lag * (1. - s));
      x += cos(bend); z += sin(bend);
    }
    float bend = PI * ease(t * (1. + lag) - lag * (1. - at.x));
    p = vec3(x, 0., z) * at.x / 28.;
    n = vec3(-sin(bend), 0., cos(bend));
  } else { p = vec3(at.x, 0., 0.); n = vec3(0., 0., 1.); }
  p.y = (.5 - at.y) * tall * reach; p.z += lay;
  pos = p;
  p.x += slide;
  float a = tilt.y, b = tilt.x;
  p = vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a));
  p = vec3(p.x, p.y * cos(b) - p.z * sin(b), p.y * sin(b) + p.z * cos(b));
  float far = 4.2, k = far / (far - p.z);
  vec2 px = mid + vec2(p.x, -p.y) * width * k;
  gl_Position = vec4((px / screen * 2. - 1.) * vec2(1., -1.), -p.z * .1, 1.) ;
}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; in vec3 n; in vec3 pos; out vec4 ink;
uniform sampler2D front, back; uniform float sheet, tall, over, lift, soft; uniform vec4 shade;
void main(){
  if (soft > 0.) {
    // The shadow the book leaves on the table.
    vec2 q = vec2(pos.x, pos.y), lo = vec2(shade.x, -tall * .5), hi = vec2(shade.y, tall * .5);
    vec2 d = max(lo - q, q - hi); float r = length(max(d, 0.)) + min(max(d.x, d.y), 0.);
    ink = vec4(0., 0., 0., shade.z * (1. - smoothstep(-.12, soft, r))); return;
  }
  bool face = sheet < .5 || gl_FrontFacing;
  vec4 c = face ? texture(front, uv) : texture(back, vec2(1. - uv.x, uv.y));
  vec3 m = normalize(face ? n : -n), sun = normalize(vec3(-.35, .3, 1.));
  float light = .42 + .58 * max(dot(m, sun), 0.) / sun.z;
  // Paper dips into the spine, and glossy stock catches the light where it bends.
  light *= 1. - .34 * exp(-uv.x * 15.) - .1 * exp(-uv.x * 70.);
  float gloss = pow(max(dot(m, normalize(sun + vec3(.25, .1, 1.))), 0.), 42.) * .16 * smoothstep(.02, .3, 1. - m.z);
  if (over != 0.) {
    float side = pos.x / over;
    if (side > -.02) light *= 1. - .5 * lift * (1. - smoothstep(.55, 1.25, side)) * smoothstep(-.02, .1, side);
  }
  ink = vec4(c.rgb * min(light, 1.08) + gloss, 1.);
}`;

type Paper = HTMLImageElement | HTMLCanvasElement;
const fetchPic = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Plain paper: the inside of a cover, the back of a page, or the last page with its few words. */
function paper(colour: string, logo?: HTMLImageElement, words = '') {
  const c = document.createElement('canvas');
  c.width = 1000; c.height = 1414;
  const g = c.getContext('2d')!;
  g.fillStyle = colour; g.fillRect(0, 0, 1000, 1414);
  if (logo) {
    g.strokeStyle = '#b58a37'; g.lineWidth = 2; g.strokeRect(56, 56, 888, 1302);
    g.drawImage(logo, 330, words ? 470 : 632, 340, 148);
  }
  if (words) {
    g.fillStyle = '#fff3dc'; g.textAlign = 'center'; g.font = 'italic 300 104px Newsreader, Georgia, serif';
    g.fillText(words, 500, 790);
    g.fillStyle = '#e6b960'; g.fillRect(455, 850, 90, 4);
    g.strokeStyle = '#e6b960'; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(500, 910); g.lineTo(500, 982); g.moveTo(470, 953); g.lineTo(500, 983); g.lineTo(530, 953);
    g.moveTo(446, 970); g.lineTo(446, 1016); g.lineTo(554, 1016); g.lineTo(554, 970); g.stroke();
  }
  return c;
}

export async function startBook(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>('[data-place]')!;
  const canvas = root.querySelector('canvas')!;
  const [back, next] = root.querySelectorAll<HTMLButtonElement>('[data-turn]');
  const get = root.querySelector<HTMLAnchorElement>('a[download]')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 900px)');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) throw new Error('No WebGL');
  const [logo, ...pages] = await Promise.all([root.dataset.logo!, ...root.dataset.pages!.split(' ')].map(fetchPic));
  await document.fonts.load('italic 300 104px Newsreader').catch(() => null);

  const prog = gl.createProgram()!;
  for (const [kind, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(kind)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'shader');
  gl.useProgram(prog);
  const NX = 48, NY = 10, grid: number[] = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const [a, b, c, d] = [i / NX, (i + 1) / NX, j / NY, (j + 1) / NY];
    grid.push(a, d, b, d, b, c, a, d, b, c, a, c);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
  const spot = gl.getAttribLocation(prog, 'at');
  gl.enableVertexAttribArray(spot); gl.vertexAttribPointer(spot, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['turn', 'stiff', 'tall', 'lay', 'sheet', 'screen', 'mid', 'tilt', 'width', 'slide', 'front', 'back', 'over', 'lift', 'soft', 'shade', 'reach'].map((k) => [k, gl.getUniformLocation(prog, k)]));
  gl.uniform1i(u.front, 0); gl.uniform1i(u.back, 1);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  const print = (pic: Paper) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  };
  const inks = pages.map(print), inside = print(paper('#172a23', logo)), blank = print(paper('#f5ecdc')), last = print(paper('#0c2230', logo, 'Yours to keep'));

  // Which page is printed on which side of which sheet.
  const dark = root.classList.contains('night');
  let sheets: [WebGLTexture, WebGLTexture][] = [], one = false;
  const bind = () => {
    one = narrow.matches;
    if (one) sheets = inks.map((t, i) => [t, i ? blank : inside]);
    else {
      const run = inks.length % 2 ? [inks[0], inside, ...inks.slice(1)] : inks;
      sheets = Array.from({ length: run.length / 2 }, (_, i) => [run[i * 2], run[i * 2 + 1]]);
    }
  };
  bind();

  // Scroll to page, with a rest on every spread so it can be looked at.
  const REST = 0.45;
  const span = () => sheets.length + (sheets.length + 1) * REST;
  const wanted = () => {
    const r = root.getBoundingClientRect();
    let v = clamp(-r.top / (r.height - innerHeight)) * span();
    for (let i = 0; i < sheets.length; i++) {
      if (v <= REST) return i;
      v -= REST;
      if (v < 1) return i + v;
      v -= 1;
    }
    return sheets.length;
  };
  const goTo = (k: number) => {
    if (calm) { want = have = k; ask(); return; }
    const r = root.getBoundingClientRect();
    held = k; clearTimeout(letGo); letGo = window.setTimeout(() => { held = null; ask(); }, 1400);
    scrollTo({ top: scrollY + r.top + ((k * (1 + REST) + REST / 2) / span()) * (r.height - innerHeight), behavior: 'smooth' });
    ask();
  };

  let want = calm ? (one ? 0 : 1) : wanted(), have = want, held: number | null = null, letGo = 0, near = false, waiting = false;
  let lean = [0, 0], leaning = [0, 0];
  const quad = (k: Record<string, number>) => { for (const n in k) gl.uniform1f(u[n], k[n]); gl.drawArrays(gl.TRIANGLES, 0, NX * NY * 6); };
  const put = (a: WebGLTexture, b: WebGLTexture) => { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); };
  const draw = () => {
    waiting = false;
    if (!near) return;
    if (!calm) want = held ?? wanted();
    const gap = want - have;
    have = Math.abs(gap) < 0.0006 ? want : have + gap * 0.16;
    lean = lean.map((v, i) => v + (leaning[i] - v) * 0.08);
    const c = canvas.getBoundingClientRect(), b = box.getBoundingClientRect();
    const k = Math.min(devicePixelRatio, 2, 3400 / c.width), w = Math.round(c.width * k), h = Math.round(c.height * k);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const tall = 1.414, page = Math.min(b.width / (one ? 1 : 2.12), b.height / tall);
    // Closed, the cover sits in the middle; open, the spine does.
    const open = one ? 0 : clamp(have), eased = open * open * (3 - 2 * open);
    const slide = one ? 0 : -0.5 * (1 - eased);
    const midX = b.left - c.left + b.width / 2 - (one ? page / 2 : 0), midY = b.top - c.top + b.height / 2;
    gl.uniform2f(u.screen, c.width, c.height); gl.uniform2f(u.mid, midX, midY);
    gl.uniform1f(u.width, page); gl.uniform1f(u.tall, tall); gl.uniform1f(u.slide, slide);
    const shut = one ? 1 - clamp(have) : 1 - eased;
    gl.uniform2f(u.tilt, -0.1 + lean[1] * 0.05, -(one ? 0.12 : 0.24) * shut + lean[0] * 0.07);

    const n = sheets.length, going = Math.min(n - 1, Math.floor(have)), t = have - going;
    const turning = t > 0.001 && t < 0.999;
    const ease = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
    // Where the free edge of the turning sheet is, for the shadow beneath it.
    let edge = 0, high = 0;
    const stiff = (i: number) => (i === 0 ? 0.75 : 0);
    if (turning) { const lag = 0.62 + (0.1 - 0.62) * stiff(going); for (let i = 0; i < 28; i++) { const a = Math.PI * ease(t * (1 + lag) - lag * (1 - (i + 0.5) / 28)); edge += Math.cos(a) / 28; high += Math.sin(a) / 28; } }

    // The table shadow, first and without depth.
    gl.disable(gl.DEPTH_TEST);
    const leftmost = one || have <= 0 ? 0 : going > 0 || t >= 0.999 ? -1 : Math.min(0, edge);
    gl.uniform1f(u.over, 0); gl.uniform1f(u.soft, 0.3); gl.uniform1f(u.reach, 1.5);
    // Laid in tiles one page wide, so the soft edge has room on every side.
    for (const x of [-2, -1, 0, 1]) {
      gl.uniform1f(u.slide, slide + x); gl.uniform4f(u.shade, leftmost - x, 1 - x, dark ? 0.42 : 0.2, 0);
      quad({ sheet: 0, lay: -0.02, turn: 0, stiff: 0 });
    }
    gl.uniform1f(u.reach, 1);
    gl.enable(gl.DEPTH_TEST);

    gl.uniform1f(u.over, turning ? edge || 0.001 : 0); gl.uniform1f(u.lift, clamp(high * 1.6)); gl.uniform1f(u.soft, 0);
    // The last page, with a few sheets' thickness under it.
    put(blank, blank);
    for (let i = 3; i > 0; i--) { gl.uniform1f(u.slide, slide + i * 0.0035); quad({ sheet: 0, lay: -0.012 - i * 0.002, turn: 0, stiff: 0 }); }
    gl.uniform1f(u.slide, slide);
    put(last, last); quad({ sheet: 0, lay: -0.01, turn: 0, stiff: 0 });
    sheets.forEach(([a, b2], i) => {
      const v = clamp(have - i);
      if ((v >= 1 && i < going - 1) || (v <= 0 && i > going + 1)) return;
      put(a, b2);
      gl.uniform1f(u.over, turning && i !== going ? edge || 0.001 : 0);
      quad({ sheet: 1, turn: v, stiff: stiff(i), lay: v < 0.5 ? (n - i) * 0.0012 : i * 0.0012 });
    });
    canvas.classList.add('ready');
    const settled = Math.round(have);
    back.disabled = settled <= 0;
    next.setAttribute('aria-label', settled >= n ? 'Download the brochure' : 'Turn the page');
    root.classList.toggle('opened', have > 0.3);
    if (have !== want || lean.some((v, i) => Math.abs(v - leaning[i]) > 0.002)) ask();
  };
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };

  // By hand: a tap on either half, or a sideways drag that the page follows.
  let from: { x: number; at: number; moved: boolean } | null = null;
  let quiet = 0;
  const pad = back.parentElement!;
  pad.addEventListener('pointerdown', (e) => { if (e.button === 0) from = { x: e.clientX, at: Math.round(have), moved: false }; });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !calm) { leaning = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; if (near) ask(); }
    if (!from) return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) > 8) from.moved = true;
    if (from.moved) {
      clearTimeout(letGo);
      held = clamp(from.at - dx / (box.clientWidth * (one ? 0.9 : 0.7)), Math.max(0, from.at - 1), Math.min(sheets.length, from.at + 1));
      if (calm) want = held;
      ask();
    }
  }, { passive: true });
  const drop = () => {
    if (from?.moved && held !== null) { const way = held - from.at; goTo(from.at + (Math.abs(way) > 0.18 ? Math.sign(way) : 0)); }
    if (from?.moved) quiet = performance.now() + 80;
    from = null;
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  const tapped = () => performance.now() > quiet;
  back.addEventListener('click', () => { if (tapped()) goTo(Math.max(0, Math.round(have) - 1)); });
  next.addEventListener('click', () => { if (!tapped()) return; const k = Math.round(have); if (k >= sheets.length) get.click(); else goTo(k + 1); });

  narrow.addEventListener('change', () => { bind(); if (calm) want = have = one ? 0 : 1; ask(); });
  addEventListener('scroll', () => { if (near) ask(); }, { passive: true });
  addEventListener('resize', ask);
  canvas.addEventListener('webglcontextlost', () => { root.classList.remove('book'); canvas.classList.remove('ready'); });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) ask(); }, { rootMargin: '20% 0px' }).observe(root);
}

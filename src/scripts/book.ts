/**
 * A home's PDF as a real magazine. Scrolling opens the cover and turns the first pages; a tap or a sideways drag turns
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

/** What turns the book into the whole magazine (life.ts): its pages are loaded as they come near, and handed over when at rest. */
export interface Magazine {
  count: number;
  /** The page to open at. */
  start: number;
  tall: (one: boolean) => number;
  /** The picture of page `i`, with its words, or without them when they have yet to arrive. */
  page: (i: number, one: boolean, words: boolean) => string;
  /** Called on every frame: the spread lying still, or null while paper moves. */
  still: (k: number | null, at: { one: boolean; page: number; tall: number; x: number; y: number }) => void;
}

export async function startBook(root: HTMLElement, life?: Magazine) {
  const box = root.querySelector<HTMLElement>('[data-place]')!;
  const canvas = root.querySelector<HTMLCanvasElement>('canvas[data-paper]')!;
  const [back, next] = root.querySelectorAll<HTMLButtonElement>('[data-turn]');
  const get = root.querySelector<HTMLAnchorElement>('a[download]')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 900px)');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) throw new Error('No WebGL');
  const [logo, ...pages] = await Promise.all([root.dataset.logo!, ...(root.dataset.pages?.split(' ') ?? [])].map(fetchPic));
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

  // The magazine has too many pages to hold at once: they are printed as they come near and let go once they are far.
  const stock = new Map<string, { ink: WebGLTexture | null; i: number }>();
  const fetchInk = (i: number, words: boolean) => {
    const src = life!.page(i, one, words);
    let p = stock.get(src);
    if (!p) {
      stock.set(src, (p = { ink: null, i }));
      const mine = p;
      fetchPic(src).then((pic) => { if (stock.get(src) === mine) { mine.ink = print(pic); ask(); } }).catch(() => stock.delete(src));
    }
    return p.ink;
  };
  let shown = -1;
  const ink = (side: Side): WebGLTexture => {
    if (typeof side !== 'number') return side === 'inside' ? inside : blank;
    if (!life) return inks[side];
    const words = spreadOf(side) === shown;
    return fetchInk(side, words) ?? fetchInk(side, !words) ?? blank;
  };
  const letFar = () => {
    for (const [src, p] of stock) if (p.ink && Math.abs(spreadOf(p.i) - have) > 2.6) { gl.deleteTexture(p.ink); stock.delete(src); }
  };

  // Which page is printed on which side of which sheet.
  type Side = number | 'inside' | 'blank';
  const dark = root.classList.contains('night');
  const total = life?.count ?? pages.length;
  let sheets: [Side, Side][] = [], one = false;
  const spreadOf = (i: number) => (one ? i : Math.ceil(i / 2));
  const bind = () => {
    one = narrow.matches;
    const all = Array.from({ length: total }, (_, i): Side => i);
    // The magazine's own last page lies at the bottom; the short books end on a sheet of their own.
    if (one) sheets = (life ? all.slice(0, -1) : all).map((i) => [i, i ? 'blank' : 'inside']);
    else {
      const run = !life && total % 2 ? [all[0], 'inside' as Side, ...all.slice(1)] : all;
      sheets = Array.from({ length: Math.floor(run.length / 2) }, (_, i) => [run[i * 2], run[i * 2 + 1]]);
    }
  };
  bind();

  // Scroll to page, with a rest on every spread so it can be looked at.
  // The magazine's cover opens at the first touch of the scroll.
  const REST = life ? 0.55 : 0.45, FIRST = life ? 0.12 : REST;
  // A short book turns its first pages while its band crosses the screen; the rest are turned by hand.
  const turns = () => (life ? sheets.length : Math.min(3, sheets.length));
  const span = () => turns() * (1 + REST) + FIRST;
  const middle = (k: number) => (k ? FIRST + k * (1 + REST) - REST / 2 : life ? 0 : FIRST / 2) / span();
  const wanted = () => {
    const r = root.getBoundingClientRect();
    let v = clamp(life ? -r.top / (r.height - innerHeight) : 1.6 - (r.top + r.height / 2) / (innerHeight / 2)) * span();
    for (let i = 0; i < turns(); i++) {
      const rest = i ? REST : FIRST;
      if (v <= rest) return i;
      v -= rest;
      if (v < 1) return i + v;
      v -= 1;
    }
    return turns();
  };
  const goTo = (k: number) => {
    peel = 0;
    if (calm) { want = have = k; ask(); return; }
    // Once a short book has been turned by hand it stays at that page.
    if (!life) { held = k; ask(); return; }
    const r = root.getBoundingClientRect();
    held = k; clearTimeout(letGo); letGo = window.setTimeout(() => { held = null; ask(); }, 1400);
    scrollTo({ top: scrollY + r.top + middle(k) * (r.height - innerHeight), behavior: 'smooth' });
    ask();
  };

  if (life && !calm && life.start) {
    const r = root.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + middle(spreadOf(life.start)) * (r.height - innerHeight), behavior: 'instant' });
  }
  let want = calm ? (life ? spreadOf(life.start) : one ? 0 : 1) : wanted(), have = want, speed = 0, before = 0, slow = 0, scale = 1, held: number | null = null, letGo = 0, near = false, waiting = false, peel = 0, born = 0;
  let canvasPage = 1, landed = 0;
  let lean = [0, 0], leaning = [0, 0];
  const quad = (k: Record<string, number>) => { for (const n in k) gl.uniform1f(u[n], k[n]); gl.drawArrays(gl.TRIANGLES, 0, NX * NY * 6); };
  const put = (a: WebGLTexture, b: WebGLTexture) => { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); };
  const draw = () => {
    waiting = false;
    if (!near) return;
    if (!calm) { want = held ?? wanted(); if (held === null && Number.isInteger(want)) want = clamp(want + peel, 0, sheets.length); }
    // The magazine arrives: it comes up out of the dark and turns to face you.
    if (!born) born = performance.now();
    const come = !life || calm ? 1 : 1 - Math.pow(1 - clamp((performance.now() - born) / 1500), 4);
    const gap = want - have;
    if (life) {
      // A soft spring at the same pace on every screen: paper starts gently, swings over and comes to rest.
      const now = performance.now(), frame = speed ? Math.min(0.2, (now - before) / 1000) : 0.016, steps = Math.ceil(frame / 0.017), dt = frame / steps, pull = from?.moved ? 16 : 7.5;
      before = now;
      // A slow phone gets fewer dots, never a slower turn.
      if (frame > 0.04 && frame < 0.2 && ++slow > 12 && scale > 0.7) { scale -= 0.15; slow = 0; }
      for (let i = 0; i < steps; i++) { speed += ((want - have) * pull * pull - 2 * pull * speed) * dt; have = clamp(have + speed * dt, 0, sheets.length); }
      if (calm || (Math.abs(want - have) < 0.003 && Math.abs(speed) < 0.05)) { have = want; speed = 0; }
    } else have = Math.abs(gap) < 0.0006 ? want : have + gap * 0.16;
    lean = lean.map((v, i) => v + (leaning[i] - v) * 0.08);
    const c = canvas.getBoundingClientRect(), b = box.getBoundingClientRect();
    const k = Math.min(devicePixelRatio, 2, 3400 / c.width) * scale, w = Math.round(c.width * k), h = Math.round(c.height * k);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const tall = life?.tall(one) ?? 1.414, page = Math.min(b.width / (one ? 1 : life ? 2.02 : 2.12), b.height / tall);
    canvasPage = page;
    // Closed, the cover sits in the middle; open, the spine does.
    const open = one ? 0 : clamp(have), eased = open * open * (3 - 2 * open);
    const slide = one ? 0 : -0.5 * (1 - eased);
    const midX = b.left - c.left + b.width / 2 - (one ? page / 2 : 0), midY = b.top - c.top + b.height / 2;
    gl.uniform2f(u.screen, c.width, c.height); gl.uniform2f(u.mid, midX, midY + (1 - come) * 90);
    gl.uniform1f(u.width, page * (0.7 + 0.3 * come)); gl.uniform1f(u.tall, tall); gl.uniform1f(u.slide, slide);
    const shut = one ? 1 - clamp(have) : 1 - eased;
    if (life) {
      // Lying still it faces you squarely, so the living page can take its place without a jump.
      const off = have - Math.floor(have), lift = Math.sin(Math.PI * off);
      gl.uniform2f(u.tilt, -0.1 * lift - (1 - come) * 0.5, lean[0] * 0.05 * lift - (1 - come) * 1.1);
    } else gl.uniform2f(u.tilt, -0.1 + lean[1] * 0.05, -(one ? 0.12 : 0.24) * shut + lean[0] * 0.07);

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
    const end = life ? ink(total - 1) : last;
    put(end, end); quad({ sheet: 0, lay: -0.01, turn: 0, stiff: 0 });
    sheets.forEach(([a, b2], i) => {
      const v = clamp(have - i);
      if ((v >= 1 && i < going - 1) || (v <= 0 && i > going + 1)) return;
      put(ink(a), ink(b2));
      gl.uniform1f(u.over, turning && i !== going ? edge || 0.001 : 0);
      quad({ sheet: 1, turn: v, stiff: stiff(i), lay: v < 0.5 ? (n - i) * 0.0012 : i * 0.0012 });
    });
    canvas.classList.add('ready');
    const settled = Math.round(have);
    back.disabled = settled <= 0;
    if (life) {
      next.disabled = settled >= n;
      const rest = come > 0.999 && have === want && Number.isInteger(have) && !from?.moved ? have : null;
      if (rest !== null) landed = rest;
      if (rest !== null && rest !== shown) { shown = rest; letFar(); }
      life.still(rest, { one, page, tall, x: midX + slide * page, y: midY });
      // Have the pages on either side ready before they are asked for.
      if (rest !== null) for (let i = 0; i < total; i++) { const d = spreadOf(i) - rest; if (d === 0) fetchInk(i, true); else if (Math.abs(d) <= 1) fetchInk(i, false); }
    } else next.setAttribute('aria-label', settled >= n ? 'Download the PDF' : 'Turn the page');
    root.classList.toggle('opened', have > 0.3);
    if (come < 1 || have !== want || lean.some((v, i) => Math.abs(v - leaning[i]) > 0.002)) ask();
  };
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };

  // By hand: a tap on either half, or a sideways drag that the page follows.
  let from: { x: number; at: number; moved: boolean } | null = null;
  let quiet = 0;
  const pad = life ? box : back.parentElement!;
  pad.addEventListener('pointerdown', (e) => { if (e.button === 0) from = { x: e.clientX, at: Math.round(have), moved: false }; });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !calm) {
      // Near an outer edge the page lifts under the pointer.
      if (life && !from) { const r = box.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / canvasPage; const y = (e.clientY - r.top - r.height / 2) / canvasPage, on = y > 0.45 && y < 0.72; const lip = !Number.isInteger(wanted()) || !on ? 0 : have < 0.5 ? (x > 0.36 && x < 0.56 ? 0.1 : 0) : x > 0.86 && x < 1.06 ? 0.1 : x < -0.86 && x > -1.06 ? -0.1 : 0; if (lip !== peel) { peel = lip; ask(); } } leaning = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; if (near) ask(); }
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
    if (from?.moved) root.classList.add('handled');
    if (from?.moved && held !== null) { const way = held - from.at; goTo(from.at + (Math.abs(way) > 0.18 ? Math.sign(way) : 0)); }
    if (from?.moved) quiet = performance.now() + 80;
    from = null;
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  const tapped = () => performance.now() > quiet;
  for (const b of [back, next]) b.addEventListener('click', () => root.classList.add('handled'));
  back.addEventListener('click', () => { if (tapped()) goTo(Math.max(0, Math.round(have) - 1)); });
  next.addEventListener('click', () => { if (!tapped()) return; const k = Math.round(have); if (k >= sheets.length) { if (!life) get.click(); } else goTo(k + 1); });

  if (life) {
    // A tap on the paper itself turns it; links and buttons on the page keep their own taps.
    pad.addEventListener('dragstart', (e) => e.preventDefault());
    pad.addEventListener('click', (e) => { if (!tapped()) { e.preventDefault(); e.stopPropagation(); } }, true);
    pad.addEventListener('click', (e) => {
      if ((e.target as Element).closest('a, button')) return;
      const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, k = Math.round(have);
      goTo(clamp(k + (x < (one ? 0.3 : 0.5) && k > 0 ? -1 : 1), 0, sheets.length));
    });
    addEventListener('keydown', (e) => {
      const k = Math.round(held ?? have), to = { ArrowRight: k + 1, PageDown: k + 1, ' ': k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, PageUp: k - 1, ArrowUp: k - 1, Home: 0, End: sheets.length }[e.key];
      if (to === undefined || e.metaKey || e.ctrlKey || e.altKey || (e.key === ' ' && (e.target as Element).closest('a, button'))) return;
      e.preventDefault();
      goTo(clamp(to, 0, sheets.length));
    });
    // A page left in mid-air falls to the nearer side.
    let fall = 0, touching = false, asked = false;
    for (const kind of ['pointerdown', 'keydown', 'wheel']) addEventListener(kind, () => { asked = true; }, { passive: true, once: true });
    // Until it is touched, the cover breathes: its edge lifts now and then, to show that it opens.
    if (!calm) { const breath = setInterval(() => { if (asked || scrollY > 4) { clearInterval(breath); return; } peel = 0.085; ask(); setTimeout(() => { peel = 0; ask(); }, 620); }, 5200); }
    // With less motion asked for there is nothing to scroll: a turn of the wheel simply changes the page.
    let wheel = 0;
    if (calm) addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) < 8 || performance.now() < wheel) return; wheel = performance.now() + 500; goTo(clamp(Math.round(have) + Math.sign(e.deltaY), 0, sheets.length)); }, { passive: true });
    const settle = () => { clearTimeout(fall); fall = window.setTimeout(() => { if (!touching && !from && held === null && !Number.isInteger(wanted())) { const w = wanted(), on = w - Math.round(landed); goTo(Math.abs(on) < 1 && Math.abs(on) > 0.03 ? Math.round(landed) + Math.sign(on) : Math.round(w)); } }, 160); };
    addEventListener('touchstart', () => { touching = true; }, { passive: true });
    addEventListener('touchend', (e) => { touching = e.touches.length > 0; settle(); }, { passive: true });
    addEventListener('touchcancel', () => { touching = false; settle(); }, { passive: true });
    if (!calm) addEventListener('scroll', settle, { passive: true });
  }

  narrow.addEventListener('change', () => { shown = -1; held = null; bind(); if (calm) want = have = one || life ? 0 : 1; ask(); });
  addEventListener('scroll', () => { if (near) ask(); }, { passive: true });
  addEventListener('resize', ask);
  canvas.addEventListener('webglcontextlost', () => { root.classList.remove('book'); canvas.classList.remove('ready'); });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) ask(); }, { rootMargin: '20% 0px' }).observe(root);
  return { goTo, spreadOf };
}

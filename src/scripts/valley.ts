/**
 * The road from Bhuntar airport to Treetops, over the real shape of the Kullu valley (satellite height data).
 * The page's scroll drives the camera; the road lights up behind it. Without WebGL the still picture stays.
 */
interface Data { size: [number, number]; grid: [number, number]; stops: Record<'kullu' | 'bridge' | 'top', number>; road: number[][]; river: number[][]; lamps: number[][] }
type V = [number, number, number];

const land = `#version 300 es
uniform mat4 m; uniform vec3 eye; uniform vec2 size; uniform float tall; in vec2 uv; in float h; out vec2 q; out float d; out float e;
void main(){ vec3 p=vec3(uv.x*size.x,h*tall,uv.y*size.y); q=uv; d=distance(p,eye); vec2 b=min(uv,1.-uv); e=smoothstep(0.,.07,min(b.x,b.y)); gl_Position=m*vec4(p,1.); }`;
const haze = `const vec3 ember=vec3(.76,.47,.32), air=vec3(.17,.25,.33), night=vec3(.035,.085,.14);
vec3 sky(float e){ vec3 c=mix(ember,vec3(.36,.38,.42),smoothstep(.0,.13,e)); return mix(c,night,smoothstep(.08,.42,e)); }`;
const paint = `#version 300 es
precision highp float; uniform sampler2D tex; uniform vec2 size; uniform float far; in vec2 q; in float d; in float e; out vec4 o;
${haze}
float r(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y); }
void main(){ vec3 c=texture(tex,q).rgb; vec2 g=q*size; float k=n(g/70.)*.5+n(g/26.)*.32+n(g/11.)*.18;
 c*=mix(1.,.62+.76*k,smoothstep(26000.,5000.,d)); float f=1.-exp(-pow(d/far,1.7)); f=max(f,1.-e); o=vec4(mix(c,mix(air,ember,.32*smoothstep(.3,1.,f)*e),f),1.); }`;
const full = `#version 300 es
out vec2 s; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); s=p; gl_Position=vec4(p,.9999,1.); }`;
const above = `#version 300 es
precision highp float; uniform vec4 look; uniform vec2 lens; in vec2 s; out vec4 o; ${haze}
void main(){ float up=(s.y-lens.y)*look.x; float e=atan(up*look.z+look.y*1.,look.z-up*look.y); o=vec4(e<0.?mix(ember,air,smoothstep(0.,-.1,e)):sky(e),1.); }`;
const line = `#version 300 es
uniform mat4 m; uniform vec2 view; uniform float wide, lift; in vec3 a, b; in vec2 k; out float t; out float s;
void main(){ vec3 up=vec3(0.,lift,0.); vec4 p=m*vec4(a+up,1.), n=m*vec4(b+up,1.); vec2 v=(n.xy/n.w-p.xy/p.w)*view; v=length(v)<1e-4?vec2(1.,0.):normalize(v);
 t=k.x; s=k.y; p.xy+=vec2(-v.y,v.x)*k.y*wide/view*p.w; gl_Position=p; }`;
const ink = `#version 300 es
precision highp float; uniform vec4 tint; uniform float upto, soft; in float t; in float s; out vec4 o;
void main(){ if(t>upto) discard; float a=mix(smoothstep(1.,.7,abs(s)),pow(1.-abs(s),2.),soft); o=vec4(tint.rgb,1.)*tint.a*a; }`;
const spot = `#version 300 es
uniform mat4 m; uniform float px, lift; in vec4 a; out float s; void main(){ gl_Position=m*vec4(a.xyz+vec3(0.,lift,0.),1.); s=a.w; gl_PointSize=clamp(px/gl_Position.w,2.,26.)*(.6+.6*a.w); }`;
const lamp = `#version 300 es
precision highp float; in float s; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,0.,d); o=vec4(1.,.74,.36,1.)*(a*a*.55+smoothstep(.4,.1,d)*.9)*s; }`;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k);

export async function startValley(box: HTMLElement) {
  const canvas = box.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
  if (!gl) return;
  const from = box.dataset.valley!;
  const picture = new Image();
  picture.src = `${from}relief${innerWidth < 900 ? '-small' : ''}.webp`;
  const [data, raw] = await Promise.all([fetch(`${from}valley.json`).then((r) => r.json() as Promise<Data>), fetch(`${from}valley.bin`).then((r) => r.arrayBuffer()), picture.decode()]);
  const heights = new Int16Array(raw), [cols, rows] = data.grid, [w, d] = data.size, tall = 1.3;

  const program = (v: string, f: string, names: string[]) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    }
    names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    const at: Record<string, WebGLUniformLocation | null> = {};
    return { p, u: (n: string) => (at[n] ??= gl.getUniformLocation(p, n)) };
  };
  const shape = (parts: [Float32Array, number][], index?: Uint32Array) => {
    const vao = gl.createVertexArray()!; gl.bindVertexArray(vao);
    parts.forEach(([a, n], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); });
    if (index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); }
    return vao;
  };
  const ground = (u: number, v: number) => {
    const x = Math.min(cols - 1.001, Math.max(0, u * (cols - 1))), y = Math.min(rows - 1.001, Math.max(0, v * (rows - 1))), i = Math.floor(x), j = Math.floor(y), a = j * cols + i;
    return mix(mix(heights[a], heights[a + 1], x - i), mix(heights[a + cols], heights[a + cols + 1], x - i), y - j);
  };
  const at = (u: number, v: number): V => [u * w, ground(u, v) * tall, v * d];

  // The land
  const uv = new Float32Array(cols * rows * 2), hs = new Float32Array(cols * rows), index = new Uint32Array((cols - 1) * (rows - 1) * 6);
  for (let j = 0, k = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * cols + i; uv[a * 2] = i / (cols - 1); uv[a * 2 + 1] = j / (rows - 1); hs[a] = heights[a];
    if (i < cols - 1 && j < rows - 1) { index.set([a, a + cols, a + 1, a + 1, a + cols, a + cols + 1], k); k += 6; }
  }
  const terrain = shape([[uv, 2], [hs, 1]], index);
  const ribbon = (list: number[][]) => {
    const pts = list.map(([u, v]) => at(u, v)), n = pts.length, a = new Float32Array(n * 6), b = new Float32Array(n * 6), k = new Float32Array(n * 4);
    pts.forEach((p, i) => {
      const q = pts[i + 1] ?? p.map((c, j) => c * 2 - pts[i - 1][j]);
      for (const s of [0, 1]) { a.set(p, (i * 2 + s) * 3); b.set(q, (i * 2 + s) * 3); k.set([list[i][2], s ? 1 : -1], (i * 2 + s) * 2); }
    });
    return { vao: shape([[a, 3], [b, 3], [k, 2]]), n: n * 2, pts };
  };
  const road = ribbon(data.road), river = ribbon(data.river);
  const lights = shape([[new Float32Array(data.lamps.flatMap(([u, v, s]) => [...at(u, v), s])), 4]]);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const G = program(land, paint, ['uv', 'h']), S = program(full, above, []), L = program(line, ink, ['a', 'b', 'k']), P = program(spot, lamp, ['a']);
  const empty = gl.createVertexArray();

  const along = (t: number): V => {
    let i = data.road.findIndex((r) => r[2] >= t); if (i < 1) i = i < 0 ? data.road.length - 1 : 1;
    const a = data.road[i - 1], b = data.road[i], k = Math.min(1, Math.max(0, (t - a[2]) / (b[2] - a[2] || 1)));
    return road.pts[i - 1].map((c, j) => mix(c, road.pts[i][j], k)) as V;
  };
  // One view for each card: how far along the road, how far back, how steep, facing where (degrees from north), and how much of the whole valley is in it.
  const { kullu, bridge, top } = data.stops;
  const views = [[0, 25000, 33, 4, 1], [0, 8600, 21, -14, 0], [kullu, 8400, 20, 14, 0], [bridge, 7400, 27, 22, 0], [mix(top, 1, 0.1), 5200, 30, 48, 0], [1, 6400, 13, 8, 0]];
  const middle = along(kullu + 0.12);

  const cards = [...box.querySelectorAll<HTMLElement>('.leg')];
  const dot = box.querySelector<HTMLElement>('.traveller')!;
  const tags = [...box.querySelectorAll<HTMLElement>('.place')].map((el) => ({ el, p: along({ start: 0, kullu, bridge, home: 1 }[el.dataset.at!] ?? 0), home: el.dataset.at === 'home' }));
  let goal = 0, now = -1, going = false, W = 0, H = 0, dpr = 1;

  const read = () => {
    const mid = innerHeight / 2;
    goal = 0;
    cards.forEach((c, i) => {
      const { top: y, height } = c.getBoundingClientRect(), k = (mid - y) / height;
      if (k >= 0) goal = Math.min(cards.length - 1, i + Math.max(0, Math.min(1, k) - 0.5));
      if (i && k >= 0 && k < 0.5) goal = i - 0.5 + k;
    });
    const on = Math.round(goal);
    cards.forEach((c, i) => c.classList.toggle('on', i === on));
  };
  const draw = () => {
    const i = Math.min(views.length - 2, Math.floor(now)), f = now - i, k = ease(Math.min(1, Math.max(0, (f - 0.12) / 0.76)));
    const [t, back, pitch, face, whole] = views[i].map((v, j) => (j === 1 ? Math.exp(mix(Math.log(v), Math.log(views[i + 1][j]), k)) : mix(v, views[i + 1][j], k)));
    const phone = W / H < 1, dist = back * (phone ? 1.25 : 1), here = along(t);
    const look = here.map((c, j) => mix(c, middle[j], whole)) as V;
    const a = (face * Math.PI) / 180, b = (pitch * Math.PI) / 180;
    const eye: V = [look[0] - Math.sin(a) * Math.cos(b) * dist, look[1] + Math.sin(b) * dist, look[2] + Math.cos(a) * Math.cos(b) * dist];
    // stay clear of the ridges
    eye[1] = Math.max(eye[1], ground(eye[0] / w, eye[2] / d) * tall + 500);
    const z = [eye[0] - look[0], eye[1] - look[1], eye[2] - look[2]], zl = Math.hypot(z[0], z[1], z[2]); z.forEach((_, j) => (z[j] /= zl));
    const x = [z[2], 0, -z[0]], xl = Math.hypot(x[0], x[2]); x[0] /= xl; x[2] /= xl;
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    const e = (v: number[]) => -(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]);
    const lens = Math.tan((phone ? 25 : 19) * (Math.PI / 180)), fy = 1 / lens, fx = (fy * H) / W, near = 150, far = 90000;
    const sx = phone ? 0 : 0.3, sy = phone ? 0.3 : -0.04; // the place in question sits beside the words, or above them on a phone
    const A = (far + near) / (near - far), B = (2 * far * near) / (near - far);
    const col = (j: number, w0: boolean) => { const q = (v: number[]) => (w0 ? e(v) : v[j]); return [fx * q(x) - sx * q(z), fy * q(y) - sy * q(z), A * q(z) + (w0 ? B : 0), -q(z)]; };
    const m = new Float32Array([...col(0, false), ...col(1, false), ...col(2, false), ...col(3, true)]);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    gl.useProgram(S.p); gl.bindVertexArray(empty); gl.depthMask(false);
    gl.uniform4f(S.u('look'), lens, -z[1], Math.hypot(z[0], z[2]), 0); gl.uniform2f(S.u('lens'), sx, sy);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
    gl.useProgram(G.p); gl.bindVertexArray(terrain);
    gl.uniformMatrix4fv(G.u('m'), false, m); gl.uniform3fv(G.u('eye'), eye); gl.uniform2f(G.u('size'), w, d); gl.uniform1f(G.u('tall'), tall); gl.uniform1f(G.u('far'), dist * 1.5 + 13000);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_INT, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const stroke = (r: typeof road, tint: number[], wide: number, upto: number, soft: number, lift: number) => {
      gl.useProgram(L.p); gl.bindVertexArray(r.vao);
      gl.uniformMatrix4fv(L.u('m'), false, m); gl.uniform2f(L.u('view'), W, H); gl.uniform1f(L.u('wide'), wide); gl.uniform1f(L.u('lift'), lift);
      gl.uniform4fv(L.u('tint'), tint); gl.uniform1f(L.u('upto'), upto); gl.uniform1f(L.u('soft'), soft);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, r.n);
    };
    const lift = dist * 0.009;
    stroke(river, [0.62, 0.76, 0.84, 0.75], Math.min(5, 26000 / dist), 2, 0, lift);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(P.p); gl.bindVertexArray(lights); gl.uniformMatrix4fv(P.u('m'), false, m); gl.uniform1f(P.u('px'), 62000 * dpr); gl.uniform1f(P.u('lift'), lift); gl.drawArrays(gl.POINTS, 0, data.lamps.length);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    stroke(road, [1, 0.95, 0.86, 0.5], 1.5, 2, 0, lift * 1.5);
    stroke(road, [0.95, 0.6, 0.2, 0.55], 17, t, 1, lift * 1.6);
    stroke(road, [1, 0.8, 0.42, 1], 3.6, t, 0, lift * 1.7);
    gl.depthMask(true);

    const put = (el: HTMLElement, p: V, raise: number) => {
      const c = [0, 1, 3].map((r) => m[r] * p[0] + m[4 + r] * (p[1] + raise) + m[8 + r] * p[2] + m[12 + r]);
      const X = (c[0] / c[2] / 2 + 0.5) * W, Y = (0.5 - c[1] / c[2] / 2) * H;
      el.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px)`;
      return c[2] > 0 && X > (phone ? 48 : W * 0.46) && X < W - (phone ? 72 : 90) && Y > 170 && Y < H * (phone ? 0.62 : 0.96) ? c[2] : 0;
    };
    put(dot, here, lift * 1.7);
    dot.style.visibility = whole > 0.6 ? 'hidden' : '';
    for (const g of tags) { const q = put(g.el, g.p, lift * 1.7); g.el.classList.toggle('on', q > 0 && (whole > 0.5 || q < dist * (g.home ? 9 : 2.2))); }
  };
  const step = () => {
    now = now < 0 ? goal : now + (goal - now) * 0.14;
    if (Math.abs(goal - now) < 0.0006) now = goal;
    draw();
    if (now !== goal) requestAnimationFrame(step); else going = false;
  };
  const ask = () => { read(); if (!going) { going = true; requestAnimationFrame(step); } };
  const fit = () => {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ask();
  };
  canvas.addEventListener('webglcontextlost', () => box.classList.remove('running'));
  fit();
  new ResizeObserver(fit).observe(canvas);
  addEventListener('scroll', () => { const r = box.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) ask(); }, { passive: true });
  box.classList.add('running');
}

import './deep';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);

// The front door: it opens, and you walk through it.
const scene = document.querySelector<HTMLElement>('[data-door]');
if (scene && !calm) {
  const stage = scene.querySelector<HTMLElement>('.stage')!;
  const world = scene.querySelector<HTMLElement>('.world')!;
  const leaf = scene.querySelector<HTMLElement>('.leaf')!;
  const inside = scene.querySelector<HTMLElement>('.inside')!;
  const W = 1790, H = 1044, door = { x: 1434, y: 752, w: 210, h: 385 };
  let waiting = false;
  const move = () => {
    waiting = false;
    const { top, height } = scene.getBoundingClientRect();
    if (top > innerHeight || top + height < 0) return;
    const p = clamp(-top / (height - innerHeight)), vw = stage.clientWidth, vh = stage.clientHeight;
    const fit = Math.max(vw / W, vh / H), end = Math.max(vw / door.w, vh / door.h) * 1.15;
    const go = ease(clamp((p - 0.24) / 0.5)), s = fit * Math.pow(end / fit, go);
    // At rest the picture covers the stage, with the door in sight; by the end the doorway is all there is.
    const x0 = Math.min(0, Math.max(vw - W * fit, vw * 0.66 - door.x * fit)) + door.x * fit, y0 = vh - H * fit + door.y * fit;
    const x = x0 + (vw / 2 - x0) * ease(clamp(go * 1.4)), y = y0 + (vh / 2 - y0) * ease(clamp(go * 1.4));
    world.style.transform = `translate(${x - door.x * s}px, ${y - door.y * s}px) scale(${s})`;
    world.style.opacity = String(1 - clamp((p - 0.7) / 0.06));
    world.style.visibility = p > 0.77 ? 'hidden' : '';
    leaf.style.setProperty('--open', `${-100 * ease(clamp((p - 0.08) / 0.3))}deg`);
    // Seen through the doorway, the room keeps its slate wall and the figure in front of you.
    inside.style.setProperty('--aside', `${x - vw / 2}px`);
    inside.style.setProperty('--near', String(1.22 - 0.22 * ease(clamp((p - 0.2) / 0.6))));
    inside.style.setProperty('--dim', String(0.5 * (1 - clamp((p - 0.1) / 0.45))));
    scene.classList.toggle('left', p > 0.14);
    scene.classList.toggle('in', p > 0.76);
  };
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(move); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  move();
}

// The plan lights the room you are looking at.
const tour = document.querySelector<HTMLElement>('[data-tour]');
if (tour) {
  const stops = [...tour.querySelectorAll<HTMLElement>('[data-room]')];
  const name = tour.querySelector<HTMLElement>('[data-name]')!;
  let now = '';
  const light = (id: string) => {
    if (id === now) return;
    now = id;
    tour.querySelectorAll('[data-area]').forEach((a) => a.classList.toggle('lit', (a as SVGElement).dataset.area === id));
    name.textContent = stops.find((s) => s.dataset.room === id)?.querySelector('h3')?.textContent ?? '';
  };
  const look = () => {
    const line = innerHeight * (innerWidth > 900 ? 0.5 : 0.62);
    const here = stops.filter((s) => s.getBoundingClientRect().top < line).pop() ?? stops[0];
    light(here.dataset.room!);
  };
  addEventListener('scroll', look, { passive: true });
  look();
}

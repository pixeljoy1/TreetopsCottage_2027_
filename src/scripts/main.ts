const $ = <T extends Element>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Header: clear over the opening photograph, forest green after it.
const head = $<HTMLElement>('[data-top]')!;
const bar = $<HTMLElement>('[data-bar]');
const end = document.getElementById('ask')!;
const onScroll = () => {
  head.classList.toggle('solid', scrollY > 40);
  if (bar) bar.classList.toggle('on', scrollY > innerHeight * 0.8 && end.getBoundingClientRect().top > innerHeight * 0.9);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Phone menu closes once a link is chosen, or on Escape.
const menu = $<HTMLDetailsElement>('[data-menu]')!;
menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) menu.open = false; });
menu.addEventListener('toggle', () => document.documentElement.classList.toggle('menu-open', menu.open));
addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false; });

// Things arrive once, from just below.
const seen = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rise').forEach((el) => seen.observe(el));

// Scenes that move with the page. Each one gets --p, from 0 to 1. Left still if the visitor prefers less motion.
const scenes = [...document.querySelectorAll<HTMLElement>('[data-progress]')];
if (scenes.length && !calm.matches) {
  document.documentElement.classList.add('live');
  let waiting = false;
  const move = () => {
    waiting = false;
    for (const el of scenes) {
      const { top, height } = el.getBoundingClientRect();
      if (top > innerHeight * 1.2 || top + height < 0) continue;
      const way = { leave: -top / (innerHeight * 0.75), pin: -top / (height - innerHeight), enter: (innerHeight * 0.75 - top) / (innerHeight * 0.75) }[el.dataset.progress!]!;
      el.style.setProperty('--p', Math.min(1, Math.max(0, way)).toFixed(4));
    }
  };
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(move); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  move();
}

// Banner film: the photograph stays if the visitor prefers less motion, saves data, or the film fails.
const film = $<HTMLVideoElement>('[data-film]');
const pause = $<HTMLButtonElement>('[data-pause]');
if (film && pause) {
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  let stopped = calm.matches || !!saving;
  let loaded = false;
  const show = () => {
    const playing = !film.paused;
    pause.textContent = playing ? 'Pause film' : 'Play film';
  };
  const play = () => {
    if (!loaded) {
      film.src = matchMedia('(max-aspect-ratio: 1/1)').matches ? film.dataset.tall! : film.dataset.wide!;
      loaded = true;
    }
    film.play().catch(show);
  };
  film.addEventListener('playing', () => { film.classList.add('ready'); show(); });
  film.addEventListener('pause', show);
  film.addEventListener('error', () => { pause.hidden = true; film.classList.remove('ready'); });
  pause.hidden = false;
  show();
  pause.addEventListener('click', () => { stopped = !film.paused; if (stopped) film.pause(); else play(); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) film.pause(); else if (!stopped) play(); }).observe(film);
}

// Photographs open large. Without scripts the link simply opens the picture.
const viewer = $<HTMLDialogElement>('[data-viewer]')!;
const shots = [...document.querySelectorAll<HTMLAnchorElement>('[data-zoom]')];
let at = 0;
const put = (i: number) => {
  at = (i + shots.length) % shots.length;
  const img = $<HTMLImageElement>('img', viewer)!;
  img.src = shots[at].href;
  img.alt = shots[at].dataset.alt ?? '';
  $('p', viewer)!.textContent = shots[at].dataset.caption ?? shots[at].dataset.alt ?? '';
};
shots.forEach((a, i) => a.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  put(i);
  viewer.showModal();
}));
$('[data-prev]', viewer)!.addEventListener('click', () => put(at - 1));
$('[data-next]', viewer)!.addEventListener('click', () => put(at + 1));
$('[data-close]', viewer)!.addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') put(at - 1);
  if (e.key === 'ArrowRight') put(at + 1);
});

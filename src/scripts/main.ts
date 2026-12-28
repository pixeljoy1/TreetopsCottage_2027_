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
  // What the visitor wants, not what the network has managed so far: on a slow phone the film can take a while to begin.
  let wanted = !calm.matches && !saving;
  let near = true;
  const show = () => { pause.dataset.on = String(wanted); pause.setAttribute('aria-label', wanted ? 'Pause film' : 'Play film'); };
  // The words beside the button answer a press, once the film has really stopped or started, then fade.
  const label = $('span', pause)!;
  let asked = false;
  let fade = 0;
  const say = (words: string) => {
    asked = false;
    label.textContent = words;
    label.classList.add('on');
    clearTimeout(fade);
    fade = window.setTimeout(() => label.classList.remove('on'), 1800);
  };
  const run = () => {
    show();
    if (!wanted || !near) { film.pause(); return; }
    if (!film.src) film.src = matchMedia('(max-aspect-ratio: 1/1)').matches ? film.dataset.tall! : film.dataset.wide!;
    // A phone saving its battery refuses to start films by itself: offer the play sign instead.
    film.play().catch((e: DOMException) => { if (e.name === 'NotAllowedError') { wanted = false; show(); } });
  };
  film.muted = true;
  film.addEventListener('playing', () => { film.classList.add('ready'); if (asked && wanted) say('Film playing'); });
  film.addEventListener('error', () => { pause.hidden = true; film.classList.remove('ready'); });
  pause.hidden = false;
  pause.addEventListener('click', () => {
    wanted = !wanted;
    asked = true;
    label.classList.remove('on');
    run();
    if (!wanted) say('Film paused');
  });
  // The focus ring is for the keyboard: a press with a mouse or finger leaves none behind.
  pause.addEventListener('pointerdown', () => pause.classList.add('pressed'));
  pause.addEventListener('blur', () => pause.classList.remove('pressed'));
  pause.addEventListener('keydown', (e) => { if (['Enter', ' ', 'Tab'].includes(e.key)) pause.classList.remove('pressed'); });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; run(); }).observe(film);
}

// A dated line leaves the page once its day has passed.
document.querySelectorAll<HTMLElement>('[data-until]').forEach((el) => { if (Date.now() > Date.parse(el.dataset.until!)) el.remove(); });

// The road from the airport is fetched only when it is close.
const valley = $<HTMLElement>('[data-valley]');
if (valley && !calm.matches) new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect();
  import('./valley').then((m) => m.startValley(valley)).catch(() => valley.classList.remove('running'));
}, { rootMargin: '150% 0px' }).observe(valley);

// The brochure becomes a book to leaf through, fetched when it is close. Its cover stays as a picture if that fails.
const book = $<HTMLElement>('[data-book]');
if (book && 'WebGL2RenderingContext' in window) {
  book.classList.add('book');
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    import('./book').then((m) => m.startBook(book)).catch(() => book.classList.remove('book'));
  }, { rootMargin: '120% 0px' }).observe(book);
}

// Photographs open large. Without scripts the link simply opens the picture.
const viewer = $<HTMLDialogElement>('[data-viewer]')!;
const shots = [...document.querySelectorAll<HTMLAnchorElement>('[data-zoom]')];
let at = 0;
const large = $<HTMLImageElement>('img', viewer)!;
const ready = () => large.classList.remove('wait');
large.addEventListener('load', ready);
large.addEventListener('error', ready);
const put = (i: number) => {
  at = (i + shots.length) % shots.length;
  const img = large;
  if (img.src !== shots[at].href) {
    img.classList.add('wait');
    img.src = shots[at].href;
  }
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
// A tap beside the picture closes it; a sideways swipe turns to the next one.
let from: { x: number; y: number } | null = null;
let swiped = false;
viewer.addEventListener('touchstart', (e) => {
  swiped = false;
  from = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
}, { passive: true });
viewer.addEventListener('touchend', (e) => {
  if (!from || (window.visualViewport?.scale ?? 1) > 1.05) return;
  const x = e.changedTouches[0].clientX - from.x;
  const y = e.changedTouches[0].clientY - from.y;
  from = null;
  if (Math.abs(x) < 50 || Math.abs(x) < Math.abs(y) * 1.5) return;
  swiped = true;
  put(at + (x < 0 ? 1 : -1));
}, { passive: true });
viewer.addEventListener('click', (e) => { if (e.target === viewer && !swiped) viewer.close(); });
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') put(at - 1);
  if (e.key === 'ArrowRight') put(at + 1);
});

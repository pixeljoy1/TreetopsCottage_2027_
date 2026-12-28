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
const many = shots.length > 1;
viewer.classList.toggle('many', many);
let came = 0;
// The next picture glides in from the side it was pulled from.
large.addEventListener('load', () => {
  if (came && !calm.matches) large.animate([{ translate: `${came * 80}px 0` }, { translate: '0 0' }], { duration: 520, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
  came = 0;
});
const put = (i: number) => {
  at = (i + shots.length) % shots.length;
  const img = large;
  if (img.src !== shots[at].href) {
    img.classList.add('wait');
    img.src = shots[at].href;
  }
  img.alt = shots[at].dataset.alt ?? '';
  $('p', viewer)!.textContent = shots[at].dataset.caption ?? shots[at].dataset.alt ?? '';
  $('[data-count]', viewer)!.textContent = `${at + 1} of ${shots.length}`;
};
const turn = (way: number) => { viewer.classList.add('handled'); came = way; put(at + way); };
shots.forEach((a, i) => a.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  put(i);
  viewer.showModal();
}));
$('[data-prev]', viewer)!.addEventListener('click', () => turn(-1));
$('[data-next]', viewer)!.addEventListener('click', () => turn(1));
$('[data-close]', viewer)!.addEventListener('click', () => viewer.close());
// The picture follows a finger or the mouse sideways, and turns to the next one when let go. A tap beside it closes it.
let from: { x: number; y: number } | null = null;
let swiped = false;
const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.05;
const pull = (x: number, y: number) => {
  if (!from || !many || zoomed()) return;
  const dx = x - from.x;
  if (!swiped && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(y - from.y) * 1.5)) return;
  swiped = true;
  large.style.translate = `${dx}px 0`;
};
const letGo = (x: number) => {
  const dx = from ? x - from.x : 0;
  from = null;
  large.style.translate = '';
  if (!swiped) return;
  if (Math.abs(dx) >= 50 && !zoomed()) turn(dx < 0 ? 1 : -1);
  else if (!calm.matches) large.animate([{ translate: `${dx}px 0` }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' });
};
viewer.addEventListener('touchstart', (e) => {
  swiped = false;
  large.style.translate = '';
  from = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
}, { passive: true });
viewer.addEventListener('touchmove', (e) => pull(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
viewer.addEventListener('touchend', (e) => letGo(e.changedTouches[0].clientX), { passive: true });
viewer.addEventListener('touchcancel', () => { from = null; large.style.translate = ''; }, { passive: true });
large.addEventListener('dragstart', (e) => e.preventDefault());
viewer.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button) return;
  swiped = false;
  if (e.target === large) from = { x: e.clientX, y: e.clientY };
});
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pull(e.clientX, e.clientY); }, { passive: true });
addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && from) letGo(e.clientX); });
viewer.addEventListener('click', (e) => { if (e.target === viewer && !swiped) viewer.close(); });
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') turn(-1);
  if (e.key === 'ArrowRight') turn(1);
});

// A row that slides sideways drops its sign once it has been moved.
document.querySelectorAll<HTMLElement>('[data-strip]').forEach((el) => {
  const moved = () => { if (el.scrollLeft > 30) { el.parentElement!.classList.add('handled'); el.removeEventListener('scroll', moved); } };
  el.addEventListener('scroll', moved, { passive: true });
});

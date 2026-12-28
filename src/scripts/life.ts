/** Treetops Life: hands the pages to the book (book.ts) while they turn, and brings each one to life when it lands. */
import './deep';
import { startBook } from './book';
import { chapters } from '../data/life';

const life = document.getElementById('life')!;
const place = life.querySelector<HTMLElement>('[data-place]')!;
const pages = [...life.querySelectorAll<HTMLElement>('[data-page]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px)');
/** The light on the table, taken from the pictures of each page. */
const glows = ['#1d4258', '#3a3524', '#1f4650', '#4a3a22', '#4a3218', '#2f4a35', '#46331f', '#52301a', '#6a3c12', '#4c3620', '#24485a'];

history.scrollRestoration = 'manual';
let page = Math.min(pages.length - 1, Math.max(0, Number(location.hash.match(/^#p(\d+)$/)?.[1] ?? 1) - 1));
let landed = -1, showing = false;

// Closing goes back to where the visitor was, or home if they came straight here.
const shut = life.querySelector<HTMLAnchorElement>('[data-close]')!;
const leave = () => { if (document.referrer.startsWith(location.origin) && history.length > 1 && !document.referrer.includes('treetops-life')) history.back(); else location.href = shut.href; };
shut.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); leave(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') leave(); });

const spread = (k: number, one: boolean) => (one ? [k] : k === 0 ? [0] : [k * 2 - 1, k * 2]).filter((i) => i < pages.length);
const pics = (i: number) => [...pages[i].querySelectorAll('img')].filter((p) => !p.closest(life.classList.contains('one') ? '.wide' : '.narrow'));

type Still = Parameters<NonNullable<Parameters<typeof startBook>[1]>['still']>;
let last: Still | null = null;
const still = (...now: Still) => {
  last = now;
  const [k, at] = now;
  life.classList.toggle('one', at.one);
  if (k === null) {
    if (showing) { showing = false; for (const p of pages) if (p.classList.contains('here')) { p.classList.add('leaving'); setTimeout(() => { if (p.classList.contains('leaving')) p.classList.remove('here', 'leaving', 'fresh'); }, 150); } }
    return;
  }
  life.style.setProperty('--w', `${at.page}px`);
  const now_ = spread(k, at.one);
  now_.forEach((i, n) => {
    pages[i].style.left = `${at.x - place.offsetLeft - (!at.one && k > 0 && n === 0 ? at.page : 0)}px`;
    pages[i].style.top = `${at.y - (at.page * at.tall) / 2 - place.offsetTop}px`;
  });
  const wait = now_.flatMap(pics).filter((p) => !p.complete);
  for (const p of wait) { p.loading = 'eager'; p.addEventListener('load', () => last && still(...last), { once: true }); }
  if (landed !== k || !showing) {
    if (wait.length) return;
    const fresh = landed !== k;
    landed = k; showing = true;
    pages.forEach((p, i) => {
      const here = now_.includes(i);
      p.classList.remove('leaving');
      p.classList.toggle('here', here);
      p.classList.toggle('fresh', here && fresh && !calm);
    });
    page = now_[now_.length - 1];
    life.style.setProperty('--glow', glows[now_[0]]);
    history.replaceState(history.state, '', k ? `#p${now_[0] + 1}` : location.pathname);
    ticks.forEach((t, i) => { t.classList.toggle('on', now_.includes(i)); if (now_.includes(i)) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    name.textContent = k ? (at.one ? chapters[now_[0]] : now_.map((i) => chapters[i]).join(', ')) : matchMedia('(hover: none)').matches ? 'Swipe or tap to open' : 'Drag, scroll or click to open';
    if (fresh) arrive(now_);
    // Have the neighbours' pictures ready, so the next page wakes at once.
    for (const i of [...spread(k + 1, at.one), ...(k ? spread(k - 1, at.one) : [])]) for (const p of pics(i)) p.loading = 'eager';
  }
};
const ticks = [...life.querySelectorAll<HTMLButtonElement>('.ticks [data-go]')];
const name = life.querySelector<HTMLElement>('[data-name]')!;

for (const p of pages) p.querySelectorAll<HTMLElement>('[data-w]').forEach((w, n) => w.style.setProperty('--n', String(n)));

// The Glasshouse: the lamps come on as the page lands, and there is a switch.
const lamps = life.querySelector<HTMLElement>('[data-lamps]')!, knob = life.querySelector<HTMLButtonElement>('[data-switch]')!;
const light = (on: boolean) => { lamps.classList.toggle('out', !on); knob.setAttribute('aria-pressed', String(on)); };
knob.addEventListener('click', () => light(lamps.classList.contains('out')));

// The firepit: a stir sends sparks up.
const fire = life.querySelector<HTMLButtonElement>('[data-fire]')!;
const stir = (n: number) => {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('u'), far = 40 + Math.random() * 90, x = (Math.random() - 0.5) * 70;
    fire.append(s);
    s.animate([{ transform: `translate(${(Math.random() - 0.5) * 20}px, 0) scale(1)`, opacity: 1 }, { transform: `translate(${x * 0.4}px, ${-far * 0.6}px) scale(.8)`, opacity: 1, offset: 0.5 }, { transform: `translate(${x}px, ${-far}px) scale(.2)`, opacity: 0 }],
      { duration: 1300 + Math.random() * 1500, delay: Math.random() * 420, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'backwards' }).onfinish = () => s.remove();
  }
};
fire.addEventListener('click', () => stir(34));

const arrive = (now: number[]) => {
  if (calm) return;
  if (now.includes(8)) { light(false); setTimeout(() => light(true), 700); }
  if (now.includes(7)) setTimeout(() => stir(9), 1100);
};

// Pointing at a line of the contents shows its picture.
const peeks = [...life.querySelectorAll('[data-peek] img')];
life.querySelectorAll<HTMLElement>('.toc [data-go]').forEach((b, i) => {
  const show = (n: number) => peeks.forEach((p, j) => p.classList.toggle('on', j === n));
  b.addEventListener('pointerenter', () => show(i)); b.addEventListener('focus', () => show(i));
  b.addEventListener('pointerleave', () => show(1)); b.addEventListener('blur', () => show(1));
});

// Lines of the contents and the marks at the foot lead to their page.
let jump = (i: number) => pages[i].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
life.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', () => jump(Number(b.dataset.go))));

const failed = () => { life.classList.remove('ready'); life.classList.add('plain', 'one'); life.style.removeProperty('--w'); pages.forEach((p) => p.removeAttribute('style')); };
// A phone on its side is too low for a whole page: there the pages follow one another, large enough to read.
const low = matchMedia('(max-height: 480px)');
low.addEventListener('change', () => location.reload());
if (!('WebGL2RenderingContext' in window) || low.matches) { failed(); if (page) pages[page].scrollIntoView(); }
else {
  life.classList.toggle('one', narrow.matches);
  life.classList.toggle('calm', calm);
  life.classList.add('ready');
  startBook(life, {
    count: pages.length,
    start: page,
    tall: (one) => (one ? 1.5 : 1.414),
    page: (i, one, words) => `${life.dataset.pictures}${one ? 'm' : 'w'}${i + 1}${words || i === 0 ? '' : '-bare'}.webp`,
    still,
  }).then((book) => {
    life.classList.remove('plain');
    jump = (i) => book.goTo(book.spreadOf(i));
    narrow.addEventListener('change', () => { landed = -1; showing = false; const p = page; requestAnimationFrame(() => book.goTo(book.spreadOf(p))); });
    life.querySelector('canvas[data-paper]')!.addEventListener('webglcontextlost', failed);
  }).catch(failed);
}

/** `thumb` is the close crop on the page; `photo` is the whole picture it opens. */
export interface Shot { thumb: string; photo: string; id: string; name: string; note?: string }

/** The night sky gallery, newest first. Every photograph is by Joydeep Mitra. */
export const sky: Shot[] = [
  { thumb: 't-california', photo: 'sky-california', id: 'NGC 1499', name: 'California Nebula', note: 'A long cloud of hydrogen in Perseus, about 1,000 light years away' },
  { thumb: 't-pleiades', photo: 'sky-pleiades', id: 'M45', name: 'The Pleiades', note: 'The Seven Sisters and their blue dust, about 444 light years away' },
  { thumb: 't-m42', photo: 'sky-m42', id: 'M42', name: 'Orion Nebula' },
  { thumb: 't-m31', photo: 'sky-m31', id: 'M31', name: 'Andromeda Galaxy' },
  { thumb: 't-butterfly', photo: 'sky-butterfly', id: 'IC 1318', name: 'Butterfly Nebula', note: '89 exposures of 30 seconds' },
];

export const earlier: Shot[] = [
  { thumb: 't-moon', photo: 'sky-moon', id: 'The Moon', name: 'Over the deodars', note: 'Katrain, 2021' },
  { thumb: 't-horsehead', photo: 'sky-horsehead', id: 'IC 434', name: 'Horsehead and Flame', note: 'In Orion, 2020' },
  { thumb: 't-m33', photo: 'sky-m33', id: 'M33', name: 'Triangulum Galaxy', note: '2020' },
];

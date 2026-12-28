/** `thumb` is the close crop on the page; `photo` is the whole picture it opens. */
export interface Shot { thumb: string; photo: string; id: string; name: string; note?: string }

/**
 * The deep-sky gallery: the latest photographs only, newest first, by Joydeep Mitra.
 * The first few sit two to a row, so their thumbnails are cropped 5:4; the rest are square, three to a row.
 */
export const sky: Shot[] = [
  { thumb: 't-california', photo: 'sky-california', id: 'NGC 1499', name: 'California Nebula', note: 'A long cloud of hydrogen in Perseus, about 1,000 light years away' },
  { thumb: 't-pleiades', photo: 'sky-pleiades', id: 'M45', name: 'The Pleiades', note: 'The Seven Sisters and their blue dust, about 444 light years away' },
  { thumb: 't-m42', photo: 'sky-m42', id: 'M42', name: 'Orion Nebula' },
  { thumb: 't-m31', photo: 'sky-m31', id: 'M31', name: 'Andromeda Galaxy' },
  { thumb: 't-m31-soft', photo: 'sky-m31-soft', id: 'M31', name: 'Andromeda, in natural colour' },
  { thumb: 't-m31-blue', photo: 'sky-m31-blue', id: 'M31', name: 'Andromeda, in blue' },
  { thumb: 't-butterfly', photo: 'sky-butterfly', id: 'IC 1318', name: 'Butterfly Nebula', note: '89 exposures of 30 seconds' },
];

/** How many lead, two to a row, so that the rows of three after them come out full. */
export const lead = [6, 4, 2][sky.length % 3];

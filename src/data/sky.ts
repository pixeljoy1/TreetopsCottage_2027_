export interface Shot { photo: string; id: string; name: string; note?: string }

/** The night sky gallery, one list for each row. Every photograph is by Joydeep Mitra. */
export const sky: Shot[][] = [
  [
    { photo: 'sky-california', id: 'NGC 1499', name: 'California Nebula', note: 'A long cloud of hydrogen in Perseus, about 1,000 light years away' },
    { photo: 'sky-pleiades', id: 'M45', name: 'The Pleiades', note: 'The Seven Sisters and their blue dust, about 444 light years away' },
    { photo: 'sky-butterfly', id: 'IC 1318', name: 'Butterfly Nebula', note: '89 exposures of 30 seconds' },
  ],
  [{ photo: 'sky-trails', id: 'Star trails', name: 'Over the Dhauladhar', note: '563 frames in 2 hours 40 minutes. Dalhousie, 19 December 2026' }],
  [
    { photo: 'sky-horsehead', id: 'IC 434', name: 'Horsehead and Flame', note: 'In Orion, 2020' },
    { photo: 'sky-moon', id: 'The Moon', name: 'Over the deodars', note: 'Katrain, 2021' },
  ],
  [
    { photo: 'sky-m31', id: 'M31', name: 'Andromeda Galaxy' },
    { photo: 'sky-m42', id: 'M42', name: 'Orion Nebula' },
  ],
  [{ photo: 'sky-m33', id: 'M33', name: 'Triangulum Galaxy', note: '2020' }],
];

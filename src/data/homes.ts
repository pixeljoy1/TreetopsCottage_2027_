export interface Home {
  no: string;
  name: string;
  kind: string;
  text: string;
  photo: string;
  /** Page address, once the home has its own page. */
  page?: string;
}

export const homes: Home[] = [
  { no: '01', name: 'The Penthouse', kind: '3 BHK, up to 6 guests', photo: 'bed1', page: 'penthouse.html',
    text: 'Two bedrooms, a semi-open attic and a living room with the whole valley in its window.' },
  { no: '02', name: 'Corner House', kind: '2.5 BHK, 5 adults, or 4 with 2 children', photo: 'corner',
    text: 'Two floors, two ensuite bedrooms and a kids’ room, with its own living room and kitchen.' },
  { no: '03', name: 'The Studio', kind: 'Studio apartment', photo: 'studio',
    text: 'A ground-floor bedroom with its own bathroom, kitchenette and verandah.' },
  { no: '04', name: 'Hill Side', kind: 'Double room', photo: 'hill',
    text: 'On the first floor, with its own bathroom and a verandah at the door.' },
  { no: '05', name: 'Valley Side', kind: 'Double room', photo: 'valleyside',
    text: 'Timber all round, its own bathroom and a private verandah.' },
  { no: '06', name: 'The Bangloo', kind: '1 BHK, 3 adults, or 2 with 2 children', photo: 'bangloo',
    text: 'A ground-floor home: ensuite bedroom, living room, kitchen and dining, and a sit-out.' },
];

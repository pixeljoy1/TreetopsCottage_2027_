export interface Home {
  no: string;
  name: string;
  kind: string;
  text: string;
  /** Icon and words, shown as a short list. */
  has: [string, string][];
  /** Who it suits. */
  best: string;
  photo: string;
  /** Page address, once the home has its own page. */
  page?: string;
}

export const homes: Home[] = [
  { no: '01', name: 'The Penthouse', kind: '3 BHK mountain home', photo: 'teal', page: 'penthouse.html',
    text: 'Two bedrooms, a semi-open attic and a living room with the whole valley in its windows.',
    has: [['bed', 'Two bedrooms and an attic room'], ['cooking-pot', 'Kitchen and a table for six'], ['mountains', 'Two private balconies']],
    best: 'A family or group of up to 6' },
  { no: '02', name: 'Corner House', kind: '2.5 BHK mountain home', photo: 'corner',
    text: 'Two floors with their own living room and kitchen, and a front door of your own.',
    has: [['bed', 'Two ensuite bedrooms, a kids’ room'], ['stairs', 'Two floors'], ['door-open', 'Private entrance']],
    best: '5 adults, or 4 with 2 children' },
  { no: '03', name: 'The Studio', kind: 'Studio with kitchenette', photo: 'studio',
    text: 'A little more room for yourself, on the ground floor beside the garden.',
    has: [['bed', 'Double bedroom, own bathroom'], ['cooking-pot', 'Kitchenette'], ['plant', 'Private verandah']],
    best: 'Couples and longer solo stays' },
  { no: '04', name: 'Hill Side', kind: 'Double room', photo: 'hill',
    text: 'A quiet room on the first floor, with a place to sit out at the door.',
    has: [['bed', 'Double bed'], ['bathtub', 'Own bathroom'], ['tree-evergreen', 'Verandah at the door']],
    best: 'Couples' },
  { no: '05', name: 'Valley Side', kind: 'Double room', photo: 'valleyside',
    text: 'A little closer to the valley, with timber on every side.',
    has: [['bed', 'Double bed'], ['bathtub', 'Own bathroom'], ['mountains', 'Private verandah']],
    best: 'Couples' },
  { no: '06', name: 'The Bangloo', kind: '1 BHK home', photo: 'bangloo',
    text: 'A little closer to the earth: a whole ground-floor home for the art of staying in.',
    has: [['bed', 'Ensuite bedroom'], ['couch', 'Living room, kitchen and dining'], ['plant', 'A sit-out of its own']],
    best: '3 adults, or 2 with 2 children' },
];

export interface Home {
  no: string;
  name: string;
  /** Page and brochure address: `slug`.html and brochures/treetops-`slug`.pdf */
  slug: string;
  kind: string;
  text: string;
  /** Icon and words, shown as a short list. */
  has: [string, string][];
  /** Who it suits. */
  best: string;
  photo: string;
  /** Which part of the photo to keep on the upright cards. */
  focus?: string;
  /** Pages in the brochure. */
  pages: number;
  /** Everything on the home's own page. The Penthouse has a page written by hand. */
  page?: HomePage;
}

export interface HomePage {
  description: string;
  /** `split` sets an upright or small photo beside the name, so it is never stretched; `wide` is for one that is wider than tall. */
  cover: { photo: string; tall?: string; split?: boolean; wide?: boolean; focus?: string };
  /** The subtitle of the section, in two halves. */
  line: [string, string];
  opening: string;
  /** Icon, big word, small words. */
  glance: [string, string, string][];
  side: { photo: string; focus?: string };
  feature?: { photo: string; line: [string, string]; focus?: string };
  rooms: { line: [string, string]; lead: string; list: { photo: string; title: string; text: string }[]; small?: boolean };
  vista?: { /** Left out, it is "View". */ name?: string; photo: string; line: [string, string]; text?: string; focus?: string };
  strip?: [string, string][];
  plan?: { file: string; w: number; h: number; alt: string; text: string };
  who: { photo: string; focus?: string; list: [string, string][] };
  includes: string[];
  know: [string, string][];
  airbnb?: { url: string; score: string; count: number };
}

export const homes: Home[] = [
  { no: '01', name: 'The Penthouse', slug: 'penthouse', kind: '3 BHK mountain home', photo: 'teal', pages: 7,
    text: 'Two bedrooms, a semi-open attic and a living room with the whole valley in its windows.',
    has: [['bed', 'Two bedrooms and an attic room'], ['cooking-pot', 'Kitchen and a table for six'], ['mountains', 'Two private balconies']],
    best: 'A family or group of up to 6' },

  { no: '02', name: 'Corner House', slug: 'corner-house', kind: '2.5 BHK mountain home', photo: 'corner', pages: 7,
    text: 'Two floors with their own living room and kitchen, and a front door of your own.',
    has: [['bed', 'Two ensuite bedrooms, a kids’ room'], ['stairs', 'Two floors'], ['door-open', 'Private entrance']],
    best: '5 adults, or 4 with 2 children',
    page: {
      description: 'A private two-floor home at Treetops Cottage, Naggar: two ensuite bedrooms, a kids’ room, living room, kitchen and balconies.',
      cover: { photo: 'c-house', split: true, focus: '50% 60%' },
      line: ['A mountain home', 'of your own'],
      opening: 'The Corner House is a private part of the villa on two floors. Downstairs, one broad living room runs from the sofas to the dining table to the kitchen. A timber stair climbs to the bedrooms, and a balcony that looks straight at the mountains.',
      glance: [['users-three', '5 adults', 'or 4 with 2 children'], ['bed', 'Two', 'ensuite bedrooms'], ['baby', 'One', 'kids’ room'], ['stairs', 'Two', 'floors to spread over'], ['cooking-pot', 'Yours', 'kitchen and dining table'], ['door-open', 'Private', 'entrance']],
      side: { photo: 'corner', focus: '60% 50%' },
      rooms: { line: ['Living, dining,', 'gathering'], lead: 'Slate underfoot, timber overhead and trees at every window.', small: true, list: [
        { photo: 'c-living', title: 'The living room', text: 'A slate wall, a timber stair and a television for the evenings nobody wants to go out.' },
        { photo: 'c-lounge', title: 'The windows', text: 'Three sofas drawn up to the glass, with trees on the other side of it.' },
        { photo: 'c-bed', title: 'A bedroom', text: 'Lamps along the timber, a desk, an armchair and a bathroom of its own.' },
        { photo: 'c-door', title: 'Your front door', text: 'Come home at night to lamplight on the stone, and a door that is only yours.' },
      ] },
      strip: [['c-bed2', '50% 50%'], ['c-balcony', '30% 50%'], ['c-nook', '60% 50%']],
      vista: { photo: 'h-snow', line: ['Wake to', 'mountain light'], focus: '50% 40%' },
      who: { photo: 'deodar', focus: '60% 40%', list: [['For family time', 'Room to be together downstairs, and doors to close upstairs.'], ['For slower stays', 'A kitchen, a desk and a window seat. Read, cook, look at the deodar.'], ['Before you book', 'The kids’ room has no bathroom of its own. There is a powder room on the ground floor.']] },
      includes: ['Two bedrooms with attached bathrooms', 'A kids’ room', 'Living room with TV', 'Fully equipped kitchen', 'Dining table', 'Powder room', 'Private balconies', 'Daily housekeeping', 'Wi-Fi', 'Free parking'],
      know: [['fork-knife', 'Meals come from the Treetops Kitchen when you order'], ['bathtub', 'The kids’ room shares: no bathroom of its own'], ['stairs', 'The bedrooms are up a flight of stairs']],
    } },

  { no: '03', name: 'The Studio', slug: 'studio', kind: 'Studio with kitchenette', photo: 'studio', focus: '34% 50%', pages: 4,
    text: 'A little more room for yourself, on the ground floor beside the garden.',
    has: [['bed', 'Double bedroom, own bathroom'], ['cooking-pot', 'Kitchenette'], ['plant', 'Private verandah']],
    best: 'Couples and longer solo stays',
    page: {
      description: 'A private ground-floor studio at Treetops Cottage, Naggar, with a double bedroom, kitchenette, bathroom and verandah.',
      cover: { photo: 'studio', tall: 's-house', focus: '40% 60%' },
      line: ['A little more room', 'for yourself'],
      opening: 'Slow mornings, a private verandah, and the mountains close by. The Studio is one generous room on the ground floor, with a kitchenette beside it for the first cup of the day and a verandah to drink it on.',
      glance: [['users', 'Two', 'guests'], ['bed', 'One', 'double bedroom'], ['cooking-pot', 'Yours', 'a kitchenette'], ['bathtub', 'Attached', 'bathroom'], ['plant', 'Private', 'verandah'], ['desk', 'A desk', 'and Wi-Fi to work by']],
      side: { photo: 's-verandah', focus: '50% 70%' },
      rooms: { line: ['Private comforts,', 'mountain rhythm'], lead: 'The ease of a small apartment, with the garden at its door.', list: [
        { photo: 's-room', title: 'The room', text: 'Slate floor, timber ceiling, tall wardrobes and a proper desk. Two armchairs sit at the window.' },
        { photo: 's-kitchen', title: 'The kitchenette', text: 'Cupboards, a hob, a fridge and a sink with a view. Make breakfast, or order it from the Treetops Kitchen.' },
        { photo: 's-bath', title: 'The bathroom', text: 'Dark stone, a walk-in shower and a wide basin.' },
      ] },
      vista: { name: 'Garden', photo: 'garden', line: ['Right', 'next door'], text: 'Apples in season, and somewhere to sit under them.', focus: '60% 50%' },
      plan: { file: 'plan-studio', w: 1500, h: 1029, alt: 'Floor plan of the Studio: bedroom with seating, closets, bathroom with dressing corner, verandah at the entrance, and the kitchenette', text: 'You arrive over the verandah. The bedroom lies behind it, with the bathroom to one side and the kitchenette to the other.' },
      who: { photo: 's-house', focus: '60% 60%', list: [['For two', 'A quiet place with its own door, for couples who want to be left alone.'], ['For one, and longer', 'A desk, a kitchenette and laundry service make it easy to stay on.'], ['For cooks, a little', 'A kitchenette for simple meals. The Treetops Kitchen does the rest.']] },
      includes: ['Double bedroom with attached bathroom', 'Private verandah', 'Private kitchenette', 'Private entrance', 'Heating and cooling', 'Desk and chair for work', 'Wi-Fi', 'Daily housekeeping', 'Toiletries', 'Power backup', 'Garden and outdoor dining', 'Free parking'],
      know: [['stairs', 'On the ground floor'], ['fork-knife', 'Meals come from the Treetops Kitchen when you order'], ['campfire', 'Firepit and barbecue in the garden'], ['basket', 'Laundry service on request']],
    } },

  { no: '04', name: 'Hill Side', slug: 'hill-side', kind: 'Double room', photo: 'hill', focus: '30% 50%', pages: 4,
    text: 'A quiet room on the first floor, with a place to sit out at the door.',
    has: [['bed', 'Double bed'], ['bathtub', 'Own bathroom'], ['tree-evergreen', 'Verandah at the door']],
    best: 'Couples',
    page: {
      description: 'A private first-floor double room at Treetops Cottage, Naggar, with its own bathroom and a verandah at the door.',
      cover: { photo: 'hill', tall: 'h-stair', focus: '45% 60%' },
      line: ['Wake to', 'the hills'],
      opening: 'Climb the covered stair and the Hill Side is at the top: one quiet room in timber and warm light, with its bathroom behind and a verandah in front. Leave the door open and the hillside comes in.',
      glance: [['users', 'Two', 'guests'], ['bed', 'One', 'double bed'], ['bathtub', 'Attached', 'bathroom'], ['tree-evergreen', 'A verandah', 'at the door'], ['door-open', 'Private', 'entrance'], ['desk', 'A desk', 'and Wi-Fi to work by']],
      side: { photo: 'h-stair', focus: '50% 60%' },
      rooms: { line: ['The luxury of', 'slowing down'], lead: 'A small number of good things, and time to enjoy them.', list: [
        { photo: 'h-bed', title: 'The room', text: 'A wide bed against pale timber, a parquet floor and two chairs by the glass.' },
        { photo: 'h-bath', title: 'The bathroom', text: 'Stone tiles, a timber ceiling and sun from a high window.' },
      ] },
      vista: { photo: 'h-gate', line: ['Above', 'the valley'], text: 'The path down to the house, and the ridge beyond it.', focus: '40% 50%' },
      strip: [['h-flowers', '50% 60%'], ['h-snow', '40% 50%'], ['h-cherry', '60% 50%']],
      plan: { file: 'plan-hill', w: 1500, h: 1149, alt: 'First-floor plan of Hill Side: stair and verandah at the entry, the bedroom with seating and TV, then the closet and bathroom', text: 'Stair, verandah, room, bathroom. Everything is on one level once you are up.' },
      who: { photo: 'h-snow', focus: '30% 50%', list: [['For couples', 'One room, one verandah, and nobody walking past.'], ['For early risers', 'Take the first cup outside and watch the light come down the hill.'], ['Before you book', 'The room is on the first floor, up an outside stair.']] },
      includes: ['Double bedroom with attached bathroom', 'Sit-out verandah at the door', 'Private entrance', 'Heating and cooling', 'Desk and chair for work', 'Wi-Fi', 'Daily housekeeping', 'Toiletries', 'Power backup', 'Garden and outdoor dining', 'Laundry service', 'Free parking'],
      know: [['stairs', 'On the first floor'], ['fork-knife', 'Meals come from the Treetops Kitchen when you order'], ['campfire', 'Firepit and barbecue in the garden']],
    } },

  { no: '05', name: 'Valley Side', slug: 'valley-side', kind: 'Double room', photo: 'v-room', pages: 4,
    text: 'A little closer to the valley, with timber on every side.',
    has: [['bed', 'Double bed'], ['bathtub', 'Own bathroom'], ['mountains', 'Private verandah']],
    best: 'Couples',
    page: {
      description: 'A private double room at Treetops Cottage, Naggar, with windows on two sides, its own bathroom and a private verandah.',
      cover: { photo: 'v-room', split: true, wide: true, focus: '50% 50%' },
      line: ['A quiet outlook,', 'a room of your own'],
      opening: 'Valley Side is almost all window. The timber room turns a corner of the house, so the light moves round it through the day, and its door opens onto a verandah that belongs to nobody else.',
      glance: [['users', 'Two', 'guests'], ['bed', 'One', 'double bed'], ['bathtub', 'Attached', 'bathroom'], ['mountains', 'Private', 'verandah']],
      side: { photo: 's-house', focus: '70% 50%' },
      rooms: { line: ['A little closer', 'to the valley'], lead: 'Step outside, or stay in and let the timber glow.', small: true, list: [
        { photo: 'v-room', title: 'The room', text: 'Glass on two sides, a carved rail beyond it, and red curtains for a slow morning.' },
        { photo: 'v-door', title: 'The verandah', text: 'Stone, timber and a chair, just outside your own door.' },
      ] },
      vista: { photo: 'sunset', line: ['Then the light', 'goes gold'], text: 'Evening over the Kullu valley, from Naggar.', focus: '60% 60%' },
      who: { photo: 'garden', focus: '20% 50%', list: [['For couples', 'A room with its own outdoors, and the valley close by.'], ['For readers and lookers', 'Bring the book you have been meaning to finish. You may not.']] },
      includes: ['Double bedroom with attached bathroom', 'Private verandah', 'Daily housekeeping', 'Wi-Fi', 'Garden and firepit', 'Free parking'],
      know: [['fork-knife', 'Meals come from the Treetops Kitchen when you order'], ['chat-circle', 'Ask us which facilities come with this room']],
    } },

  { no: '06', name: 'The Bangloo', slug: 'bangloo', kind: '1 BHK home', photo: 'b-living', focus: '45% 50%', pages: 5,
    text: 'A little closer to the earth: a whole ground-floor home for the art of staying in.',
    has: [['bed', 'Ensuite bedroom'], ['couch', 'Living room, kitchen and dining'], ['plant', 'A sit-out of its own']],
    best: '3 adults, or 2 with 2 children',
    page: {
      description: 'A private one-bedroom home on the ground floor of Treetops Cottage, Naggar, with a living room, kitchen, dining and verandah.',
      cover: { photo: 'b-living', focus: '60% 45%' },
      line: ['A little closer', 'to the earth'],
      opening: 'The Bangloo is a whole home on the ground floor. The garden begins at the verandah, the kitchen is your own, and the living room has floors of warm parquet and a sofa for every kind of afternoon.',
      glance: [['users-three', '3 adults', 'or 2 with 2 children'], ['bed', 'One', 'ensuite bedroom'], ['couch', 'Private', 'living room'], ['cooking-pot', 'Yours', 'kitchen and dining table'], ['plant', 'A verandah', 'and a sit-out'], ['door-open', 'Private', 'entrance']],
      side: { photo: 'b-flowers', focus: '50% 60%' },
      feature: { photo: 'b-night', line: ['The art of', 'staying in'], focus: '50% 70%' },
      rooms: { line: ['Rest comes', 'naturally'], lead: 'Cook, eat, put your feet up. Nobody needs the table back.', list: [
        { photo: 'bangloo', title: 'Living and dining', text: 'From the table you can see the sofas, the window seat and the trees outside.' },
        { photo: 'b-bed2', title: 'The bedroom', text: 'A timber bed on a parquet floor, just off the living room.' },
        { photo: 'b-bath', title: 'The bathroom', text: 'Stone tiles and a round basin, attached to the bedroom with a dressing corner between.' },
      ] },
      vista: { photo: 'b-view', line: ['Orchards, then', 'mountains'], text: 'From the garden in early spring.', focus: '50% 40%' },
      strip: [['b-house', '60% 50%'], ['b-garden', '60% 50%'], ['b-bed', '40% 50%']],
      plan: { file: 'plan-bangloo', w: 1500, h: 1198, alt: 'Ground-floor plan of the Bangloo: verandah and entry on the garden side, living room, kitchen with dining table, private sit-out, bedroom, dressing corner and bathroom', text: 'The verandah faces the garden, the sit-out is on the other side, and the living room runs between the two.' },
      who: { photo: 'b-tall', focus: '50% 60%', list: [['For small families', 'A bedroom for the parents, a day bed in the living room, and a garden for everyone.'], ['For long stays', 'A full kitchen, laundry service and your own front door.'], ['For easy steps', 'It is all on the ground floor.']] },
      includes: ['Bedroom with attached bathroom', 'Living room with smart TV', 'Private kitchen', 'Dining table', 'Private verandah and sit-out', 'Private entrance', 'Wi-Fi', 'Daily housekeeping', 'Toiletries', 'Power backup', 'Garden and outdoor dining', 'Free parking'],
      know: [['stairs', 'On the ground floor'], ['fork-knife', 'Meals come from the Treetops Kitchen when you order'], ['campfire', 'Firepit and barbecue in the garden'], ['basket', 'Laundry service on request']],
      airbnb: { url: 'https://www.airbnb.com/rooms/23896455', score: '5.0', count: 19 },
    } },
];

/** "Penthouse" from "The Penthouse". */
export const short = (h: Home) => h.name.replace(/^The /, '');

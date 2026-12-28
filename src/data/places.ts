/** The sections of the site by name, each with its one icon. The home page list and the menu both read from here. */
export const places = {
  homes: { name: 'The Stay Collection', icon: 'house-line' },
  glasshouse: { name: 'The Glasshouse', icon: 'wine' },
  stay: { name: 'Amenities & Hospitality', icon: 'call-bell' },
  naggar: { name: 'See & Do in Naggar', icon: 'binoculars' },
  road: { name: 'The Road to Treetops', icon: 'road-horizon' },
  ask: { name: 'Contact & Booking', icon: 'chat-circle-text' },
} as const;

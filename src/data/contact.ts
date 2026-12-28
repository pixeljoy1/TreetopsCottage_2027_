const phone = '919816053370';

/** The phone number is shown in one place only, the contact section at the foot of each page. */
export const contact = {
  phone: '+91 98160 53370',
  tel: `tel:+${phone}`,
  email: 'info@treetopscottage.com',
  map: 'https://maps.app.goo.gl/t933mNaM2ySYdD578',
  instagram: 'https://www.instagram.com/treetopscottage',
};

/** A WhatsApp link that opens with the first words already written. */
export const write = (words: string) => `https://wa.me/${phone}?text=${encodeURIComponent(words)}`;
export const whatsapp = (home?: string) =>
  write(home ? `Hello Treetops Cottage, I would like to stay in the ${home}. ` : 'Hello Treetops Cottage, I would like to come and stay. ');

export const underStars = write('Hello Treetops Cottage, I would like to come and stay, and see the night sky. ');

/** Our sister concern. When its new site moves to upnorth.co.in, change this one line. */
export const upnorth = 'https://newsite.upnorth.co.in/';

/** Shown on the Glasshouse until the day has passed, then it takes itself away. */
export const opens = { words: 'Opens 7 January 2027', until: '2027-01-08T00:00:00+05:30' };

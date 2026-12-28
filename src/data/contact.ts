const phone = '919816053370';

export const contact = {
  name: 'Chandan Sharma',
  phone: '+91 98160 53370',
  tel: `tel:+${phone}`,
  email: 'info@treetopscottage.com',
  map: 'https://maps.app.goo.gl/t933mNaM2ySYdD578',
  instagram: 'https://www.instagram.com/treetopscottage',
};

/** A WhatsApp link that opens with the first words already written. */
export const write = (words: string) => `https://wa.me/${phone}?text=${encodeURIComponent(words)}`;
export const whatsapp = (home?: string) =>
  write(home ? `Hello Chandan, I would like to stay in the ${home} at Treetops Cottage. ` : 'Hello Chandan, I would like to stay at Treetops Cottage. ');

/** Our sister concern. When its new site moves to upnorth.co.in, change this one line. */
export const upnorth = 'https://newsite.upnorth.co.in/';

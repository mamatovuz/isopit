/**
 * Single source of truth for the shop's contact details.
 * Change phones, address, hours, links or the domain here — the UI, the JSON-LD,
 * the sitemap and robots.txt are all generated from this file.
 */

export type Lang = 'uz' | 'ru';

export interface Phone {
  /** Human-readable, shown on the page */
  label: string;
  /** International format without spaces, used for tel: links and JSON-LD */
  e164: string;
}

export interface Address {
  district: string;
  street: string;
  landmark: string;
  city: string;
}

const phones: Phone[] = [
  { label: '+998 93 101 01 08', e164: '+998931010108' },
  { label: '+998 90 038 56 76', e164: '+998900385676' },
];

const address: Record<Lang, Address> = {
  uz: { district: 'Sergeli', street: '3-bekat', landmark: '“Golden Life”', city: 'Toshkent' },
  ru: { district: 'Сергели', street: '3-бекат', landmark: '«Golden Life»', city: 'Ташкент' },
};

export const site = {
  name: 'Iso pit',

  /** Production URL without a trailing slash. Update it after you attach a domain in Vercel. */
  url: 'https://isopit.vercel.app',

  phones,

  ozon: {
    url: 'https://ozon.uz/s/isopit',
    label: 'ozon.uz/s/isopit',
  },

  address,

  geo: { lat: 41.223799, lng: 69.206822 },

  /**
   * Opening hours in Tashkent local time. Open every day of the week.
   * Tashkent is UTC+5 all year (no daylight saving), so the open/closed badge uses
   * a fixed offset instead of the much slower Intl time-zone lookup.
   */
  hours: { open: '10:00', close: '21:30', timeZone: 'Asia/Tashkent', utcOffsetMinutes: 300 },

  map: {
    embed: 'https://maps.google.com/maps?q=41.223799,69.206822&z=16&output=embed',
    directions: 'https://www.google.com/maps/dir/?api=1&destination=41.223799,69.206822',
  },
} as const;

export const telHref = (phone: Phone) => `tel:${phone.e164}`;

export const primaryPhone: Phone = phones[0];

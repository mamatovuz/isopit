import { site } from '../config/site';

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const OPEN_MIN = toMinutes(site.hours.open);
export const CLOSE_MIN = toMinutes(site.hours.close);

const DAY = 24 * 60;

/**
 * Minutes since midnight in the shop's time zone. Tashkent is a fixed UTC+5
 * (no DST), so plain arithmetic is exact and avoids creating an
 * Intl.DateTimeFormat with a time zone, which costs tens of ms on phones.
 */
export function shopMinutesNow(date = new Date()): number {
  const utc = date.getUTCHours() * 60 + date.getUTCMinutes();
  return (((utc + site.hours.utcOffsetMinutes) % DAY) + DAY) % DAY;
}

export type OpenState = 'open' | 'before' | 'after';

export function openState(minutes: number): OpenState {
  if (minutes < OPEN_MIN) return 'before';
  if (minutes >= CLOSE_MIN) return 'after';
  return 'open';
}

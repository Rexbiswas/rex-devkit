import type { DateInput } from './formatDate.js';

/**
 * Returns a new `Date` representing the start of the day (`00:00:00.000`) for `input`.
 *
 * Operates in local time by default, or UTC when `utc = true`.
 */
export function startOfDay(input: DateInput, utc = false): Date {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date provided to startOfDay().');
  }

  if (utc) {
    date.setUTCHours(0, 0, 0, 0);
  } else {
    date.setHours(0, 0, 0, 0);
  }

  return date;
}

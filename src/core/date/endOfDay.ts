import type { DateInput } from './formatDate.js';

/**
 * Returns a new `Date` representing the end of the day (`23:59:59.999`) for `input`.
 *
 * Operates in local time by default, or UTC when `utc = true`.
 */
export function endOfDay(input: DateInput, utc = false): Date {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date provided to endOfDay().');
  }

  if (utc) {
    date.setUTCHours(23, 59, 59, 999);
  } else {
    date.setHours(23, 59, 59, 999);
  }

  return date;
}

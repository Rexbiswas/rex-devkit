import type { DateInput } from './formatDate.js';

/**
 * Returns `true` if `input` falls on the same calendar date as `now` (default current date).
 *
 * Uses local calendar year/month/day by default, or UTC when `utc = true`.
 */
export function isToday(input: DateInput, now: DateInput = new Date(), utc = false): boolean {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  const reference = now instanceof Date ? new Date(now.getTime()) : new Date(now);

  if (Number.isNaN(date.getTime()) || Number.isNaN(reference.getTime())) {
    throw new RangeError('Invalid date provided to isToday().');
  }

  if (utc) {
    return (
      date.getUTCFullYear() === reference.getUTCFullYear() &&
      date.getUTCMonth() === reference.getUTCMonth() &&
      date.getUTCDate() === reference.getUTCDate()
    );
  }

  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
}

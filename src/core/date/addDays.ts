import type { DateInput } from './formatDate.js';

/**
 * Returns a new `Date` with `days` calendar days added without mutating the input.
 *
 * Uses calendar-day arithmetic (`setDate` in local time, or `setUTCDate` when `utc = true`)
 * so daylight-saving transitions and leap years are handled accurately.
 */
export function addDays(input: DateInput, days: number, utc = false): Date {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date provided to addDays().');
  }

  if (!Number.isInteger(days)) {
    throw new RangeError('Expected days to be an integer in addDays().');
  }

  if (utc) {
    date.setUTCDate(date.getUTCDate() + days);
  } else {
    date.setDate(date.getDate() + days);
  }

  return date;
}

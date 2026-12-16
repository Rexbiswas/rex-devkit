import type { DateInput } from './formatDate.js';

/**
 * Returns `true` if `input` falls on a Saturday (6) or Sunday (0).
 *
 * Evaluates in local time by default, or UTC when `utc = true`.
 */
export function isWeekend(input: DateInput, utc = false): boolean {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date provided to isWeekend().');
  }

  const day = utc ? date.getUTCDay() : date.getDay();
  return day === 0 || day === 6;
}

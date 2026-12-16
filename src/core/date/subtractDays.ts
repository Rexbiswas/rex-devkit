import { addDays } from './addDays.js';
import type { DateInput } from './formatDate.js';

/**
 * Returns a new `Date` with `days` calendar days subtracted without mutating the input.
 *
 * Uses calendar-day arithmetic (`utc = false` for local time, `utc = true` for UTC).
 */
export function subtractDays(input: DateInput, days: number, utc = false): Date {
  if (!Number.isInteger(days)) {
    throw new RangeError('Expected days to be an integer in subtractDays().');
  }

  return addDays(input, -days, utc);
}

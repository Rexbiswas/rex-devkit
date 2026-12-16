import { round } from './round.js';

/**
 * Calculates `(part / total) * 100`, rounded to `precision` decimal places (default `2`).
 *
 * Throws `RangeError` if inputs are non-finite or if `total === 0`.
 */
export function percentage(part: number, total: number, precision = 2): number {
  if (!Number.isFinite(part) || !Number.isFinite(total)) {
    throw new RangeError('Expected finite numbers in percentage().');
  }

  if (total === 0) {
    throw new RangeError('Total cannot be zero in percentage().');
  }

  return round((part / total) * 100, precision);
}

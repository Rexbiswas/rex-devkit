import { sum } from './sum.js';

/**
 * Computes the arithmetic mean of a non-empty array of finite numbers.
 *
 * Throws `RangeError` if the array is empty or contains `NaN`/`Infinity`.
 */
export function average(numbers: readonly number[]): number {
  if (!Array.isArray(numbers)) {
    throw new TypeError('Expected an array of numbers in average().');
  }

  if (numbers.length === 0) {
    throw new RangeError('Expected a non-empty array of numbers in average().');
  }

  return sum(numbers) / numbers.length;
}

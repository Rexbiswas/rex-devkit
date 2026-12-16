/**
 * Returns the minimum value in a non-empty array of finite numbers.
 *
 * Throws `RangeError` if the array is empty or contains `NaN`/`Infinity`.
 */
export function min(numbers: readonly number[]): number {
  if (!Array.isArray(numbers)) {
    throw new TypeError('Expected an array of numbers in min().');
  }

  if (numbers.length === 0) {
    throw new RangeError('Expected a non-empty array of numbers in min().');
  }

  let currentMin = Infinity;
  for (const num of numbers) {
    if (typeof num !== 'number' || !Number.isFinite(num)) {
      throw new RangeError('Expected all elements to be finite numbers in min().');
    }
    if (num < currentMin) {
      currentMin = num;
    }
  }

  return currentMin;
}

/**
 * Returns the maximum value in a non-empty array of finite numbers.
 *
 * Throws `RangeError` if the array is empty or contains `NaN`/`Infinity`.
 */
export function max(numbers: readonly number[]): number {
  if (!Array.isArray(numbers)) {
    throw new TypeError('Expected an array of numbers in max().');
  }

  if (numbers.length === 0) {
    throw new RangeError('Expected a non-empty array of numbers in max().');
  }

  let currentMax = -Infinity;
  for (const num of numbers) {
    if (typeof num !== 'number' || !Number.isFinite(num)) {
      throw new RangeError('Expected all elements to be finite numbers in max().');
    }
    if (num > currentMax) {
      currentMax = num;
    }
  }

  return currentMax;
}

/**
 * Computes the sum of an array of finite numbers. Returns `0` for an empty array.
 *
 * Throws `TypeError` if the input is not an array, or `RangeError` if any element is `NaN` or `Infinity`.
 */
export function sum(numbers: readonly number[]): number {
  if (!Array.isArray(numbers)) {
    throw new TypeError('Expected an array of numbers in sum().');
  }

  let total = 0;
  for (const num of numbers) {
    if (typeof num !== 'number' || !Number.isFinite(num)) {
      throw new RangeError('Expected all elements to be finite numbers in sum().');
    }
    total += num;
  }

  return total;
}

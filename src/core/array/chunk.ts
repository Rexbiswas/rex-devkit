/**
 * Splits an array into chunks of a specified positive integer size without mutating the input.
 */
export function chunk<T>(array: readonly T[], size: number): T[][] {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to chunk().');
  }

  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError('Expected chunk size to be a positive integer (>= 1).');
  }

  if (array.length === 0) {
    return [];
  }

  const result: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }

  return result;
}

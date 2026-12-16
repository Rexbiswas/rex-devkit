/**
 * Returns a new array containing elements from `array` that are not present in `values`.
 *
 * Equality uses JavaScript `Set` semantics (SameValueZero), preserving the order of `array`.
 */
export function difference<T>(array: readonly T[], values: readonly T[]): T[] {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to difference().');
  }

  if (!Array.isArray(values)) {
    throw new TypeError('Expected an array as the second argument to difference().');
  }

  if (array.length === 0) {
    return [];
  }

  if (values.length === 0) {
    return [...array];
  }

  const excluded = new Set(values);
  return array.filter((item) => !excluded.has(item));
}

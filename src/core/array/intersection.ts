/**
 * Returns a new array of unique elements that exist in both `array` and `values`.
 *
 * Equality uses JavaScript `Set` semantics (SameValueZero), preserving first-seen order from `array`.
 */
export function intersection<T>(array: readonly T[], values: readonly T[]): T[] {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to intersection().');
  }

  if (!Array.isArray(values)) {
    throw new TypeError('Expected an array as the second argument to intersection().');
  }

  if (array.length === 0 || values.length === 0) {
    return [];
  }

  const lookup = new Set(values);
  const seen = new Set<T>();
  const result: T[] = [];

  for (const item of array) {
    if (lookup.has(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }

  return result;
}

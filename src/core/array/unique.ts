/**
 * Returns a new array containing only unique elements, preserving first-seen order.
 *
 * By default, equality uses JavaScript `Set` semantics (SameValueZero).
 * When `keySelector` is provided, uniqueness is determined by the selected key.
 */
export function unique<T>(array: readonly T[], keySelector?: (item: T) => unknown): T[] {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to unique().');
  }

  if (keySelector !== undefined && typeof keySelector !== 'function') {
    throw new TypeError('Expected keySelector to be a function in unique().');
  }

  if (array.length === 0) {
    return [];
  }

  if (!keySelector) {
    return Array.from(new Set(array));
  }

  const seen = new Set<unknown>();
  const result: T[] = [];

  for (const item of array) {
    const key = keySelector(item);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }

  return result;
}

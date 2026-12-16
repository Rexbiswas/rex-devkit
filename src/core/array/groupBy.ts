/**
 * Groups elements of an array into an object keyed by the result of `keySelector`.
 *
 * Preserves the relative order of items within each group and safely defines
 * properties to prevent prototype pollution.
 */
export function groupBy<T, K extends PropertyKey>(
  array: readonly T[],
  keySelector: (item: T, index: number) => K,
): Record<K, T[]> {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to groupBy().');
  }

  if (typeof keySelector !== 'function') {
    throw new TypeError('Expected keySelector to be a function in groupBy().');
  }

  const result = {} as Record<K, T[]>;

  for (let i = 0; i < array.length; i++) {
    const item = array[i] as T;
    const key = keySelector(item, i);

    if (!Object.prototype.hasOwnProperty.call(result, key)) {
      Object.defineProperty(result, key, {
        value: [item],
        writable: true,
        enumerable: true,
        configurable: true,
      });
    } else {
      result[key].push(item);
    }
  }

  return result;
}

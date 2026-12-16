/**
 * Splits an array into a `[matching, nonMatching]` tuple based on `predicate` without mutating the input.
 */
export function partition<T>(
  array: readonly T[],
  predicate: (item: T, index: number) => boolean,
): [T[], T[]] {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to partition().');
  }

  if (typeof predicate !== 'function') {
    throw new TypeError('Expected predicate to be a function in partition().');
  }

  const truthy: T[] = [];
  const falsy: T[] = [];

  for (let i = 0; i < array.length; i++) {
    const item = array[i] as T;
    if (predicate(item, i)) {
      truthy.push(item);
    } else {
      falsy.push(item);
    }
  }

  return [truthy, falsy];
}

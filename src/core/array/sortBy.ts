export type SortOrder = 'asc' | 'desc';

export type SortKey = string | number | boolean | Date | null | undefined;

/**
 * Returns a new array sorted by a property key or selector function without mutating the input.
 *
 * Sorting behavior:
 * - `null` and `undefined` values are always placed at the end regardless of sort order.
 * - `Date` values are compared by timestamp (`getTime()`).
 * - Numbers, booleans, and strings are compared using standard relational operators (`<`, `>`).
 * - Relative order of equal keys is preserved (stable sort in ES2019+).
 */
export function sortBy<T>(
  array: readonly T[],
  selector: keyof T | ((item: T) => SortKey),
  order: SortOrder = 'asc',
): T[] {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to sortBy().');
  }

  if (
    typeof selector !== 'function' &&
    typeof selector !== 'string' &&
    typeof selector !== 'number' &&
    typeof selector !== 'symbol'
  ) {
    throw new TypeError('Expected selector to be a property key or function in sortBy().');
  }

  if (order !== 'asc' && order !== 'desc') {
    throw new RangeError('Expected order to be "asc" or "desc" in sortBy().');
  }

  const getValue =
    typeof selector === 'function' ? selector : (item: T): SortKey => item[selector] as SortKey;

  const normalize = (val: SortKey): number | string | boolean | null | undefined =>
    val instanceof Date ? val.getTime() : val;

  const direction = order === 'asc' ? 1 : -1;

  return [...array].sort((a, b) => {
    const rawA = normalize(getValue(a));
    const rawB = normalize(getValue(b));

    const aMissing =
      rawA === null || rawA === undefined || (typeof rawA === 'number' && Number.isNaN(rawA));
    const bMissing =
      rawB === null || rawB === undefined || (typeof rawB === 'number' && Number.isNaN(rawB));

    if (aMissing && bMissing) return 0;
    if (aMissing) return 1;
    if (bMissing) return -1;

    if (rawA < rawB) return -1 * direction;
    if (rawA > rawB) return 1 * direction;
    return 0;
  });
}

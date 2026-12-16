/**
 * Flattens nested arrays up to the specified `depth` (default `1`) without mutating the input.
 *
 * Supports `Infinity` for full recursive flattening.
 */
export function flatten<T = unknown>(array: readonly unknown[], depth = 1): T[] {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to flatten().');
  }

  if (
    typeof depth !== 'number' ||
    Number.isNaN(depth) ||
    depth < 0 ||
    (Number.isFinite(depth) && !Number.isInteger(depth))
  ) {
    throw new RangeError('Expected depth to be a non-negative integer or Infinity in flatten().');
  }

  if (array.length === 0 || depth === 0) {
    return [...array] as T[];
  }

  const result: unknown[] = [];

  const flattenInto = (items: readonly unknown[], currentDepth: number): void => {
    for (const item of items) {
      if (Array.isArray(item) && currentDepth > 0) {
        flattenInto(item, currentDepth - 1);
      } else {
        result.push(item);
      }
    }
  };

  flattenInto(array, depth);
  return result as T[];
}

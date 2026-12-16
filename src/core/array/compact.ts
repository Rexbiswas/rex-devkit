export type Falsy = false | null | undefined | 0 | 0n | '';

/**
 * Returns a new array with all falsy values (`false`, `null`, `0`, `0n`, `""`, `undefined`, `NaN`) removed.
 */
export function compact<T>(array: readonly T[]): Exclude<T, Falsy>[] {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to compact().');
  }

  return array.filter(Boolean) as Exclude<T, Falsy>[];
}

/**
 * Checks whether a value is considered empty.
 *
 * - `null` and `undefined` -> `true`
 * - `string` and `Array` -> `length === 0`
 * - `Map` and `Set` -> `size === 0`
 * - Plain objects -> `Object.keys(value).length === 0`
 * - Numbers, booleans, functions, etc. -> `false`
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === 'string' || Array.isArray(value)) {
    return value.length === 0;
  }

  if (value instanceof Map || value instanceof Set) {
    return value.size === 0;
  }

  if (typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto === Object.prototype || proto === null) {
      return Object.keys(value).length === 0;
    }
  }

  return false;
}

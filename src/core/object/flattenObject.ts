const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Flattens nested plain objects into a single-level record using `delimiter` (default `"."`).
 *
 * Arrays and non-plain objects (`Date`, `RegExp`, `null`) are treated as leaf values.
 * Dangerous keys (`__proto__`, `constructor`, `prototype`) are ignored.
 */
export function flattenObject(
  obj: Record<string, unknown>,
  delimiter = '.',
): Record<string, unknown> {
  if (!isPlainObject(obj)) {
    throw new TypeError('Expected a plain object as the first argument to flattenObject().');
  }

  if (typeof delimiter !== 'string' || delimiter.length === 0) {
    throw new TypeError('Expected delimiter to be a non-empty string in flattenObject().');
  }

  const result: Record<string, unknown> = {};

  const walk = (current: Record<string, unknown>, prefix: string): void => {
    for (const key of Object.keys(current)) {
      if (DANGEROUS_KEYS.has(key)) {
        continue;
      }

      const nextKey = prefix ? `${prefix}${delimiter}${key}` : key;
      const value = current[key];

      if (isPlainObject(value) && Object.keys(value).length > 0) {
        walk(value, nextKey);
      } else {
        Object.defineProperty(result, nextKey, {
          value,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
    }
  };

  walk(obj, '');
  return result;
}

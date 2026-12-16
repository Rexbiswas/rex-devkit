const DANGEROUS_KEYS = new Set<PropertyKey>(['__proto__', 'constructor', 'prototype']);

/**
 * Returns a new object containing only the specified own properties from `obj`.
 */
export function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    throw new TypeError('Expected a non-null object as the first argument to pick().');
  }

  if (!Array.isArray(keys)) {
    throw new TypeError('Expected an array of keys as the second argument to pick().');
  }

  const result = {} as Pick<T, K>;

  for (const key of keys) {
    if (DANGEROUS_KEYS.has(key)) {
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      Object.defineProperty(result, key, {
        value: (obj as Record<PropertyKey, unknown>)[key],
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }
  }

  return result;
}

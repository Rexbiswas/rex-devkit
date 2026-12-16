const DANGEROUS_KEYS = new Set<PropertyKey>(['__proto__', 'constructor', 'prototype']);

/**
 * Returns a new object with the specified own properties excluded.
 */
export function omit<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K> {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    throw new TypeError('Expected a non-null object as the first argument to omit().');
  }

  if (!Array.isArray(keys)) {
    throw new TypeError('Expected an array of keys as the second argument to omit().');
  }

  const excluded = new Set<PropertyKey>(keys);
  const result = {} as Record<string, unknown>;

  for (const key of Object.keys(obj)) {
    if (DANGEROUS_KEYS.has(key) || excluded.has(key)) {
      continue;
    }
    Object.defineProperty(result, key, {
      value: (obj as Record<string, unknown>)[key],
      writable: true,
      enumerable: true,
      configurable: true,
    });
  }

  return result as Omit<T, K>;
}

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function cloneArray(arr: readonly unknown[]): unknown[] {
  return arr.map((item) => {
    if (isPlainObject(item)) {
      return deepMerge({}, item);
    }
    if (Array.isArray(item)) {
      return cloneArray(item);
    }
    return item;
  });
}

/**
 * Deeply merges one or more source objects into a new object without mutating any input.
 *
 * Merge behavior:
 * - Plain objects are merged recursively.
 * - Arrays and primitive values in later sources replace earlier values (arrays are cloned).
 * - `undefined` values in sources do not overwrite defined target values.
 * - Dangerous keys (`__proto__`, `constructor`, `prototype`) are ignored to prevent prototype pollution.
 */
export function deepMerge<T extends Record<string, unknown>>(
  target: T,
  ...sources: Record<string, unknown>[]
): Record<string, unknown> {
  if (!isPlainObject(target)) {
    throw new TypeError('Expected a plain object as the target in deepMerge().');
  }

  const result: Record<string, unknown> = {};

  const mergeInto = (dest: Record<string, unknown>, src: Record<string, unknown>): void => {
    for (const key of Object.keys(src)) {
      if (DANGEROUS_KEYS.has(key)) {
        continue;
      }

      const srcVal = src[key];
      if (srcVal === undefined) {
        continue;
      }

      const destVal = Object.prototype.hasOwnProperty.call(dest, key) ? dest[key] : undefined;

      if (isPlainObject(srcVal) && isPlainObject(destVal)) {
        const nested: Record<string, unknown> = {};
        mergeInto(nested, destVal);
        mergeInto(nested, srcVal);
        Object.defineProperty(dest, key, {
          value: nested,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      } else if (isPlainObject(srcVal)) {
        const nested: Record<string, unknown> = {};
        mergeInto(nested, srcVal);
        Object.defineProperty(dest, key, {
          value: nested,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      } else if (Array.isArray(srcVal)) {
        Object.defineProperty(dest, key, {
          value: cloneArray(srcVal),
          writable: true,
          enumerable: true,
          configurable: true,
        });
      } else {
        Object.defineProperty(dest, key, {
          value: srcVal,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
    }
  };

  mergeInto(result, target);
  for (const source of sources) {
    if (source === undefined) {
      continue;
    }
    if (!isPlainObject(source)) {
      throw new TypeError('Expected all sources to be plain objects in deepMerge().');
    }
    mergeInto(result, source);
  }

  return result;
}

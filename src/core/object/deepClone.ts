function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function fallbackDeepClone<T>(value: T, seen = new WeakMap<object, unknown>()): T {
  if (typeof value === 'function' || typeof value === 'symbol') {
    throw new TypeError(`Cannot clone ${typeof value} in deepClone().`);
  }

  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (seen.has(value)) {
    return seen.get(value) as T;
  }

  if (value instanceof Date) {
    return new Date(value.getTime()) as T;
  }

  if (value instanceof RegExp) {
    return new RegExp(value.source, value.flags) as T;
  }

  if (Array.isArray(value)) {
    const cloned: unknown[] = [];
    seen.set(value, cloned);
    for (const item of value) {
      cloned.push(fallbackDeepClone(item, seen));
    }
    return cloned as T;
  }

  if (value instanceof Map) {
    const cloned = new Map<unknown, unknown>();
    seen.set(value, cloned);
    for (const [k, v] of value.entries()) {
      cloned.set(fallbackDeepClone(k, seen), fallbackDeepClone(v, seen));
    }
    return cloned as T;
  }

  if (value instanceof Set) {
    const cloned = new Set<unknown>();
    seen.set(value, cloned);
    for (const item of value.values()) {
      cloned.add(fallbackDeepClone(item, seen));
    }
    return cloned as T;
  }

  if (isPlainObject(value)) {
    const cloned: Record<string, unknown> = {};
    seen.set(value, cloned);
    for (const key of Object.keys(value)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      Object.defineProperty(cloned, key, {
        value: fallbackDeepClone(value[key], seen),
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }
    return cloned as T;
  }

  throw new TypeError('Unsupported value type encountered in deepClone().');
}

/**
 * Creates a deep clone of `value`.
 *
 * Uses `globalThis.structuredClone` when available. Supported data types include
 * primitives, plain objects, arrays, `Date`, `RegExp`, `Map`, `Set`, typed arrays,
 * `ArrayBuffer`, and circular references. Functions, symbols, and DOM nodes are not cloneable.
 */
export function deepClone<T>(value: T): T {
  const nativeClone = (globalThis as { structuredClone?: <U>(val: U) => U }).structuredClone;
  if (typeof nativeClone === 'function') {
    return nativeClone(value);
  }

  return fallbackDeepClone(value);
}

function compareObjects(a: unknown, b: unknown, seen: WeakMap<object, WeakSet<object>>): boolean {
  if (Object.is(a, b)) {
    return true;
  }

  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
    return false;
  }

  const seenForA = seen.get(a);
  if (seenForA?.has(b)) {
    return true;
  }
  if (seenForA) {
    seenForA.add(b);
  } else {
    seen.set(a, new WeakSet([b]));
  }

  if (a instanceof Date && b instanceof Date) {
    return Object.is(a.getTime(), b.getTime());
  }

  if (a instanceof RegExp && b instanceof RegExp) {
    return a.source === b.source && a.flags === b.flags;
  }

  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i++) {
      if (!compareObjects(a[i], b[i], seen)) {
        return false;
      }
    }
    return true;
  }

  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) {
      return false;
    }
    for (const item of a) {
      if (!b.has(item)) {
        return false;
      }
    }
    return true;
  }

  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) {
      return false;
    }
    for (const [key, val] of a.entries()) {
      if (!b.has(key) || !compareObjects(val, b.get(key), seen)) {
        return false;
      }
    }
    return true;
  }

  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) {
    return false;
  }

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) {
    return false;
  }

  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;

  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(objB, key)) {
      return false;
    }
    if (!compareObjects(objA[key], objB[key], seen)) {
      return false;
    }
  }

  return true;
}

/**
 * Performs a deep structural equality check between two values.
 *
 * Supports primitives (using `Object.is` semantics, so `NaN` equals `NaN`),
 * `Date`, `RegExp`, `Array`, `Map`, `Set`, plain objects, and circular references.
 */
export function deepEqual(a: unknown, b: unknown): boolean {
  return compareObjects(a, b, new WeakMap());
}

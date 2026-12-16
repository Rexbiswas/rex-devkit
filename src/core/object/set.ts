import { deepClone } from './deepClone.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function parsePath(path: string | readonly (string | number)[]): string[] {
  if (Array.isArray(path)) {
    return path.map((segment) => String(segment));
  }
  if (typeof path !== 'string') {
    throw new TypeError('Expected path to be a string or an array of path segments.');
  }
  if (path.length === 0) {
    return [];
  }
  return path
    .replace(/\[([^\]]+)\]/g, '.$1')
    .split('.')
    .filter((segment) => segment.length > 0);
}

/**
 * Returns a new object with `value` set at the nested `path` without mutating `obj`.
 *
 * Throws an `Error` if `path` contains dangerous prototype pollution keys
 * (`__proto__`, `constructor`, `prototype`).
 */
export function set<T extends Record<string, unknown>>(
  obj: T,
  path: string | readonly (string | number)[],
  value: unknown,
): T {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    throw new TypeError('Expected a non-null plain object as the first argument to set().');
  }

  const segments = parsePath(path);
  if (segments.length === 0) {
    throw new RangeError('Expected a non-empty path in set().');
  }

  for (const segment of segments) {
    if (DANGEROUS_KEYS.has(segment)) {
      throw new Error(`Unsafe property path segment "${segment}" is not allowed in set().`);
    }
  }

  const cloned = deepClone(obj) as Record<string, unknown>;
  let current: Record<string, unknown> = cloned;

  for (let i = 0; i < segments.length - 1; i++) {
    const key = segments[i] as string;
    const nextKey = segments[i + 1] as string;
    const existing = Object.prototype.hasOwnProperty.call(current, key) ? current[key] : undefined;

    if (typeof existing !== 'object' || existing === null) {
      const isIndex = /^\d+$/.test(nextKey);
      Object.defineProperty(current, key, {
        value: isIndex ? [] : {},
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }

    current = current[key] as Record<string, unknown>;
  }

  const lastKey = segments[segments.length - 1] as string;
  Object.defineProperty(current, lastKey, {
    value,
    writable: true,
    enumerable: true,
    configurable: true,
  });

  return cloned as T;
}

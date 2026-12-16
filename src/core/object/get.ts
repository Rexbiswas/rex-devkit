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
 * Safely retrieves a nested property value at `path` (dot/bracket notation or segment array).
 *
 * Returns `defaultValue` if the path does not exist or resolves to `undefined`.
 * Blocks access to dangerous prototype keys (`__proto__`, `constructor`, `prototype`).
 */
export function get<T = unknown>(
  obj: unknown,
  path: string | readonly (string | number)[],
  defaultValue?: T,
): T {
  const segments = parsePath(path);
  if (segments.length === 0) {
    return (obj === undefined ? defaultValue : obj) as T;
  }

  let current: unknown = obj;

  for (const segment of segments) {
    if (DANGEROUS_KEYS.has(segment)) {
      return defaultValue as T;
    }
    if (current === null || (typeof current !== 'object' && typeof current !== 'function')) {
      return defaultValue as T;
    }
    if (!Object.prototype.hasOwnProperty.call(current, segment)) {
      return defaultValue as T;
    }
    current = (current as Record<string, unknown>)[segment];
  }

  return (current === undefined ? defaultValue : current) as T;
}

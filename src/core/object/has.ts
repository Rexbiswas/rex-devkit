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
 * Checks whether an own nested property exists at `path` on `obj`.
 *
 * Returns `false` for inherited prototype properties and dangerous keys
 * (`__proto__`, `constructor`, `prototype`).
 */
export function has(obj: unknown, path: string | readonly (string | number)[]): boolean {
  const segments = parsePath(path);
  if (segments.length === 0) {
    return false;
  }

  let current: unknown = obj;

  for (const segment of segments) {
    if (DANGEROUS_KEYS.has(segment)) {
      return false;
    }
    if (current === null || (typeof current !== 'object' && typeof current !== 'function')) {
      return false;
    }
    if (!Object.prototype.hasOwnProperty.call(current, segment)) {
      return false;
    }
    current = (current as Record<string, unknown>)[segment];
  }

  return true;
}

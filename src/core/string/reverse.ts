/**
 * Reverses a string by Unicode code points so surrogate pairs (e.g., emojis) are not corrupted.
 */
export function reverse(str: string): string {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string as the first argument to reverse().');
  }

  if (str.length === 0) {
    return '';
  }

  return Array.from(str).reverse().join('');
}

/**
 * Counts the number of whitespace-delimited words in a string.
 *
 * Returns `0` for empty or whitespace-only strings.
 */
export function wordCount(str: string): number {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string as the first argument to wordCount().');
  }

  const trimmed = str.trim();
  if (trimmed.length === 0) {
    return 0;
  }

  return trimmed.split(/\s+/u).length;
}

/**
 * Removes all whitespace characters (spaces, tabs, newlines, Unicode whitespace) from a string.
 */
export function removeWhitespace(str: string): string {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string as the first argument to removeWhitespace().');
  }

  return str.replace(/\s+/gu, '');
}

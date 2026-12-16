/**
 * Capitalizes the first Unicode code point of a string.
 *
 * By default, the remaining characters are lowercased (`lowerRest = true`).
 * Pass `lowerRest = false` to preserve the casing of the remaining characters.
 */
export function capitalize(str: string, lowerRest = true): string {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string as the first argument to capitalize().');
  }

  if (str.length === 0) {
    return '';
  }

  const chars = Array.from(str);
  const first = (chars[0] as string).toUpperCase();
  const rest = chars.slice(1).join('');

  return first + (lowerRest ? rest.toLowerCase() : rest);
}

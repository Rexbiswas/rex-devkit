/**
 * Truncates a string to at most `maxLength` Unicode code points, appending `suffix` (default `"..."`)
 * when truncation occurs.
 *
 * If `maxLength` is shorter than or equal to the suffix length, only the suffix (truncated to `maxLength`)
 * is returned.
 */
export function truncate(str: string, maxLength: number, suffix = '...'): string {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string as the first argument to truncate().');
  }

  if (!Number.isInteger(maxLength) || maxLength < 0) {
    throw new RangeError('Expected maxLength to be a non-negative integer in truncate().');
  }

  if (typeof suffix !== 'string') {
    throw new TypeError('Expected suffix to be a string in truncate().');
  }

  const chars = Array.from(str);
  if (chars.length <= maxLength) {
    return str;
  }

  if (maxLength === 0) {
    return '';
  }

  const suffixChars = Array.from(suffix);
  if (maxLength <= suffixChars.length) {
    return suffixChars.slice(0, maxLength).join('');
  }

  return chars.slice(0, maxLength - suffixChars.length).join('') + suffix;
}

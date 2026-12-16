/**
 * Converts a string into a predictable URL-friendly slug.
 *
 * Normalizes Unicode characters using NFKD, strips combining diacritical marks,
 * lowercases ASCII/Unicode characters, replaces non-alphanumeric runs with
 * `separator` (default `"-"`), and trims leading/trailing separators.
 */
export function slugify(str: string, separator = '-'): string {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string as the first argument to slugify().');
  }

  if (typeof separator !== 'string' || separator.length === 0) {
    throw new TypeError('Expected separator to be a non-empty string in slugify().');
  }

  const normalized = str
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  if (normalized.length === 0) {
    return '';
  }

  const escapedSep = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return normalized
    .replace(/[^\p{L}\p{N}]+/gu, separator)
    .replace(new RegExp(`^${escapedSep}+|${escapedSep}+$`, 'g'), '');
}

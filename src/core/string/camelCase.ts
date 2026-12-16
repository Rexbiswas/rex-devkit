const WORD_PATTERN = /[\p{Lu}]?[\p{Ll}\p{N}]+|[\p{Lu}]+(?![\p{Ll}])|[\p{N}]+/gu;

function splitWords(str: string): string[] {
  const matches = str.match(WORD_PATTERN);
  return matches ? matches : [];
}

/**
 * Converts a string to `camelCase`.
 *
 * Handles spaces, hyphens, underscores, PascalCase, and Unicode letters.
 */
export function camelCase(str: string): string {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string as the first argument to camelCase().');
  }

  const words = splitWords(str.trim());
  if (words.length === 0) {
    return '';
  }

  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index === 0) {
        return lower;
      }
      const chars = Array.from(lower);
      return (chars[0] as string).toUpperCase() + chars.slice(1).join('');
    })
    .join('');
}

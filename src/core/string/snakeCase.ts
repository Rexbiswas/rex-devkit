const WORD_PATTERN = /[\p{Lu}]?[\p{Ll}\p{N}]+|[\p{Lu}]+(?![\p{Ll}])|[\p{N}]+/gu;

/**
 * Converts a string to `snake_case`.
 *
 * Handles spaces, hyphens, camelCase, PascalCase, and Unicode letters.
 */
export function snakeCase(str: string): string {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string as the first argument to snakeCase().');
  }

  const words = str.trim().match(WORD_PATTERN);
  if (!words || words.length === 0) {
    return '';
  }

  return words.map((w) => w.toLowerCase()).join('_');
}

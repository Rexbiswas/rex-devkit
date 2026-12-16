import { generateId } from './generateId.js';

const SHORT_ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

/**
 * Generates a compact, human-readable short identifier (default length `8`)
 * using an unambiguous Base58-style alphanumeric alphabet (omitting `0`, `O`, `I`, `l`, `1`).
 *
 * Collision warning: short identifiers have limited entropy and are NOT collision-free.
 * Only use short IDs where collisions are acceptable or checked against storage.
 */
export function generateShortId(length = 8, alphabet = SHORT_ID_ALPHABET): string {
  if (!Number.isInteger(length) || length < 1) {
    throw new RangeError('Expected length to be a positive integer (>= 1) in generateShortId().');
  }

  return generateId(length, alphabet);
}

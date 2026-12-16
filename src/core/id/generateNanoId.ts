import { generateId } from './generateId.js';

const NANOID_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-';

/**
 * Generates a URL-safe NanoID-compatible identifier (default length `21`).
 *
 * Uses cryptographically secure randomness without modulo bias.
 *
 * Collision note: while 21-character NanoIDs have ~126 bits of entropy, shorter
 * custom sizes significantly increase collision probability.
 */
export function generateNanoId(size = 21, alphabet = NANOID_ALPHABET): string {
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError('Expected size to be a positive integer (>= 1) in generateNanoId().');
  }

  return generateId(size, alphabet);
}

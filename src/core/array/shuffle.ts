/**
 * Returns a new array with elements shuffled using the Fisher-Yates (Knuth) algorithm.
 *
 * Does not mutate the input array. Note: uses `Math.random()` and is intended for
 * general-purpose ordering rather than cryptographic randomness.
 */
export function shuffle<T>(array: readonly T[]): T[] {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array as the first argument to shuffle().');
  }

  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i] as T;
    result[i] = result[j] as T;
    result[j] = temp;
  }

  return result;
}

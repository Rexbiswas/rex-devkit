/**
 * Generates a pseudo-random number in `[min, max)` (or `[min, max]` inclusive when `integer = true`).
 *
 * Note: uses `Math.random()` and is NOT cryptographically secure. Use `core/id` utilities
 * for security-sensitive randomness.
 */
export function randomNumber(min: number, max: number, integer = false): number {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    throw new RangeError('Expected finite bounds in randomNumber().');
  }

  if (min > max) {
    throw new RangeError('Expected min to be less than or equal to max in randomNumber().');
  }

  if (integer) {
    const ceilMin = Math.ceil(min);
    const floorMax = Math.floor(max);
    if (ceilMin > floorMax) {
      throw new RangeError('No integer exists within the specified [min, max] range.');
    }
    return Math.floor(Math.random() * (floorMax - ceilMin + 1)) + ceilMin;
  }

  return Math.random() * (max - min) + min;
}

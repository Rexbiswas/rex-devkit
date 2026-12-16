/**
 * Clamps `value` to the inclusive range `[min, max]`.
 *
 * Throws `RangeError` if any argument is `NaN`/`Infinity` or if `min > max`.
 */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max)) {
    throw new RangeError('Expected finite numbers in clamp().');
  }

  if (min > max) {
    throw new RangeError('Expected min to be less than or equal to max in clamp().');
  }

  return Math.min(Math.max(value, min), max);
}

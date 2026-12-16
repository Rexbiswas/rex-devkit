/**
 * Rounds `value` half-up to the specified number of decimal places (`precision`, default `0`).
 *
 * Uses decimal-exponent shifting to mitigate binary floating-point rounding artifacts
 * (for example, `round(1.005, 2)` returns `1.01`).
 */
export function round(value: number, precision = 0): number {
  if (!Number.isFinite(value)) {
    throw new RangeError('Expected a finite number as the first argument to round().');
  }

  if (!Number.isInteger(precision) || precision < 0 || precision > 15) {
    throw new RangeError('Expected precision to be an integer between 0 and 15 in round().');
  }

  if (precision === 0) {
    const rounded = Math.round(value);
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  const shifted = Number(`${value}e+${precision}`);
  if (Number.isFinite(shifted)) {
    const rounded = Number(`${Math.round(shifted)}e-${precision}`);
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  const factor = 10 ** precision;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

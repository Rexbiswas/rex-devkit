import type { DateInput } from './formatDate.js';

export type DateDiffUnit = 'milliseconds' | 'seconds' | 'minutes' | 'hours' | 'days';

const UNIT_DIVISORS: Record<DateDiffUnit, number> = {
  milliseconds: 1,
  seconds: 1_000,
  minutes: 60_000,
  hours: 3_600_000,
  days: 86_400_000,
};

function toValidDate(input: DateInput): Date {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date provided to dateDifference().');
  }
  return date;
}

/**
 * Computes the **elapsed-time-based** difference `(to - from)` in the specified `unit`
 * (default `"days"`), truncated toward zero.
 *
 * Returns a positive number when `to` is after `from`, and negative when `to` is before `from`.
 * Because this is elapsed-time-based (1 day = 86,400,000 ms), DST transitions of 23h/25h
 * affect exact 24-hour day boundaries accordingly.
 */
export function dateDifference(
  from: DateInput,
  to: DateInput,
  unit: DateDiffUnit = 'days',
): number {
  const fromDate = toValidDate(from);
  const toDate = toValidDate(to);
  const divisor = UNIT_DIVISORS[unit];

  if (divisor === undefined) {
    throw new RangeError(`Unsupported unit "${String(unit)}" in dateDifference().`);
  }

  return Math.trunc((toDate.getTime() - fromDate.getTime()) / divisor);
}
